drop trigger if exists tr_hr_payslips_employee_business on public.hr_payslips;
drop trigger if exists tr_hr_adjustments_employee_business on public.hr_adjustments;
drop trigger if exists tr_hr_attendance_employee_business on public.hr_attendance;
drop trigger if exists tr_hr_leave_employee_business on public.hr_leave_requests;
drop function if exists public.hr_child_matches_employee();

drop table if exists public.hr_payslips;
drop table if exists public.hr_adjustments;
drop table if exists public.hr_attendance;
drop table if exists public.hr_leave_requests;
drop table if exists public.hr_employees;
