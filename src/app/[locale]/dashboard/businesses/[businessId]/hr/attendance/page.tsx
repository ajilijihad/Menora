import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrNav } from "@/components/hr/hr-nav";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { currentMonthStart, monthEnd, monthStart } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { deleteHrAbsenceAction } from "@/modules/hr/actions";
import { listHrAbsences } from "@/modules/hr/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.attendance, robots: { index: false, follow: false } };
}

export default function HrAttendancePage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <HrAttendanceContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrAttendanceContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const selectedMonth = () =>
    monthStart(typeof query.month === "string" ? query.month : currentMonthStart()) ?? currentMonthStart();
  const loading = preload(businessId, (id) => listHrAbsences(id, selectedMonth(), monthEnd(selectedMonth())));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = selectedMonth();
  const absences = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.attendance}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
        <p className="mt-1 text-sm text-muted">{copy.absenceHint}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="attendance" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.periodMonth}</span>
          <input
            type="month"
            name="month"
            defaultValue={month.slice(0, 7)}
            className="h-11 rounded-xl border border-line bg-surface px-3 text-sm"
          />
        </label>
        <button type="submit" className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium">
          {copy.filter}
        </button>
      </form>

      {absences.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyAttendance}</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{copy.employee}</th>
                  <th className="px-4 py-3 text-start">{copy.absenceDate}</th>
                  <th className="px-4 py-3 text-start">{copy.absenceKind}</th>
                  <th className="px-4 py-3 text-start">{copy.notes}</th>
                  <th className="px-4 py-3 text-start">{copy.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {absences.map((absence) => (
                  <tr key={absence.id}>
                    <td className="px-4 py-3 font-medium">{absence.employeeName}</td>
                    <td className="px-4 py-3 tabular-nums">{absence.workDate}</td>
                    <td className="px-4 py-3">{copy.attendanceStatuses[absence.status] ?? absence.status}</td>
                    <td className="px-4 py-3">{absence.notes ?? "—"}</td>
                    <td className="px-4 py-3">
                      <form action={deleteHrAbsenceAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="businessId" value={business.id} />
                        <input type="hidden" name="absenceId" value={absence.id} />
                        <input type="hidden" name="month" value={month} />
                        <HrSubmitButton idleLabel={copy.removeAbsence} pendingLabel={copy.deleting} tone="muted" />
                      </form>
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
