-- Custom team roles with per-feature CRUD permissions, linked to HR staff accounts.

create table public.team_roles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint team_roles_name_length check (char_length(name) between 1 and 80),
  constraint team_roles_description_length check (description is null or char_length(description) <= 400)
);

create unique index team_roles_business_name_uidx
  on public.team_roles (business_id, lower(name));

create index team_roles_business_idx
  on public.team_roles (business_id, name);

create trigger tr_team_roles_set_updated_at
  before update on public.team_roles
  for each row execute function public.set_updated_at();

create table public.team_role_permissions (
  role_id uuid not null references public.team_roles (id) on delete cascade,
  feature text not null,
  action text not null,
  created_at timestamptz not null default now(),
  primary key (role_id, feature, action),
  constraint team_role_permissions_feature_check check (
    feature in (
      'dashboard',
      'menu',
      'design',
      'qr',
      'orders',
      'pos',
      'tables',
      'reservations',
      'customers',
      'ads',
      'reviews',
      'coupons',
      'loyalty',
      'tax',
      'hr',
      'expenses',
      'profit',
      'analytics',
      'domain',
      'settings',
      'team'
    )
  ),
  constraint team_role_permissions_action_check check (
    action in ('view', 'create', 'edit', 'delete')
  )
);

create index team_role_permissions_role_idx
  on public.team_role_permissions (role_id);

alter table public.hr_employees
  add column if not exists team_role_id uuid references public.team_roles (id) on delete set null;

create index if not exists hr_employees_team_role_idx
  on public.hr_employees (team_role_id)
  where team_role_id is not null;

alter table public.team_roles enable row level security;
alter table public.team_roles force row level security;
alter table public.team_role_permissions enable row level security;
alter table public.team_role_permissions force row level security;

create policy team_roles_select on public.team_roles
  for select to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    or public.is_platform_admin()
  );
create policy team_roles_insert on public.team_roles
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy team_roles_update on public.team_roles
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy team_roles_delete on public.team_roles
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy team_role_permissions_select on public.team_role_permissions
  for select to authenticated
  using (
    exists (
      select 1
      from public.team_roles as r
      where r.id = role_id
        and (
          public.has_business_role(r.business_id, array['owner', 'manager', 'editor'])
          or public.is_platform_admin()
        )
    )
  );
create policy team_role_permissions_insert on public.team_role_permissions
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.team_roles as r
      where r.id = role_id
        and public.has_business_role(r.business_id, array['owner', 'manager'])
    )
  );
create policy team_role_permissions_update on public.team_role_permissions
  for update to authenticated
  using (
    exists (
      select 1
      from public.team_roles as r
      where r.id = role_id
        and public.has_business_role(r.business_id, array['owner', 'manager'])
    )
  )
  with check (
    exists (
      select 1
      from public.team_roles as r
      where r.id = role_id
        and public.has_business_role(r.business_id, array['owner', 'manager'])
    )
  );
create policy team_role_permissions_delete on public.team_role_permissions
  for delete to authenticated
  using (
    exists (
      select 1
      from public.team_roles as r
      where r.id = role_id
        and public.has_business_role(r.business_id, array['owner', 'manager'])
    )
  );

revoke all on table public.team_roles from public, anon, authenticated;
revoke all on table public.team_role_permissions from public, anon, authenticated;

grant select, insert, update, delete on table public.team_roles to authenticated;
grant select, insert, update, delete on table public.team_role_permissions to authenticated;

grant all on table public.team_roles to service_role;
grant all on table public.team_role_permissions to service_role;

-- Staff can read their own employee row (for team-role permission checks after login).
create policy hr_employees_select_own on public.hr_employees
  for select to authenticated
  using (auth_user_id = auth.uid());

comment on table public.team_roles is 'Custom staff roles per business with fine-grained feature permissions.';
comment on table public.team_role_permissions is 'Per-role feature actions: view, create, edit, delete.';
comment on column public.hr_employees.team_role_id is 'Optional team role assigned to this staff member for dashboard permissions.';
