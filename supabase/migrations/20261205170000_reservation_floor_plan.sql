-- Public floor-plan layout + reserved table ids for reservation picking.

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
  rotation_deg integer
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
    tables.rotation_deg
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
  'Active bookable tables with floor-plan layout for a published business.';

create or replace function public.published_reservation_floor_elements(target_business_id uuid)
returns table (
  id uuid,
  element_type text,
  label text,
  pos_x double precision,
  pos_y double precision,
  width double precision,
  height double precision,
  rotation_deg integer,
  sort_order integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    elements.id,
    elements.element_type,
    elements.label,
    elements.pos_x,
    elements.pos_y,
    elements.width,
    elements.height,
    elements.rotation_deg,
    elements.sort_order
  from public.restaurant_floor_elements as elements
  join public.businesses as businesses on businesses.id = elements.business_id
  join public.business_ordering_settings as settings on settings.business_id = elements.business_id
  where elements.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled
  order by elements.sort_order asc, elements.created_at asc;
$$;

revoke all on function public.published_reservation_floor_elements(uuid) from public;
grant execute on function public.published_reservation_floor_elements(uuid) to anon, authenticated;

comment on function public.published_reservation_floor_elements(uuid) is
  'Floor décor for the public reservation floor-plan view.';

create or replace function public.reserved_table_ids_at(
  target_business_id uuid,
  target_reserved_at timestamptz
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
    and reservations.reserved_at >= target_reserved_at - interval '2 hours'
    and reservations.reserved_at <= target_reserved_at + interval '2 hours'
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled;
$$;

revoke all on function public.reserved_table_ids_at(uuid, timestamptz) from public;
grant execute on function public.reserved_table_ids_at(uuid, timestamptz) to anon, authenticated;

comment on function public.reserved_table_ids_at(uuid, timestamptz) is
  'Table ids already reserved near the requested time (±2 hours).';
