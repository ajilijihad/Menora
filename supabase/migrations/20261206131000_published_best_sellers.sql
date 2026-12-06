-- Top-selling products for public menu badges (excludes cancelled orders).

create or replace function public.published_best_sellers(target_business_id uuid)
returns table (
  product_id uuid,
  sold_quantity bigint,
  rank integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with sales as (
    select
      items.product_id,
      sum(items.quantity)::bigint as sold_quantity
    from public.menu_order_items as items
    join public.menu_orders as orders on orders.id = items.order_id
    join public.businesses as businesses on businesses.id = orders.business_id
    where orders.business_id = target_business_id
      and orders.status <> 'cancelled'
      and items.product_id is not null
      and businesses.status = 'active'
      and businesses.is_published
    group by items.product_id
  )
  select
    sales.product_id,
    sales.sold_quantity,
    row_number() over (order by sales.sold_quantity desc, sales.product_id)::integer as rank
  from sales
  order by sales.sold_quantity desc, sales.product_id
  limit 5;
$$;

revoke all on function public.published_best_sellers(uuid) from public;
grant execute on function public.published_best_sellers(uuid) to anon, authenticated;

comment on function public.published_best_sellers(uuid) is
  'Top 5 products by quantity sold for an active published business (non-cancelled orders).';

create index if not exists menu_order_items_product_id_idx
  on public.menu_order_items (product_id)
  where product_id is not null;
