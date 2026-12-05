drop function if exists public.published_ordering_tables(uuid);

alter table public.menu_orders
  drop constraint if exists menu_orders_stay_duration_range;

alter table public.menu_orders
  drop column if exists stay_duration_minutes;
