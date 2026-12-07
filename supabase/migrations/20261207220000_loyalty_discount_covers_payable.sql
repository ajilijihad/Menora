-- Allow loyalty (and combined) discounts to cover the full payable amount,
-- including TVA, delivery, and extra taxes — not only the net subtotal.

alter table public.menu_orders
  drop constraint if exists menu_orders_money_nonnegative;

alter table public.menu_orders
  add constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and tva_cents >= 0
    and tax_cents >= 0
    and discount_cents >= 0
    and discount_cents <= subtotal_cents + delivery_fee_cents + tva_cents + tax_cents
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents + tva_cents + tax_cents - discount_cents
  );

comment on column public.menu_orders.discount_cents is
  'Coupon + loyalty discount applied to the order. May cover subtotal, TVA, delivery, and extra taxes (not exceeding the payable total).';
