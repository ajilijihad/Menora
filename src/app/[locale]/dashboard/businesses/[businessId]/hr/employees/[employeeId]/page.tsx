import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrEmployeeAccountDialog } from "@/components/hr/hr-employee-account-dialog";
import { HrEmployeeForm } from "@/components/hr/hr-employee-form";
import { HrEmployeeTeamRole } from "@/components/hr/hr-employee-team-role";
import { HrNav } from "@/components/hr/hr-nav";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { ConfirmForm } from "@/components/menu/confirm-form";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { currentMonthStart, overlapDays } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent, formatMinor } from "@/lib/menus/money";
import { parseBusinessId } from "@/lib/businesses/ids";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { deleteHrAdjustmentAction, deleteHrEmployeeAction, saveHrAdjustmentAction } from "@/modules/hr/actions";
import { getHrEmployee, listHrAdjustments, listHrLeaves } from "@/modules/hr/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { listTeamRoleOptions } from "@/modules/team/queries";
import { hrAdjustmentKinds } from "@/lib/hr/schema";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; employeeId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.editEmployee, robots: { index: false, follow: false } };
}

export default function HrEmployeePage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <HrEmployeeContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrEmployeeContent({ params, searchParams }: PageProps) {
  const { locale, businessId, employeeId: rawEmployeeId } = await params;
  if (!isLocale(locale)) notFound();
  // Recover from bad redirects that baked ?notice=… into the path as %3F.
  const employeeId = parseBusinessId(rawEmployeeId.split(/[?%]/)[0] ?? rawEmployeeId);
  if (!employeeId) notFound();
  const loading = preload(businessId, (id) =>
    Promise.all([
      getHrEmployee(id, employeeId),
      businessCurrency(id),
      listHrLeaves(id, employeeId),
      listHrAdjustments(id, { employeeId }),
      listTeamRoleOptions(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const [employee, currency, leaves, adjustments, teamRoles] = await loading;
  if (!employee) notFound();

  const dict = getDictionary(locale);
  const copy = dict.hr;
  const teamCopy = dict.team;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = currentMonthStart();
  const yearStart = `${month.slice(0, 4)}-01-01`;
  const yearEnd = `${month.slice(0, 4)}-12-31`;
  const usedAnnual = leaves
    .filter((leave) => leave.leaveType === "annual" && leave.status === "approved")
    .reduce((total, leave) => total + overlapDays(leave.startDate, leave.endDate, yearStart, yearEnd), 0);
  const remaining = Math.max(0, employee.annualLeaveDays - usedAnnual);
  const returnTo = `/employees/${employee.id}`;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {locale === "ar" && employee.fullNameAr ? employee.fullNameAr : employee.fullName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {employee.jobTitle} · {copy.remainingLeave}: {remaining}
          </p>
        </div>
        <ConfirmForm
          action={deleteHrEmployeeAction}
          title={copy.deleteTitle}
          description={copy.deleteDescription}
          confirmLabel={copy.delete}
          cancelLabel={copy.cancel}
          pendingLabel={copy.deleting}
          triggerLabel={copy.delete}
          fields={{ locale, businessId: business.id, employeeId: employee.id }}
        />
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="overview" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{copy.accountTitle}</h2>
            <p className="mt-1 text-sm text-muted">{copy.accountDescription}</p>
            <p className="mt-2 text-sm">
              {employee.hasAccount
                ? `${copy.hasAccount}: ${employee.loginUsername}`
                : copy.noAccount}
            </p>
          </div>
          <HrEmployeeAccountDialog
            locale={locale}
            businessId={business.id}
            employee={employee}
            copy={copy}
            returnTo={`/employees/${employee.id}`}
            teamRoles={teamRoles}
            teamRoleLabel={teamCopy.assignRole}
            noRoleLabel={teamCopy.noRole}
          />
        </div>
      </section>

      <HrEmployeeTeamRole
        locale={locale}
        businessId={business.id}
        employeeId={employee.id}
        teamRoleId={employee.teamRoleId}
        roles={teamRoles}
        hrCopy={copy}
        teamCopy={teamCopy}
        returnTo={returnTo}
      />

      <HrEmployeeForm
        locale={locale}
        businessId={business.id}
        copy={copy}
        employee={employee}
        exponent={currencyExponent(currency) ?? 2}
        currency={currency}
      />

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.adjustments}</h2>
        <form action={saveHrAdjustmentAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={business.id} />
          <input type="hidden" name="employeeId" value={employee.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.kind}</span>
            <select name="kind" className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
              {hrAdjustmentKinds.map((kind) => (
                <option key={kind} value={kind}>
                  {copy.adjustmentKinds[kind]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.amount}</span>
            <input
              name="amount"
              required
              placeholder={formatMinor(0, currencyExponent(currency) ?? 2)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.effectiveMonth}</span>
            <input
              type="month"
              name="effectiveMonth"
              required
              defaultValue={month.slice(0, 7)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
            />
          </label>
          <label className="lg:col-span-1">
            <span className="mb-1.5 block text-sm font-medium">{copy.reason}</span>
            <input name="reason" className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
          </label>
          <div className="flex items-end">
            <HrSubmitButton idleLabel={copy.addAdjustment} pendingLabel={copy.saving} />
          </div>
        </form>

        {adjustments.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{copy.emptyAdjustments}</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {adjustments.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">
                    {copy.adjustmentKinds[item.kind]} · {formatMoney(item.amountCents, currency, locale)}
                  </p>
                  <p className="text-muted">
                    {item.effectiveMonth.slice(0, 7)}
                    {item.reason ? ` · ${item.reason}` : ""}
                  </p>
                </div>
                <form action={deleteHrAdjustmentAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="businessId" value={business.id} />
                  <input type="hidden" name="adjustmentId" value={item.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <HrSubmitButton idleLabel={copy.delete} pendingLabel={copy.deleting} tone="muted" />
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.leaves}</h2>
        {leaves.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.emptyLeaves}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {leaves.map((leave) => (
              <li key={leave.id} className="py-3">
                <p className="font-medium">
                  {copy.leaveTypes[leave.leaveType]} · {copy.leaveStatuses[leave.status]}
                </p>
                <p className="text-muted">
                  {leave.startDate} → {leave.endDate} · {leave.days} {copy.days}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
