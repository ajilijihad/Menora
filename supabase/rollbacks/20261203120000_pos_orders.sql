drop index if exists public.menu_orders_business_source_created_idx;

alter table public.menu_orders
  drop constraint if exists menu_orders_order_source_values;

alter table public.menu_orders
  drop column if exists order_source;

alter table public.menu_orders
  drop constraint if exists menu_orders_delivery_address;

alter table public.menu_orders
  drop constraint if exists menu_orders_dine_in_table;

alter table public.menu_orders
  drop constraint if exists menu_orders_fulfillment_values;

-- Restore prior constraints (delivery + dine_in only). Rows with takeaway must be cleared first.
delete from public.menu_orders where fulfillment = 'takeaway';

alter table public.menu_orders
  add constraint menu_orders_fulfillment_values
  check (fulfillment in ('delivery', 'dine_in'));

alter table public.menu_orders
  add constraint menu_orders_dine_in_table check (
    (fulfillment = 'dine_in' and table_number is not null and char_length(table_number) between 1 and 20)
    or (fulfillment = 'delivery' and table_number is null)
  );

alter table public.menu_orders
  add constraint menu_orders_delivery_address check (
    (fulfillment = 'delivery' and delivery_address_snapshot is not null)
    or (fulfillment = 'dine_in' and delivery_address_snapshot is null)
  );
