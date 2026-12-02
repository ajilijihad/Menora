create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.id := old.id;
    new.email := old.email;
    new.is_platform_admin := old.is_platform_admin;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

alter table public.profiles
  drop constraint if exists profiles_account_kind_values;

alter table public.profiles
  drop column if exists account_kind;
