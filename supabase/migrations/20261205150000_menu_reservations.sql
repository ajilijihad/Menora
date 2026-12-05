-- Customer table reservations for the public menu + restaurant dashboard.

create table public.menu_reservations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_user_id uuid not null references public.profiles (id) on delete cascade,
  public_code text not null,
  guest_name text not null,
  guest_phone text not null,
  party_size integer not null,
  reserved_at timestamptz not null,
  status text not null default 'pending',
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_reservations_public_code_format check (public_code ~ '^[A-Z0-9]{4,12}$'),
  constraint menu_reservations_guest_name_length check (char_length(guest_name) between 1 and 120),
  constraint menu_reservations_guest_phone_length check (char_length(guest_phone) between 6 and 40),
  constraint menu_reservations_party_size_range check (party_size between 1 and 30),
  constraint menu_reservations_note_length check (customer_note is null or char_length(customer_note) <= 500),
  constraint menu_reservations_status_values check (
    status in ('pending', 'confirmed', 'cancelled', 'completed')
  )
);

create unique index menu_reservations_business_code_uidx
  on public.menu_reservations (business_id, public_code);

create index menu_reservations_business_reserved_idx
  on public.menu_reservations (business_id, reserved_at desc);

create index menu_reservations_customer_idx
  on public.menu_reservations (customer_user_id, created_at desc);

create trigger tr_menu_reservations_set_updated_at
  before update on public.menu_reservations
  for each row execute function public.set_updated_at();

comment on table public.menu_reservations is
  'Customer table reservations placed from the public menu.';

alter table public.menu_reservations enable row level security;
alter table public.menu_reservations force row level security;

create policy menu_reservations_select
  on public.menu_reservations
  for select
  to authenticated
  using (
    customer_user_id = auth.uid()
    or public.is_business_member(business_id)
    or public.is_platform_admin()
  );

create policy menu_reservations_insert
  on public.menu_reservations
  for insert
  to authenticated
  with check (
    customer_user_id = auth.uid()
    and exists (
      select 1
      from public.business_ordering_settings as settings
      join public.businesses as businesses on businesses.id = settings.business_id
      where settings.business_id = menu_reservations.business_id
        and settings.reservation_enabled
        and businesses.status = 'active'
        and businesses.is_published
    )
  );

create policy menu_reservations_update
  on public.menu_reservations
  for update
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    or public.is_platform_admin()
  )
  with check (
    public.has_business_role(business_id, array['owner', 'manager', 'editor'])
    or public.is_platform_admin()
  );

revoke all on table public.menu_reservations from public, anon, authenticated;
grant select, insert, update on table public.menu_reservations to authenticated;
grant all on table public.menu_reservations to service_role;
