-- Menu ad banners (one or more per business; public carousel when active).

create table public.business_ads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  image_path text not null,
  link_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_ads_sort_order_nonnegative check (sort_order >= 0),
  constraint business_ads_image_path_safe check (
    lower(image_path) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/ad-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and lower(image_path) like lower(business_id::text) || '/%'
  ),
  constraint business_ads_link_url_https check (
    link_url is null
    or link_url ~* '^https://'
  )
);

create index business_ads_business_active_idx
  on public.business_ads (business_id, is_active, sort_order, created_at desc);

create trigger tr_business_ads_set_updated_at
  before update on public.business_ads
  for each row execute function public.set_updated_at();

create trigger tr_business_ads_lock_business_id
  before update on public.business_ads
  for each row execute function public.lock_business_id();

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

create trigger tr_business_ads_limit
  before insert on public.business_ads
  for each row execute function public.limit_business_ads();

comment on table public.business_ads is
  'Promotional banners shown on the public menu; multiple active ads rotate as a carousel.';

alter table public.business_ads enable row level security;
alter table public.business_ads force row level security;

create policy business_ads_select
  on public.business_ads
  for select
  to anon, authenticated
  using (
    public.is_business_member(business_id)
    or public.is_platform_admin()
    or (
      is_active
      and exists (
        select 1
        from public.businesses
        where businesses.id = business_ads.business_id
          and businesses.status = 'active'
          and businesses.is_published
      )
    )
  );

create policy business_ads_insert
  on public.business_ads
  for insert
  to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy business_ads_update
  on public.business_ads
  for update
  to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));

create policy business_ads_delete
  on public.business_ads
  for delete
  to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

revoke all on table public.business_ads from public, anon, authenticated;
grant select on table public.business_ads to anon;
grant select, insert, update, delete on table public.business_ads to authenticated;
grant all on table public.business_ads to service_role;

-- Allow ad image uploads in the business-media bucket.
drop policy if exists business_media_insert on storage.objects;
drop policy if exists business_media_update on storage.objects;

create policy business_media_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'business-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(logo|cover|poster|ad)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

create policy business_media_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'business-media'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  )
  with check (
    bucket_id = 'business-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(logo|cover|poster|ad)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );
