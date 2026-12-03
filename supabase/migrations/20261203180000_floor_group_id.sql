-- Persistent grouping for floor-plan tables and decorative elements.

alter table public.restaurant_tables
  add column if not exists group_id uuid;

alter table public.restaurant_floor_elements
  add column if not exists group_id uuid;

create index if not exists restaurant_tables_group_id_idx
  on public.restaurant_tables (business_id, group_id)
  where group_id is not null;

create index if not exists restaurant_floor_elements_group_id_idx
  on public.restaurant_floor_elements (business_id, group_id)
  where group_id is not null;

comment on column public.restaurant_tables.group_id is
  'Optional shared group id so multiple tables/elements move and select together.';

comment on column public.restaurant_floor_elements.group_id is
  'Optional shared group id so multiple tables/elements move and select together.';
