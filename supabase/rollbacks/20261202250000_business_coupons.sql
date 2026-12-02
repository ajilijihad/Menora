drop function if exists public.redeem_business_coupon(uuid);
drop function if exists public.lookup_business_coupon(uuid, text, integer);

alter table public.menu_orders
  drop constraint if exists menu_orders_coupon_code_format;

alter table public.menu_orders
  drop constraint if exists menu_orders_money_nonnegative;

alter table public.menu_orders
  drop column if exists coupon_id,
  drop column if exists coupon_code,
  drop column if exists discount_cents;

alter table public.menu_orders
  add constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents
  );

drop table if exists public.business_coupons;
