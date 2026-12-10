import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrNav } from "@/components/hr/hr-nav";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { hrLeaveTypes } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getMyBusiness } from "@/modules/businesses/queries";
import { reviewHrLeaveAction, saveHrLeaveAction } from "@/modules/hr/actions";
import { listHrEmployees, listHrLeaves } from "@/modules/hr/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.leaves, robots: { index: false, follow: false } };
}

export default function HrLeavesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <HrLeavesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrLeavesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const [employees, leaves] = await Promise.all([listHrEmployees(business.id), listHrLeaves(business.id)]);
  const selectable = employees.filter((employee) => employee.status !== "terminated");

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.leaves}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="leaves" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.requestLeave}</h2>
        <form action={saveHrLeaveAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={business.id} />
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.employee}</span>
            <select name="employeeId" required className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
              {selectable.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.fullName}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.leaveType}</span>
            <select name="leaveType" className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
              {hrLeaveTypes.map((type) => (
                <option key={type} value={type}>
                  {copy.leaveTypes[type]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.startDate}</span>
            <input type="date" name="startDate" required className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.endDateLeave}</span>
            <input type="date" name="endDate" required className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.reason}</span>
            <input name="reason" className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
          </label>
          <div className="flex items-end">
            <HrSubmitButton idleLabel={copy.requestLeave} pendingLabel={copy.saving} disabled={selectable.length === 0} />
          </div>
        </form>
      </section>

      {leaves.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyLeaves}</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{copy.employee}</th>
                  <th className="px-4 py-3 text-start">{copy.leaveType}</th>
                  <th className="px-4 py-3 text-start">{copy.startDate}</th>
                  <th className="px-4 py-3 text-start">{copy.endDateLeave}</th>
                  <th className="px-4 py-3 text-start">{copy.days}</th>
                  <th className="px-4 py-3 text-start">{copy.status}</th>
                  <th className="px-4 py-3 text-start">{copy.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td className="px-4 py-3 font-medium">{leave.employeeName}</td>
                    <td className="px-4 py-3">{copy.leaveTypes[leave.leaveType]}</td>
                    <td className="px-4 py-3">{leave.startDate}</td>
                    <td className="px-4 py-3">{leave.endDate}</td>
                    <td className="px-4 py-3 tabular-nums">{leave.days}</td>
                    <td className="px-4 py-3">{copy.leaveStatuses[leave.status]}</td>
                    <td className="px-4 py-3">
                      {leave.status === "pending" ? (
                        <div className="flex flex-wrap gap-2">
                          <form action={reviewHrLeaveAction}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="businessId" value={business.id} />
                            <input type="hidden" name="leaveId" value={leave.id} />
                            <input type="hidden" name="status" value="approved" />
                            <HrSubmitButton idleLabel={copy.approve} pendingLabel={copy.saving} />
                          </form>
                          <form action={reviewHrLeaveAction}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="businessId" value={business.id} />
                            <input type="hidden" name="leaveId" value={leave.id} />
                            <input type="hidden" name="status" value="rejected" />
                            <HrSubmitButton idleLabel={copy.reject} pendingLabel={copy.saving} tone="muted" />
                          </form>
                        </div>
                      ) : leave.status === "approved" ? (
                        <form action={reviewHrLeaveAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="businessId" value={business.id} />
                          <input type="hidden" name="leaveId" value={leave.id} />
                          <input type="hidden" name="status" value="cancelled" />
                          <HrSubmitButton idleLabel={copy.cancelLeave} pendingLabel={copy.saving} tone="muted" />
                        </form>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
