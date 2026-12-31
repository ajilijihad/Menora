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
  time_zone text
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
    businesses.time_zone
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

drop view if exists public.public_businesses;

create view public.public_businesses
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
  time_zone
from public.businesses
where status = 'active'
  and is_published;

revoke all on table public.public_businesses from public, anon, authenticated;
grant select on table public.public_businesses to anon, authenticated, service_role;

revoke select (name_ar, description_ar) on table public.businesses from anon;

alter table public.businesses
  drop constraint if exists businesses_description_ar_length;

alter table public.businesses
  drop constraint if exists businesses_name_ar_length;

alter table public.businesses
  drop column if exists description_ar;

alter table public.businesses
  drop column if exists name_ar;
