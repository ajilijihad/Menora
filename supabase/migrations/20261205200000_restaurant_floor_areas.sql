-- Multiple floor-plan areas per business (indoor, outdoor, floor 2, …).

create table public.restaurant_floor_areas (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint restaurant_floor_areas_name_length check (char_length(name) between 1 and 40),
  constraint restaurant_floor_areas_sort_order_nonnegative check (sort_order >= 0)
);

create unique index restaurant_floor_areas_business_name_uidx
  on public.restaurant_floor_areas (business_id, lower(name));

create index restaurant_floor_areas_business_sort_idx
  on public.restaurant_floor_areas (business_id, sort_order);

create trigger tr_restaurant_floor_areas_set_updated_at
  before update on public.restaurant_floor_areas
  for each row execute function public.set_updated_at();

comment on table public.restaurant_floor_areas is
  'Named floor-plan areas for a business (e.g. Main, Outdoor, Floor 2).';

-- Backfill one default area for every business that already has layout rows,
-- plus every active business so new editors have a starting area.
insert into public.restaurant_floor_areas (business_id, name, sort_order)
select distinct businesses.id, 'Main', 0
from public.businesses as businesses
where (
  exists (
    select 1 from public.restaurant_tables as tables where tables.business_id = businesses.id
  )
  or exists (
    select 1 from public.restaurant_floor_elements as elements where elements.business_id = businesses.id
  )
  or businesses.status = 'active'
)
and not exists (
  select 1
  from public.restaurant_floor_areas as areas
  where areas.business_id = businesses.id
    and lower(areas.name) = lower('Main')
);

alter table public.restaurant_tables
  add column if not exists area_id uuid references public.restaurant_floor_areas (id) on delete restrict;

alter table public.restaurant_floor_elements
  add column if not exists area_id uuid references public.restaurant_floor_areas (id) on delete restrict;

update public.restaurant_tables as tables
set area_id = areas.id
from public.restaurant_floor_areas as areas
where areas.business_id = tables.business_id
  and areas.name = 'Main'
  and tables.area_id is null;

update public.restaurant_floor_elements as elements
set area_id = areas.id
from public.restaurant_floor_areas as areas
where areas.business_id = elements.business_id
  and areas.name = 'Main'
  and elements.area_id is null;

-- Any leftover rows (business without Main) get a dedicated area.
insert into public.restaurant_floor_areas (business_id, name, sort_order)
select distinct tables.business_id, 'Main', 0
from public.restaurant_tables as tables
where tables.area_id is null
  and not exists (
    select 1
    from public.restaurant_floor_areas as areas
    where areas.business_id = tables.business_id
      and lower(areas.name) = lower('Main')
  );

insert into public.restaurant_floor_areas (business_id, name, sort_order)
select distinct elements.business_id, 'Main', 0
from public.restaurant_floor_elements as elements
where elements.area_id is null
  and not exists (
    select 1
    from public.restaurant_floor_areas as areas
    where areas.business_id = elements.business_id
      and lower(areas.name) = lower('Main')
  );

update public.restaurant_tables as tables
set area_id = areas.id
from public.restaurant_floor_areas as areas
where areas.business_id = tables.business_id
  and tables.area_id is null;

update public.restaurant_floor_elements as elements
set area_id = areas.id
from public.restaurant_floor_areas as areas
where areas.business_id = elements.business_id
  and elements.area_id is null;

alter table public.restaurant_tables
  alter column area_id set not null;

alter table public.restaurant_floor_elements
  alter column area_id set not null;

drop index if exists public.restaurant_tables_business_label_uidx;

create unique index restaurant_tables_business_area_label_uidx
  on public.restaurant_tables (business_id, area_id, lower(label));

create index restaurant_tables_area_idx
  on public.restaurant_tables (business_id, area_id, sort_order);

create index restaurant_floor_elements_area_idx
  on public.restaurant_floor_elements (business_id, area_id, sort_order);

comment on column public.restaurant_tables.area_id is
  'Floor-plan area this table belongs to.';

comment on column public.restaurant_floor_elements.area_id is
  'Floor-plan area this décor element belongs to.';

alter table public.restaurant_floor_areas enable row level security;
alter table public.restaurant_floor_areas force row level security;

create policy restaurant_floor_areas_select_member
  on public.restaurant_floor_areas
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy restaurant_floor_areas_insert_member
  on public.restaurant_floor_areas
  for insert
  to authenticated
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor']::text[])
    or public.is_platform_admin()
  );

create policy restaurant_floor_areas_update_member
  on public.restaurant_floor_areas
  for update
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager', 'editor']::text[])
    or public.is_platform_admin()
  )
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor']::text[])
    or public.is_platform_admin()
  );

create policy restaurant_floor_areas_delete_member
  on public.restaurant_floor_areas
  for delete
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  );

revoke all on table public.restaurant_floor_areas from public, anon, authenticated;
grant select, insert, update, delete on table public.restaurant_floor_areas to authenticated;
grant all on table public.restaurant_floor_areas to service_role;

-- Public RPCs include area identity for multi-area reservation maps.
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
  reservation_enabled boolean,
  area_id uuid,
  area_name text,
  area_sort_order integer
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
    tables.reservation_enabled,
    areas.id,
    areas.name,
    areas.sort_order
  from public.restaurant_tables as tables
  join public.restaurant_floor_areas as areas on areas.id = tables.area_id
  join public.businesses as businesses on businesses.id = tables.business_id
  join public.business_ordering_settings as settings on settings.business_id = tables.business_id
  where tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled
  order by areas.sort_order asc, tables.sort_order asc, tables.label asc;
$$;

revoke all on function public.published_reservation_tables(uuid) from public;
grant execute on function public.published_reservation_tables(uuid) to anon, authenticated;

drop function if exists public.published_reservation_floor_elements(uuid);

create function public.published_reservation_floor_elements(target_business_id uuid)
returns table (
  id uuid,
  element_type text,
  label text,
  pos_x double precision,
  pos_y double precision,
  width double precision,
  height double precision,
  rotation_deg integer,
  sort_order integer,
  area_id uuid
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
    elements.sort_order,
    elements.area_id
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

create or replace function public.published_reservation_areas(target_business_id uuid)
returns table (
  id uuid,
  name text,
  sort_order integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    areas.id,
    areas.name,
    areas.sort_order
  from public.restaurant_floor_areas as areas
  join public.businesses as businesses on businesses.id = areas.business_id
  join public.business_ordering_settings as settings on settings.business_id = areas.business_id
  where areas.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published
    and settings.reservation_enabled
    and exists (
      select 1
      from public.restaurant_tables as tables
      where tables.area_id = areas.id
        and tables.is_active
        and tables.reservation_enabled
    )
  order by areas.sort_order asc, areas.name asc;
$$;

revoke all on function public.published_reservation_areas(uuid) from public;
grant execute on function public.published_reservation_areas(uuid) to anon, authenticated;
