-- Account dashboard color chosen by the profile owner.
-- Null means the account uses the platform default from the homepage.

alter table public.profiles
  add column if not exists dashboard_color text;

alter table public.profiles
  drop constraint if exists profiles_dashboard_color_check;

alter table public.profiles
  add constraint profiles_dashboard_color_check
  check (dashboard_color is null or dashboard_color ~ '^#[0-9A-Fa-f]{6}$');
