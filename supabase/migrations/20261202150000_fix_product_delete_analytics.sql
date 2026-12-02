-- Deleting a product SET NULLs analytics_events.menu_product_id.
-- That collides with analytics_events_hour_dedupe_idx when another row already
-- uses the null sentinel for the same visitor/hour. Clear product analytics first.

create or replace function public.clear_product_analytics_on_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.analytics_events
  where menu_product_id = old.id;
  return old;
end;
$$;

drop trigger if exists tr_menu_products_clear_analytics on public.menu_products;

create trigger tr_menu_products_clear_analytics
  before delete on public.menu_products
  for each row
  execute function public.clear_product_analytics_on_delete();

comment on function public.clear_product_analytics_on_delete() is
  'Removes analytics rows for a product before delete so ON DELETE SET NULL does not violate hour dedupe uniqueness.';
