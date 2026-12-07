create or replace function public.limit_business_ads()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  current_count integer;
begin
  select count(*)::integer into current_count
  from public.business_ads
  where business_ads.business_id = new.business_id;

  if tg_op = 'INSERT' and current_count >= 8 then
    raise exception 'business ad limit reached';
  end if;

  return new;
end;
$$;

drop index if exists public.business_ads_business_placement_active_idx;

alter table public.business_ads
  drop constraint if exists business_ads_placement_check;

alter table public.business_ads
  drop column if exists placement;

comment on table public.business_ads is
  'Promotional banners shown on the public menu; multiple active ads rotate as a carousel.';
