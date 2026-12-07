drop function if exists public.refund_order_loyalty_points(uuid);
drop function if exists public.award_order_loyalty_points(uuid);
drop function if exists public.adjust_loyalty_balance(uuid, uuid, integer);
drop function if exists public.get_loyalty_balance(uuid, uuid);

drop table if exists public.customer_loyalty_balances;

alter table public.menu_orders drop column if exists points_awarded;
alter table public.menu_orders drop column if exists points_discount_cents;
alter table public.menu_orders drop column if exists points_redeemed;
alter table public.menu_orders drop column if exists points_earned;

alter table public.menu_products drop constraint if exists menu_products_points_earn_check;
alter table public.menu_products drop column if exists points_earn;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_earn_per_currency_check;
alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_per_currency_check;
alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_earn_mode_check;
alter table public.business_ordering_settings drop column if exists points_earn_per_currency;
alter table public.business_ordering_settings drop column if exists points_per_currency;
alter table public.business_ordering_settings drop column if exists points_earn_mode;
alter table public.business_ordering_settings drop column if exists points_enabled;

drop function if exists public.published_ordering_settings(uuid);

create function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
  reservation_enabled boolean,
  reservation_max_duration_minutes integer,
  delivery_fee_cents integer,
  free_delivery_min_cents integer,
  delivery_eta_minutes integer,
  show_ratings boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    settings.ordering_enabled,
    settings.delivery_enabled,
    settings.dine_in_enabled,
    settings.reservation_enabled,
    settings.reservation_max_duration_minutes,
    settings.delivery_fee_cents,
    settings.free_delivery_min_cents,
    settings.delivery_eta_minutes,
    settings.show_ratings
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;
