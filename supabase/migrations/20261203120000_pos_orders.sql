-- POS support: takeaway fulfillment + order source (online vs cashier).

alter table public.menu_orders
  drop constraint if exists menu_orders_fulfillment_values;

alter table public.menu_orders
  add constraint menu_orders_fulfillment_values
  check (fulfillment in ('delivery', 'dine_in', 'takeaway'));

alter table public.menu_orders
  drop constraint if exists menu_orders_dine_in_table;

alter table public.menu_orders
  drop constraint if exists menu_orders_delivery_address;

alter table public.menu_orders
  add constraint menu_orders_dine_in_table check (
    (fulfillment = 'dine_in' and table_number is not null and char_length(table_number) between 1 and 20)
    or (fulfillment in ('delivery', 'takeaway') and table_number is null)
  );

alter table public.menu_orders
  add constraint menu_orders_delivery_address check (
    (fulfillment = 'delivery' and delivery_address_snapshot is not null)
    or (fulfillment in ('dine_in', 'takeaway') and delivery_address_snapshot is null)
  );

alter table public.menu_orders
  add column if not exists order_source text not null default 'online';

alter table public.menu_orders
  drop constraint if exists menu_orders_order_source_values;

alter table public.menu_orders
  add constraint menu_orders_order_source_values
  check (order_source in ('online', 'pos'));

comment on column public.menu_orders.order_source is
  'online = customer menu order; pos = cashier-created walk-in order.';

create index if not exists menu_orders_business_source_created_idx
  on public.menu_orders (business_id, order_source, created_at desc);

-- Enable live board updates for cashiers and customer order tracking.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'menu_orders'
  ) then
    execute 'alter publication supabase_realtime add table public.menu_orders';
  end if;
end
$$;
