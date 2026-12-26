-- Dashboard accent color for each business. Defaults to the current orange.

alter table public.businesses
  add column if not exists dashboard_color text not null default '#ff5a24';

alter table public.businesses
  drop constraint if exists businesses_dashboard_color_check;

alter table public.businesses
  add constraint businesses_dashboard_color_check
  check (dashboard_color ~ '^#[0-9A-Fa-f]{6}$');
