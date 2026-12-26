-- Optional icon shown on each team role card.

alter table public.team_roles
  add column if not exists icon text;

alter table public.team_roles
  drop constraint if exists team_roles_icon_known;

alter table public.team_roles
  add constraint team_roles_icon_known check (
    icon is null
    or icon in (
      'shield',
      'clipboard',
      'wallet',
      'palette',
      'chef',
      'utensils',
      'bell',
      'bike',
      'calculator',
      'megaphone',
      'sparkles',
      'wrench',
      'calendar',
      'package',
      'headset',
      'users'
    )
  );
