-- Optional table-reservation flag for public menu gate.

alter table public.business_ordering_settings
  add column if not exists reservation_enabled boolean not null default false;

comment on column public.business_ordering_settings.reservation_enabled is
  'When true, public menu gate allows customers to reserve a table (call restaurant).';

drop function if exists public.published_ordering_settings(uuid);

create function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
  reservation_enabled boolean,
  delivery_fee_cents integer,
  free_delivery_min_cents integer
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
    settings.delivery_fee_cents,
    settings.free_delivery_min_cents
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, reservation flag, and delivery fees for an active published business.';
