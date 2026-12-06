-- Expected delivery time shown on the public menu.

alter table public.business_ordering_settings
  add column if not exists delivery_eta_minutes integer;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_delivery_eta_range;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_delivery_eta_range check (
    delivery_eta_minutes is null
    or (delivery_eta_minutes >= 5 and delivery_eta_minutes <= 180)
  );

comment on column public.business_ordering_settings.delivery_eta_minutes is
  'Expected delivery time in minutes shown on the public menu.';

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
  delivery_eta_minutes integer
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
    settings.delivery_eta_minutes
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, delivery fees, and ETA for an active published business.';
