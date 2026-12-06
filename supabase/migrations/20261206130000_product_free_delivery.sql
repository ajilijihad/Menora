-- Per-product free delivery flag for the public menu tag.

alter table public.menu_products
  add column if not exists free_delivery boolean not null default false;

comment on column public.menu_products.free_delivery is
  'When true, the public menu shows a Free delivery tag on this product.';
