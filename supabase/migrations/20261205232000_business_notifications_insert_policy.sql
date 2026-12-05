-- Order/reservation inserts were rolled back because notify triggers could not
-- insert into business_notifications under FORCE RLS (no usable INSERT path).

create or replace function public.create_business_notification(
  target_business_id uuid,
  target_kind text,
  target_entity_id uuid,
  target_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
declare
  notification_id uuid;
begin
  if target_kind not in ('new_customer', 'new_order', 'new_reservation') then
    raise exception 'invalid notification kind';
  end if;

  insert into public.business_notifications (business_id, kind, entity_id, metadata)
  values (target_business_id, target_kind, target_entity_id, coalesce(target_metadata, '{}'::jsonb))
  returning id into notification_id;

  return notification_id;
end;
$$;

create or replace function public.maybe_notify_new_customer(
  target_business_id uuid,
  target_customer_user_id uuid,
  target_entity_id uuid,
  target_name text
)
returns void
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
declare
  prior_orders integer;
  prior_reservations integer;
begin
  if target_customer_user_id is null then
    return;
  end if;

  select count(*)::integer into prior_orders
  from public.menu_orders as orders
  where orders.business_id = target_business_id
    and orders.customer_user_id = target_customer_user_id
    and orders.order_source = 'online'
    and orders.id is distinct from target_entity_id;

  select count(*)::integer into prior_reservations
  from public.menu_reservations as reservations
  where reservations.business_id = target_business_id
    and reservations.customer_user_id = target_customer_user_id
    and reservations.id is distinct from target_entity_id;

  if coalesce(prior_orders, 0) + coalesce(prior_reservations, 0) > 0 then
    return;
  end if;

  perform public.create_business_notification(
    target_business_id,
    'new_customer',
    target_customer_user_id,
    jsonb_build_object(
      'customerName', coalesce(nullif(trim(target_name), ''), 'Customer')
    )
  );
end;
$$;

create or replace function public.tr_menu_orders_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
begin
  if new.order_source is distinct from 'online' then
    return new;
  end if;

  perform public.maybe_notify_new_customer(
    new.business_id,
    new.customer_user_id,
    new.id,
    coalesce(new.customer_name, '')
  );

  perform public.create_business_notification(
    new.business_id,
    'new_order',
    new.id,
    jsonb_build_object(
      'code', new.public_code,
      'customerName', coalesce(nullif(trim(new.customer_name), ''), 'Customer'),
      'fulfillment', new.fulfillment,
      'totalCents', new.total_cents,
      'currency', new.currency
    )
  );

  return new;
end;
$$;

create or replace function public.tr_menu_reservations_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
begin
  perform public.maybe_notify_new_customer(
    new.business_id,
    new.customer_user_id,
    new.id,
    coalesce(new.guest_name, '')
  );

  perform public.create_business_notification(
    new.business_id,
    'new_reservation',
    new.id,
    jsonb_build_object(
      'code', new.public_code,
      'customerName', coalesce(nullif(trim(new.guest_name), ''), 'Guest'),
      'tableLabel', new.table_label,
      'partySize', new.party_size,
      'reservedAt', new.reserved_at
    )
  );

  return new;
end;
$$;

revoke all on function public.create_business_notification(uuid, text, uuid, jsonb) from public;
grant execute on function public.create_business_notification(uuid, text, uuid, jsonb) to service_role;

comment on function public.create_business_notification(uuid, text, uuid, jsonb) is
  'Creates a business notification. Runs with row_security=off for FORCE RLS tables.';
