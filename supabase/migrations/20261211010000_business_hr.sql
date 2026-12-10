-- Restaurant HR: employees, attendance, leave, salary adjustments, and payroll.

create table public.hr_employees (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_code text,
  full_name text not null,
  full_name_ar text,
  phone text,
  email text,
  national_id text,
  job_title text not null,
  department text not null default 'service',
  employment_type text not null default 'full_time',
  status text not null default 'active',
  hire_date date not null default current_date,
  end_date date,
  salary_cents integer not null default 0,
  salary_period text not null default 'monthly',
  annual_leave_days integer not null default 21,
  bank_name text,
  bank_account text,
  emergency_name text,
  emergency_phone text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hr_employees_name_length check (char_length(full_name) between 1 and 120),
  constraint hr_employees_name_ar_length check (full_name_ar is null or char_length(full_name_ar) <= 120),
  constraint hr_employees_code_length check (employee_code is null or char_length(employee_code) <= 40),
  constraint hr_employees_phone_length check (phone is null or char_length(phone) <= 40),
  constraint hr_employees_email_length check (email is null or char_length(email) <= 160),
  constraint hr_employees_national_id_length check (national_id is null or char_length(national_id) <= 40),
  constraint hr_employees_job_title_length check (char_length(job_title) between 1 and 80),
  constraint hr_employees_department_check check (
    department in ('management', 'kitchen', 'service', 'cashier', 'delivery', 'cleaning', 'other')
  ),
  constraint hr_employees_employment_type_check check (
    employment_type in ('full_time', 'part_time', 'contract', 'daily')
  ),
  constraint hr_employees_status_check check (
    status in ('active', 'on_leave', 'suspended', 'terminated')
  ),
  constraint hr_employees_salary_nonnegative check (salary_cents >= 0 and salary_cents <= 2000000000),
  constraint hr_employees_salary_period_check check (salary_period in ('monthly', 'daily', 'hourly')),
  constraint hr_employees_leave_days_range check (annual_leave_days >= 0 and annual_leave_days <= 365),
  constraint hr_employees_bank_name_length check (bank_name is null or char_length(bank_name) <= 80),
  constraint hr_employees_bank_account_length check (bank_account is null or char_length(bank_account) <= 80),
  constraint hr_employees_emergency_name_length check (emergency_name is null or char_length(emergency_name) <= 120),
  constraint hr_employees_emergency_phone_length check (emergency_phone is null or char_length(emergency_phone) <= 40),
  constraint hr_employees_address_length check (address is null or char_length(address) <= 240),
  constraint hr_employees_notes_length check (notes is null or char_length(notes) <= 2000),
  constraint hr_employees_end_after_hire check (end_date is null or end_date >= hire_date)
);

create unique index hr_employees_business_code_uidx
  on public.hr_employees (business_id, employee_code)
  where employee_code is not null;

create index hr_employees_business_status_idx
  on public.hr_employees (business_id, status, full_name);

create table public.hr_leave_requests (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  leave_type text not null,
  start_date date not null,
  end_date date not null,
  days numeric(6, 1) not null,
  reason text,
  status text not null default 'pending',
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hr_leave_type_check check (
    leave_type in ('annual', 'sick', 'unpaid', 'emergency', 'maternity', 'other')
  ),
  constraint hr_leave_status_check check (
    status in ('pending', 'approved', 'rejected', 'cancelled')
  ),
  constraint hr_leave_dates check (end_date >= start_date),
  constraint hr_leave_days_positive check (days > 0 and days <= 366),
  constraint hr_leave_reason_length check (reason is null or char_length(reason) <= 500),
  constraint hr_leave_review_length check (review_note is null or char_length(review_note) <= 500)
);

create index hr_leave_requests_business_status_idx
  on public.hr_leave_requests (business_id, status, start_date desc);

create index hr_leave_requests_employee_idx
  on public.hr_leave_requests (employee_id, start_date desc);

create table public.hr_attendance (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  work_date date not null,
  status text not null default 'present',
  check_in time,
  check_out time,
  overtime_minutes integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hr_attendance_status_check check (
    status in ('present', 'absent', 'late', 'half_day', 'leave', 'holiday')
  ),
  constraint hr_attendance_overtime_range check (overtime_minutes >= 0 and overtime_minutes <= 1440),
  constraint hr_attendance_notes_length check (notes is null or char_length(notes) <= 300),
  constraint hr_attendance_employee_day unique (employee_id, work_date)
);

create index hr_attendance_business_date_idx
  on public.hr_attendance (business_id, work_date desc);

create table public.hr_adjustments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  kind text not null,
  amount_cents integer not null,
  reason text,
  effective_month date not null,
  created_at timestamptz not null default now(),
  constraint hr_adjustments_kind_check check (
    kind in ('deduction', 'bonus', 'advance', 'allowance', 'overtime')
  ),
  constraint hr_adjustments_amount_positive check (amount_cents > 0 and amount_cents <= 2000000000),
  constraint hr_adjustments_reason_length check (reason is null or char_length(reason) <= 300),
  constraint hr_adjustments_month_start check (extract(day from effective_month) = 1)
);

create index hr_adjustments_business_month_idx
  on public.hr_adjustments (business_id, effective_month desc);

create index hr_adjustments_employee_month_idx
  on public.hr_adjustments (employee_id, effective_month desc);

create table public.hr_payslips (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  period_month date not null,
  base_salary_cents integer not null,
  allowances_cents integer not null default 0,
  bonuses_cents integer not null default 0,
  overtime_cents integer not null default 0,
  deductions_cents integer not null default 0,
  advances_cents integer not null default 0,
  unpaid_leave_cents integer not null default 0,
  net_cents integer not null,
  status text not null default 'draft',
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hr_payslips_month_start check (extract(day from period_month) = 1),
  constraint hr_payslips_status_check check (status in ('draft', 'paid')),
  constraint hr_payslips_amounts_nonnegative check (
    base_salary_cents >= 0
    and allowances_cents >= 0
    and bonuses_cents >= 0
    and overtime_cents >= 0
    and deductions_cents >= 0
    and advances_cents >= 0
    and unpaid_leave_cents >= 0
    and net_cents >= 0
  ),
  constraint hr_payslips_notes_length check (notes is null or char_length(notes) <= 500),
  constraint hr_payslips_employee_month unique (employee_id, period_month)
);

create index hr_payslips_business_month_idx
  on public.hr_payslips (business_id, period_month desc);

create trigger tr_hr_employees_set_updated_at
  before update on public.hr_employees
  for each row execute function public.set_updated_at();

create trigger tr_hr_employees_lock_business_id
  before update on public.hr_employees
  for each row execute function public.lock_business_id();

create trigger tr_hr_leave_requests_set_updated_at
  before update on public.hr_leave_requests
  for each row execute function public.set_updated_at();

create trigger tr_hr_leave_requests_lock_business_id
  before update on public.hr_leave_requests
  for each row execute function public.lock_business_id();

create trigger tr_hr_attendance_set_updated_at
  before update on public.hr_attendance
  for each row execute function public.set_updated_at();

create trigger tr_hr_attendance_lock_business_id
  before update on public.hr_attendance
  for each row execute function public.lock_business_id();

create trigger tr_hr_adjustments_lock_business_id
  before update on public.hr_adjustments
  for each row execute function public.lock_business_id();

create trigger tr_hr_payslips_set_updated_at
  before update on public.hr_payslips
  for each row execute function public.set_updated_at();

create trigger tr_hr_payslips_lock_business_id
  before update on public.hr_payslips
  for each row execute function public.lock_business_id();

create or replace function public.hr_child_matches_employee()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  owner_business uuid;
begin
  select business_id into owner_business
  from public.hr_employees
  where id = new.employee_id;

  if owner_business is null or owner_business <> new.business_id then
    raise exception 'hr employee business mismatch';
  end if;

  return new;
end;
$$;

create trigger tr_hr_leave_employee_business
  before insert or update on public.hr_leave_requests
  for each row execute function public.hr_child_matches_employee();

create trigger tr_hr_attendance_employee_business
  before insert or update on public.hr_attendance
  for each row execute function public.hr_child_matches_employee();

create trigger tr_hr_adjustments_employee_business
  before insert or update on public.hr_adjustments
  for each row execute function public.hr_child_matches_employee();

create trigger tr_hr_payslips_employee_business
  before insert or update on public.hr_payslips
  for each row execute function public.hr_child_matches_employee();

alter table public.hr_employees enable row level security;
alter table public.hr_employees force row level security;
alter table public.hr_leave_requests enable row level security;
alter table public.hr_leave_requests force row level security;
alter table public.hr_attendance enable row level security;
alter table public.hr_attendance force row level security;
alter table public.hr_adjustments enable row level security;
alter table public.hr_adjustments force row level security;
alter table public.hr_payslips enable row level security;
alter table public.hr_payslips force row level security;

create policy hr_employees_select on public.hr_employees
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy hr_employees_insert on public.hr_employees
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_employees_update on public.hr_employees
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_employees_delete on public.hr_employees
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy hr_leave_select on public.hr_leave_requests
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy hr_leave_insert on public.hr_leave_requests
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_leave_update on public.hr_leave_requests
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_leave_delete on public.hr_leave_requests
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy hr_attendance_select on public.hr_attendance
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy hr_attendance_insert on public.hr_attendance
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_attendance_update on public.hr_attendance
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_attendance_delete on public.hr_attendance
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy hr_adjustments_select on public.hr_adjustments
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy hr_adjustments_insert on public.hr_adjustments
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_adjustments_update on public.hr_adjustments
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_adjustments_delete on public.hr_adjustments
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

create policy hr_payslips_select on public.hr_payslips
  for select to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']) or public.is_platform_admin());
create policy hr_payslips_insert on public.hr_payslips
  for insert to authenticated
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_payslips_update on public.hr_payslips
  for update to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']))
  with check (public.has_business_role(business_id, array['owner', 'manager']));
create policy hr_payslips_delete on public.hr_payslips
  for delete to authenticated
  using (public.has_business_role(business_id, array['owner', 'manager']));

revoke all on table public.hr_employees from public, anon, authenticated;
revoke all on table public.hr_leave_requests from public, anon, authenticated;
revoke all on table public.hr_attendance from public, anon, authenticated;
revoke all on table public.hr_adjustments from public, anon, authenticated;
revoke all on table public.hr_payslips from public, anon, authenticated;

grant select, insert, update, delete on table public.hr_employees to authenticated;
grant select, insert, update, delete on table public.hr_leave_requests to authenticated;
grant select, insert, update, delete on table public.hr_attendance to authenticated;
grant select, insert, update, delete on table public.hr_adjustments to authenticated;
grant select, insert, update, delete on table public.hr_payslips to authenticated;

grant all on table public.hr_employees to service_role;
grant all on table public.hr_leave_requests to service_role;
grant all on table public.hr_attendance to service_role;
grant all on table public.hr_adjustments to service_role;
grant all on table public.hr_payslips to service_role;

comment on table public.hr_employees is 'Restaurant staff records, pay, and employment details.';
comment on table public.hr_leave_requests is 'Staff leave and vacation requests.';
comment on table public.hr_attendance is 'Daily staff attendance.';
comment on table public.hr_adjustments is 'Salary deductions, bonuses, advances, allowances, and overtime.';
comment on table public.hr_payslips is 'Monthly payroll slips per employee.';
