-- Business expenses: recurring fixed costs and operating invoices with receipt images.

create table public.business_fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  category text not null default 'other',
  amount_cents integer not null,
  frequency text not null default 'monthly',
  start_date date not null default current_date,
  end_date date,
  due_day integer,
  vendor text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_fixed_expenses_name_length check (char_length(name) between 1 and 120),
  constraint business_fixed_expenses_category_check check (
    category in ('rent', 'subscription', 'utilities', 'insurance', 'software', 'maintenance', 'other')
  ),
  constraint business_fixed_expenses_amount_positive check (amount_cents > 0 and amount_cents <= 2000000000),
  constraint business_fixed_expenses_frequency_check check (
    frequency in ('weekly', 'monthly', 'quarterly', 'yearly')
  ),
  constraint business_fixed_expenses_dates check (end_date is null or end_date >= start_date),
  constraint business_fixed_expenses_due_day check (due_day is null or due_day between 1 and 31),
  constraint business_fixed_expenses_vendor_length check (vendor is null or char_length(vendor) <= 120),
  constraint business_fixed_expenses_notes_length check (notes is null or char_length(notes) <= 500)
);

create index business_fixed_expenses_business_idx
  on public.business_fixed_expenses (business_id, is_active, name);

create table public.business_invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  vendor text,
  invoice_number text,
  category text not null default 'other',
  invoice_date date not null default current_date,
  due_date date,
  amount_cents integer not null,
  tax_cents integer not null default 0,
  paid_amount_cents integer not null default 0,
  payment_status text not null default 'unpaid',
  payment_method text,
  notes text,
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_invoices_name_length check (char_length(name) between 1 and 120),
  constraint business_invoices_vendor_length check (vendor is null or char_length(vendor) <= 120),
  constraint business_invoices_number_length check (invoice_number is null or char_length(invoice_number) <= 60),
  constraint business_invoices_category_check check (
    category in (
      'produce',
      'meat',
      'dairy',
      'bakery',
      'beverages',
      'supplies',
      'packaging',
      'cleaning',
      'equipment',
      'utilities',
      'delivery',
      'maintenance',
      'other'
    )
  ),
  constraint business_invoices_amount_positive check (amount_cents > 0 and amount_cents <= 2000000000),
  constraint business_invoices_tax_range check (tax_cents >= 0 and tax_cents <= amount_cents),
  constraint business_invoices_paid_range check (paid_amount_cents >= 0 and paid_amount_cents <= amount_cents),
  constraint business_invoices_status_check check (payment_status in ('unpaid', 'partial', 'paid')),
  constraint business_invoices_method_check check (
    payment_method is null or payment_method in ('cash', 'card', 'transfer', 'other')
  ),
  constraint business_invoices_due_after check (due_date is null or due_date >= invoice_date),
  constraint business_invoices_notes_length check (notes is null or char_length(notes) <= 500),
  constraint business_invoices_image_path_length check (image_path is null or char_length(image_path) <= 240),
  constraint business_invoices_status_amounts check (
    (payment_status = 'unpaid' and paid_amount_cents = 0)
    or (payment_status = 'paid' and paid_amount_cents = amount_cents)
    or (payment_status = 'partial' and paid_amount_cents > 0 and paid_amount_cents < amount_cents)
  )
);

create index business_invoices_business_date_idx
  on public.business_invoices (business_id, invoice_date desc);

create index business_invoices_business_status_idx
  on public.business_invoices (business_id, payment_status, due_date);

create trigger tr_business_fixed_expenses_set_updated_at
  before update on public.business_fixed_expenses
  for each row execute function public.set_updated_at();

create trigger tr_business_fixed_expenses_lock_business_id
  before update on public.business_fixed_expenses
  for each row execute function public.lock_business_id();

create trigger tr_business_invoices_set_updated_at
  before update on public.business_invoices
  for each row execute function public.set_updated_at();

create trigger tr_business_invoices_lock_business_id
  before update on public.business_invoices
  for each row execute function public.lock_business_id();

alter table public.business_fixed_expenses enable row level security;
alter table public.business_fixed_expenses force row level security;
alter table public.business_invoices enable row level security;
alter table public.business_invoices force row level security;

create policy business_fixed_expenses_select on public.business_fixed_expenses
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy business_fixed_expenses_insert on public.business_fixed_expenses
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy business_fixed_expenses_update on public.business_fixed_expenses
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy business_fixed_expenses_delete on public.business_fixed_expenses
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy business_invoices_select on public.business_invoices
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy business_invoices_insert on public.business_invoices
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy business_invoices_update on public.business_invoices
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy business_invoices_delete on public.business_invoices
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

revoke all on table public.business_fixed_expenses from public, anon, authenticated;
revoke all on table public.business_invoices from public, anon, authenticated;
grant select, insert, update, delete on table public.business_fixed_expenses to authenticated;
grant select, insert, update, delete on table public.business_invoices to authenticated;
grant all on table public.business_fixed_expenses to service_role;
grant all on table public.business_invoices to service_role;

comment on table public.business_fixed_expenses is 'Recurring business costs such as rent and subscriptions.';
comment on table public.business_invoices is 'Operating expense invoices with optional receipt images.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'invoice-media',
  'invoice-media',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy invoice_media_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'invoice-media'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

create policy invoice_media_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'invoice-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

create policy invoice_media_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'invoice-media'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  )
  with check (
    bucket_id = 'invoice-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

create policy invoice_media_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'invoice-media'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );
