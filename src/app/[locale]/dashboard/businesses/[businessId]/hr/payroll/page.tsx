import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrNav } from "@/components/hr/hr-nav";
import { HrSubmitButton } from "@/components/hr/hr-submit-button";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { currentMonthStart, monthStart } from "@/lib/hr/schema";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import {
  generateHrPayrollAction,
  markHrPayrollPaidAction,
  markHrPayslipPaidAction,
} from "@/modules/hr/actions";
import { listHrAdjustments, listHrPayslips } from "@/modules/hr/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.payroll, robots: { index: false, follow: false } };
}

export default function HrPayrollPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <HrPayrollContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrPayrollContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const selectedMonth = () =>
    monthStart(typeof query.month === "string" ? query.month : currentMonthStart()) ?? currentMonthStart();
  const loading = preload(businessId, (id) =>
    Promise.all([
      listHrPayslips(id, selectedMonth()),
      listHrAdjustments(id, { month: selectedMonth() }),
      businessCurrency(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = selectedMonth();
  const [payslips, adjustments, currency] = await loading;
  const drafts = payslips.filter((slip) => slip.status === "draft").length;
  const total = payslips.reduce((sum, slip) => sum + slip.netCents, 0);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.payroll}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="payroll" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <div className="flex flex-wrap items-end gap-3">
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
        <form action={generateHrPayrollAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="businessId" value={business.id} />
          <input type="hidden" name="periodMonth" value={month} />
          <HrSubmitButton idleLabel={copy.generatePayroll} pendingLabel={copy.generating} />
        </form>
        {drafts > 0 ? (
          <form action={markHrPayrollPaidAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="businessId" value={business.id} />
            <input type="hidden" name="periodMonth" value={month} />
            <HrSubmitButton idleLabel={copy.markAllPaid} pendingLabel={copy.saving} tone="muted" />
          </form>
        ) : null}
      </div>

      <p className="text-sm text-muted">
        {copy.netPay}: <span className="font-semibold text-foreground">{formatMoney(total, currency, locale) || "0"}</span>
      </p>

      {payslips.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyPayroll}</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{copy.employee}</th>
                  <th className="px-4 py-3 text-start">{copy.baseSalary}</th>
                  <th className="px-4 py-3 text-start">{copy.allowances}</th>
                  <th className="px-4 py-3 text-start">{copy.bonuses}</th>
                  <th className="px-4 py-3 text-start">{copy.overtime}</th>
                  <th className="px-4 py-3 text-start">{copy.deductions}</th>
                  <th className="px-4 py-3 text-start">{copy.advances}</th>
                  <th className="px-4 py-3 text-start">{copy.unpaidLeave}</th>
                  <th className="px-4 py-3 text-start">{copy.netPay}</th>
                  <th className="px-4 py-3 text-start">{copy.status}</th>
                  <th className="px-4 py-3 text-start">{copy.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payslips.map((slip) => (
                  <tr key={slip.id}>
                    <td className="px-4 py-3 font-medium">{slip.employeeName}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.baseSalaryCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.allowancesCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.bonusesCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.overtimeCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.deductionsCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.advancesCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(slip.unpaidLeaveCents, currency, locale)}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{formatMoney(slip.netCents, currency, locale)}</td>
                    <td className="px-4 py-3">{copy.payslipStatuses[slip.status]}</td>
                    <td className="px-4 py-3">
                      {slip.status === "draft" ? (
                        <form action={markHrPayslipPaidAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="businessId" value={business.id} />
                          <input type="hidden" name="payslipId" value={slip.id} />
                          <input type="hidden" name="periodMonth" value={month} />
                          <HrSubmitButton idleLabel={copy.markPaid} pendingLabel={copy.saving} tone="muted" />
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

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.adjustments}</h2>
        {adjustments.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.emptyAdjustments}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {adjustments.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3">
                <span>
                  {item.employeeName} · {copy.adjustmentKinds[item.kind]}
                  {item.reason ? ` · ${item.reason}` : ""}
                </span>
                <span className="font-medium tabular-nums">{formatMoney(item.amountCents, currency, locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
