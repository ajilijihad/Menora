-- Keep the last custom-domain status when a plan no longer includes domains,
-- then restore that status when the plan includes them again.

alter table public.custom_domains
  add column if not exists status_before_disable text;

alter table public.custom_domains
  drop constraint if exists custom_domains_status_before_disable_values;

alter table public.custom_domains
  add constraint custom_domains_status_before_disable_values
    check (
      status_before_disable is null
      or status_before_disable in ('pending', 'verified', 'active')
    );

update public.custom_domains
set status_before_disable = case
  when verified_at is not null then 'verified'
  else 'pending'
end
where status = 'disabled'
  and status_before_disable is null;

create or replace function public.sync_business_domains(target_business_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen public.custom_domains%rowtype;
begin
  if not (public.is_business_member(target_business_id) or public.is_platform_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if public.custom_domains_allowed(target_business_id) then
    if exists (
      select 1
      from public.custom_domains
      where custom_domains.business_id = target_business_id
        and custom_domains.status in ('pending', 'verified', 'active')
    ) then
      return;
    end if;

    select *
    into chosen
    from public.custom_domains
    where custom_domains.business_id = target_business_id
      and custom_domains.status = 'disabled'
    order by custom_domains.updated_at desc
    limit 1;

    if chosen.id is null then
      return;
    end if;

    update public.custom_domains
    set
      status = case
        when chosen.status_before_disable in ('pending', 'verified', 'active')
          and not (chosen.status_before_disable = 'active' and chosen.verified_at is null)
          then chosen.status_before_disable
        when chosen.verified_at is not null then 'verified'
        else 'pending'
      end,
      status_before_disable = null
    where custom_domains.id = chosen.id;
    return;
  end if;

  update public.custom_domains
  set
    status_before_disable = custom_domains.status,
    status = 'disabled'
  where custom_domains.business_id = target_business_id
    and custom_domains.status in ('pending', 'verified', 'active');
end;
$$;

create or replace function public.maintain_public_analytics()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  purged integer := 0;
  disabled integer := 0;
  restored integer := 0;
  business uuid;
begin
  with doomed as (
    select analytics_events.id
    from public.analytics_events
    where analytics_events.occurred_at < coalesce(
      (
        select now() - make_interval(days => subscription_plans.analytics_retention_days)
        from public.subscription_plans
        where subscription_plans.id = public.current_plan_id(analytics_events.business_id)
      ),
      now() - interval '7 days'
    )
    limit 2000
  )
  delete from public.analytics_events
  where id in (select doomed.id from doomed);
  get diagnostics purged = row_count;

  update public.custom_domains
  set
    status_before_disable = custom_domains.status,
    status = 'disabled'
  where status in ('pending', 'verified', 'active')
    and not public.custom_domains_allowed(business_id);
  get diagnostics disabled = row_count;

  for business in
    select distinct custom_domains.business_id
    from public.custom_domains
    where custom_domains.status = 'disabled'
      and public.custom_domains_allowed(custom_domains.business_id)
      and not exists (
        select 1
        from public.custom_domains as open_domain
        where open_domain.business_id = custom_domains.business_id
          and open_domain.status in ('pending', 'verified', 'active')
      )
  loop
    update public.custom_domains
    set
      status = case
        when custom_domains.status_before_disable in ('pending', 'verified', 'active')
          and not (custom_domains.status_before_disable = 'active' and custom_domains.verified_at is null)
          then custom_domains.status_before_disable
        when custom_domains.verified_at is not null then 'verified'
        else 'pending'
      end,
      status_before_disable = null
    where custom_domains.id = (
      select chosen.id
      from public.custom_domains as chosen
      where chosen.business_id = business
        and chosen.status = 'disabled'
      order by chosen.updated_at desc
      limit 1
    );
    restored := restored + 1;
  end loop;

  return jsonb_build_object('purged', purged, 'disabled', disabled, 'restored', restored);
end;
$$;
