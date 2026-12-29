-- Keep unlimited plan counts as null, and enforce feature flags plus usage caps in the database.

create or replace function public.plan_payload_int(payload jsonb, key text)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  raw text;
  parsed integer;
begin
  if payload is null or not (payload ? key) or jsonb_typeof(payload -> key) = 'null' then
    return null;
  end if;
  raw := payload ->> key;
  if raw is null or raw = '' then
    return null;
  end if;
  if raw !~ '^[0-9]+$' then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;
  parsed := raw::integer;
  if parsed < 0 or parsed > 100000 then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;
  return parsed;
end;
$$;

create or replace function public.analytics_visible_from(target_business_id uuid)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  plan public.subscription_plans%rowtype;
begin
  if not (public.is_business_member(target_business_id) or public.is_platform_admin()) then
    return null;
  end if;

  select * into plan
  from public.subscription_plans
  where subscription_plans.id = coalesce(
    public.current_plan_id(target_business_id),
    (
      select subscription_plans.id
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
      limit 1
    )
  );

  if not found or not plan.feature_analytics then
    return null;
  end if;

  return now() - make_interval(days => plan.analytics_retention_days);
end;
$$;

create or replace function public.record_public_analytics(
  target_slug text,
  target_event text,
  target_product_id uuid,
  target_device text,
  target_referrer text,
  target_visitor_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  found_business uuid;
  found_category uuid;
  product_id uuid;
  device text;
  referrer text;
  plan public.subscription_plans%rowtype;
  used integer;
begin
  if target_visitor_hash is null or target_visitor_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  if target_event not in ('menu_view', 'product_view') then
    return false;
  end if;

  if target_slug is null
    or target_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    or char_length(target_slug) > 60
  then
    return false;
  end if;

  select businesses.id
  into found_business
  from public.businesses
  where businesses.slug = target_slug
    and businesses.status = 'active'
    and businesses.is_published
    and businesses.suspended_at is null;

  if found_business is null then
    return false;
  end if;

  select * into plan
  from public.subscription_plans
  where subscription_plans.id = coalesce(
    public.current_plan_id(found_business),
    (
      select subscription_plans.id
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
      limit 1
    )
  );

  if not found or not plan.feature_analytics then
    return false;
  end if;

  if target_event = 'menu_view' and plan.max_menu_views is not null then
    select count(*) into used
    from public.analytics_events
    where analytics_events.business_id = found_business
      and analytics_events.event_name = 'menu_view'
      and analytics_events.occurred_at >= date_trunc('month', now());
    if used >= plan.max_menu_views then
      return false;
    end if;
  end if;

  if (
    select count(*)
    from public.analytics_events
    where analytics_events.business_id = found_business
      and analytics_events.occurred_at > now() - interval '1 minute'
  ) >= 60
  then
    return false;
  end if;

  if (
    select count(*)
    from public.analytics_events
    where analytics_events.visitor_hash = target_visitor_hash
      and analytics_events.occurred_at > now() - interval '1 hour'
  ) >= 12
  then
    return false;
  end if;

  device := case
    when target_device in ('mobile', 'tablet', 'desktop', 'unknown') then target_device
    else 'unknown'
  end;
  referrer := case
    when target_referrer in ('direct', 'search', 'social', 'other') then target_referrer
    else 'direct'
  end;

  if target_event = 'menu_view' then
    product_id := null;
    found_category := null;
  else
    if target_product_id is null or not public.product_is_public(target_product_id) then
      return false;
    end if;

    select menu_products.category_id
    into found_category
    from public.menu_products
    where menu_products.id = target_product_id
      and menu_products.business_id = found_business;

    if found_category is null then
      return false;
    end if;
    product_id := target_product_id;
  end if;

  insert into public.analytics_events (
    business_id,
    menu_product_id,
    menu_category_id,
    event_name,
    visitor_hash,
    device_category,
    referrer_source
  )
  values (
    found_business,
    product_id,
    found_category,
    target_event,
    target_visitor_hash,
    device,
    referrer
  )
  on conflict do nothing;

  return true;
end;
$$;

create or replace function public.lookup_business_coupon(
  target_business_id uuid,
  raw_code text,
  subtotal_cents integer
)
returns table (
  coupon_id uuid,
  code text,
  discount_cents integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized text;
  coupon public.business_coupons%rowtype;
  computed integer;
  plan public.subscription_plans%rowtype;
begin
  if target_business_id is null or subtotal_cents is null or subtotal_cents < 0 then
    return;
  end if;

  select * into plan
  from public.subscription_plans
  where subscription_plans.id = coalesce(
    public.current_plan_id(target_business_id),
    (
      select subscription_plans.id
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
      limit 1
    )
  );

  if not found or not plan.feature_coupons then
    return;
  end if;

  normalized := upper(trim(coalesce(raw_code, '')));
  if normalized !~ '^[A-Z0-9][A-Z0-9_-]{1,31}$' then
    return;
  end if;

  select *
    into coupon
  from public.business_coupons as c
  where c.business_id = target_business_id
    and c.code = normalized
    and c.is_active = true
  limit 1;

  if not found then
    return;
  end if;

  if coupon.starts_at is not null and coupon.starts_at > now() then
    return;
  end if;
  if coupon.ends_at is not null and coupon.ends_at < now() then
    return;
  end if;
  if coupon.max_redemptions is not null and coupon.redemption_count >= coupon.max_redemptions then
    return;
  end if;
  if coupon.min_subtotal_cents is not null and subtotal_cents < coupon.min_subtotal_cents then
    return;
  end if;

  if coupon.discount_type = 'percent' then
    computed := (subtotal_cents * coupon.discount_value) / 100;
  else
    computed := coupon.discount_value;
  end if;

  if coupon.max_discount_cents is not null and computed > coupon.max_discount_cents then
    computed := coupon.max_discount_cents;
  end if;

  if computed > subtotal_cents then
    computed := subtotal_cents;
  end if;

  if computed <= 0 then
    return;
  end if;

  coupon_id := coupon.id;
  code := coupon.code;
  discount_cents := computed;
  return next;
end;
$$;

create or replace function public.award_order_loyalty_points(target_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_row public.menu_orders%rowtype;
  plan public.subscription_plans%rowtype;
begin
  select * into order_row
  from public.menu_orders
  where id = target_order_id
  for update;

  if not found then
    return false;
  end if;

  select * into plan
  from public.subscription_plans
  where subscription_plans.id = coalesce(
    public.current_plan_id(order_row.business_id),
    (
      select subscription_plans.id
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
      limit 1
    )
  );

  if not found or not plan.feature_loyalty then
    return false;
  end if;

  if order_row.status <> 'completed'
     or order_row.points_awarded
     or order_row.customer_user_id is null
     or order_row.points_earned <= 0 then
    return false;
  end if;

  perform public.adjust_loyalty_balance(
    order_row.business_id,
    order_row.customer_user_id,
    order_row.points_earned
  );

  update public.menu_orders
  set points_awarded = true
  where id = target_order_id;

  return true;
end;
$$;
