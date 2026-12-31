import "server-only";

import {
  isHrAdjustmentKind,
  isHrAttendanceStatus,
  isHrDepartment,
  isHrEmployeeStatus,
  isHrEmploymentType,
  isHrLeaveStatus,
  isHrLeaveType,
  isHrSalaryPeriod,
  type HrAdjustmentKind,
  type HrAttendanceStatus,
  type HrDepartment,
  type HrEmployeeStatus,
  type HrEmploymentType,
  type HrLeaveStatus,
  type HrLeaveType,
  type HrPayslipStatus,
  type HrSalaryPeriod,
} from "@/lib/hr/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { throwQueryError } from "@/lib/supabase/query-error";

export type HrEmployeeRecord = {
  id: string;
  businessId: string;
  employeeCode: string | null;
  fullName: string;
  fullNameAr: string | null;
  fullNameFr: string | null;
  phone: string | null;
  email: string | null;
  nationalId: string | null;
  jobTitle: string;
  department: HrDepartment;
  employmentType: HrEmploymentType;
  status: HrEmployeeStatus;
  hireDate: string;
  endDate: string | null;
  salaryCents: number;
  salaryPeriod: HrSalaryPeriod;
  annualLeaveDays: number;
  bankName: string | null;
  bankAccount: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  address: string | null;
  notes: string | null;
  loginUsername: string | null;
  authUserId: string | null;
  accountCreatedAt: string | null;
  teamRoleId: string | null;
  hasAccount: boolean;
  createdAt: string;
};

export type HrLeaveRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: HrLeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: HrLeaveStatus;
  reviewNote: string | null;
  createdAt: string;
};

export type HrAttendanceRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  workDate: string;
  status: HrAttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  overtimeMinutes: number;
  notes: string | null;
};

export type HrAdjustmentRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  kind: HrAdjustmentKind;
  amountCents: number;
  reason: string | null;
  effectiveMonth: string;
  createdAt: string;
};

export type HrPayslipRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  periodMonth: string;
  baseSalaryCents: number;
  allowancesCents: number;
  bonusesCents: number;
  overtimeCents: number;
  deductionsCents: number;
  advancesCents: number;
  unpaidLeaveCents: number;
  netCents: number;
  status: HrPayslipStatus;
  paidAt: string | null;
};

function mapEmployee(row: {
  id: string;
  business_id: string;
  employee_code: string | null;
  full_name: string;
  full_name_ar: string | null;
  full_name_fr?: string | null;
  phone: string | null;
  email: string | null;
  national_id: string | null;
  job_title: string;
  department: string;
  employment_type: string;
  status: string;
  hire_date: string;
  end_date: string | null;
  salary_cents: number;
  salary_period: string;
  annual_leave_days: number;
  bank_name: string | null;
  bank_account: string | null;
  emergency_name: string | null;
  emergency_phone: string | null;
  address: string | null;
  notes: string | null;
  login_username: string | null;
  auth_user_id: string | null;
  account_created_at: string | null;
  team_role_id: string | null;
  created_at: string;
}): HrEmployeeRecord {
  return {
    id: row.id,
    businessId: row.business_id,
    employeeCode: row.employee_code,
    fullName: row.full_name,
    fullNameAr: row.full_name_ar,
    fullNameFr: row.full_name_fr ?? null,
    phone: row.phone,
    email: row.email,
    nationalId: row.national_id,
    jobTitle: row.job_title,
    department: isHrDepartment(row.department) ? row.department : "other",
    employmentType: isHrEmploymentType(row.employment_type) ? row.employment_type : "full_time",
    status: isHrEmployeeStatus(row.status) ? row.status : "active",
    hireDate: row.hire_date,
    endDate: row.end_date,
    salaryCents: row.salary_cents,
    salaryPeriod: isHrSalaryPeriod(row.salary_period) ? row.salary_period : "monthly",
    annualLeaveDays: row.annual_leave_days,
    bankName: row.bank_name,
    bankAccount: row.bank_account,
    emergencyName: row.emergency_name,
    emergencyPhone: row.emergency_phone,
    address: row.address,
    notes: row.notes,
    loginUsername: row.login_username,
    authUserId: row.auth_user_id,
    accountCreatedAt: row.account_created_at,
    teamRoleId: row.team_role_id,
    hasAccount: Boolean(row.login_username && row.auth_user_id),
    createdAt: row.created_at,
  };
}

const employeeColumns =
  "id, business_id, employee_code, full_name, full_name_ar, phone, email, national_id, job_title, department, employment_type, status, hire_date, end_date, salary_cents, salary_period, annual_leave_days, bank_name, bank_account, emergency_name, emergency_phone, address, notes, login_username, auth_user_id, account_created_at, team_role_id, created_at";
const employeeColumnsFr = `${employeeColumns}, full_name_fr`;

function missingFrenchName(error: { message?: string } | null): boolean {
  return (error?.message ?? "").includes("full_name_fr");
}

export async function listHrEmployees(businessId: string): Promise<HrEmployeeRecord[]> {
  const supabase = await createServerSupabaseClient();
  let result = await supabase
    .from("hr_employees")
    .select(employeeColumnsFr)
    .eq("business_id", businessId)
    .order("full_name", { ascending: true });
  if (result.error && missingFrenchName(result.error)) {
    result = await supabase
      .from("hr_employees")
      .select(employeeColumns)
      .eq("business_id", businessId)
      .order("full_name", { ascending: true }) as typeof result;
  }
  if (result.error) throwQueryError(result.error);
  return (result.data ?? []).map(mapEmployee);
}

export async function getHrEmployee(businessId: string, employeeId: string): Promise<HrEmployeeRecord | null> {
  const supabase = await createServerSupabaseClient();
  let result = await supabase
    .from("hr_employees")
    .select(employeeColumnsFr)
    .eq("business_id", businessId)
    .eq("id", employeeId)
    .maybeSingle();
  if (result.error && missingFrenchName(result.error)) {
    result = await supabase
      .from("hr_employees")
      .select(employeeColumns)
      .eq("business_id", businessId)
      .eq("id", employeeId)
      .maybeSingle() as typeof result;
  }
  if (result.error) throwQueryError(result.error);
  return result.data ? mapEmployee(result.data) : null;
}

export async function listHrLeaves(businessId: string, employeeId?: string): Promise<HrLeaveRecord[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("hr_leave_requests")
    .select("id, employee_id, leave_type, start_date, end_date, days, reason, status, review_note, created_at, hr_employees(full_name)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  if (employeeId) query = query.eq("employee_id", employeeId);
  const { data, error } = await query;
  if (error) throwQueryError(error);

  return (data ?? []).map((row) => {
    const employee = row.hr_employees as { full_name: string } | { full_name: string }[] | null;
    const name = Array.isArray(employee) ? employee[0]?.full_name : employee?.full_name;
    return {
      id: row.id,
      employeeId: row.employee_id,
      employeeName: name ?? "",
      leaveType: isHrLeaveType(row.leave_type) ? row.leave_type : "other",
      startDate: row.start_date,
      endDate: row.end_date,
      days: Number(row.days),
      reason: row.reason,
      status: isHrLeaveStatus(row.status) ? row.status : "pending",
      reviewNote: row.review_note,
      createdAt: row.created_at,
    };
  });
}

export async function listHrAbsences(
  businessId: string,
  fromDate: string,
  toDate: string,
): Promise<HrAttendanceRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("hr_attendance")
    .select("id, employee_id, work_date, status, check_in, check_out, overtime_minutes, notes, hr_employees(full_name)")
    .eq("business_id", businessId)
    .gte("work_date", fromDate)
    .lte("work_date", toDate)
    .in("status", ["absent", "half_day"])
    .order("work_date", { ascending: false });
  if (error) throwQueryError(error);
  return (data ?? []).map((row) => {
    const employee = row.hr_employees as { full_name: string } | { full_name: string }[] | null;
    const name = Array.isArray(employee) ? employee[0]?.full_name : employee?.full_name;
    return {
      id: row.id,
      employeeId: row.employee_id,
      employeeName: name ?? "",
      workDate: row.work_date,
      status: isHrAttendanceStatus(row.status) ? row.status : "absent",
      checkIn: row.check_in,
      checkOut: row.check_out,
      overtimeMinutes: row.overtime_minutes,
      notes: row.notes,
    };
  });
}

export async function listHrAdjustments(
  businessId: string,
  options?: { employeeId?: string; month?: string },
): Promise<HrAdjustmentRecord[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("hr_adjustments")
    .select("id, employee_id, kind, amount_cents, reason, effective_month, created_at, hr_employees(full_name)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  if (options?.employeeId) query = query.eq("employee_id", options.employeeId);
  if (options?.month) query = query.eq("effective_month", options.month);
  const { data, error } = await query;
  if (error) throwQueryError(error);
  return (data ?? []).map((row) => {
    const employee = row.hr_employees as { full_name: string } | { full_name: string }[] | null;
    const name = Array.isArray(employee) ? employee[0]?.full_name : employee?.full_name;
    return {
      id: row.id,
      employeeId: row.employee_id,
      employeeName: name ?? "",
      kind: isHrAdjustmentKind(row.kind) ? row.kind : "deduction",
      amountCents: row.amount_cents,
      reason: row.reason,
      effectiveMonth: row.effective_month,
      createdAt: row.created_at,
    };
  });
}

export async function listHrPayslips(businessId: string, month: string): Promise<HrPayslipRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("hr_payslips")
    .select(
      "id, employee_id, period_month, base_salary_cents, allowances_cents, bonuses_cents, overtime_cents, deductions_cents, advances_cents, unpaid_leave_cents, net_cents, status, paid_at, hr_employees(full_name)",
    )
    .eq("business_id", businessId)
    .eq("period_month", month)
    .order("created_at", { ascending: true });
  if (error) throwQueryError(error);
  return (data ?? []).map((row) => {
    const employee = row.hr_employees as { full_name: string } | { full_name: string }[] | null;
    const name = Array.isArray(employee) ? employee[0]?.full_name : employee?.full_name;
    return {
      id: row.id,
      employeeId: row.employee_id,
      employeeName: name ?? "",
      periodMonth: row.period_month,
      baseSalaryCents: row.base_salary_cents,
      allowancesCents: row.allowances_cents,
      bonusesCents: row.bonuses_cents,
      overtimeCents: row.overtime_cents,
      deductionsCents: row.deductions_cents,
      advancesCents: row.advances_cents,
      unpaidLeaveCents: row.unpaid_leave_cents,
      netCents: row.net_cents,
      status: row.status === "paid" ? "paid" : "draft",
      paidAt: row.paid_at,
    };
  });
}
