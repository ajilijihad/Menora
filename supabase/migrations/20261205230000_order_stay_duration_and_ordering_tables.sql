-- Dine-in stay duration on orders + public active tables for menu checkout.

alter table public.menu_orders
  add column if not exists stay_duration_minutes integer;

alter table public.menu_orders
  drop constraint if exists menu_orders_stay_duration_range;

alter table public.menu_orders
  add constraint menu_orders_stay_duration_range
  check (
    stay_duration_minutes is null
    or stay_duration_minutes between 30 and 480
  );

comment on column public.menu_orders.stay_duration_minutes is
  'How long the guest plans to stay for a dine-in order (minutes).';

drop function if exists public.published_ordering_tables(uuid);

create function public.published_ordering_tables(target_business_id uuid)
returns table (
  id uuid,
  label text,
  seats integer,
  area_id uuid,
  area_name text,
  area_sort_order integer,
  occupied boolean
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
    areas.id,
    areas.name,
    areas.sort_order,
    exists (
      select 1
      from public.menu_orders as orders
      where orders.table_id = tables.id
        and orders.business_id = tables.business_id
        and orders.status in ('pending', 'accepted', 'preparing', 'ready')
    ) as occupied
  from public.restaurant_tables as tables
  join public.restaurant_floor_areas as areas on areas.id = tables.area_id
  join public.businesses as businesses on businesses.id = tables.business_id
  join public.business_ordering_settings as settings on settings.business_id = tables.business_id
  where tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
    and settings.ordering_enabled
    and settings.dine_in_enabled
  order by areas.sort_order asc, tables.sort_order asc, tables.label asc;
$$;

revoke all on function public.published_ordering_tables(uuid) from public;
grant execute on function public.published_ordering_tables(uuid) to anon, authenticated;

comment on function public.published_ordering_tables(uuid) is
  'Active floor tables for public dine-in checkout, including occupied status.';
