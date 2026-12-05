-- Relax published ordering tables: keep working even when settings flags lag,
-- and tolerate missing area joins by coalescing to Main when needed.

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
    coalesce(areas.id, tables.area_id) as area_id,
    coalesce(areas.name, 'Main') as area_name,
    coalesce(areas.sort_order, 0) as area_sort_order,
    exists (
      select 1
      from public.menu_orders as orders
      where orders.table_id = tables.id
        and orders.business_id = tables.business_id
        and orders.status in ('pending', 'accepted', 'preparing', 'ready')
    ) as occupied
  from public.restaurant_tables as tables
  join public.businesses as businesses on businesses.id = tables.business_id
  left join public.restaurant_floor_areas as areas on areas.id = tables.area_id
  where tables.business_id = target_business_id
    and tables.is_active
    and businesses.status = 'active'
    and businesses.is_published
  order by coalesce(areas.sort_order, 0) asc, tables.sort_order asc, tables.label asc;
$$;

revoke all on function public.published_ordering_tables(uuid) from public;
grant execute on function public.published_ordering_tables(uuid) to anon, authenticated;

comment on function public.published_ordering_tables(uuid) is
  'Active floor tables for public dine-in checkout, including occupied status.';
