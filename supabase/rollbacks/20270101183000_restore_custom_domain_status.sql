-- Restore the previous domain sync behavior and drop the saved status column.

create or replace function public.sync_business_domains(target_business_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (public.is_business_member(target_business_id) or public.is_platform_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  update public.custom_domains
  set status = 'disabled'
  where custom_domains.business_id = target_business_id
    and custom_domains.status in ('pending', 'verified', 'active')
    and not public.custom_domains_allowed(target_business_id);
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
  set status = 'disabled'
  where status in ('pending', 'verified', 'active')
    and not public.custom_domains_allowed(business_id);
  get diagnostics disabled = row_count;

  return jsonb_build_object('purged', purged, 'disabled', disabled);
end;
$$;

alter table public.custom_domains
  drop constraint if exists custom_domains_status_before_disable_values;

alter table public.custom_domains
  drop column if exists status_before_disable;
