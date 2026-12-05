-- Reservation stay duration + restaurant max duration setting.

alter table public.business_ordering_settings
  add column if not exists reservation_max_duration_minutes integer not null default 180;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_reservation_max_duration_range;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_reservation_max_duration_range
  check (reservation_max_duration_minutes between 30 and 480);

comment on column public.business_ordering_settings.reservation_max_duration_minutes is
  'Maximum minutes a customer can reserve a table for.';

alter table public.menu_reservations
  add column if not exists duration_minutes integer not null default 120;

alter table public.menu_reservations
  drop constraint if exists menu_reservations_duration_range;

alter table public.menu_reservations
  add constraint menu_reservations_duration_range
  check (duration_minutes between 30 and 480);

comment on column public.menu_reservations.duration_minutes is
  'How long the guest plans to stay, in minutes.';

drop function if exists public.published_ordering_settings(uuid);

create function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
  reservation_enabled boolean,
  reservation_max_duration_minutes integer,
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
    settings.reservation_max_duration_minutes,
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

drop function if exists public.reserved_table_ids_at(uuid, timestamptz);

create function public.reserved_table_ids_at(
  target_business_id uuid,
  target_reserved_at timestamptz,
  target_duration_minutes integer default 120
)
returns table (table_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct reservations.table_id
  from public.menu_reservations as reservations
  join public.businesses as businesses on businesses.id = reservations.business_id
  join public.business_ordering_settings as settings on settings.business_id = reservations.business_id
  where reservations.business_id = target_business_id
    and reservations.table_id is not null
    and reservations.status in ('pending', 'confirmed')
    and target_duration_minutes between 30 and 480
    and reservations.reserved_at < target_reserved_at + make_interval(mins => target_duration_minutes)
    and reservations.reserved_at + make_interval(mins => reservations.duration_minutes) > target_reserved_at
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled;
$$;

revoke all on function public.reserved_table_ids_at(uuid, timestamptz, integer) from public;
grant execute on function public.reserved_table_ids_at(uuid, timestamptz, integer) to anon, authenticated;

drop function if exists public.reservation_table_ready(uuid, uuid, integer, timestamptz);

create function public.reservation_table_ready(
  target_table_id uuid,
  target_business_id uuid,
  target_party_size integer,
  target_reserved_at timestamptz,
  target_duration_minutes integer default 120
)
returns table (
  ok boolean,
  table_label text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  found_label text;
  found_seats integer;
  max_duration integer;
  conflict_id uuid;
begin
  if target_party_size is null or target_party_size < 1 or target_party_size > 30 then
    return query select false, null::text;
    return;
  end if;

  if target_duration_minutes is null or target_duration_minutes < 30 or target_duration_minutes > 480 then
    return query select false, null::text;
    return;
  end if;

  select tables.label, tables.seats, settings.reservation_max_duration_minutes
    into found_label, found_seats, max_duration
  from public.restaurant_tables as tables
  join public.businesses as businesses on businesses.id = tables.business_id
  join public.business_ordering_settings as settings on settings.business_id = tables.business_id
  where tables.id = target_table_id
    and tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled;

  if found_label is null or found_seats < target_party_size then
    return query select false, null::text;
    return;
  end if;

  if target_duration_minutes > max_duration then
    return query select false, found_label;
    return;
  end if;

  select reservations.id
    into conflict_id
  from public.menu_reservations as reservations
  where reservations.table_id = target_table_id
    and reservations.status in ('pending', 'confirmed')
    and reservations.reserved_at < target_reserved_at + make_interval(mins => target_duration_minutes)
    and reservations.reserved_at + make_interval(mins => reservations.duration_minutes) > target_reserved_at
  limit 1;

  if conflict_id is not null then
    return query select false, found_label;
    return;
  end if;

  return query select true, found_label;
end;
$$;

revoke all on function public.reservation_table_ready(uuid, uuid, integer, timestamptz, integer) from public;
grant execute on function public.reservation_table_ready(uuid, uuid, integer, timestamptz, integer) to authenticated;
