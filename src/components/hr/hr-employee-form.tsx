"use client";

import { useFormDirty } from "@/hooks/use-form-dirty";
import {
  hrDepartments,
  hrEmployeeStatuses,
  hrEmploymentTypes,
  hrSalaryPeriods,
} from "@/lib/hr/schema";
import type { HrCopy } from "@/lib/i18n/hr-copy";
import { formatMinor } from "@/lib/menus/money";
import { saveHrEmployeeAction } from "@/modules/hr/actions";
import type { HrEmployeeRecord } from "@/modules/hr/queries";

import { HrSubmitButton } from "./hr-submit-button";

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function HrEmployeeForm({
  locale,
  businessId,
  copy,
  employee,
  exponent,
  currency,
  embedded = false,
}: {
  locale: string;
  businessId: string;
  copy: HrCopy;
  employee?: HrEmployeeRecord | null;
  exponent: number;
  currency: string;
  /** Render inside the staff overview popup and return there after save. */
  embedded?: boolean;
}) {
  const { dirty, formProps } = useFormDirty(employee?.id ?? "new");
  const isEdit = Boolean(employee);

  return (
    <form action={saveHrEmployeeAction} className="space-y-6" {...(isEdit ? formProps : {})}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      {employee ? <input type="hidden" name="employeeId" value={employee.id} /> : null}
      {embedded ? (
        <>
          <input type="hidden" name="returnTo" value="overview" />
          <input type="hidden" name="panel" value={employee ? "edit" : "add"} />
          {employee ? <input type="hidden" name="staffId" value={employee.id} /> : null}
        </>
      ) : null}

      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <h2 className="text-base font-semibold">{copy.personalInfo}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={copy.fullName} name="fullName" required defaultValue={employee?.fullName} />
          <Field label={copy.fullNameAr} name="fullNameAr" defaultValue={employee?.fullNameAr ?? ""} />
          <Field label={copy.fullNameFr} name="fullNameFr" defaultValue={employee?.fullNameFr ?? ""} />
          <Field label={copy.employeeCode} name="employeeCode" defaultValue={employee?.employeeCode ?? ""} />
          <Field label={copy.nationalId} name="nationalId" defaultValue={employee?.nationalId ?? ""} />
          <Field label={copy.phone} name="phone" defaultValue={employee?.phone ?? ""} />
          <Field label={copy.email} name="email" type="email" defaultValue={employee?.email ?? ""} />
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.address}</span>
            <input name="address" defaultValue={employee?.address ?? ""} className={fieldClass} />
          </label>
        </div>
      </section>

      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <h2 className="text-base font-semibold">{copy.jobInfo}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={copy.jobTitle} name="jobTitle" required defaultValue={employee?.jobTitle} />
          <SelectField
            label={copy.department}
            name="department"
            defaultValue={employee?.department ?? "service"}
            options={hrDepartments.map((value) => ({ value, label: copy.departments[value] ?? value }))}
          />
          <SelectField
            label={copy.employmentType}
            name="employmentType"
            defaultValue={employee?.employmentType ?? "full_time"}
            options={hrEmploymentTypes.map((value) => ({ value, label: copy.employmentTypes[value] ?? value }))}
          />
          <SelectField
            label={copy.status}
            name="status"
            defaultValue={employee?.status ?? "active"}
            options={hrEmployeeStatuses.map((value) => ({ value, label: copy.statuses[value] ?? value }))}
          />
          <Field label={copy.hireDate} name="hireDate" type="date" required defaultValue={employee?.hireDate} />
          <Field label={copy.endDate} name="endDate" type="date" defaultValue={employee?.endDate ?? ""} />
        </div>
      </section>

      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <h2 className="text-base font-semibold">{copy.payInfo}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label={`${copy.salary} (${currency})`}
            name="salary"
            required
            defaultValue={employee ? formatMinor(employee.salaryCents, exponent) : ""}
          />
          <SelectField
            label={copy.salaryPeriod}
            name="salaryPeriod"
            defaultValue={employee?.salaryPeriod ?? "monthly"}
            options={hrSalaryPeriods.map((value) => ({ value, label: copy.salaryPeriods[value] ?? value }))}
          />
          <Field
            label={copy.annualLeaveDays}
            name="annualLeaveDays"
            type="number"
            defaultValue={String(employee?.annualLeaveDays ?? 21)}
          />
        </div>
      </section>

      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <h2 className="text-base font-semibold">{copy.bankInfo}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={copy.bankName} name="bankName" defaultValue={employee?.bankName ?? ""} />
          <Field label={copy.bankAccount} name="bankAccount" defaultValue={employee?.bankAccount ?? ""} />
          <Field label={copy.emergencyName} name="emergencyName" defaultValue={employee?.emergencyName ?? ""} />
          <Field label={copy.emergencyPhone} name="emergencyPhone" defaultValue={employee?.emergencyPhone ?? ""} />
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.notes}</span>
            <textarea
              name="notes"
              rows={4}
              defaultValue={employee?.notes ?? ""}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <HrSubmitButton idleLabel={copy.save} pendingLabel={copy.saving} disabled={isEdit && !dirty} />
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input name={name} type={type} required={required} defaultValue={defaultValue} className={fieldClass} />
    </label>
  );
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) {
  return (
    <label>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <select name={name} defaultValue={defaultValue} className={fieldClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
