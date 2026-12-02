-- Cash menu ordering: settings, customer addresses, orders, and line items.

create table public.business_ordering_settings (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  ordering_enabled boolean not null default false,
  delivery_enabled boolean not null default true,
  dine_in_enabled boolean not null default true,
  delivery_fee_cents integer not null default 0
    constraint business_ordering_settings_delivery_fee_nonnegative check (delivery_fee_cents >= 0),
  free_delivery_min_cents integer
    constraint business_ordering_settings_free_min_positive check (
      free_delivery_min_cents is null or free_delivery_min_cents > 0
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_ordering_settings_mode_available check (
    not ordering_enabled
    or delivery_enabled
    or dine_in_enabled
  )
);

create trigger tr_business_ordering_settings_set_updated_at
  before update on public.business_ordering_settings
  for each row execute function public.set_updated_at();

comment on table public.business_ordering_settings is
  'Per-business online ordering flags and delivery fee rules. Prices are minor units.';

create table public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null,
  line1 text not null,
  notes text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_addresses_label_length check (char_length(label) between 1 and 40),
  constraint customer_addresses_line1_length check (char_length(line1) between 3 and 300),
  constraint customer_addresses_notes_length check (notes is null or char_length(notes) <= 300)
);

create unique index customer_addresses_one_default_idx
  on public.customer_addresses (user_id)
  where is_default;

create index customer_addresses_user_id_idx on public.customer_addresses (user_id);

create trigger tr_customer_addresses_set_updated_at
  before update on public.customer_addresses
  for each row execute function public.set_updated_at();

comment on table public.customer_addresses is
  'Saved delivery addresses for authenticated customers.';

create table public.menu_orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_user_id uuid not null references public.profiles (id) on delete restrict,
  public_code text not null,
  fulfillment text not null,
  status text not null default 'pending',
  payment_method text not null default 'cash',
  table_number text,
  delivery_address_snapshot jsonb,
  currency text not null,
  subtotal_cents integer not null,
  delivery_fee_cents integer not null default 0,
  total_cents integer not null,
  customer_note text,
  customer_name text,
  customer_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_orders_fulfillment_values check (fulfillment in ('delivery', 'dine_in')),
  constraint menu_orders_status_values check (
    status in ('pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled')
  ),
  constraint menu_orders_payment_cash check (payment_method = 'cash'),
  constraint menu_orders_public_code_format check (public_code ~ '^[A-Z0-9]{4,12}$'),
  constraint menu_orders_currency_format check (currency ~ '^[A-Z]{3}$'),
  constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents
  ),
  constraint menu_orders_dine_in_table check (
    (fulfillment = 'dine_in' and table_number is not null and char_length(table_number) between 1 and 20)
    or (fulfillment = 'delivery' and table_number is null)
  ),
  constraint menu_orders_delivery_address check (
    (fulfillment = 'delivery' and delivery_address_snapshot is not null)
    or (fulfillment = 'dine_in' and delivery_address_snapshot is null)
  ),
  constraint menu_orders_note_length check (customer_note is null or char_length(customer_note) <= 500),
  constraint menu_orders_customer_name_length check (customer_name is null or char_length(customer_name) between 1 and 120),
  constraint menu_orders_customer_email_length check (customer_email is null or char_length(customer_email) <= 320)
);

create unique index menu_orders_business_public_code_idx
  on public.menu_orders (business_id, public_code);

create index menu_orders_business_created_idx
  on public.menu_orders (business_id, created_at desc);

create index menu_orders_customer_created_idx
  on public.menu_orders (customer_user_id, created_at desc);

create index menu_orders_business_status_idx
  on public.menu_orders (business_id, status, created_at desc);

create trigger tr_menu_orders_set_updated_at
  before update on public.menu_orders
  for each row execute function public.set_updated_at();

comment on table public.menu_orders is
  'Customer food orders placed from the public menu. Cash payment only in v1.';

create table public.menu_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.menu_orders (id) on delete cascade,
  product_id uuid,
  name text not null,
  name_ar text,
  unit_price_cents integer not null,
  quantity integer not null,
  options_snapshot jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  constraint menu_order_items_name_length check (char_length(name) between 1 and 200),
  constraint menu_order_items_name_ar_length check (name_ar is null or char_length(name_ar) between 1 and 200),
  constraint menu_order_items_unit_price_nonnegative check (unit_price_cents >= 0),
  constraint menu_order_items_quantity_positive check (quantity >= 1 and quantity <= 99),
  constraint menu_order_items_sort_order_nonnegative check (sort_order >= 0),
  constraint menu_order_items_options_object check (jsonb_typeof(options_snapshot) = 'object')
);

create index menu_order_items_order_id_idx on public.menu_order_items (order_id, sort_order);

comment on table public.menu_order_items is
  'Line items for menu_orders with price/name snapshots at placement time.';

-- Seed defaults for existing businesses.
insert into public.business_ordering_settings (business_id)
select id from public.businesses
on conflict (business_id) do nothing;

create or replace function public.ensure_business_ordering_settings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.business_ordering_settings (business_id)
  values (new.id)
  on conflict (business_id) do nothing;
  return new;
end;
$$;

create trigger tr_businesses_ordering_settings
  after insert on public.businesses
  for each row execute function public.ensure_business_ordering_settings();

create or replace function public.customer_addresses_clear_other_defaults()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_default then
    update public.customer_addresses
    set is_default = false
    where user_id = new.user_id
      and id is distinct from new.id
      and is_default;
  end if;
  return new;
end;
$$;

create trigger tr_customer_addresses_one_default
  before insert or update of is_default on public.customer_addresses
  for each row
  when (new.is_default)
  execute function public.customer_addresses_clear_other_defaults();

-- RLS
alter table public.business_ordering_settings enable row level security;
alter table public.business_ordering_settings force row level security;
alter table public.customer_addresses enable row level security;
alter table public.customer_addresses force row level security;
alter table public.menu_orders enable row level security;
alter table public.menu_orders force row level security;
alter table public.menu_order_items enable row level security;
alter table public.menu_order_items force row level security;

create policy business_ordering_settings_select
  on public.business_ordering_settings
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy business_ordering_settings_update
  on public.business_ordering_settings
  for update
  to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy customer_addresses_select
  on public.customer_addresses
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_platform_admin());

create policy customer_addresses_insert
  on public.customer_addresses
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy customer_addresses_update
  on public.customer_addresses
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy customer_addresses_delete
  on public.customer_addresses
  for delete
  to authenticated
  using (user_id = auth.uid());

create policy menu_orders_select
  on public.menu_orders
  for select
  to authenticated
  using (
    customer_user_id = auth.uid()
    or public.is_business_member(business_id)
    or public.is_platform_admin()
  );

create policy menu_orders_insert
  on public.menu_orders
  for insert
  to authenticated
  with check (
    customer_user_id = auth.uid()
    and exists (
      select 1
      from public.business_ordering_settings as settings
      join public.businesses as businesses on businesses.id = settings.business_id
      where settings.business_id = menu_orders.business_id
        and settings.ordering_enabled
        and businesses.status = 'active'
        and businesses.is_published
        and (
          (menu_orders.fulfillment = 'delivery' and settings.delivery_enabled)
          or (menu_orders.fulfillment = 'dine_in' and settings.dine_in_enabled)
        )
    )
  );

create policy menu_orders_update
  on public.menu_orders
  for update
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    or public.is_platform_admin()
  )
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    or public.is_platform_admin()
  );

create policy menu_order_items_select
  on public.menu_order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.menu_orders as orders
      where orders.id = menu_order_items.order_id
        and (
          orders.customer_user_id = auth.uid()
          or public.is_business_member(orders.business_id)
          or public.is_platform_admin()
        )
    )
  );

create policy menu_order_items_insert
  on public.menu_order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.menu_orders as orders
      where orders.id = menu_order_items.order_id
        and orders.customer_user_id = auth.uid()
    )
  );

revoke all on table public.business_ordering_settings from public, anon, authenticated;
revoke all on table public.customer_addresses from public, anon, authenticated;
revoke all on table public.menu_orders from public, anon, authenticated;
revoke all on table public.menu_order_items from public, anon, authenticated;

grant select, update on table public.business_ordering_settings to authenticated;
grant select, insert, update, delete on table public.customer_addresses to authenticated;
grant select, insert, update on table public.menu_orders to authenticated;
grant select, insert on table public.menu_order_items to authenticated;

grant all on table public.business_ordering_settings to service_role;
grant all on table public.customer_addresses to service_role;
grant all on table public.menu_orders to service_role;
grant all on table public.menu_order_items to service_role;

-- Public ordering settings via published_business projection helper.
create or replace function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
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
  'Public ordering flags and delivery fees for an active published business.';
