-- Separate customer accounts from restaurant-owner accounts.

alter table public.profiles
  add column if not exists account_kind text not null default 'business';

alter table public.profiles
  drop constraint if exists profiles_account_kind_values;

alter table public.profiles
  add constraint profiles_account_kind_values
  check (account_kind in ('customer', 'business'));

comment on column public.profiles.account_kind is
  'customer = ordering shopper; business = restaurant owner/staff dashboard user.';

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
    new.account_kind := old.account_kind;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind text;
begin
  kind := lower(coalesce(new.raw_user_meta_data ->> 'account_kind', 'business'));
  if kind is distinct from 'customer' and kind is distinct from 'business' then
    kind := 'business';
  end if;

  insert into public.profiles (id, email, full_name, account_kind)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    kind
  );
  return new;
end;
$$;
