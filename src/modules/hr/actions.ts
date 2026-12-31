"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  inclusiveDays,
  isHrAdjustmentKind,
  isHrDepartment,
  isHrEmployeeStatus,
  isHrEmploymentType,
  isHrLeaveType,
  isHrSalaryPeriod,
  monthEnd,
  monthStart,
  overlapDays,
  todayIso,
  type HrMessageCode,
} from "@/lib/hr/schema";
import {
  isValidStaffUsername,
  normalizeStaffUsername,
  staffAuthEmail,
  staffPasswordError,
} from "@/lib/hr/staff-account";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent, minorUnits } from "@/lib/menus/money";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { businessCurrency } from "@/modules/menus/queries";

function hrPath(locale: string, businessId: string, suffix = "", notice?: HrMessageCode) {
  const base = `/${locale}/dashboard/businesses/${businessId}/hr${suffix}`;
  return notice ? `${base}?notice=${notice}` : base;
}

/** When a staff popup submitted the form, return to the overview with that popup open. */
function overviewReturn(formData: FormData, locale: string, businessId: string, notice: HrMessageCode): string | null {
  if (formData.get("returnTo") !== "overview") return null;
  const panel = formData.get("panel");
  const staff = text(formData, "staffId", 36);
  if (panel === "add") {
    return `/${locale}/dashboard/businesses/${businessId}/hr?add=1&notice=${notice}`;
  }
  if (!staff || (panel !== "absences" && panel !== "leave" && panel !== "payroll" && panel !== "edit")) return null;
  return `/${locale}/dashboard/businesses/${businessId}/hr?staff=${staff}&panel=${panel}&notice=${notice}`;
}

function text(formData: FormData, key: string, max: number): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function requiredText(formData: FormData, key: string, max: number): string | null {
  return text(formData, key, max);
}

function dateValue(formData: FormData, key: string): string | null {
  const value = text(formData, key, 10);
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

async function moneyCents(businessId: string, raw: FormDataEntryValue | null): Promise<number | null> {
  if (typeof raw !== "string") return null;
  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency);
  if (exponent === null) return null;
  return minorUnits(raw, exponent);
}

async function requireHrBusiness(formData: FormData, action: "view" | "create" | "edit" | "delete" = "edit") {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "hr", action);
  if (!gate.ok) {
    redirect(hrPath(locale, businessId, "", "forbidden"));
  }
  return { locale, business: gate.business };
}

function refreshHr(locale: string, businessId: string) {
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/hr`);
}

export async function saveHrEmployeeAction(formData: FormData) {
  const employeeHint = String(formData.get("employeeId") ?? "").trim();
  const { locale, business } = await requireHrBusiness(formData, employeeHint ? "edit" : "create");
  const employeeId = text(formData, "employeeId", 36);
  const suffix = employeeId ? `/employees/${employeeId}` : "/employees/new";

  const fullName = requiredText(formData, "fullName", 120);
  const jobTitle = requiredText(formData, "jobTitle", 80);
  const department = String(formData.get("department") ?? "");
  const employmentType = String(formData.get("employmentType") ?? "");
  const status = String(formData.get("status") ?? "active");
  const salaryPeriod = String(formData.get("salaryPeriod") ?? "monthly");
  const hireDate = dateValue(formData, "hireDate");
  const salary = await moneyCents(business.id, formData.get("salary"));
  const leaveDays = Number(formData.get("annualLeaveDays") ?? 21);

  if (
    !fullName
    || !jobTitle
    || !hireDate
    || salary === null
    || !isHrDepartment(department)
    || !isHrEmploymentType(employmentType)
    || !isHrEmployeeStatus(status)
    || !isHrSalaryPeriod(salaryPeriod)
    || !Number.isInteger(leaveDays)
    || leaveDays < 0
    || leaveDays > 365
  ) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, suffix, "invalid"));
  }

  const payload = {
    employee_code: text(formData, "employeeCode", 40),
    full_name: fullName,
    full_name_ar: text(formData, "fullNameAr", 120),
    full_name_fr: text(formData, "fullNameFr", 120),
    phone: text(formData, "phone", 40),
    email: text(formData, "email", 160),
    national_id: text(formData, "nationalId", 40),
    job_title: jobTitle,
    department,
    employment_type: employmentType,
    status,
    hire_date: hireDate,
    end_date: dateValue(formData, "endDate"),
    salary_cents: salary,
    salary_period: salaryPeriod,
    annual_leave_days: leaveDays,
    bank_name: text(formData, "bankName", 80),
    bank_account: text(formData, "bankAccount", 80),
    emergency_name: text(formData, "emergencyName", 120),
    emergency_phone: text(formData, "emergencyPhone", 40),
    address: text(formData, "address", 240),
    notes: text(formData, "notes", 2000),
  };

  if (!employeeId) {
    const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
    if (!(await hasPlanRoom(business.id, "employees"))) {
      redirect(overviewReturn(formData, locale, business.id, "plan_limit") ?? hrPath(locale, business.id, "/employees/new", "plan_limit"));
    }
  }

  const supabase = await createServerSupabaseClient();
  if (employeeId) {
    const updated = await supabase
      .from("hr_employees")
      .update(payload)
      .eq("id", employeeId)
      .eq("business_id", business.id);
    const missingFrench = (updated.error?.message ?? "").includes("full_name_fr");
    const error = missingFrench
      ? (
          await supabase
            .from("hr_employees")
            .update((({ full_name_fr: _fullNameFr, ...rest }) => rest)(payload))
            .eq("id", employeeId)
            .eq("business_id", business.id)
        ).error
      : updated.error;
    if (error || (missingFrench && payload.full_name_fr)) {
      const code = error?.code === "23505" ? "duplicate_code" : "save_failed";
      redirect(overviewReturn(formData, locale, business.id, code) ?? hrPath(locale, business.id, suffix, code));
    }
    refreshHr(locale, business.id);
    redirect(overviewReturn(formData, locale, business.id, "saved") ?? hrPath(locale, business.id, suffix, "saved"));
  }

  const inserted = await supabase
    .from("hr_employees")
    .insert({ ...payload, business_id: business.id })
    .select("id")
    .maybeSingle();
  const missingFrench = (inserted.error?.message ?? "").includes("full_name_fr");
  const retried = missingFrench
    ? await supabase
        .from("hr_employees")
        .insert({ ...(({ full_name_fr: _fullNameFr, ...rest }) => rest)(payload), business_id: business.id })
        .select("id")
        .maybeSingle()
    : inserted;
  const { data, error } = retried;
  if (error || !data || (missingFrench && payload.full_name_fr)) {
    const code = error?.code === "23505" ? "duplicate_code" : "save_failed";
    redirect(overviewReturn(formData, locale, business.id, code) ?? hrPath(locale, business.id, "/employees/new", code));
  }
  refreshHr(locale, business.id);
  redirect(
    formData.get("returnTo") === "overview"
      ? `/${locale}/dashboard/businesses/${business.id}/hr?notice=saved`
      : hrPath(locale, business.id, `/employees/${data.id}`, "saved"),
  );
}

export async function deleteHrEmployeeAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "delete");
  const employeeId = text(formData, "employeeId", 36);
  if (!employeeId) {
    redirect(
      formData.get("returnTo") === "overview"
        ? `/${locale}/dashboard/businesses/${business.id}/hr?notice=invalid`
        : hrPath(locale, business.id, "/employees", "invalid"),
    );
  }
  const supabase = await createServerSupabaseClient();
  const { data: employee } = await supabase
    .from("hr_employees")
    .select("auth_user_id")
    .eq("id", employeeId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (employee?.auth_user_id) {
    const admin = createAdminSupabaseClient();
    await admin.auth.admin.deleteUser(employee.auth_user_id);
  }
  const { error } = await supabase.from("hr_employees").delete().eq("id", employeeId).eq("business_id", business.id);
  if (error) {
    redirect(
      overviewReturn(formData, locale, business.id, "save_failed")
        ?? hrPath(locale, business.id, `/employees/${employeeId}`, "save_failed"),
    );
  }
  refreshHr(locale, business.id);
  redirect(
    formData.get("returnTo") === "overview"
      ? `/${locale}/dashboard/businesses/${business.id}/hr?notice=deleted`
      : hrPath(locale, business.id, "/employees", "deleted"),
  );
}

export async function createHrEmployeeAccountAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "create");
  const employeeId = text(formData, "employeeId", 36);
  const returnTo = text(formData, "returnTo", 120) ?? "/employees";
  const suffix = employeeId && returnTo.includes(employeeId) ? `/employees/${employeeId}` : "/employees";
  if (!employeeId) redirect(hrPath(locale, business.id, suffix, "invalid"));

  const username = normalizeStaffUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (!isValidStaffUsername(username)) {
    redirect(hrPath(locale, business.id, suffix, "username_invalid"));
  }
  if (staffPasswordError(password) || password !== confirmPassword) {
    redirect(hrPath(locale, business.id, suffix, "password_invalid"));
  }

  const supabase = await createServerSupabaseClient();
  const { data: employee } = await supabase
    .from("hr_employees")
    .select("id, full_name, login_username, auth_user_id")
    .eq("id", employeeId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!employee) redirect(hrPath(locale, business.id, "/employees", "not_found"));
  if (employee.auth_user_id || employee.login_username) {
    redirect(hrPath(locale, business.id, suffix, "account_exists"));
  }

  const { data: taken } = await supabase
    .from("hr_employees")
    .select("id")
    .eq("login_username", username)
    .maybeSingle();
  if (taken) redirect(hrPath(locale, business.id, suffix, "username_taken"));

  const admin = createAdminSupabaseClient();
  const email = staffAuthEmail(username);
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: employee.full_name,
      account_kind: "business",
      hr_staff: true,
      business_id: business.id,
      employee_id: employee.id,
      login_username: username,
    },
  });
  if (created.error || !created.data.user) {
    redirect(hrPath(locale, business.id, suffix, "account_failed"));
  }

  const teamRoleRaw = String(formData.get("teamRoleId") ?? "").trim();
  const teamRoleId = teamRoleRaw && teamRoleRaw !== "none" ? teamRoleRaw.slice(0, 36) : null;
  if (teamRoleId) {
    const { data: role } = await supabase
      .from("team_roles")
      .select("id")
      .eq("id", teamRoleId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (!role) {
      await admin.auth.admin.deleteUser(created.data.user.id);
      redirect(hrPath(locale, business.id, suffix, "invalid"));
    }
  }

  const linked = await supabase
    .from("hr_employees")
    .update({
      login_username: username,
      auth_user_id: created.data.user.id,
      account_created_at: new Date().toISOString(),
      team_role_id: teamRoleId,
    })
    .eq("id", employee.id)
    .eq("business_id", business.id)
    .is("auth_user_id", null);
  if (linked.error) {
    await admin.auth.admin.deleteUser(created.data.user.id);
    redirect(
      hrPath(
        locale,
        business.id,
        suffix,
        linked.error.code === "23505" ? "username_taken" : "account_failed",
      ),
    );
  }

  // Give staff dashboard membership so RLS and listMyBusinesses work; fine access is via team role.
  const { error: memberError } = await admin.from("business_members").upsert(
    {
      business_id: business.id,
      user_id: created.data.user.id,
      role: "editor",
    },
    { onConflict: "business_id,user_id" },
  );
  if (memberError) {
    await supabase
      .from("hr_employees")
      .update({ login_username: null, auth_user_id: null, account_created_at: null, team_role_id: null })
      .eq("id", employee.id);
    await admin.auth.admin.deleteUser(created.data.user.id);
    redirect(hrPath(locale, business.id, suffix, "account_failed"));
  }

  refreshHr(locale, business.id);
  redirect(hrPath(locale, business.id, suffix, "account_created"));
}

export async function resetHrEmployeePasswordAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "edit");
  const employeeId = text(formData, "employeeId", 36);
  const returnTo = text(formData, "returnTo", 120) ?? "/employees";
  const suffix = employeeId && returnTo.includes(employeeId) ? `/employees/${employeeId}` : "/employees";
  if (!employeeId) redirect(hrPath(locale, business.id, suffix, "invalid"));

  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (staffPasswordError(password) || password !== confirmPassword) {
    redirect(hrPath(locale, business.id, suffix, "password_invalid"));
  }

  const supabase = await createServerSupabaseClient();
  const { data: employee } = await supabase
    .from("hr_employees")
    .select("auth_user_id")
    .eq("id", employeeId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!employee?.auth_user_id) redirect(hrPath(locale, business.id, suffix, "not_found"));

  const admin = createAdminSupabaseClient();
  const updated = await admin.auth.admin.updateUserById(employee.auth_user_id, { password });
  if (updated.error) redirect(hrPath(locale, business.id, suffix, "account_failed"));

  refreshHr(locale, business.id);
  redirect(hrPath(locale, business.id, suffix, "account_updated"));
}

export async function removeHrEmployeeAccountAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "delete");
  const employeeId = text(formData, "employeeId", 36);
  const returnTo = text(formData, "returnTo", 120) ?? "/employees";
  const suffix = employeeId && returnTo.includes(employeeId) ? `/employees/${employeeId}` : "/employees";
  if (!employeeId) redirect(hrPath(locale, business.id, suffix, "invalid"));

  const supabase = await createServerSupabaseClient();
  const { data: employee } = await supabase
    .from("hr_employees")
    .select("auth_user_id")
    .eq("id", employeeId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!employee) redirect(hrPath(locale, business.id, "/employees", "not_found"));

  if (employee.auth_user_id) {
    const admin = createAdminSupabaseClient();
    await admin
      .from("business_members")
      .delete()
      .eq("business_id", business.id)
      .eq("user_id", employee.auth_user_id)
      .eq("role", "editor");
    const removed = await admin.auth.admin.deleteUser(employee.auth_user_id);
    if (removed.error) redirect(hrPath(locale, business.id, suffix, "account_failed"));
  }

  const { error } = await supabase
    .from("hr_employees")
    .update({
      login_username: null,
      auth_user_id: null,
      account_created_at: null,
      team_role_id: null,
    })
    .eq("id", employeeId)
    .eq("business_id", business.id);
  if (error) redirect(hrPath(locale, business.id, suffix, "account_failed"));

  refreshHr(locale, business.id);
  redirect(hrPath(locale, business.id, suffix, "account_removed"));
}

export async function saveHrLeaveAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "create");
  const employeeId = text(formData, "employeeId", 36);
  const leaveType = String(formData.get("leaveType") ?? "");
  const startDate = dateValue(formData, "startDate");
  const endDate = dateValue(formData, "endDate");
  if (!employeeId || !startDate || !endDate || !isHrLeaveType(leaveType) || endDate < startDate) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, "/leaves", "invalid"));
  }
  const days = inclusiveDays(startDate, endDate);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("hr_leave_requests").insert({
    business_id: business.id,
    employee_id: employeeId,
    leave_type: leaveType,
    start_date: startDate,
    end_date: endDate,
    days,
    reason: text(formData, "reason", 500),
    status: "pending",
  });
  if (error) {
    redirect(overviewReturn(formData, locale, business.id, "save_failed") ?? hrPath(locale, business.id, "/leaves", "save_failed"));
  }
  refreshHr(locale, business.id);
  redirect(overviewReturn(formData, locale, business.id, "leave_saved") ?? hrPath(locale, business.id, "/leaves", "leave_saved"));
}

export async function reviewHrLeaveAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "edit");
  const leaveId = text(formData, "leaveId", 36);
  const status = String(formData.get("status") ?? "");
  if (!leaveId || (status !== "approved" && status !== "rejected" && status !== "cancelled")) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, "/leaves", "invalid"));
  }
  const supabase = await createServerSupabaseClient();
  const { data: leave } = await supabase
    .from("hr_leave_requests")
    .select("id, employee_id, status")
    .eq("id", leaveId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!leave) {
    redirect(overviewReturn(formData, locale, business.id, "not_found") ?? hrPath(locale, business.id, "/leaves", "not_found"));
  }

  const { error } = await supabase
    .from("hr_leave_requests")
    .update({ status, review_note: text(formData, "reviewNote", 500) })
    .eq("id", leaveId)
    .eq("business_id", business.id);
  if (error) {
    redirect(overviewReturn(formData, locale, business.id, "save_failed") ?? hrPath(locale, business.id, "/leaves", "save_failed"));
  }

  if (status === "approved") {
    const today = todayIso();
    const { data: approvedLeave } = await supabase
      .from("hr_leave_requests")
      .select("start_date, end_date")
      .eq("id", leaveId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (approvedLeave && approvedLeave.start_date <= today && approvedLeave.end_date >= today) {
      await supabase
        .from("hr_employees")
        .update({ status: "on_leave" })
        .eq("id", leave.employee_id)
        .eq("business_id", business.id)
        .eq("status", "active");
    }
  } else {
    const today = todayIso();
    const { data: covering } = await supabase
      .from("hr_leave_requests")
      .select("id")
      .eq("employee_id", leave.employee_id)
      .eq("business_id", business.id)
      .eq("status", "approved")
      .lte("start_date", today)
      .gte("end_date", today)
      .limit(1);
    if (!covering?.length) {
      await supabase
        .from("hr_employees")
        .update({ status: "active" })
        .eq("id", leave.employee_id)
        .eq("business_id", business.id)
        .eq("status", "on_leave");
    }
  }

  refreshHr(locale, business.id);
  redirect(overviewReturn(formData, locale, business.id, "leave_reviewed") ?? hrPath(locale, business.id, "/leaves", "leave_reviewed"));
}

function eachDate(start: string, end: string): string[] {
  const dates: string[] = [];
  let cursor = Date.parse(`${start}T00:00:00Z`);
  const last = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(cursor) || !Number.isFinite(last) || last < cursor) return dates;
  while (cursor <= last && dates.length < 62) {
    dates.push(new Date(cursor).toISOString().slice(0, 10));
    cursor += 86_400_000;
  }
  return dates;
}

function absenceMonthPath(locale: string, businessId: string, workDate: string, notice: HrMessageCode) {
  return `/${locale}/dashboard/businesses/${businessId}/hr/attendance?month=${workDate.slice(0, 7)}&notice=${notice}`;
}

export async function saveHrAbsenceAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "edit");
  const employeeId = text(formData, "employeeId", 36);
  const startDate = dateValue(formData, "absenceDate");
  const endRaw = dateValue(formData, "absenceEndDate");
  const kind = String(formData.get("absenceKind") ?? "absent");
  const status = kind === "half_day" ? "half_day" : kind === "absent" ? "absent" : null;
  if (!employeeId || !startDate || !status) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, "/attendance", "invalid"));
  }
  const endDate = status === "half_day" ? startDate : (endRaw ?? startDate);
  const dates = eachDate(startDate, endDate);
  if (dates.length === 0 || dates.length > 31 || (endRaw && endDate < startDate)) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? absenceMonthPath(locale, business.id, startDate, "invalid"));
  }

  const supabase = await createServerSupabaseClient();
  const { data: employee } = await supabase
    .from("hr_employees")
    .select("id, status")
    .eq("id", employeeId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!employee || employee.status === "terminated") {
    redirect(overviewReturn(formData, locale, business.id, "not_found") ?? absenceMonthPath(locale, business.id, startDate, "not_found"));
  }

  const notes = text(formData, "notes", 300);
  const { error } = await supabase.from("hr_attendance").upsert(
    dates.map((workDate) => ({
      business_id: business.id,
      employee_id: employeeId,
      work_date: workDate,
      status,
      check_in: null,
      check_out: null,
      overtime_minutes: 0,
      notes,
    })),
    { onConflict: "employee_id,work_date" },
  );
  if (error) {
    redirect(overviewReturn(formData, locale, business.id, "save_failed") ?? absenceMonthPath(locale, business.id, startDate, "save_failed"));
  }

  refreshHr(locale, business.id);
  redirect(overviewReturn(formData, locale, business.id, "attendance_saved") ?? absenceMonthPath(locale, business.id, startDate, "attendance_saved"));
}

export async function deleteHrAbsenceAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "delete");
  const absenceId = text(formData, "absenceId", 36);
  const month = monthStart(String(formData.get("month") ?? "")) ?? "";
  if (!absenceId) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, "/attendance", "invalid"));
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("hr_attendance")
    .delete()
    .eq("id", absenceId)
    .eq("business_id", business.id)
    .in("status", ["absent", "half_day"]);
  if (error) {
    redirect(
      overviewReturn(formData, locale, business.id, "save_failed") ??
        `/${locale}/dashboard/businesses/${business.id}/hr/attendance?month=${month.slice(0, 7)}&notice=save_failed`,
    );
  }

  refreshHr(locale, business.id);
  redirect(
    overviewReturn(formData, locale, business.id, "attendance_deleted") ??
      `/${locale}/dashboard/businesses/${business.id}/hr/attendance?month=${month.slice(0, 7)}&notice=attendance_deleted`,
  );
}

export async function saveHrAdjustmentAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "create");
  const employeeId = text(formData, "employeeId", 36);
  const kind = String(formData.get("kind") ?? "");
  const month = monthStart(String(formData.get("effectiveMonth") ?? ""));
  const amount = await moneyCents(business.id, formData.get("amount"));
  const returnTo = text(formData, "returnTo", 80) ?? "/payroll";
  if (!employeeId || !month || amount === null || amount <= 0 || !isHrAdjustmentKind(kind)) {
    redirect(hrPath(locale, business.id, returnTo, "invalid"));
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("hr_adjustments").insert({
    business_id: business.id,
    employee_id: employeeId,
    kind,
    amount_cents: amount,
    reason: text(formData, "reason", 300),
    effective_month: month,
  });
  if (error) redirect(hrPath(locale, business.id, returnTo, "save_failed"));
  refreshHr(locale, business.id);
  redirect(hrPath(locale, business.id, returnTo, "adjustment_saved"));
}

export async function deleteHrAdjustmentAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "delete");
  const adjustmentId = text(formData, "adjustmentId", 36);
  const returnTo = text(formData, "returnTo", 80) ?? "/payroll";
  if (!adjustmentId) redirect(hrPath(locale, business.id, returnTo, "invalid"));
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("hr_adjustments").delete().eq("id", adjustmentId).eq("business_id", business.id);
  if (error) redirect(hrPath(locale, business.id, returnTo, "save_failed"));
  refreshHr(locale, business.id);
  redirect(hrPath(locale, business.id, returnTo, "adjustment_deleted"));
}

export async function generateHrPayrollAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "create");
  const month = monthStart(String(formData.get("periodMonth") ?? ""));
  if (!month) redirect(hrPath(locale, business.id, "/payroll", "invalid"));

  const supabase = await createServerSupabaseClient();
  const rangeEnd = monthEnd(month);
  const [
    { data: employees, error: employeeError },
    { data: adjustments },
    { data: leaves },
    { data: existing },
    { data: attendance },
  ] = await Promise.all([
    supabase
      .from("hr_employees")
      .select("id, salary_cents, salary_period, status")
      .eq("business_id", business.id)
      .in("status", ["active", "on_leave"]),
    supabase
      .from("hr_adjustments")
      .select("employee_id, kind, amount_cents")
      .eq("business_id", business.id)
      .eq("effective_month", month),
    supabase
      .from("hr_leave_requests")
      .select("employee_id, leave_type, start_date, end_date, status")
      .eq("business_id", business.id)
      .eq("status", "approved"),
    supabase
      .from("hr_payslips")
      .select("id, employee_id, status")
      .eq("business_id", business.id)
      .eq("period_month", month),
    supabase
      .from("hr_attendance")
      .select("employee_id, status, work_date")
      .eq("business_id", business.id)
      .gte("work_date", month)
      .lte("work_date", rangeEnd),
  ]);

  if (employeeError) redirect(hrPath(locale, business.id, `/payroll?month=${month}`, "save_failed"));

  const paidIds = new Set((existing ?? []).filter((row) => row.status === "paid").map((row) => row.employee_id));

  for (const employee of employees ?? []) {
    if (paidIds.has(employee.id)) continue;
    const rows = (adjustments ?? []).filter((row) => row.employee_id === employee.id);
    const sum = (kind: string) =>
      rows.filter((row) => row.kind === kind).reduce((total, row) => total + row.amount_cents, 0);

    const employeeLeaves = (leaves ?? []).filter((row) => row.employee_id === employee.id);
    const unpaidDays = employeeLeaves
      .filter((row) => row.leave_type === "unpaid")
      .reduce((total, row) => total + overlapDays(row.start_date, row.end_date, month, rangeEnd), 0);

    const absenceDays = (attendance ?? [])
      .filter((row) => row.employee_id === employee.id)
      .reduce((total, row) => {
        if (row.status !== "absent" && row.status !== "half_day") return total;
        const onLeave = employeeLeaves.some(
          (leave) => leave.start_date <= row.work_date && leave.end_date >= row.work_date,
        );
        if (onLeave) return total;
        return total + (row.status === "half_day" ? 0.5 : 1);
      }, 0);
    const workedDays = Math.max(0, 26 - absenceDays);

    let base = employee.salary_cents;
    if (employee.salary_period === "daily") {
      base = Math.round(employee.salary_cents * workedDays);
    } else if (employee.salary_period === "hourly") {
      base = Math.round(employee.salary_cents * workedDays * 8);
    }

    const dailyRate =
      employee.salary_period === "monthly"
        ? Math.round(employee.salary_cents / 30)
        : employee.salary_period === "daily"
          ? employee.salary_cents
          : employee.salary_cents * 8;
    const unpaidLeave = Math.min(base, Math.round(dailyRate * unpaidDays));
    const absenceDeduction =
      employee.salary_period === "monthly" ? Math.min(base, Math.round(dailyRate * absenceDays)) : 0;
    const allowances = sum("allowance");
    const bonuses = sum("bonus");
    const overtime = sum("overtime");
    const deductions = sum("deduction") + absenceDeduction;
    const advances = sum("advance");
    const net = Math.max(0, base + allowances + bonuses + overtime - deductions - advances - unpaidLeave);

    const { error } = await supabase.from("hr_payslips").upsert(
      {
        business_id: business.id,
        employee_id: employee.id,
        period_month: month,
        base_salary_cents: base,
        allowances_cents: allowances,
        bonuses_cents: bonuses,
        overtime_cents: overtime,
        deductions_cents: deductions,
        advances_cents: advances,
        unpaid_leave_cents: unpaidLeave,
        net_cents: net,
        status: "draft",
      },
      { onConflict: "employee_id,period_month" },
    );
    if (error) redirect(`/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=save_failed`);
  }

  refreshHr(locale, business.id);
  redirect(`/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=payroll_generated`);
}

export async function markHrPayslipPaidAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "edit");
  const payslipId = text(formData, "payslipId", 36);
  const month = monthStart(String(formData.get("periodMonth") ?? "")) ?? "";
  if (!payslipId) {
    redirect(overviewReturn(formData, locale, business.id, "invalid") ?? hrPath(locale, business.id, "/payroll", "invalid"));
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("hr_payslips")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", payslipId)
    .eq("business_id", business.id);
  if (error) {
    redirect(
      overviewReturn(formData, locale, business.id, "save_failed") ??
        `/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=save_failed`,
    );
  }
  refreshHr(locale, business.id);
  redirect(
    overviewReturn(formData, locale, business.id, "payroll_paid") ??
      `/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=payroll_paid`,
  );
}

export async function markHrPayrollPaidAction(formData: FormData) {
  const { locale, business } = await requireHrBusiness(formData, "edit");
  const month = monthStart(String(formData.get("periodMonth") ?? ""));
  if (!month) redirect(hrPath(locale, business.id, "/payroll", "invalid"));
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("hr_payslips")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("business_id", business.id)
    .eq("period_month", month)
    .eq("status", "draft");
  if (error) redirect(`/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=save_failed`);
  refreshHr(locale, business.id);
  redirect(`/${locale}/dashboard/businesses/${business.id}/hr/payroll?month=${month}&notice=payroll_paid`);
}
