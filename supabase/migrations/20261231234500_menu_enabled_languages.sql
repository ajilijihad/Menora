-- Languages visitors can open on the public menu.
-- Apply after 20261231230000_french_content.sql.

alter table public.businesses
  add column if not exists enabled_languages text[] not null default array['en', 'ar', 'fr']::text[];

alter table public.businesses
  drop constraint if exists businesses_enabled_languages_values;

alter table public.businesses
  add constraint businesses_enabled_languages_values
    check (
      cardinality(enabled_languages) between 1 and 3
      and enabled_languages <@ array['en', 'ar', 'fr']::text[]
      and default_language = any (enabled_languages)
    );

comment on column public.businesses.enabled_languages is
  'Locales visitors can switch to on the public menu. Always includes default_language.';

grant select (enabled_languages) on table public.businesses to anon;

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
  description_ar,
  name_fr,
  description_fr,
  enabled_languages
from public.businesses
where status = 'active'
  and is_published;

revoke all on table public.public_businesses from public, anon, authenticated;
grant select on table public.public_businesses to anon, authenticated, service_role;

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
  description_ar text,
  name_fr text,
  description_fr text,
  enabled_languages text[]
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
    businesses.description_ar,
    businesses.name_fr,
    businesses.description_fr,
    businesses.enabled_languages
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
