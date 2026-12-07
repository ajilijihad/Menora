drop function if exists public.published_business_taxes(uuid);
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
  show_ratings boolean,
  points_enabled boolean,
  points_earn_mode text,
  points_per_currency integer,
  points_earn_per_currency integer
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
    settings.show_ratings,
    settings.points_enabled,
    settings.points_earn_mode,
    settings.points_per_currency,
    settings.points_earn_per_currency
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

-- Restore the pre-TVA money constraint. Orders that carried TVA/tax would violate it,
-- so fold those amounts into the subtotal before dropping the columns.
alter table public.menu_orders
  drop constraint if exists menu_orders_money_nonnegative;

update public.menu_orders
set subtotal_cents = subtotal_cents + tva_cents + tax_cents
where tva_cents > 0 or tax_cents > 0;

alter table public.menu_orders drop column if exists tax_snapshot;
alter table public.menu_orders drop column if exists tax_cents;
alter table public.menu_orders drop column if exists tva_cents;

alter table public.menu_orders
  add constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and discount_cents >= 0
    and discount_cents <= subtotal_cents
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents - discount_cents
  );

drop table if exists public.business_taxes;

alter table public.menu_products drop column if exists price_includes_tva;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_tva_rate_percent_check;
alter table public.business_ordering_settings drop column if exists tva_rate_percent;
alter table public.business_ordering_settings drop column if exists tva_enabled;
