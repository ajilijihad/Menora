-- Let customers pick a physical table when reserving.

alter table public.menu_reservations
  add column if not exists table_id uuid references public.restaurant_tables (id) on delete set null;

alter table public.menu_reservations
  add column if not exists table_label text;

alter table public.menu_reservations
  drop constraint if exists menu_reservations_table_label_length;

alter table public.menu_reservations
  add constraint menu_reservations_table_label_length
  check (table_label is null or char_length(table_label) between 1 and 20);

create index if not exists menu_reservations_table_reserved_idx
  on public.menu_reservations (table_id, reserved_at)
  where table_id is not null
    and status in ('pending', 'confirmed');

comment on column public.menu_reservations.table_id is
  'Physical table chosen by the customer when placing a reservation.';

comment on column public.menu_reservations.table_label is
  'Snapshot of the table label at booking time.';

create or replace function public.published_reservation_tables(target_business_id uuid)
returns table (
  id uuid,
  label text,
  seats integer,
  shape text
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
    tables.shape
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

comment on function public.published_reservation_tables(uuid) is
  'Active tables available for public menu reservations on a published business.';

create or replace function public.reservation_table_ready(
  target_table_id uuid,
  target_business_id uuid,
  target_party_size integer,
  target_reserved_at timestamptz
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
  conflict_id uuid;
begin
  if target_party_size is null or target_party_size < 1 or target_party_size > 30 then
    return query select false, null::text;
    return;
  end if;

  select tables.label, tables.seats
    into found_label, found_seats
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

  select reservations.id
    into conflict_id
  from public.menu_reservations as reservations
  where reservations.table_id = target_table_id
    and reservations.status in ('pending', 'confirmed')
    and reservations.reserved_at >= target_reserved_at - interval '2 hours'
    and reservations.reserved_at <= target_reserved_at + interval '2 hours'
  limit 1;

  if conflict_id is not null then
    return query select false, found_label;
    return;
  end if;

  return query select true, found_label;
end;
$$;

revoke all on function public.reservation_table_ready(uuid, uuid, integer, timestamptz) from public;
grant execute on function public.reservation_table_ready(uuid, uuid, integer, timestamptz) to authenticated;

comment on function public.reservation_table_ready(uuid, uuid, integer, timestamptz) is
  'Checks that a published active table fits the party and has no overlapping reservation.';
