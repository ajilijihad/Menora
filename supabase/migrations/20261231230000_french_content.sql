-- French names and descriptions for businesses, menus, orders, and staff.
-- Apply after 20261231223000_business_default_language_fr.sql.

alter table public.businesses
  add column if not exists name_fr text,
  add column if not exists description_fr text;

alter table public.businesses
  drop constraint if exists businesses_name_fr_length;

alter table public.businesses
  add constraint businesses_name_fr_length
    check (name_fr is null or char_length(btrim(name_fr)) between 1 and 120);

alter table public.businesses
  drop constraint if exists businesses_description_fr_length;

alter table public.businesses
  add constraint businesses_description_fr_length
    check (description_fr is null or char_length(btrim(description_fr)) between 1 and 2000);

comment on column public.businesses.name_fr is
  'Optional French business name shown on the French public menu.';
comment on column public.businesses.description_fr is
  'Optional French business description shown on the French public menu.';

grant select (name_fr, description_fr) on table public.businesses to anon;

alter table public.menu_categories
  add column if not exists name_fr text,
  add column if not exists description_fr text;

alter table public.menu_categories
  drop constraint if exists menu_categories_name_fr_length;

alter table public.menu_categories
  add constraint menu_categories_name_fr_length
    check (name_fr is null or char_length(btrim(name_fr)) between 1 and 120);

alter table public.menu_categories
  drop constraint if exists menu_categories_description_fr_length;

alter table public.menu_categories
  add constraint menu_categories_description_fr_length
    check (description_fr is null or char_length(description_fr) <= 2000);

create unique index if not exists menu_categories_business_name_fr_key
  on public.menu_categories (business_id, name_fr)
  where name_fr is not null;

alter table public.menu_products
  add column if not exists name_fr text,
  add column if not exists description_fr text;

alter table public.menu_products
  drop constraint if exists menu_products_name_fr_length;

alter table public.menu_products
  add constraint menu_products_name_fr_length
    check (name_fr is null or char_length(btrim(name_fr)) between 1 and 160);

alter table public.menu_products
  drop constraint if exists menu_products_description_fr_length;

alter table public.menu_products
  add constraint menu_products_description_fr_length
    check (description_fr is null or char_length(description_fr) <= 4000);

create unique index if not exists menu_products_category_name_fr_key
  on public.menu_products (category_id, name_fr)
  where name_fr is not null;

alter table public.product_variants
  add column if not exists name_fr text;

alter table public.product_variants
  drop constraint if exists product_variants_name_fr_length;

alter table public.product_variants
  add constraint product_variants_name_fr_length
    check (name_fr is null or char_length(btrim(name_fr)) between 1 and 120);

alter table public.product_addons
  add column if not exists name_fr text;

alter table public.product_addons
  drop constraint if exists product_addons_name_fr_length;

alter table public.product_addons
  add constraint product_addons_name_fr_length
    check (name_fr is null or char_length(btrim(name_fr)) between 1 and 120);

alter table public.menu_order_items
  add column if not exists name_fr text;

alter table public.menu_order_items
  drop constraint if exists menu_order_items_name_fr_length;

alter table public.menu_order_items
  add constraint menu_order_items_name_fr_length
    check (name_fr is null or char_length(name_fr) between 1 and 200);

alter table public.hr_employees
  add column if not exists full_name_fr text;

alter table public.hr_employees
  drop constraint if exists hr_employees_name_fr_length;

alter table public.hr_employees
  add constraint hr_employees_name_fr_length
    check (full_name_fr is null or char_length(full_name_fr) <= 120);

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
  description_fr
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
  description_fr text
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
    businesses.description_fr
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
