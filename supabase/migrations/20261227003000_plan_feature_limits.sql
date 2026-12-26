-- Plan usage counts and feature switches.
-- Apply after 20261202140000_plan_category_limits_and_delete.sql.

alter table public.subscription_plans
  add column if not exists max_menu_views integer default 500,
  add column if not exists max_employees integer default 2,
  add column if not exists max_team_roles integer default 1,
  add column if not exists max_tables integer default 5,
  add column if not exists max_banner_ads integer default 0,
  add column if not exists max_intro_ads integer default 0,
  add column if not exists max_coupons integer default 1,
  add column if not exists max_fixed_expenses integer default 3,
  add column if not exists max_invoices integer default 5,
  add column if not exists max_monthly_orders integer default 100,
  add column if not exists max_monthly_reservations integer default 20,
  add column if not exists feature_ordering boolean not null default true,
  add column if not exists feature_pos boolean not null default false,
  add column if not exists feature_reservations boolean not null default true,
  add column if not exists feature_tables boolean not null default false,
  add column if not exists feature_coupons boolean not null default true,
  add column if not exists feature_loyalty boolean not null default false,
  add column if not exists feature_ads boolean not null default false,
  add column if not exists feature_reviews boolean not null default true,
  add column if not exists feature_tax boolean not null default true,
  add column if not exists feature_hr boolean not null default false,
  add column if not exists feature_expenses boolean not null default false,
  add column if not exists feature_profit boolean not null default false,
  add column if not exists feature_team boolean not null default false,
  add column if not exists feature_analytics boolean not null default true,
  add column if not exists feature_qr boolean not null default true,
  add column if not exists feature_bilingual boolean not null default true;

alter table public.subscription_plans
  alter column max_menu_views drop not null,
  alter column max_employees drop not null,
  alter column max_team_roles drop not null,
  alter column max_tables drop not null,
  alter column max_banner_ads drop not null,
  alter column max_intro_ads drop not null,
  alter column max_coupons drop not null,
  alter column max_fixed_expenses drop not null,
  alter column max_invoices drop not null,
  alter column max_monthly_orders drop not null,
  alter column max_monthly_reservations drop not null;

alter table public.subscription_plans
  drop constraint if exists subscription_plans_capability_counts_check;

alter table public.subscription_plans
  add constraint subscription_plans_capability_counts_check check (
    (max_menu_views is null or max_menu_views between 0 and 100000)
    and (max_employees is null or max_employees between 0 and 100000)
    and (max_team_roles is null or max_team_roles between 0 and 100000)
    and (max_tables is null or max_tables between 0 and 100000)
    and (max_banner_ads is null or max_banner_ads between 0 and 100000)
    and (max_intro_ads is null or max_intro_ads between 0 and 100000)
    and (max_coupons is null or max_coupons between 0 and 100000)
    and (max_fixed_expenses is null or max_fixed_expenses between 0 and 100000)
    and (max_invoices is null or max_invoices between 0 and 100000)
    and (max_monthly_orders is null or max_monthly_orders between 0 and 100000)
    and (max_monthly_reservations is null or max_monthly_reservations between 0 and 100000)
  );

update public.subscription_plans as plans
set
  max_businesses = preset.max_businesses,
  max_products = preset.max_products,
  max_categories = preset.max_categories,
  max_themes = preset.max_themes,
  analytics_retention_days = preset.analytics_retention_days,
  custom_domains = preset.custom_domains,
  max_menu_views = preset.max_menu_views,
  max_employees = preset.max_employees,
  max_team_roles = preset.max_team_roles,
  max_tables = preset.max_tables,
  max_banner_ads = preset.max_banner_ads,
  max_intro_ads = preset.max_intro_ads,
  max_coupons = preset.max_coupons,
  max_fixed_expenses = preset.max_fixed_expenses,
  max_invoices = preset.max_invoices,
  max_monthly_orders = preset.max_monthly_orders,
  max_monthly_reservations = preset.max_monthly_reservations,
  feature_ordering = preset.feature_ordering,
  feature_pos = preset.feature_pos,
  feature_reservations = preset.feature_reservations,
  feature_tables = preset.feature_tables,
  feature_coupons = preset.feature_coupons,
  feature_loyalty = preset.feature_loyalty,
  feature_ads = preset.feature_ads,
  feature_reviews = preset.feature_reviews,
  feature_tax = preset.feature_tax,
  feature_hr = preset.feature_hr,
  feature_expenses = preset.feature_expenses,
  feature_profit = preset.feature_profit,
  feature_team = preset.feature_team,
  feature_analytics = preset.feature_analytics,
  feature_qr = preset.feature_qr,
  feature_bilingual = preset.feature_bilingual
from (
  values
    ('free', 1, 25, 10, 1, 7, false, 500, 2, 1, 5, 0, 0, 1, 3, 5, 100, 20, true, false, true, false, true, false, false, true, true, false, false, false, false, true, true, true),
    ('starter', 3, 150, 40, 3, 90, false, 5000, 10, 5, 20, 3, 1, 10, 15, 30, 1000, 200, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true),
    ('pro', 10, 1000, 200, 5, 365, true, 50000, 50, 20, 100, 8, 3, 50, 100, 200, 10000, 2000, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true)
) as preset (
  code,
  max_businesses,
  max_products,
  max_categories,
  max_themes,
  analytics_retention_days,
  custom_domains,
  max_menu_views,
  max_employees,
  max_team_roles,
  max_tables,
  max_banner_ads,
  max_intro_ads,
  max_coupons,
  max_fixed_expenses,
  max_invoices,
  max_monthly_orders,
  max_monthly_reservations,
  feature_ordering,
  feature_pos,
  feature_reservations,
  feature_tables,
  feature_coupons,
  feature_loyalty,
  feature_ads,
  feature_reviews,
  feature_tax,
  feature_hr,
  feature_expenses,
  feature_profit,
  feature_team,
  feature_analytics,
  feature_qr,
  feature_bilingual
)
where plans.code = preset.code;

create or replace function public.plan_payload_int(payload jsonb, key text)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  raw text;
  parsed integer;
begin
  raw := payload ->> key;
  if raw is null or raw = '' then
    return null;
  end if;
  if raw !~ '^[0-9]+$' then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;
  parsed := raw::integer;
  if parsed < 0 or parsed > 100000 then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;
  return parsed;
end;
$$;

create or replace function public.plan_payload_flag(payload jsonb, key text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  raw text;
begin
  raw := payload ->> key;
  if raw is null or raw not in ('true', 'false') then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;
  return raw = 'true';
end;
$$;

drop function if exists public.admin_save_plan(
  uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text
);
drop function if exists public.admin_save_plan(
  uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text, jsonb
);

create or replace function public.admin_save_plan(
  target_id uuid,
  target_code text,
  target_name text,
  target_description text,
  target_amount integer,
  target_currency text,
  target_active boolean,
  target_businesses integer,
  target_products integer,
  target_categories integer,
  target_themes integer,
  target_retention integer,
  target_domains boolean,
  target_reason text,
  target_limits jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid;
  existing public.subscription_plans%rowtype;
  saved_id uuid;
  after_row jsonb;
  menu_views integer;
  employees integer;
  team_roles integer;
  tables integer;
  banner_ads integer;
  intro_ads integer;
  coupons integer;
  fixed_expenses integer;
  invoices integer;
  monthly_orders integer;
  monthly_reservations integer;
  ordering_on boolean;
  pos_on boolean;
  reservations_on boolean;
  tables_on boolean;
  coupons_on boolean;
  loyalty_on boolean;
  ads_on boolean;
  reviews_on boolean;
  tax_on boolean;
  hr_on boolean;
  expenses_on boolean;
  profit_on boolean;
  team_on boolean;
  analytics_on boolean;
  qr_on boolean;
  bilingual_on boolean;
begin
  actor := public.admin_require(target_reason);

  if target_name is null or char_length(btrim(target_name)) < 1 or char_length(btrim(target_name)) > 120
    or (target_description is not null and char_length(target_description) > 2000)
    or target_amount is null or target_amount < 0 or target_amount > 2000000000
    or target_currency is null or target_currency !~ '^[A-Z]{3}$'
    or target_businesses is null or target_businesses < 1 or target_businesses > 100000
    or target_products is null or target_products < 1 or target_products > 100000
    or target_categories is null or target_categories < 1 or target_categories > 100000
    or target_themes is null or target_themes < 1 or target_themes > 5
    or target_retention is null or target_retention < 1 or target_retention > 3650
    or target_active is null or target_domains is null
    or target_limits is null or jsonb_typeof(target_limits) <> 'object'
  then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;

  menu_views := public.plan_payload_int(target_limits, 'max_menu_views');
  employees := public.plan_payload_int(target_limits, 'max_employees');
  team_roles := public.plan_payload_int(target_limits, 'max_team_roles');
  tables := public.plan_payload_int(target_limits, 'max_tables');
  banner_ads := public.plan_payload_int(target_limits, 'max_banner_ads');
  intro_ads := public.plan_payload_int(target_limits, 'max_intro_ads');
  coupons := public.plan_payload_int(target_limits, 'max_coupons');
  fixed_expenses := public.plan_payload_int(target_limits, 'max_fixed_expenses');
  invoices := public.plan_payload_int(target_limits, 'max_invoices');
  monthly_orders := public.plan_payload_int(target_limits, 'max_monthly_orders');
  monthly_reservations := public.plan_payload_int(target_limits, 'max_monthly_reservations');
  ordering_on := public.plan_payload_flag(target_limits, 'feature_ordering');
  pos_on := public.plan_payload_flag(target_limits, 'feature_pos');
  reservations_on := public.plan_payload_flag(target_limits, 'feature_reservations');
  tables_on := public.plan_payload_flag(target_limits, 'feature_tables');
  coupons_on := public.plan_payload_flag(target_limits, 'feature_coupons');
  loyalty_on := public.plan_payload_flag(target_limits, 'feature_loyalty');
  ads_on := public.plan_payload_flag(target_limits, 'feature_ads');
  reviews_on := public.plan_payload_flag(target_limits, 'feature_reviews');
  tax_on := public.plan_payload_flag(target_limits, 'feature_tax');
  hr_on := public.plan_payload_flag(target_limits, 'feature_hr');
  expenses_on := public.plan_payload_flag(target_limits, 'feature_expenses');
  profit_on := public.plan_payload_flag(target_limits, 'feature_profit');
  team_on := public.plan_payload_flag(target_limits, 'feature_team');
  analytics_on := public.plan_payload_flag(target_limits, 'feature_analytics');
  qr_on := public.plan_payload_flag(target_limits, 'feature_qr');
  bilingual_on := public.plan_payload_flag(target_limits, 'feature_bilingual');

  if target_id is null then
    if target_code is null or target_code !~ '^[a-z0-9_]+$' or char_length(target_code) > 40 then
      raise exception 'plan code is not valid'
        using errcode = '23514';
    end if;
    if target_code = 'free' and target_amount <> 0 then
      raise exception 'the free plan has no price'
        using errcode = '23514';
    end if;

    insert into public.subscription_plans (
      code,
      name,
      description,
      amount_cents,
      currency,
      billing_interval,
      is_active,
      max_businesses,
      max_products,
      max_categories,
      max_themes,
      analytics_retention_days,
      custom_domains,
      max_menu_views,
      max_employees,
      max_team_roles,
      max_tables,
      max_banner_ads,
      max_intro_ads,
      max_coupons,
      max_fixed_expenses,
      max_invoices,
      max_monthly_orders,
      max_monthly_reservations,
      feature_ordering,
      feature_pos,
      feature_reservations,
      feature_tables,
      feature_coupons,
      feature_loyalty,
      feature_ads,
      feature_reviews,
      feature_tax,
      feature_hr,
      feature_expenses,
      feature_profit,
      feature_team,
      feature_analytics,
      feature_qr,
      feature_bilingual
    )
    values (
      target_code,
      btrim(target_name),
      nullif(btrim(coalesce(target_description, '')), ''),
      target_amount,
      target_currency,
      'month',
      target_active,
      target_businesses,
      target_products,
      target_categories,
      target_themes,
      target_retention,
      target_domains,
      menu_views,
      employees,
      team_roles,
      tables,
      banner_ads,
      intro_ads,
      coupons,
      fixed_expenses,
      invoices,
      monthly_orders,
      monthly_reservations,
      ordering_on,
      pos_on,
      reservations_on,
      tables_on,
      coupons_on,
      loyalty_on,
      ads_on,
      reviews_on,
      tax_on,
      hr_on,
      expenses_on,
      profit_on,
      team_on,
      analytics_on,
      qr_on,
      bilingual_on
    )
    returning id into saved_id;

    select to_jsonb(subscription_plans.*) into after_row
    from public.subscription_plans
    where subscription_plans.id = saved_id;

    perform public.admin_write_audit(
      actor,
      'plan_created',
      'subscription_plans',
      saved_id,
      target_reason,
      null,
      after_row
    );
    return saved_id;
  end if;

  select * into existing
  from public.subscription_plans
  where subscription_plans.id = target_id
  for update;

  if not found then
    raise exception 'plan was not found'
      using errcode = '23514';
  end if;
  if existing.code = 'free' and target_amount <> 0 then
    raise exception 'the free plan has no price'
      using errcode = '23514';
  end if;

  update public.subscription_plans
  set
    name = btrim(target_name),
    description = nullif(btrim(coalesce(target_description, '')), ''),
    amount_cents = target_amount,
    currency = target_currency,
    is_active = target_active,
    max_businesses = target_businesses,
    max_products = target_products,
    max_categories = target_categories,
    max_themes = target_themes,
    analytics_retention_days = target_retention,
    custom_domains = target_domains,
    max_menu_views = menu_views,
    max_employees = employees,
    max_team_roles = team_roles,
    max_tables = tables,
    max_banner_ads = banner_ads,
    max_intro_ads = intro_ads,
    max_coupons = coupons,
    max_fixed_expenses = fixed_expenses,
    max_invoices = invoices,
    max_monthly_orders = monthly_orders,
    max_monthly_reservations = monthly_reservations,
    feature_ordering = ordering_on,
    feature_pos = pos_on,
    feature_reservations = reservations_on,
    feature_tables = tables_on,
    feature_coupons = coupons_on,
    feature_loyalty = loyalty_on,
    feature_ads = ads_on,
    feature_reviews = reviews_on,
    feature_tax = tax_on,
    feature_hr = hr_on,
    feature_expenses = expenses_on,
    feature_profit = profit_on,
    feature_team = team_on,
    feature_analytics = analytics_on,
    feature_qr = qr_on,
    feature_bilingual = bilingual_on
  where subscription_plans.id = existing.id;

  select to_jsonb(subscription_plans.*) into after_row
  from public.subscription_plans
  where subscription_plans.id = existing.id;

  perform public.admin_write_audit(
    actor,
    'plan_updated',
    'subscription_plans',
    existing.id,
    target_reason,
    to_jsonb(existing),
    after_row
  );
  return existing.id;
end;
$$;

revoke all on function public.plan_payload_int(jsonb, text) from public, anon, authenticated;
revoke all on function public.plan_payload_flag(jsonb, text) from public, anon, authenticated;

revoke all on function public.admin_save_plan(uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text, jsonb) from public, anon, authenticated;
grant execute on function public.admin_save_plan(uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text, jsonb) to authenticated, service_role;

create or replace function public.enforce_plan_capacity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  plan public.subscription_plans%rowtype;
  used integer;
  cap integer;
  allowed boolean := true;
begin
  select * into plan
  from public.subscription_plans
  where subscription_plans.id = coalesce(
    public.current_plan_id(new.business_id),
    (
      select subscription_plans.id
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
      limit 1
    )
  );

  if not found then
    raise exception 'plan_limit' using errcode = '23514';
  end if;

  if tg_table_name = 'business_coupons' then
    allowed := plan.feature_coupons;
    cap := plan.max_coupons;
    select count(*) into used from public.business_coupons where business_id = new.business_id;
  elsif tg_table_name = 'hr_employees' then
    allowed := plan.feature_hr;
    cap := plan.max_employees;
    select count(*) into used from public.hr_employees where business_id = new.business_id;
  elsif tg_table_name = 'team_roles' then
    allowed := plan.feature_team;
    cap := plan.max_team_roles;
    select count(*) into used from public.team_roles where business_id = new.business_id;
  elsif tg_table_name = 'restaurant_tables' then
    allowed := plan.feature_tables;
    cap := plan.max_tables;
    select count(*) into used from public.restaurant_tables where business_id = new.business_id;
  elsif tg_table_name = 'business_fixed_expenses' then
    allowed := plan.feature_expenses;
    cap := plan.max_fixed_expenses;
    select count(*) into used from public.business_fixed_expenses where business_id = new.business_id;
  elsif tg_table_name = 'business_invoices' then
    allowed := plan.feature_expenses;
    cap := plan.max_invoices;
    select count(*) into used from public.business_invoices where business_id = new.business_id;
  elsif tg_table_name = 'business_ads' then
    allowed := plan.feature_ads;
    cap := case when new.placement = 'intro' then plan.max_intro_ads else plan.max_banner_ads end;
    select count(*) into used
    from public.business_ads
    where business_id = new.business_id
      and placement = new.placement;
  elsif tg_table_name = 'menu_orders' then
    allowed := case when new.order_source = 'pos' then plan.feature_pos else plan.feature_ordering end;
    cap := plan.max_monthly_orders;
    select count(*) into used
    from public.menu_orders
    where business_id = new.business_id
      and created_at >= date_trunc('month', now());
  elsif tg_table_name = 'menu_reservations' then
    allowed := plan.feature_reservations;
    cap := plan.max_monthly_reservations;
    select count(*) into used
    from public.menu_reservations
    where business_id = new.business_id
      and created_at >= date_trunc('month', now());
  elsif tg_table_name = 'menu_order_reviews' then
    allowed := plan.feature_reviews;
    cap := 100000;
    used := 0;
  else
    return new;
  end if;

  if not allowed or (cap is not null and used >= cap) then
    raise exception 'plan_limit' using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists tr_plan_capacity_coupons on public.business_coupons;
create trigger tr_plan_capacity_coupons before insert on public.business_coupons
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_employees on public.hr_employees;
create trigger tr_plan_capacity_employees before insert on public.hr_employees
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_roles on public.team_roles;
create trigger tr_plan_capacity_roles before insert on public.team_roles
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_tables on public.restaurant_tables;
create trigger tr_plan_capacity_tables before insert on public.restaurant_tables
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_fixed on public.business_fixed_expenses;
create trigger tr_plan_capacity_fixed before insert on public.business_fixed_expenses
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_invoices on public.business_invoices;
create trigger tr_plan_capacity_invoices before insert on public.business_invoices
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_ads on public.business_ads;
create trigger tr_plan_capacity_ads before insert on public.business_ads
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_orders on public.menu_orders;
create trigger tr_plan_capacity_orders before insert on public.menu_orders
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_reservations on public.menu_reservations;
create trigger tr_plan_capacity_reservations before insert on public.menu_reservations
  for each row execute function public.enforce_plan_capacity();

drop trigger if exists tr_plan_capacity_reviews on public.menu_order_reviews;
create trigger tr_plan_capacity_reviews before insert on public.menu_order_reviews
  for each row execute function public.enforce_plan_capacity();
