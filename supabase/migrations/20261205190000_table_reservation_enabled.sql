-- Per-table reservation toggle + keep public RPCs in sync.

alter table public.restaurant_tables
  add column if not exists reservation_enabled boolean not null default true;

comment on column public.restaurant_tables.reservation_enabled is
  'When false, this table cannot be booked from the public menu.';

drop function if exists public.published_reservation_tables(uuid);

create function public.published_reservation_tables(target_business_id uuid)
returns table (
  id uuid,
  label text,
  seats integer,
  shape text,
  pos_x double precision,
  pos_y double precision,
  width double precision,
  height double precision,
  rotation_deg integer,
  reservation_enabled boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    tables.id,
    tables.label,
    tables.seats,
    tables.shape,
    tables.pos_x,
    tables.pos_y,
    tables.width,
    tables.height,
    tables.rotation_deg,
    tables.reservation_enabled
  from public.restaurant_tables as tables
  join public.businesses as businesses on businesses.id = tables.business_id
  join public.business_ordering_settings as settings on settings.business_id = tables.business_id
  where tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled
  order by tables.sort_order asc, tables.label asc;
$$;

revoke all on function public.published_reservation_tables(uuid) from public;
grant execute on function public.published_reservation_tables(uuid) to anon, authenticated;

drop function if exists public.reservation_table_ready(uuid, uuid, integer, timestamptz, integer);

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
  table_reservable boolean;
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

  select
    tables.label,
    tables.seats,
    settings.reservation_max_duration_minutes,
    tables.reservation_enabled
    into found_label, found_seats, max_duration, table_reservable
  from public.restaurant_tables as tables
  join public.businesses as businesses on businesses.id = tables.business_id
  join public.business_ordering_settings as settings on settings.business_id = tables.business_id
  where tables.id = target_table_id
    and tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled;

  if found_label is null or found_seats < target_party_size or table_reservable is not true then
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
