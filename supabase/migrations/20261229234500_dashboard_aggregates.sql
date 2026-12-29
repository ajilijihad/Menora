-- Database aggregates for dashboard home cards.
-- Apply after 20261206141000_review_visibility.sql.
-- These functions use the caller's rights, so row-level security still applies.

create or replace function public.business_overview_stats(
  target_business_id uuid,
  day_start timestamptz,
  day_end timestamptz,
  include_orders boolean,
  include_customers boolean,
  include_reservations boolean,
  include_reviews boolean,
  include_employees boolean,
  include_coupons boolean
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb := '{}'::jsonb;
  orders_today integer;
  revenue_today bigint;
  active_orders integer;
  customer_count integer;
  reservations_today integer;
  review_count integer;
  rating_sum integer;
  employee_count integer;
  coupon_count integer;
begin
  if target_business_id is null or day_start is null or day_end is null or day_end <= day_start then
    return null;
  end if;
  if not (public.is_business_member(target_business_id) or public.is_platform_admin()) then
    return null;
  end if;

  if include_orders then
    select
      count(*) filter (where menu_orders.status <> 'cancelled'),
      coalesce(sum(menu_orders.total_cents) filter (where menu_orders.status <> 'cancelled'), 0)
    into orders_today, revenue_today
    from public.menu_orders
    where menu_orders.business_id = target_business_id
      and menu_orders.created_at >= day_start
      and menu_orders.created_at < day_end;

    select count(*)
    into active_orders
    from public.menu_orders
    where menu_orders.business_id = target_business_id
      and menu_orders.status in ('pending', 'accepted', 'preparing', 'ready');

    result := result || jsonb_build_object(
      'ordersToday', orders_today,
      'revenueTodayCents', revenue_today,
      'activeOrders', active_orders
    );
  end if;

  if include_customers then
    select count(*)
    into customer_count
    from (
      select distinct menu_orders.customer_user_id
      from public.menu_orders
      where menu_orders.business_id = target_business_id
    ) customers;

    result := result || jsonb_build_object('customers', customer_count);
  end if;

  if include_reservations then
    select count(*)
    into reservations_today
    from public.menu_reservations
    where menu_reservations.business_id = target_business_id
      and menu_reservations.status in ('pending', 'confirmed')
      and menu_reservations.reserved_at >= day_start
      and menu_reservations.reserved_at < day_end;

    result := result || jsonb_build_object('reservationsToday', reservations_today);
  end if;

  if include_reviews then
    select count(*), coalesce(sum(menu_order_reviews.rating), 0)
    into review_count, rating_sum
    from public.menu_order_reviews
    where menu_order_reviews.business_id = target_business_id
      and menu_order_reviews.is_visible = true;

    result := result || jsonb_build_object(
      'reviewCount', review_count,
      'ratingSum', rating_sum
    );
  end if;

  if include_employees then
    select count(*)
    into employee_count
    from public.hr_employees
    where hr_employees.business_id = target_business_id
      and hr_employees.status = 'active';

    result := result || jsonb_build_object('employees', employee_count);
  end if;

  if include_coupons then
    select count(*)
    into coupon_count
    from public.business_coupons
    where business_coupons.business_id = target_business_id
      and business_coupons.is_active = true;

    result := result || jsonb_build_object('activeCoupons', coupon_count);
  end if;

  return result;
end;
$$;

create or replace function public.business_card_stats(target_business_ids uuid[])
returns table (
  business_id uuid,
  users bigint,
  scans bigint,
  categories bigint,
  products bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    businesses.id as business_id,
    (
      select count(*)
      from public.business_members
      where business_members.business_id = businesses.id
    ) as users,
    (
      select count(*)
      from public.analytics_events
      where analytics_events.business_id = businesses.id
        and analytics_events.event_name = 'menu_view'
    ) as scans,
    (
      select count(*)
      from public.menu_categories
      where menu_categories.business_id = businesses.id
    ) as categories,
    (
      select count(*)
      from public.menu_products
      where menu_products.business_id = businesses.id
    ) as products
  from public.businesses
  where businesses.id = any (target_business_ids)
    and (public.is_business_member(businesses.id) or public.is_platform_admin());
$$;

revoke all on function public.business_overview_stats(uuid, timestamptz, timestamptz, boolean, boolean, boolean, boolean, boolean, boolean) from public;
revoke all on function public.business_card_stats(uuid[]) from public;
grant execute on function public.business_overview_stats(uuid, timestamptz, timestamptz, boolean, boolean, boolean, boolean, boolean, boolean) to authenticated, service_role;
grant execute on function public.business_card_stats(uuid[]) to authenticated, service_role;
