alter table public.businesses
  drop constraint if exists businesses_whatsapp_format;

alter table public.businesses
  drop column if exists whatsapp;
