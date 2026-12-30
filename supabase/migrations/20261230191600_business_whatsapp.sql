-- Restaurant WhatsApp number used by POS to send delivery locations.

alter table public.businesses
  add column if not exists whatsapp text;

alter table public.businesses
  drop constraint if exists businesses_whatsapp_format;

alter table public.businesses
  add constraint businesses_whatsapp_format
  check (whatsapp is null or whatsapp ~ '^\+?[0-9][0-9 ()-]{6,31}$');
