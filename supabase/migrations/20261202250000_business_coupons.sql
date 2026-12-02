-- Restaurant coupon codes + order discount tracking.

create table public.business_coupons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  code text not null,
  discount_type text not null,
  discount_value integer not null,
  min_subtotal_cents integer,
  max_discount_cents integer,
  starts_at timestamptz,
  ends_at timestamptz,
  max_redemptions integer,
  redemption_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_coupons_code_format check (code ~ '^[A-Z0-9][A-Z0-9_-]{1,31}$'),
  constraint business_coupons_discount_type_values check (discount_type in ('percent', 'fixed')),
  constraint business_coupons_discount_value_positive check (discount_value > 0),
  constraint business_coupons_percent_range check (
    discount_type <> 'percent' or discount_value <= 100
  ),
  constraint business_coupons_min_subtotal_nonnegative check (
    min_subtotal_cents is null or min_subtotal_cents >= 0
  ),
  constraint business_coupons_max_discount_positive check (
    max_discount_cents is null or max_discount_cents > 0
  ),
  constraint business_coupons_max_redemptions_positive check (
    max_redemptions is null or max_redemptions > 0
  ),
  constraint business_coupons_redemption_count_nonnegative check (redemption_count >= 0),
  constraint business_coupons_window check (
    starts_at is null or ends_at is null or starts_at <= ends_at
  )
);

create unique index business_coupons_business_code_uidx
  on public.business_coupons (business_id, code);

create index business_coupons_business_active_idx
  on public.business_coupons (business_id, is_active, created_at desc);

create trigger tr_business_coupons_set_updated_at
  before update on public.business_coupons
  for each row execute function public.set_updated_at();

comment on table public.business_coupons is
  'Per-business coupon codes for cash menu orders (percent or fixed discount).';

alter table public.menu_orders
  add column if not exists discount_cents integer not null default 0,
  add column if not exists coupon_code text,
  add column if not exists coupon_id uuid references public.business_coupons (id) on delete set null;

alter table public.menu_orders
  drop constraint if exists menu_orders_money_nonnegative;

alter table public.menu_orders
  add constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and discount_cents >= 0
    and discount_cents <= subtotal_cents
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents - discount_cents
  );

alter table public.menu_orders
  drop constraint if exists menu_orders_coupon_code_format;

alter table public.menu_orders
  add constraint menu_orders_coupon_code_format check (
    coupon_code is null or coupon_code ~ '^[A-Z0-9][A-Z0-9_-]{1,31}$'
  );

comment on column public.menu_orders.discount_cents is
  'Coupon discount applied to the order subtotal (not delivery).';

alter table public.business_coupons enable row level security;
alter table public.business_coupons force row level security;

create policy business_coupons_select_member
  on public.business_coupons
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

create policy business_coupons_insert_member
  on public.business_coupons
  for insert
  to authenticated
  with check (public.is_business_member(business_id) or public.is_platform_admin());

create policy business_coupons_update_member
  on public.business_coupons
  for update
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin())
  with check (public.is_business_member(business_id) or public.is_platform_admin());

create policy business_coupons_delete_member
  on public.business_coupons
  for delete
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

revoke all on table public.business_coupons from public, anon, authenticated;
grant select, insert, update, delete on table public.business_coupons to authenticated;
grant all on table public.business_coupons to service_role;

-- Authenticated customers can preview a coupon without listing codes.
create or replace function public.lookup_business_coupon(
  target_business_id uuid,
  raw_code text,
  subtotal_cents integer
)
returns table (
  coupon_id uuid,
  code text,
  discount_cents integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized text;
  coupon public.business_coupons%rowtype;
  computed integer;
begin
  if target_business_id is null or subtotal_cents is null or subtotal_cents < 0 then
    return;
  end if;

  normalized := upper(trim(coalesce(raw_code, '')));
  if normalized !~ '^[A-Z0-9][A-Z0-9_-]{1,31}$' then
    return;
  end if;

  select *
    into coupon
  from public.business_coupons as c
  where c.business_id = target_business_id
    and c.code = normalized
    and c.is_active = true
  limit 1;

  if not found then
    return;
  end if;

  if coupon.starts_at is not null and coupon.starts_at > now() then
    return;
  end if;
  if coupon.ends_at is not null and coupon.ends_at < now() then
    return;
  end if;
  if coupon.max_redemptions is not null and coupon.redemption_count >= coupon.max_redemptions then
    return;
  end if;
  if coupon.min_subtotal_cents is not null and subtotal_cents < coupon.min_subtotal_cents then
    return;
  end if;

  if coupon.discount_type = 'percent' then
    computed := (subtotal_cents * coupon.discount_value) / 100;
  else
    computed := coupon.discount_value;
  end if;

  if coupon.max_discount_cents is not null and computed > coupon.max_discount_cents then
    computed := coupon.max_discount_cents;
  end if;

  if computed > subtotal_cents then
    computed := subtotal_cents;
  end if;

  if computed <= 0 then
    return;
  end if;

  coupon_id := coupon.id;
  code := coupon.code;
  discount_cents := computed;
  return next;
end;
$$;

revoke all on function public.lookup_business_coupon(uuid, text, integer) from public, anon;
grant execute on function public.lookup_business_coupon(uuid, text, integer) to authenticated;
grant execute on function public.lookup_business_coupon(uuid, text, integer) to service_role;

create or replace function public.redeem_business_coupon(
  target_coupon_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated integer;
begin
  if target_coupon_id is null then
    return false;
  end if;

  update public.business_coupons as c
  set redemption_count = c.redemption_count + 1
  where c.id = target_coupon_id
    and c.is_active = true
    and (c.max_redemptions is null or c.redemption_count < c.max_redemptions);

  get diagnostics updated = row_count;
  return updated > 0;
end;
$$;

revoke all on function public.redeem_business_coupon(uuid) from public, anon;
grant execute on function public.redeem_business_coupon(uuid) to authenticated;
grant execute on function public.redeem_business_coupon(uuid) to service_role;
