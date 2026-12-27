-- Choose menu styles by name. Apply after 20261227003000_plan_feature_limits.sql.

alter table public.subscription_plans
  add column if not exists allowed_themes text[];

update public.subscription_plans
set allowed_themes = (
  array['modern-dark', 'clean-light', 'premium-gold', 'fresh-green', 'traditional-beige']
)[1:greatest(1, least(max_themes, 5))]
where allowed_themes is null;

alter table public.subscription_plans
  alter column allowed_themes set default array['modern-dark']::text[],
  alter column allowed_themes set not null;

create or replace function public.plan_themes_valid(themes text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select themes is not null
    and cardinality(themes) between 1 and 5
    and themes <@ array['modern-dark', 'clean-light', 'premium-gold', 'fresh-green', 'traditional-beige']::text[]
    and cardinality(themes) = (
      select count(distinct theme)
      from unnest(themes) as theme
    );
$$;

revoke all on function public.plan_themes_valid(text[]) from public, anon, authenticated;

alter table public.subscription_plans
  drop constraint if exists subscription_plans_allowed_themes_check;

alter table public.subscription_plans
  add constraint subscription_plans_allowed_themes_check check (public.plan_themes_valid(allowed_themes));

create or replace function public.theme_is_allowed(target_business_id uuid, theme text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.subscription_plans plans
    where plans.id = coalesce(
      public.current_plan_id(target_business_id),
      (
        select subscription_plans.id
        from public.subscription_plans
        where subscription_plans.code = 'free'
          and subscription_plans.is_active
        limit 1
      )
    )
    and theme = any (plans.allowed_themes)
  );
$$;

create or replace function public.entitled_menu_theme(target_business_id uuid, stored_theme text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when public.theme_is_allowed(target_business_id, stored_theme) then stored_theme
    else coalesce(
      (
        select plans.allowed_themes[1]
        from public.subscription_plans plans
        where plans.id = coalesce(
          public.current_plan_id(target_business_id),
          (
            select subscription_plans.id
            from public.subscription_plans
            where subscription_plans.code = 'free'
              and subscription_plans.is_active
            limit 1
          )
        )
      ),
      'modern-dark'
    )
  end;
$$;

create or replace function public.admin_set_plan_themes(
  target_id uuid,
  target_themes text[],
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
  chosen text[];
begin
  actor := public.admin_require(target_reason);
  if target_id is null or target_themes is null then
    raise exception 'plan details are not valid' using errcode = '23514';
  end if;

  select array_agg(item.theme order by item.ordinality)
  into chosen
  from unnest(array['modern-dark', 'clean-light', 'premium-gold', 'fresh-green', 'traditional-beige']::text[])
    with ordinality as item(theme, ordinality)
  where item.theme = any (target_themes);

  if chosen is null or cardinality(chosen) < 1 or cardinality(chosen) <> cardinality(target_themes) then
    raise exception 'plan details are not valid' using errcode = '23514';
  end if;

  select * into existing
  from public.subscription_plans
  where subscription_plans.id = target_id
  for update;

  if not found then
    raise exception 'plan was not found' using errcode = '23514';
  end if;

  update public.subscription_plans
  set
    allowed_themes = chosen,
    max_themes = cardinality(chosen)
  where subscription_plans.id = target_id;

  perform public.admin_write_audit(
    actor,
    'plan_updated',
    'subscription_plans',
    target_id,
    target_reason,
    to_jsonb(existing),
    (
      select to_jsonb(subscription_plans.*)
      from public.subscription_plans
      where subscription_plans.id = target_id
    )
  );
end;
$$;

revoke all on function public.admin_set_plan_themes(uuid, text[], text) from public, anon;
grant execute on function public.admin_set_plan_themes(uuid, text[], text) to authenticated, service_role;
