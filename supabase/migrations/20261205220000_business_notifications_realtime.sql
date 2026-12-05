-- Live dashboard updates when notifications are created.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'business_notifications'
  ) then
    execute 'alter publication supabase_realtime add table public.business_notifications';
  end if;
end
$$;
