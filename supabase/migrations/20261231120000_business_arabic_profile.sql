-- Arabic restaurant name and description for the public menu.
-- Apply after 20261230191600_business_whatsapp.sql.

alter table public.businesses
  add column if not exists name_ar text,
  add column if not exists description_ar text;

alter table public.businesses
  drop constraint if exists businesses_name_ar_length;

alter table public.businesses
  add constraint businesses_name_ar_length
    check (name_ar is null or char_length(btrim(name_ar)) between 1 and 120);

alter table public.businesses
  drop constraint if exists businesses_description_ar_length;

alter table public.businesses
  add constraint businesses_description_ar_length
    check (description_ar is null or char_length(btrim(description_ar)) between 1 and 2000);

comment on column public.businesses.name_ar is
  'Optional Arabic business name shown on the Arabic public menu.';
comment on column public.businesses.description_ar is
  'Optional Arabic business description shown on the Arabic public menu.';

grant select (name_ar, description_ar) on table public.businesses to anon;

create or replace view public.public_businesses
with (security_barrier = true, security_invoker = true) as
select
  id,
  name,
  slug,
  description,
  currency,
  business_type,
  logo_path,
  cover_path,
  phone,
  address,
  map_url,
  opening_hours,
  social_links,
  default_language,
  time_zone,
  name_ar,
  description_ar
from public.businesses
where status = 'active'
  and is_published;

drop function if exists public.published_business(text);

create function public.published_business(target_slug text)
returns table (
  id uuid,
  name text,
  slug text,
  description text,
  currency text,
  business_type text,
  logo_path text,
  cover_path text,
  phone text,
  address text,
  map_url text,
  opening_hours jsonb,
  social_links jsonb,
  default_language text,
  time_zone text,
  name_ar text,
  description_ar text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    businesses.id,
    businesses.name,
    businesses.slug,
    businesses.description,
    businesses.currency,
    businesses.business_type,
    businesses.logo_path,
    businesses.cover_path,
    businesses.phone,
    businesses.address,
    businesses.map_url,
    businesses.opening_hours,
    businesses.social_links,
    businesses.default_language,
    businesses.time_zone,
    businesses.name_ar,
    businesses.description_ar
  from public.businesses
  where businesses.slug = target_slug
    and target_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    and char_length(target_slug) <= 60
    and businesses.status = 'active'
    and businesses.is_published
    and businesses.suspended_at is null;
$$;

revoke all on function public.published_business(text) from public;
grant execute on function public.published_business(text) to anon, authenticated;

comment on function public.published_business(text) is
  'Published active business profile for the public menu. Omits owner_id and private settings.';
