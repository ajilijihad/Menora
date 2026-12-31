"use client";

import { MoreHorizontal, Pencil, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { HrEmployeeAccountDialog } from "@/components/hr/hr-employee-account-dialog";
import { HrEmployeeForm } from "@/components/hr/hr-employee-form";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import type { HrCopy } from "@/lib/i18n/hr-copy";
import { formatMoney } from "@/lib/i18n/format";
import { currencyExponent } from "@/lib/menus/money";
import type { Locale } from "@/lib/i18n/locales";
import { hrLeaveTypes, type HrLeaveStatus, type HrLeaveType } from "@/lib/hr/schema";
import {
  deleteHrAbsenceAction,
  markHrPayslipPaidAction,
  reviewHrLeaveAction,
  saveHrAbsenceAction,
  saveHrLeaveAction,
} from "@/modules/hr/actions";
import type { HrEmployeeRecord } from "@/modules/hr/queries";

type Panel = "absences" | "leave" | "payroll";

function displayName(employee: HrEmployeeRecord, locale: Locale) {
  if (locale === "ar" && employee.fullNameAr) return employee.fullNameAr;
  if (locale === "fr" && employee.fullNameFr) return employee.fullNameFr;
  return employee.fullName;
}

type AbsenceItem = {
  id: string;
  employeeId: string;
  workDate: string;
  status: "absent" | "half_day";
  notes: string | null;
};

type LeaveItem = {
  id: string;
  employeeId: string;
  leaveType: HrLeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: HrLeaveStatus;
};

type PayslipItem = {
  id: string;
  employeeId: string;
  baseSalaryCents: number;
  allowancesCents: number;
  bonusesCents: number;
  overtimeCents: number;
  deductionsCents: number;
  advancesCents: number;
  unpaidLeaveCents: number;
  netCents: number;
  status: "draft" | "paid";
};

const fieldClass = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm";

const statusTone: Record<HrEmployeeRecord["status"], string> = {
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  on_leave: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  suspended: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  terminated: "bg-red-500/15 text-red-700 dark:text-red-300",
};

export function HrStaffBoard({
  locale,
  businessId,
  copy,
  employees,
  teamRoles = [],
  teamRoleLabel,
  noRoleLabel,
  absences,
  leaves,
  payslips,
  currency,
  today,
  month,
  initialStaffId,
  initialPanel,
}: {
  locale: Locale;
  businessId: string;
  copy: HrCopy;
  employees: HrEmployeeRecord[];
  teamRoles?: { id: string; name: string }[];
  teamRoleLabel?: string;
  noRoleLabel?: string;
  absences: AbsenceItem[];
  leaves: LeaveItem[];
  payslips: PayslipItem[];
  currency: string;
  today: string;
  month: string;
  initialStaffId: string | null;
  initialPanel: Panel | "edit" | null;
}) {
  const titleId = useId();
  const editTitleId = useId();
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(() =>
    initialPanel === "edit" && initialStaffId && employees.some((employee) => employee.id === initialStaffId)
      ? initialStaffId
      : null,
  );
  const [open, setOpen] = useState<{ id: string; panel: Panel } | null>(() =>
    initialStaffId && (initialPanel === "absences" || initialPanel === "leave" || initialPanel === "payroll")
      && employees.some((employee) => employee.id === initialStaffId)
      ? { id: initialStaffId, panel: initialPanel }
      : null,
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return employees;
    return employees.filter((employee) =>
      [displayName(employee, locale), employee.jobTitle, employee.employeeCode ?? ""].join(" ").toLowerCase().includes(needle),
    );
  }, [employees, locale, query]);

  const current = employees.find((employee) => employee.id === open?.id) ?? null;
  const editing = employees.find((employee) => employee.id === editingId) ?? null;

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{copy.yourTeam}</h2>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm sm:max-w-xs"
        />
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl border border-line">
        <div className="scrollbar-brand overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{copy.fullName}</th>
                <th className="px-4 py-3 text-start">{copy.jobTitle}</th>
                <th className="px-4 py-3 text-start">{copy.department}</th>
                <th className="px-4 py-3 text-start">{copy.status}</th>
                <th className="px-4 py-3 text-start">{copy.salary}</th>
                <th className="px-4 py-3 text-start">{copy.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((employee) => (
                <tr key={employee.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold" dir="auto">{displayName(employee, locale)}</p>
                    <p className="text-xs text-muted">{employee.employeeCode ?? employee.phone ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3">{employee.jobTitle}</td>
                  <td className="px-4 py-3">{copy.departments[employee.department] ?? employee.department}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[employee.status] ?? statusTone.active}`}>
                      {copy.statuses[employee.status] ?? employee.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatMoney(employee.salaryCents, currency, locale)}
                    <span className="ms-1 text-xs text-muted">
                      / {copy.salaryPeriods[employee.salaryPeriod] ?? employee.salaryPeriod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(employee.id)}
                        aria-label={copy.view}
                        title={copy.view}
                        className="grid size-10 place-items-center rounded-full border border-line text-brand hover:bg-brand/10"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <HrEmployeeAccountDialog
                        locale={locale}
                        businessId={businessId}
                        employee={employee}
                        copy={copy}
                        returnTo="/employees"
                        teamRoles={teamRoles}
                        teamRoleLabel={teamRoleLabel}
                        noRoleLabel={noRoleLabel}
                        iconOnly
                      />
                      <MoreActions
                        label={copy.actions}
                        items={[
                          { label: copy.attendance, onSelect: () => setOpen({ id: employee.id, panel: "absences" }) },
                          { label: copy.leaves, onSelect: () => setOpen({ id: employee.id, panel: "leave" }) },
                          { label: copy.payroll, onSelect: () => setOpen({ id: employee.id, panel: "payroll" }) },
                        ]}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {employee.hasAccount ? `${copy.hasAccount}: ${employee.loginUsername}` : copy.noAccount}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {visible.length === 0 ? <p className="py-6 text-center text-sm text-muted">{copy.searchPlaceholder}</p> : null}

      {current && open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button type="button" aria-label={copy.cancel} className="absolute inset-0 cursor-default" onClick={() => setOpen(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={titleId} className="truncate text-lg font-semibold">{displayName(current, locale)}</h2>
                <p className="mt-0.5 text-sm text-muted">{current.jobTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label={copy.cancel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              {(["absences", "leave", "payroll"] as const).map((panel) => (
                <button
                  key={panel}
                  type="button"
                  onClick={() => setOpen({ id: current.id, panel })}
                  className={`h-10 rounded-full px-3 text-sm font-medium ${
                    open.panel === panel ? "bg-brand text-white" : "border border-line text-muted"
                  }`}
                >
                  {panel === "absences" ? copy.attendance : panel === "leave" ? copy.leaves : copy.payroll}
                </button>
              ))}
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
              {open.panel === "absences" ? (
                <AbsencesPanel
                  locale={locale}
                  businessId={businessId}
                  copy={copy}
                  employee={current}
                  absences={absences.filter((item) => item.employeeId === current.id)}
                  today={today}
                  month={month}
                />
              ) : null}
              {open.panel === "leave" ? (
                <LeavePanel
                  locale={locale}
                  businessId={businessId}
                  copy={copy}
                  employee={current}
                  leaves={leaves.filter((item) => item.employeeId === current.id)}
                />
              ) : null}
              {open.panel === "payroll" ? (
                <PayrollPanel
                  locale={locale}
                  businessId={businessId}
                  copy={copy}
                  employee={current}
                  slip={payslips.find((item) => item.employeeId === current.id) ?? null}
                  currency={currency}
                  month={month}
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button type="button" aria-label={copy.cancel} className="absolute inset-0 cursor-default" onClick={() => setEditingId(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={editTitleId}
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={editTitleId} className="truncate text-lg font-semibold">{copy.editEmployee}</h2>
                <p className="mt-0.5 truncate text-sm text-muted">{displayName(editing, locale)}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label={copy.cancel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pe-1">
              <HrEmployeeForm
                key={editing.id}
                locale={locale}
                businessId={businessId}
                copy={copy}
                employee={editing}
                exponent={currencyExponent(currency) ?? 2}
                currency={currency}
                embedded
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function MoreActions({ label, items }: { label: string; items: { label: string; onSelect: () => void }[] }) {
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  function place() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 180;
    const rtl = getComputedStyle(buttonRef.current!).direction === "rtl";
    const rawLeft = rtl ? rect.left : rect.right - width;
    setPosition({
      top: rect.bottom + 6,
      left: Math.max(8, Math.min(rawLeft, window.innerWidth - width - 8)),
    });
  }

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          place();
          setOpen((value) => !value);
        }}
        className="grid size-10 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted hover:text-foreground"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              style={{ top: position.top, left: position.left }}
              className="fixed z-[70] w-44 rounded-xl border border-line bg-surface p-1 text-sm shadow-[var(--shadow-card)]"
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-start font-medium hover:bg-surface-muted"
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

function ReturnFields({ employeeId, panel }: { employeeId: string; panel: Panel }) {
  return (
    <>
      <input type="hidden" name="returnTo" value="overview" />
      <input type="hidden" name="panel" value={panel} />
      <input type="hidden" name="staffId" value={employeeId} />
    </>
  );
}

function AbsencesPanel({
  locale,
  businessId,
  copy,
  employee,
  absences,
  today,
  month,
}: {
  locale: Locale;
  businessId: string;
  copy: HrCopy;
  employee: HrEmployeeRecord;
  absences: AbsenceItem[];
  today: string;
  month: string;
}) {
  return (
    <div className="space-y-4">
      {employee.status === "terminated" ? null : (
        <form action={saveHrAbsenceAction} className="grid gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />
          <input type="hidden" name="employeeId" value={employee.id} />
          <ReturnFields employeeId={employee.id} panel="absences" />
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.absenceKind}</span>
            <select name="absenceKind" className={fieldClass}>
              <option value="absent">{copy.attendanceStatuses.absent}</option>
              <option value="half_day">{copy.attendanceStatuses.half_day}</option>
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-sm font-medium">{copy.absenceDate}</span>
              <input type="date" name="absenceDate" required defaultValue={today} className={fieldClass} />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-medium">{copy.absenceEndDate}</span>
              <input type="date" name="absenceEndDate" className={fieldClass} />
            </label>
          </div>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.notes}</span>
            <input name="notes" className={fieldClass} />
          </label>
          <HrSubmitButton idleLabel={copy.recordAbsence} pendingLabel={copy.saving} />
        </form>
      )}
      {absences.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyAttendance}</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {absences.map((absence) => (
            <li key={absence.id} className="flex items-center justify-between gap-3 py-2.5">
              <span>
                <span className="font-medium tabular-nums">{absence.workDate}</span>
                <span className="ms-2 text-muted">{copy.attendanceStatuses[absence.status] ?? absence.status}</span>
                {absence.notes ? <span className="mt-0.5 block text-xs text-muted">{absence.notes}</span> : null}
              </span>
              <form action={deleteHrAbsenceAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="businessId" value={businessId} />
                <input type="hidden" name="absenceId" value={absence.id} />
                <input type="hidden" name="month" value={month} />
                <ReturnFields employeeId={employee.id} panel="absences" />
                <HrSubmitButton idleLabel={copy.removeAbsence} pendingLabel={copy.deleting} tone="muted" />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LeavePanel({
  locale,
  businessId,
  copy,
  employee,
  leaves,
}: {
  locale: Locale;
  businessId: string;
  copy: HrCopy;
  employee: HrEmployeeRecord;
  leaves: LeaveItem[];
}) {
  return (
    <div className="space-y-4">
      {employee.status === "terminated" ? null : (
        <form action={saveHrLeaveAction} className="grid gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />
          <input type="hidden" name="employeeId" value={employee.id} />
          <ReturnFields employeeId={employee.id} panel="leave" />
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.leaveType}</span>
            <select name="leaveType" className={fieldClass}>
              {hrLeaveTypes.map((type) => (
                <option key={type} value={type}>
                  {copy.leaveTypes[type]}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-sm font-medium">{copy.startDate}</span>
              <input type="date" name="startDate" required className={fieldClass} />
            </label>
            <label>
              <span className="mb-1.5 block text-sm font-medium">{copy.endDateLeave}</span>
              <input type="date" name="endDate" required className={fieldClass} />
            </label>
          </div>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.reason}</span>
            <input name="reason" className={fieldClass} />
          </label>
          <HrSubmitButton idleLabel={copy.requestLeave} pendingLabel={copy.saving} />
        </form>
      )}
      {leaves.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyLeaves}</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {leaves.map((leave) => (
            <li key={leave.id} className="py-2.5">
              <p className="font-medium">
                {copy.leaveTypes[leave.leaveType]} · {leave.days} {copy.days}
              </p>
              <p className="text-xs text-muted">
                {leave.startDate} – {leave.endDate} · {copy.leaveStatuses[leave.status]}
              </p>
              {leave.status === "pending" ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <ReviewForm locale={locale} businessId={businessId} employeeId={employee.id} leaveId={leave.id} status="approved" label={copy.approve} pending={copy.saving} />
                  <ReviewForm locale={locale} businessId={businessId} employeeId={employee.id} leaveId={leave.id} status="rejected" label={copy.reject} pending={copy.saving} muted />
                </div>
              ) : leave.status === "approved" ? (
                <div className="mt-2">
                  <ReviewForm locale={locale} businessId={businessId} employeeId={employee.id} leaveId={leave.id} status="cancelled" label={copy.cancelLeave} pending={copy.saving} muted />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReviewForm({
  locale,
  businessId,
  employeeId,
  leaveId,
  status,
  label,
  pending,
  muted = false,
}: {
  locale: Locale;
  businessId: string;
  employeeId: string;
  leaveId: string;
  status: "approved" | "rejected" | "cancelled";
  label: string;
  pending: string;
  muted?: boolean;
}) {
  return (
    <form action={reviewHrLeaveAction}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      <input type="hidden" name="leaveId" value={leaveId} />
      <input type="hidden" name="status" value={status} />
      <ReturnFields employeeId={employeeId} panel="leave" />
      <HrSubmitButton idleLabel={label} pendingLabel={pending} tone={muted ? "muted" : "brand"} />
    </form>
  );
}

function PayrollPanel({
  locale,
  businessId,
  copy,
  employee,
  slip,
  currency,
  month,
}: {
  locale: Locale;
  businessId: string;
  copy: HrCopy;
  employee: HrEmployeeRecord;
  slip: PayslipItem | null;
  currency: string;
  month: string;
}) {
  const money = (cents: number) => formatMoney(cents, currency, locale) || "0";
  if (!slip) {
    return (
      <div className="space-y-2 text-sm">
        <p className="text-muted">{copy.emptyPayroll}</p>
        <p>
          {copy.salary}: <span className="font-semibold">{money(employee.salaryCents)}</span>
        </p>
      </div>
    );
  }
  const rows: [string, number][] = [
    [copy.baseSalary, slip.baseSalaryCents],
    [copy.allowances, slip.allowancesCents],
    [copy.bonuses, slip.bonusesCents],
    [copy.overtime, slip.overtimeCents],
    [copy.deductions, slip.deductionsCents],
    [copy.advances, slip.advancesCents],
    [copy.unpaidLeave, slip.unpaidLeaveCents],
  ];
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">{month.slice(0, 7)} · {copy.payslipStatuses[slip.status]}</p>
      <ul className="divide-y divide-line">
        {rows.map(([label, cents]) => (
          <li key={label} className="flex justify-between gap-3 py-2">
            <span className="text-muted">{label}</span>
            <span className="tabular-nums">{money(cents)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-3 py-2 font-semibold">
          <span>{copy.netPay}</span>
          <span className="tabular-nums">{money(slip.netCents)}</span>
        </li>
      </ul>
      {slip.status === "draft" ? (
        <form action={markHrPayslipPaidAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={businessId} />
          <input type="hidden" name="payslipId" value={slip.id} />
          <input type="hidden" name="periodMonth" value={month} />
          <ReturnFields employeeId={employee.id} panel="payroll" />
          <HrSubmitButton idleLabel={copy.markPaid} pendingLabel={copy.saving} />
        </form>
      ) : null}
    </div>
  );
}
