-- Allow cashiers / staff to create POS orders without requiring public online ordering.

drop policy if exists menu_orders_insert_pos on public.menu_orders;

create policy menu_orders_insert_pos
  on public.menu_orders
  for insert
  to authenticated
  with check (
    order_source = 'pos'
    and customer_user_id = auth.uid()
    and public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    and fulfillment in ('delivery', 'dine_in', 'takeaway')
  );

comment on policy menu_orders_insert_pos on public.menu_orders is
  'Staff can insert cashier POS orders even when public online ordering is disabled.';
