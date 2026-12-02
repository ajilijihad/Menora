-- Allow owners/managers to insert ordering settings rows (needed for upsert / missing seeds).

create policy business_ordering_settings_insert
  on public.business_ordering_settings
  for insert
  to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));

grant insert on table public.business_ordering_settings to authenticated;
