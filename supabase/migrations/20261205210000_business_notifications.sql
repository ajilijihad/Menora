-- In-app notifications for business members (orders, reservations, new customers).

create table public.business_notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint business_notifications_kind_values check (
    kind in ('new_customer', 'new_order', 'new_reservation')
  )
);

create index business_notifications_business_created_idx
  on public.business_notifications (business_id, created_at desc);

create table public.business_notification_reads (
  notification_id uuid not null references public.business_notifications (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (notification_id, user_id)
);

create index business_notification_reads_user_idx
  on public.business_notification_reads (user_id, read_at desc);

comment on table public.business_notifications is
  'Dashboard alerts for business members about customers, orders, and reservations.';

alter table public.business_notifications enable row level security;
alter table public.business_notifications force row level security;
alter table public.business_notification_reads enable row level security;
alter table public.business_notification_reads force row level security;

create policy business_notifications_select_member
  on public.business_notifications
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy business_notification_reads_select_own
  on public.business_notification_reads
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_platform_admin()
  );

create policy business_notification_reads_insert_own
  on public.business_notification_reads
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.business_notifications as n
      where n.id = notification_id
        and (public.is_business_member(n.business_id) or public.is_platform_admin())
    )
  );

revoke all on table public.business_notifications from public, anon, authenticated;
grant select on table public.business_notifications to authenticated;
grant all on table public.business_notifications to service_role;

revoke all on table public.business_notification_reads from public, anon, authenticated;
grant select, insert on table public.business_notification_reads to authenticated;
grant all on table public.business_notification_reads to service_role;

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

revoke all on function public.create_business_notification(uuid, text, uuid, jsonb) from public;
grant execute on function public.create_business_notification(uuid, text, uuid, jsonb) to service_role;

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

revoke all on function public.maybe_notify_new_customer(uuid, uuid, uuid, text) from public;

create or replace function public.tr_menu_orders_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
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

create trigger tr_menu_orders_notify
  after insert on public.menu_orders
  for each row execute function public.tr_menu_orders_notify();

create or replace function public.tr_menu_reservations_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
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

create trigger tr_menu_reservations_notify
  after insert on public.menu_reservations
  for each row execute function public.tr_menu_reservations_notify();
