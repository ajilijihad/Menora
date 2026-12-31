-- Revert French content columns. Restores the Arabic public business profile.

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
  time_zone,
  name_ar,
  description_ar
from public.businesses
where status = 'active'
  and is_published;

revoke all on table public.public_businesses from public, anon, authenticated;
grant select on table public.public_businesses to anon, authenticated, service_role;

revoke select (name_fr, description_fr) on table public.businesses from anon;

alter table public.hr_employees
  drop constraint if exists hr_employees_name_fr_length;
alter table public.hr_employees
  drop column if exists full_name_fr;

alter table public.menu_order_items
  drop constraint if exists menu_order_items_name_fr_length;
alter table public.menu_order_items
  drop column if exists name_fr;

alter table public.product_addons
  drop constraint if exists product_addons_name_fr_length;
alter table public.product_addons
  drop column if exists name_fr;

alter table public.product_variants
  drop constraint if exists product_variants_name_fr_length;
alter table public.product_variants
  drop column if exists name_fr;

drop index if exists public.menu_products_category_name_fr_key;
alter table public.menu_products
  drop constraint if exists menu_products_description_fr_length;
alter table public.menu_products
  drop constraint if exists menu_products_name_fr_length;
alter table public.menu_products
  drop column if exists description_fr;
alter table public.menu_products
  drop column if exists name_fr;

drop index if exists public.menu_categories_business_name_fr_key;
alter table public.menu_categories
  drop constraint if exists menu_categories_description_fr_length;
alter table public.menu_categories
  drop constraint if exists menu_categories_name_fr_length;
alter table public.menu_categories
  drop column if exists description_fr;
alter table public.menu_categories
  drop column if exists name_fr;

alter table public.businesses
  drop constraint if exists businesses_description_fr_length;
alter table public.businesses
  drop constraint if exists businesses_name_fr_length;
alter table public.businesses
  drop column if exists description_fr;
alter table public.businesses
  drop column if exists name_fr;
