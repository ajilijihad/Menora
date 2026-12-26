export const hrDepartments = [
  "management",
  "kitchen",
  "service",
  "cashier",
  "delivery",
  "cleaning",
  "other",
] as const;
export type HrDepartment = (typeof hrDepartments)[number];

export const hrEmploymentTypes = ["full_time", "part_time", "contract", "daily"] as const;
export type HrEmploymentType = (typeof hrEmploymentTypes)[number];

export const hrEmployeeStatuses = ["active", "on_leave", "suspended", "terminated"] as const;
export type HrEmployeeStatus = (typeof hrEmployeeStatuses)[number];

export const hrSalaryPeriods = ["monthly", "daily", "hourly"] as const;
export type HrSalaryPeriod = (typeof hrSalaryPeriods)[number];

export const hrLeaveTypes = ["annual", "sick", "unpaid", "emergency", "maternity", "other"] as const;
export type HrLeaveType = (typeof hrLeaveTypes)[number];

export const hrLeaveStatuses = ["pending", "approved", "rejected", "cancelled"] as const;
export type HrLeaveStatus = (typeof hrLeaveStatuses)[number];

export const hrAttendanceStatuses = ["present", "absent", "late", "half_day", "leave", "holiday"] as const;
export type HrAttendanceStatus = (typeof hrAttendanceStatuses)[number];

export const hrAdjustmentKinds = ["deduction", "bonus", "advance", "allowance", "overtime"] as const;
export type HrAdjustmentKind = (typeof hrAdjustmentKinds)[number];

export const hrPayslipStatuses = ["draft", "paid"] as const;
export type HrPayslipStatus = (typeof hrPayslipStatuses)[number];

export type HrMessageCode =
  | "saved"
  | "deleted"
  | "invalid"
  | "forbidden"
  | "plan_limit"
  | "not_found"
  | "save_failed"
  | "duplicate_code"
  | "leave_saved"
  | "leave_reviewed"
  | "attendance_saved"
  | "attendance_deleted"
  | "adjustment_saved"
  | "adjustment_deleted"
  | "payroll_generated"
  | "payroll_paid"
  | "account_created"
  | "account_updated"
  | "account_removed"
  | "account_exists"
  | "username_taken"
  | "username_invalid"
  | "password_invalid"
  | "account_failed";

export function isHrDepartment(value: string): value is HrDepartment {
  return (hrDepartments as readonly string[]).includes(value);
}

export function isHrEmploymentType(value: string): value is HrEmploymentType {
  return (hrEmploymentTypes as readonly string[]).includes(value);
}

export function isHrEmployeeStatus(value: string): value is HrEmployeeStatus {
  return (hrEmployeeStatuses as readonly string[]).includes(value);
}

export function isHrSalaryPeriod(value: string): value is HrSalaryPeriod {
  return (hrSalaryPeriods as readonly string[]).includes(value);
}

export function isHrLeaveType(value: string): value is HrLeaveType {
  return (hrLeaveTypes as readonly string[]).includes(value);
}

export function isHrLeaveStatus(value: string): value is HrLeaveStatus {
  return (hrLeaveStatuses as readonly string[]).includes(value);
}

export function isHrAttendanceStatus(value: string): value is HrAttendanceStatus {
  return (hrAttendanceStatuses as readonly string[]).includes(value);
}

export function isHrAdjustmentKind(value: string): value is HrAdjustmentKind {
  return (hrAdjustmentKinds as readonly string[]).includes(value);
}

export function monthStart(value: string): string | null {
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(value.trim());
  if (!match) return null;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return `${match[1]}-${match[2]}-01`;
}

export function currentMonthStart(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function todayIso(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function inclusiveDays(start: string, end: string): number {
  const from = Date.parse(`${start}T00:00:00Z`);
  const to = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) return 0;
  return Math.round((to - from) / 86_400_000) + 1;
}

export function monthEnd(monthStartDate: string): string {
  const [yearText, monthText] = monthStartDate.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${yearText}-${monthText}-${String(last).padStart(2, "0")}`;
}

export function overlapDays(start: string, end: string, rangeStart: string, rangeEnd: string): number {
  const from = start > rangeStart ? start : rangeStart;
  const to = end < rangeEnd ? end : rangeEnd;
  if (to < from) return 0;
  return inclusiveDays(from, to);
}
