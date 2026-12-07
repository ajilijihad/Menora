-- Intro popup ads on the public menu (separate from carousel banners).

alter table public.business_ads
  add column if not exists placement text not null default 'banner';

alter table public.business_ads
  drop constraint if exists business_ads_placement_check;

alter table public.business_ads
  add constraint business_ads_placement_check
  check (placement in ('banner', 'intro'));

comment on column public.business_ads.placement is
  'banner = in-menu carousel; intro = full-screen popup when opening the menu.';

create index if not exists business_ads_business_placement_active_idx
  on public.business_ads (business_id, placement, is_active, sort_order, created_at desc);

-- Separate limits: up to 8 banners and 3 intro ads per business.
create or replace function public.limit_business_ads()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  current_count integer;
  max_allowed integer;
begin
  if new.placement = 'intro' then
    max_allowed := 3;
  else
    max_allowed := 8;
  end if;

  select count(*)::integer into current_count
  from public.business_ads
  where business_ads.business_id = new.business_id
    and business_ads.placement = new.placement;

  if tg_op = 'INSERT' and current_count >= max_allowed then
    raise exception 'business ad limit reached';
  end if;

  return new;
end;
$$;

comment on table public.business_ads is
  'Promotional ads for the public menu: carousel banners and intro popups.';
