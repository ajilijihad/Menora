"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { HrEmployeeAccountDialog } from "@/components/hr/hr-employee-account-dialog";
import type { HrCopy } from "@/lib/i18n/hr-copy";
import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import type { HrEmployeeRecord } from "@/modules/hr/queries";

export function HrEmployeesList({
  locale,
  businessId,
  copy,
  employees,
  currency,
  teamRoles = [],
  teamRoleLabel,
  noRoleLabel,
}: {
  locale: Locale;
  businessId: string;
  copy: HrCopy;
  employees: HrEmployeeRecord[];
  currency: string;
  teamRoles?: { id: string; name: string }[];
  teamRoleLabel?: string;
  noRoleLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return employees.filter((employee) => {
      if (status !== "all" && employee.status !== status) return false;
      if (!needle) return true;
      return [employee.fullName, employee.fullNameAr ?? "", employee.jobTitle, employee.employeeCode ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [employees, query, status]);

  if (employees.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
        <p className="font-semibold">{copy.emptyEmployees}</p>
        <p className="mt-1 text-sm text-muted">{copy.emptyEmployeesBody}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:max-w-sm"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-11 rounded-xl border border-line bg-surface px-3 text-sm"
        >
          <option value="all">{copy.allStatuses}</option>
          {Object.entries(copy.statuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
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
              {filtered.map((employee) => (
                <tr key={employee.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold" dir="auto">
                      {locale === "ar" && employee.fullNameAr ? employee.fullNameAr : employee.fullName}
                    </p>
                    <p className="text-xs text-muted">{employee.employeeCode ?? employee.phone ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3">{employee.jobTitle}</td>
                  <td className="px-4 py-3">{copy.departments[employee.department] ?? employee.department}</td>
                  <td className="px-4 py-3">{copy.statuses[employee.status] ?? employee.status}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatMoney(employee.salaryCents, currency, locale)}
                    <span className="ms-1 text-xs text-muted">
                      / {copy.salaryPeriods[employee.salaryPeriod] ?? employee.salaryPeriod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-2">
                      <Link
                        href={`/${locale}/dashboard/businesses/${businessId}/hr/employees/${employee.id}`}
                        className="font-medium text-brand hover:underline"
                      >
                        {copy.view}
                      </Link>
                      <HrEmployeeAccountDialog
                        locale={locale}
                        businessId={businessId}
                        employee={employee}
                        copy={copy}
                        returnTo="/employees"
                        teamRoles={teamRoles}
                        teamRoleLabel={teamRoleLabel}
                        noRoleLabel={noRoleLabel}
                      />
                      <p className="text-xs text-muted">
                        {employee.hasAccount
                          ? `${copy.hasAccount}: ${employee.loginUsername}`
                          : copy.noAccount}
                      </p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
