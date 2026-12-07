-- Business-wide flag: product list prices already include TVA.

alter table public.business_ordering_settings
  add column if not exists prices_include_tva boolean not null default false;

comment on column public.business_ordering_settings.prices_include_tva is
  'When true, stored product prices already include TVA so no TVA is added on orders.';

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
  points_earn_per_currency integer,
  tva_enabled boolean,
  tva_rate_percent integer,
  prices_include_tva boolean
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
    settings.points_earn_per_currency,
    settings.tva_enabled,
    settings.tva_rate_percent,
    settings.prices_include_tva
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, fees, ratings, loyalty points, and TVA settings for a published business.';
