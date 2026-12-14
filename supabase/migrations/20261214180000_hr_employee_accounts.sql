-- Login accounts for restaurant staff created by HR without email activation.

alter table public.hr_employees
  add column if not exists login_username text,
  add column if not exists auth_user_id uuid unique,
  add column if not exists account_created_at timestamptz;

alter table public.hr_employees
  drop constraint if exists hr_employees_login_username_length;

alter table public.hr_employees
  add constraint hr_employees_login_username_length
  check (
    login_username is null
    or (
      char_length(login_username) between 3 and 40
      and login_username ~ '^[a-z0-9][a-z0-9._-]*$'
    )
  );

alter table public.hr_employees
  drop constraint if exists hr_employees_account_pair;

alter table public.hr_employees
  add constraint hr_employees_account_pair
  check (
    (login_username is null and auth_user_id is null and account_created_at is null)
    or (login_username is not null and auth_user_id is not null and account_created_at is not null)
  );

create unique index if not exists hr_employees_login_username_uidx
  on public.hr_employees (login_username)
  where login_username is not null;

comment on column public.hr_employees.login_username is
  'Staff login identifier assigned by HR. Globally unique, lowercase.';
comment on column public.hr_employees.auth_user_id is
  'Auth user created for this staff member without email activation.';
comment on column public.hr_employees.account_created_at is
  'When HR created the staff login account.';
