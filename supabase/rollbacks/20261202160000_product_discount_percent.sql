-- Best-effort rollback: restore compare_at from discount where possible.

update public.menu_products
set compare_at_cents = price_cents
where discount_percent is not null
  and discount_percent >= 1
  and discount_percent <= 90;

update public.menu_products
set price_cents = round(price_cents::numeric * (100 - discount_percent) / 100)::integer
where discount_percent is not null
  and discount_percent >= 1
  and discount_percent <= 90;

update public.product_variants as variants
set price_cents = round(variants.price_cents::numeric * (100 - products.discount_percent) / 100)::integer
from public.menu_products as products
where variants.product_id = products.id
  and products.discount_percent is not null
  and products.discount_percent >= 1
  and products.discount_percent <= 90;

alter table public.menu_products
  drop constraint if exists menu_products_discount_percent_range;

alter table public.menu_products
  drop column if exists discount_percent;

alter table public.menu_products
  drop constraint if exists menu_products_compare_at_above_price;

alter table public.menu_products
  add constraint menu_products_compare_at_above_price
    check (compare_at_cents is null or compare_at_cents > price_cents);
