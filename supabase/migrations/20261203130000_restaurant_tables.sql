-- Shared restaurant tables + decorative floor elements for floor-plan designer / POS.

create table public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  label text not null,
  seats integer not null default 4,
  shape text not null default 'rectangle',
  pos_x double precision not null default 80,
  pos_y double precision not null default 80,
  width double precision not null default 96,
  height double precision not null default 96,
  rotation_deg integer not null default 0,
  is_active boolean not null default true,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint restaurant_tables_label_length check (char_length(label) between 1 and 20),
  constraint restaurant_tables_seats_range check (seats between 1 and 50),
  constraint restaurant_tables_shape_values check (shape in ('round', 'square', 'rectangle')),
  constraint restaurant_tables_size_positive check (width >= 48 and height >= 48 and width <= 320 and height <= 320),
  constraint restaurant_tables_rotation_range check (rotation_deg >= 0 and rotation_deg < 360),
  constraint restaurant_tables_notes_length check (notes is null or char_length(notes) <= 300),
  constraint restaurant_tables_sort_order_nonnegative check (sort_order >= 0)
);

create unique index restaurant_tables_business_label_uidx
  on public.restaurant_tables (business_id, lower(label));

create index restaurant_tables_business_active_idx
  on public.restaurant_tables (business_id, is_active, sort_order);

create trigger tr_restaurant_tables_set_updated_at
  before update on public.restaurant_tables
  for each row execute function public.set_updated_at();

comment on table public.restaurant_tables is
  'Physical dining tables for a business. Shared by floor-plan designer and cashier POS.';

create table public.restaurant_floor_elements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  element_type text not null,
  label text,
  pos_x double precision not null default 40,
  pos_y double precision not null default 40,
  width double precision not null default 80,
  height double precision not null default 40,
  rotation_deg integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint restaurant_floor_elements_type_values check (
    element_type in ('area', 'wall', 'plant', 'divider', 'entrance', 'counter', 'text')
  ),
  constraint restaurant_floor_elements_label_length check (label is null or char_length(label) between 1 and 40),
  constraint restaurant_floor_elements_size_positive check (width >= 16 and height >= 16 and width <= 800 and height <= 800),
  constraint restaurant_floor_elements_rotation_range check (rotation_deg >= 0 and rotation_deg < 360),
  constraint restaurant_floor_elements_sort_order_nonnegative check (sort_order >= 0)
);

create index restaurant_floor_elements_business_idx
  on public.restaurant_floor_elements (business_id, sort_order);

create trigger tr_restaurant_floor_elements_set_updated_at
  before update on public.restaurant_floor_elements
  for each row execute function public.set_updated_at();

comment on table public.restaurant_floor_elements is
  'Decorative floor-plan objects (not orderable tables).';

alter table public.menu_orders
  add column if not exists table_id uuid references public.restaurant_tables (id) on delete set null;

create index if not exists menu_orders_table_id_idx
  on public.menu_orders (table_id)
  where table_id is not null;

comment on column public.menu_orders.table_id is
  'Optional FK to restaurant_tables. table_number remains a historical snapshot label.';

alter table public.restaurant_tables enable row level security;
alter table public.restaurant_tables force row level security;
alter table public.restaurant_floor_elements enable row level security;
alter table public.restaurant_floor_elements force row level security;

create policy restaurant_tables_select_member
  on public.restaurant_tables
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy restaurant_tables_insert_member
  on public.restaurant_tables
  for insert
  to authenticated
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor']::text[])
    or public.is_platform_admin()
  );

create policy restaurant_tables_update_member
  on public.restaurant_tables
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

create policy restaurant_tables_delete_member
  on public.restaurant_tables
  for delete
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  );

create policy restaurant_floor_elements_select_member
  on public.restaurant_floor_elements
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy restaurant_floor_elements_insert_member
  on public.restaurant_floor_elements
  for insert
  to authenticated
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor']::text[])
    or public.is_platform_admin()
  );

create policy restaurant_floor_elements_update_member
  on public.restaurant_floor_elements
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

create policy restaurant_floor_elements_delete_member
  on public.restaurant_floor_elements
  for delete
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  );

revoke all on table public.restaurant_tables from public, anon, authenticated;
revoke all on table public.restaurant_floor_elements from public, anon, authenticated;
grant select, insert, update, delete on table public.restaurant_tables to authenticated;
grant select, insert, update, delete on table public.restaurant_floor_elements to authenticated;
grant all on table public.restaurant_tables to service_role;
grant all on table public.restaurant_floor_elements to service_role;
