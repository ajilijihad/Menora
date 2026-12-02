revoke insert on table public.business_ordering_settings from authenticated;

drop policy if exists business_ordering_settings_insert on public.business_ordering_settings;
