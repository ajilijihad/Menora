-- Account dashboard appearance chosen by the profile owner.
-- Null background keeps the theme default. Font and size fall back to the current dashboard look.

alter table public.profiles
  add column if not exists dashboard_background text;

alter table public.profiles
  add column if not exists dashboard_font text;

alter table public.profiles
  add column if not exists dashboard_font_size text;

alter table public.profiles
  drop constraint if exists profiles_dashboard_background_check;

alter table public.profiles
  add constraint profiles_dashboard_background_check
  check (dashboard_background is null or dashboard_background ~ '^#[0-9A-Fa-f]{6}$');

alter table public.profiles
  drop constraint if exists profiles_dashboard_font_check;

alter table public.profiles
  add constraint profiles_dashboard_font_check
  check (dashboard_font is null or dashboard_font in ('plex', 'noto', 'cairo', 'tajawal'));

alter table public.profiles
  drop constraint if exists profiles_dashboard_font_size_check;

alter table public.profiles
  add constraint profiles_dashboard_font_size_check
  check (dashboard_font_size is null or dashboard_font_size in ('small', 'medium', 'large'));
