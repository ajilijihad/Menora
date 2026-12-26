import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrNav } from "@/components/hr/hr-nav";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { reviewHrLeaveAction } from "@/modules/hr/actions";
import { listHrLeaves } from "@/modules/hr/queries";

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
          <LoadingState fill />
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
  const loading = preload(businessId, (id) => listHrLeaves(id));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const leaves = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.leaves}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="leaves" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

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
