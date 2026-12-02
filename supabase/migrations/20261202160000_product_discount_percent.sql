-- Replace compare-at price with a product-level discount percent applied to
-- the product price and all of its size/variant prices.

alter table public.menu_products
  add column if not exists discount_percent smallint;

alter table public.menu_products
  drop constraint if exists menu_products_discount_percent_range;

alter table public.menu_products
  add constraint menu_products_discount_percent_range
    check (
      discount_percent is null
      or (discount_percent >= 1 and discount_percent <= 90)
    );

comment on column public.menu_products.discount_percent is
  'Optional percent off (1-90). price_cents and variant prices are list prices; sale = list * (100 - discount) / 100.';

-- Convert legacy compare-at rows: inflate variant prices to list, then product.
update public.product_variants as variants
set price_cents = round(variants.price_cents::numeric * products.compare_at_cents / products.price_cents)::integer
from public.menu_products as products
where variants.product_id = products.id
  and products.compare_at_cents is not null
  and products.compare_at_cents > products.price_cents
  and products.price_cents > 0;

update public.menu_products
set
  discount_percent = greatest(
    1,
    least(
      90,
      round((1 - price_cents::numeric / compare_at_cents) * 100)::integer
    )
  ),
  price_cents = compare_at_cents,
  compare_at_cents = null
where compare_at_cents is not null
  and compare_at_cents > price_cents
  and price_cents > 0;

-- Stop writing compare-at going forward; keep the column nullable for rollback safety.
alter table public.menu_products
  drop constraint if exists menu_products_compare_at_above_price;
