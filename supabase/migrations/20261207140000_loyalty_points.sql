-- Loyalty points: earn per product or order total; redeem against order total.

alter table public.business_ordering_settings
  add column if not exists points_enabled boolean not null default false;

alter table public.business_ordering_settings
  add column if not exists points_earn_mode text not null default 'order_total';

alter table public.business_ordering_settings
  add column if not exists points_per_currency integer not null default 10;

alter table public.business_ordering_settings
  add column if not exists points_earn_per_currency integer not null default 1;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_earn_mode_check;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_points_earn_mode_check
  check (points_earn_mode in ('product', 'order_total'));

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_per_currency_check;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_points_per_currency_check
  check (points_per_currency >= 1 and points_per_currency <= 100000);

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_points_earn_per_currency_check;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_points_earn_per_currency_check
  check (points_earn_per_currency >= 0 and points_earn_per_currency <= 100000);

comment on column public.business_ordering_settings.points_enabled is
  'When true, customers can earn and redeem loyalty points.';
comment on column public.business_ordering_settings.points_earn_mode is
  'product = points on each product; order_total = points from order subtotal.';
comment on column public.business_ordering_settings.points_per_currency is
  'How many points equal 1 major currency unit when redeeming (e.g. 10 points = 1 SAR).';
comment on column public.business_ordering_settings.points_earn_per_currency is
  'Points earned per 1 major currency unit of subtotal when earn mode is order_total.';

alter table public.menu_products
  add column if not exists points_earn integer not null default 0;

alter table public.menu_products
  drop constraint if exists menu_products_points_earn_check;

alter table public.menu_products
  add constraint menu_products_points_earn_check
  check (points_earn >= 0 and points_earn <= 1000000);

comment on column public.menu_products.points_earn is
  'Loyalty points awarded per unit when earn mode is product.';

alter table public.menu_orders
  add column if not exists points_earned integer not null default 0;

alter table public.menu_orders
  add column if not exists points_redeemed integer not null default 0;

alter table public.menu_orders
  add column if not exists points_discount_cents integer not null default 0;

alter table public.menu_orders
  add column if not exists points_awarded boolean not null default false;

alter table public.menu_orders
  drop constraint if exists menu_orders_points_earned_check;

alter table public.menu_orders
  add constraint menu_orders_points_earned_check
  check (points_earned >= 0);

alter table public.menu_orders
  drop constraint if exists menu_orders_points_redeemed_check;

alter table public.menu_orders
  add constraint menu_orders_points_redeemed_check
  check (points_redeemed >= 0);

alter table public.menu_orders
  drop constraint if exists menu_orders_points_discount_cents_check;

alter table public.menu_orders
  add constraint menu_orders_points_discount_cents_check
  check (points_discount_cents >= 0);

create table if not exists public.customer_loyalty_balances (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  balance integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (business_id, user_id),
  constraint customer_loyalty_balances_balance_nonnegative check (balance >= 0)
);

create index if not exists customer_loyalty_balances_user_idx
  on public.customer_loyalty_balances (user_id);

comment on table public.customer_loyalty_balances is
  'Per-business loyalty point balance for a customer account.';

alter table public.customer_loyalty_balances enable row level security;
alter table public.customer_loyalty_balances force row level security;

drop policy if exists customer_loyalty_balances_select on public.customer_loyalty_balances;
create policy customer_loyalty_balances_select
  on public.customer_loyalty_balances
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  );

revoke all on table public.customer_loyalty_balances from public, anon, authenticated;
grant select on table public.customer_loyalty_balances to authenticated;
grant all on table public.customer_loyalty_balances to service_role;

create or replace function public.get_loyalty_balance(
  target_business_id uuid,
  target_user_id uuid default auth.uid()
)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select balance
    from public.customer_loyalty_balances
    where business_id = target_business_id
      and user_id = coalesce(target_user_id, auth.uid())
  ), 0);
$$;

revoke all on function public.get_loyalty_balance(uuid, uuid) from public;
grant execute on function public.get_loyalty_balance(uuid, uuid) to authenticated;

create or replace function public.adjust_loyalty_balance(
  target_business_id uuid,
  target_user_id uuid,
  delta_points integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_balance integer;
begin
  if target_user_id is null or target_business_id is null then
    raise exception 'loyalty identity required';
  end if;

  if delta_points = 0 then
    return public.get_loyalty_balance(target_business_id, target_user_id);
  end if;

  if delta_points > 0 then
    insert into public.customer_loyalty_balances as balances (business_id, user_id, balance, updated_at)
    values (target_business_id, target_user_id, delta_points, now())
    on conflict (business_id, user_id) do update
      set balance = balances.balance + excluded.balance,
          updated_at = now()
    returning balance into next_balance;
    return next_balance;
  end if;

  update public.customer_loyalty_balances
  set balance = balance + delta_points,
      updated_at = now()
  where business_id = target_business_id
    and user_id = target_user_id
    and balance + delta_points >= 0
  returning balance into next_balance;

  if next_balance is null then
    raise exception 'insufficient loyalty points';
  end if;

  return next_balance;
end;
$$;

revoke all on function public.adjust_loyalty_balance(uuid, uuid, integer) from public;
grant execute on function public.adjust_loyalty_balance(uuid, uuid, integer) to service_role;

create or replace function public.award_order_loyalty_points(target_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_row public.menu_orders%rowtype;
begin
  select * into order_row
  from public.menu_orders
  where id = target_order_id
  for update;

  if not found then
    return false;
  end if;

  if order_row.status <> 'completed'
     or order_row.points_awarded
     or order_row.customer_user_id is null
     or order_row.points_earned <= 0 then
    return false;
  end if;

  perform public.adjust_loyalty_balance(
    order_row.business_id,
    order_row.customer_user_id,
    order_row.points_earned
  );

  update public.menu_orders
  set points_awarded = true
  where id = target_order_id;

  return true;
end;
$$;

revoke all on function public.award_order_loyalty_points(uuid) from public;
grant execute on function public.award_order_loyalty_points(uuid) to authenticated, service_role;

create or replace function public.refund_order_loyalty_points(target_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_row public.menu_orders%rowtype;
begin
  select * into order_row
  from public.menu_orders
  where id = target_order_id
  for update;

  if not found or order_row.customer_user_id is null then
    return false;
  end if;

  if order_row.points_awarded and order_row.points_earned > 0 then
    perform public.adjust_loyalty_balance(
      order_row.business_id,
      order_row.customer_user_id,
      -order_row.points_earned
    );
    update public.menu_orders
    set points_awarded = false
    where id = target_order_id;
  end if;

  if order_row.points_redeemed > 0 then
    perform public.adjust_loyalty_balance(
      order_row.business_id,
      order_row.customer_user_id,
      order_row.points_redeemed
    );
    update public.menu_orders
    set points_redeemed = 0,
        points_discount_cents = 0
    where id = target_order_id;
  end if;

  return true;
end;
$$;

revoke all on function public.refund_order_loyalty_points(uuid) from public;
grant execute on function public.refund_order_loyalty_points(uuid) to authenticated, service_role;

drop function if exists public.published_ordering_settings(uuid);

create function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
  reservation_enabled boolean,
  reservation_max_duration_minutes integer,
  delivery_fee_cents integer,
  free_delivery_min_cents integer,
  delivery_eta_minutes integer,
  show_ratings boolean,
  points_enabled boolean,
  points_earn_mode text,
  points_per_currency integer,
  points_earn_per_currency integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    settings.ordering_enabled,
    settings.delivery_enabled,
    settings.dine_in_enabled,
    settings.reservation_enabled,
    settings.reservation_max_duration_minutes,
    settings.delivery_fee_cents,
    settings.free_delivery_min_cents,
    settings.delivery_eta_minutes,
    settings.show_ratings,
    settings.points_enabled,
    settings.points_earn_mode,
    settings.points_per_currency,
    settings.points_earn_per_currency
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, fees, ratings, and loyalty points settings for a published business.';
