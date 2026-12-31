-- Allow French as a business default language.

alter table public.businesses
  drop constraint if exists businesses_default_language_values;

alter table public.businesses
  add constraint businesses_default_language_values
    check (default_language in ('en', 'ar', 'fr'));
