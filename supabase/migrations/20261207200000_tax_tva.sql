-- Tax + TVA (VAT): per-business TVA settings, per-product "price includes TVA" flag,
-- extra fixed taxes, and order totals that carry TVA / tax lines.

-- TVA settings ---------------------------------------------------------------

alter table public.business_ordering_settings
  add column if not exists tva_enabled boolean not null default false;

alter table public.business_ordering_settings
  add column if not exists tva_rate_percent integer not null default 15;

alter table public.business_ordering_settings
  drop constraint if exists business_ordering_settings_tva_rate_percent_check;

alter table public.business_ordering_settings
  add constraint business_ordering_settings_tva_rate_percent_check
  check (tva_rate_percent >= 0 and tva_rate_percent <= 100);

comment on column public.business_ordering_settings.tva_enabled is
  'When true, TVA is added to products whose price does not already include it.';
comment on column public.business_ordering_settings.tva_rate_percent is
  'TVA rate as a whole percent (e.g. 15 = 15%).';

-- Per-product flag -----------------------------------------------------------

alter table public.menu_products
  add column if not exists price_includes_tva boolean not null default false;

comment on column public.menu_products.price_includes_tva is
  'true = stored price already includes TVA (no TVA added); false = TVA is added on top.';

-- Extra taxes ----------------------------------------------------------------

create table if not exists public.business_taxes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  amount_cents integer not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_taxes_name_length check (char_length(name) between 1 and 80),
  constraint business_taxes_amount_positive check (amount_cents > 0)
);

create index if not exists business_taxes_business_idx
  on public.business_taxes (business_id);

create index if not exists business_taxes_business_active_idx
  on public.business_taxes (business_id, is_active, sort_order, created_at);

drop trigger if exists tr_business_taxes_set_updated_at on public.business_taxes;
create trigger tr_business_taxes_set_updated_at
  before update on public.business_taxes
  for each row execute function public.set_updated_at();

comment on table public.business_taxes is
  'Extra fixed-amount taxes added to every order total while active.';

alter table public.business_taxes enable row level security;
alter table public.business_taxes force row level security;

drop policy if exists business_taxes_select on public.business_taxes;
create policy business_taxes_select
  on public.business_taxes
  for select
  to authenticated
  using (public.is_business_member(business_id) or public.is_platform_admin());

drop policy if exists business_taxes_insert on public.business_taxes;
create policy business_taxes_insert
  on public.business_taxes
  for insert
  to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));

drop policy if exists business_taxes_update on public.business_taxes;
create policy business_taxes_update
  on public.business_taxes
  for update
  to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));

drop policy if exists business_taxes_delete on public.business_taxes;
create policy business_taxes_delete
  on public.business_taxes
  for delete
  to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

revoke all on table public.business_taxes from public, anon, authenticated;
grant select, insert, update, delete on table public.business_taxes to authenticated;
grant all on table public.business_taxes to service_role;

-- Order totals ---------------------------------------------------------------

alter table public.menu_orders
  add column if not exists tva_cents integer not null default 0;

alter table public.menu_orders
  add column if not exists tax_cents integer not null default 0;

alter table public.menu_orders
  add column if not exists tax_snapshot jsonb;

comment on column public.menu_orders.tva_cents is
  'TVA added to the order (only for products whose price excludes TVA).';
comment on column public.menu_orders.tax_cents is
  'Sum of active extra taxes applied to the order.';
comment on column public.menu_orders.tax_snapshot is
  'Array of {id, name, amount_cents} for extra taxes applied at order time.';

alter table public.menu_orders
  drop constraint if exists menu_orders_money_nonnegative;

alter table public.menu_orders
  add constraint menu_orders_money_nonnegative check (
    subtotal_cents >= 0
    and delivery_fee_cents >= 0
    and tva_cents >= 0
    and tax_cents >= 0
    and discount_cents >= 0
    and discount_cents <= subtotal_cents
    and total_cents >= 0
    and total_cents = subtotal_cents + delivery_fee_cents + tva_cents + tax_cents - discount_cents
  );

-- Public RPCs ----------------------------------------------------------------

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
  points_earn_per_currency integer,
  tva_enabled boolean,
  tva_rate_percent integer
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
    settings.points_earn_per_currency,
    settings.tva_enabled,
    settings.tva_rate_percent
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, fees, ratings, loyalty points, and TVA settings for a published business.';

create function public.published_business_taxes(target_business_id uuid)
returns table (
  id uuid,
  name text,
  amount_cents integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    taxes.id,
    taxes.name,
    taxes.amount_cents
  from public.business_taxes as taxes
  join public.businesses as businesses on businesses.id = taxes.business_id
  where taxes.business_id = target_business_id
    and taxes.is_active
    and businesses.status = 'active'
    and businesses.is_published
  order by taxes.sort_order, taxes.created_at, taxes.id;
$$;

revoke all on function public.published_business_taxes(uuid) from public;
grant execute on function public.published_business_taxes(uuid) to anon, authenticated;

comment on function public.published_business_taxes(uuid) is
  'Active extra taxes for a published business (public menu checkout and POS).';
