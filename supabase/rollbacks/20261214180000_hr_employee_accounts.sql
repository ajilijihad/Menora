drop index if exists public.hr_employees_login_username_uidx;

alter table public.hr_employees
  drop constraint if exists hr_employees_account_pair;

alter table public.hr_employees
  drop constraint if exists hr_employees_login_username_length;

alter table public.hr_employees
  drop column if exists account_created_at,
  drop column if exists auth_user_id,
  drop column if exists login_username;
