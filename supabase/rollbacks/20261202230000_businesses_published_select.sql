drop policy if exists businesses_select_private on public.businesses;

create policy businesses_select_private
  on public.businesses
  for select
  to authenticated
  using (public.is_business_member(id) or public.is_platform_admin());
