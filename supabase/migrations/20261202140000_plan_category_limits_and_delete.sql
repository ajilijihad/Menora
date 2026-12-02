-- Category limits per plan + safe plan deletion.
-- Apply after 20261016090000_homepage_icon.sql.

alter table public.subscription_plans
  add column if not exists max_categories integer;

update public.subscription_plans
set max_categories = case code
  when 'free' then 10
  when 'starter' then 40
  when 'pro' then 200
  else greatest(10, least(100000, coalesce(max_products / 5, 10)))
end
where max_categories is null;

alter table public.subscription_plans
  alter column max_categories set default 10,
  alter column max_categories set not null;

alter table public.subscription_plans
  drop constraint if exists subscription_plans_max_categories_check;

alter table public.subscription_plans
  add constraint subscription_plans_max_categories_check
  check (max_categories between 1 and 100000);

create or replace function public.business_category_limit(target_business_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select subscription_plans.max_categories
      from public.subscription_plans
      where subscription_plans.id = public.current_plan_id(target_business_id)
    ),
    (
      select subscription_plans.max_categories
      from public.subscription_plans
      where subscription_plans.code = 'free'
        and subscription_plans.is_active
    ),
    10
  );
$$;

create or replace function public.enforce_category_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated')
    and (
      select count(*)
      from public.menu_categories
      where menu_categories.business_id = new.business_id
    ) >= public.business_category_limit(new.business_id)
  then
    raise exception 'category_limit'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists tr_menu_categories_enforce_plan_limit on public.menu_categories;
create trigger tr_menu_categories_enforce_plan_limit
  before insert on public.menu_categories
  for each row execute function public.enforce_category_limit();

drop function if exists public.admin_save_plan(
  uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, boolean, text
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
  target_reason text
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
  then
    raise exception 'plan details are not valid'
      using errcode = '23514';
  end if;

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
      custom_domains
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
      target_domains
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
    custom_domains = target_domains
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

create or replace function public.admin_delete_plan(
  target_id uuid,
  target_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid;
  existing public.subscription_plans%rowtype;
  used_count integer;
begin
  actor := public.admin_require(target_reason);

  if target_id is null then
    raise exception 'plan was not found'
      using errcode = '23514';
  end if;

  select * into existing
  from public.subscription_plans
  where subscription_plans.id = target_id
  for update;

  if not found then
    raise exception 'plan was not found'
      using errcode = '23514';
  end if;

  if existing.code = 'free' then
    raise exception 'the free plan cannot be deleted'
      using errcode = '23514';
  end if;

  select count(*)::integer into used_count
  from (
    select 1
    from public.subscriptions
    where subscriptions.plan_id = existing.id
       or subscriptions.requested_plan_id = existing.id
    union all
    select 1
    from public.payments
    where payments.plan_id = existing.id
  ) as refs;

  if used_count > 0 then
    raise exception 'plan is still referenced'
      using errcode = '23514';
  end if;

  delete from public.subscription_plans
  where subscription_plans.id = existing.id;

  perform public.admin_write_audit(
    actor,
    'plan_deleted',
    'subscription_plans',
    existing.id,
    target_reason,
    to_jsonb(existing),
    null
  );
end;
$$;

revoke all on function public.business_category_limit(uuid) from public;
grant execute on function public.business_category_limit(uuid) to anon, authenticated, service_role;

revoke all on function public.admin_save_plan(uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.admin_save_plan(uuid, text, text, text, integer, text, boolean, integer, integer, integer, integer, integer, boolean, text) to authenticated, service_role;

revoke all on function public.admin_delete_plan(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_delete_plan(uuid, text) to authenticated, service_role;

comment on column public.subscription_plans.max_categories is
  'Maximum menu categories allowed for a business on this plan.';

comment on function public.business_category_limit(uuid) is
  'Returns the category cap from the account current plan, or Free.';

comment on function public.admin_delete_plan(uuid, text) is
  'Deletes an unused non-free plan. Blocked while subscriptions or payments still reference it.';
