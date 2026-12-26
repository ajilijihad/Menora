import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ExpenseDonut, ProfitBars, ProfitTrend } from "@/components/reports/profit-charts";
import { ProfitExport, type ProfitPdfPayload } from "@/components/reports/profit-export";
import { ProfitFilters } from "@/components/reports/profit-filters";
import { ProfitKpis } from "@/components/reports/profit-kpis";
import { LoadingState } from "@/components/states/loading-state";
import { businessMediaUrl } from "@/lib/businesses/media-url";
import { canEditBusiness } from "@/lib/businesses/access";
import { currencyExponent } from "@/lib/menus/money";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import {
  changeDirection,
  majorUnits,
  marginPercent,
  monthLabel,
  parseProfitRange,
  percentChange,
} from "@/lib/reports/profit";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { loadProfitReport } from "@/modules/reports/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).reports.title, robots: { index: false, follow: false } };
}

export default function ProfitPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <ProfitReportPage params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function formatPercent(value: number | null, locale: string, empty: string): string {
  if (value === null || !Number.isFinite(value)) return empty;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(value)}%`;
}

async function ProfitReportPage({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const selectedRange = () =>
    parseProfitRange({
      period: first(query.period),
      month: first(query.month),
      year: first(query.year),
      from: first(query.from),
      to: first(query.to),
    });
  const timeZone = getMyBusiness(businessId).then((record) => record?.timeZone ?? "UTC");
  timeZone.catch(() => {});
  const loading = preload(businessId, (id) =>
    Promise.all([loadProfitReport(id, selectedRange(), timeZone), businessCurrency(id)]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).reports;
  const range = selectedRange();
  const [report, currency] = await loading;
  const money = (amount: number) => {
    const exponent = currencyExponent(currency) ?? 2;
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: exponent,
      maximumFractionDigits: exponent,
    }).format(amount / 10 ** exponent);
  };
  const exponent = currencyExponent(currency) ?? 2;
  const totals = report.totals;
  const margin = marginPercent(totals.profitCents, totals.salesCents);
  const expenseRatio = totals.salesCents === 0 ? null : (totals.expensesCents / totals.salesCents) * 100;
  const average = totals.orderCount === 0 ? 0 : Math.round(totals.salesCents / totals.orderCount);
  const best = [...report.months].sort((a, b) => b.profitCents - a.profitCents)[0];
  const periodLabel =
    range.period === "year"
      ? String(range.year)
      : range.period === "range"
        ? `${monthLabel(range.fromMonth, locale)} – ${monthLabel(range.toMonth, locale)}`
        : monthLabel(range.fromMonth, locale);

  const comparisons = [
    { key: "sales", label: copy.sales, current: totals.salesCents, previous: report.previous.salesCents },
    { key: "expenses", label: copy.expenses, current: totals.expensesCents, previous: report.previous.expensesCents },
    { key: "profit", label: copy.profit, current: totals.profitCents, previous: report.previous.profitCents },
    { key: "payroll", label: copy.payroll, current: totals.payrollCents, previous: report.previous.payrollCents },
  ].map((item) => {
    const change = percentChange(item.current, item.previous);
    const direction = changeDirection(item.current, item.previous);
    const directionLabel = direction === "up" ? copy.up : direction === "down" ? copy.down : copy.flat;
    const changeLabel = change === null ? copy.fresh : formatPercent(change, locale, copy.noMargin);
    return { ...item, change, direction, directionLabel, changeLabel };
  });

  const chartMonths = report.months.map((row) => ({
    label: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(new Date(`${row.month}T00:00:00Z`)),
    sales: majorUnits(row.salesCents, exponent),
    expenses: majorUnits(row.expensesCents, exponent),
    profit: majorUnits(row.profitCents, exponent),
    salesLabel: money(row.salesCents),
    expensesLabel: money(row.expensesCents),
    profitLabel: money(row.profitCents),
  }));
  const salesChange = percentChange(totals.salesCents, report.previous.salesCents);
  const salesTrend =
    salesChange === null
      ? null
      : `${salesChange > 0 ? "+" : ""}${new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(salesChange)}%`;

  const exportQuery = new URLSearchParams({
    period: range.period,
    month: range.fromMonth.slice(0, 7),
    year: String(range.year),
    from: range.fromMonth.slice(0, 7),
    to: range.toMonth.slice(0, 7),
  });
  const excelHref = `/${locale}/dashboard/businesses/${business.id}/profit/export?${exportQuery.toString()}`;
  const generated = new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date());

  const payload: ProfitPdfPayload = {
    locale,
    businessName: business.name,
    logoUrl: businessMediaUrl(business.logoPath),
    title: copy.title,
    periodLabel: `${copy.reportPeriod}: ${periodLabel}`,
    generatedLabel: `${copy.generated}: ${generated}`,
    fileName: `profit-report-${range.fromMonth.slice(0, 7)}-${range.toMonth.slice(0, 7)}.pdf`,
    cards: [
      { label: copy.sales, value: money(totals.salesCents) },
      { label: copy.payroll, value: money(totals.payrollCents) },
      { label: copy.fixed, value: money(totals.fixedCents) },
      { label: copy.invoices, value: money(totals.invoiceCents) },
      { label: copy.expenses, value: money(totals.expensesCents) },
      { label: copy.profit, value: money(totals.profitCents), tone: totals.profitCents < 0 ? "loss" : "profit" },
    ],
    comparisons: comparisons.map((item) => ({
      label: item.label,
      change: `${item.changeLabel} · ${item.directionLabel}`,
      direction: item.direction,
    })),
    comparisonTitle: copy.vsPrevious,
    chartTitle: copy.monthlyChart,
    tableTitle: copy.monthlyTable,
    headers: [copy.month, copy.sales, copy.payroll, copy.fixed, copy.invoices, copy.profit],
    months: report.months.map((row) => ({
      cells: [
        monthLabel(row.month, locale),
        money(row.salesCents),
        money(row.payrollCents),
        money(row.fixedCents),
        money(row.invoiceCents),
        money(row.profitCents),
      ],
      sales: majorUnits(row.salesCents, exponent),
      expenses: majorUnits(row.expensesCents, exponent),
      profit: majorUnits(row.profitCents, exponent),
      shortLabel: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(new Date(`${row.month}T00:00:00Z`)),
    })),
    breakdownTitle: copy.breakdown,
    breakdown: [
      { label: copy.payroll, value: money(totals.payrollCents), amount: totals.payrollCents, color: "#FF5A24" },
      { label: copy.fixed, value: money(totals.fixedCents), amount: totals.fixedCents, color: "#8B5CF6" },
      { label: copy.invoices, value: money(totals.invoiceCents), amount: totals.invoiceCents, color: "#F59E0B" },
    ],
    footer: business.name,
    salesLabel: copy.sales,
    expensesLabel: copy.expenses,
    profitLabel: copy.profit,
  };

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">{copy.description}</p>
        </div>
        <ProfitExport
          excelHref={excelHref}
          excelLabel={copy.downloadExcel}
          pdfLabel={copy.downloadPdf}
          preparingLabel={copy.preparingPdf}
          failedLabel={copy.pdfFailed}
          payload={payload}
        />
      </div>

      <ProfitFilters
        period={range.period}
        month={range.fromMonth.slice(0, 7)}
        year={range.year}
        from={range.fromMonth.slice(0, 7)}
        to={range.toMonth.slice(0, 7)}
        labels={{
          period: copy.period,
          month: copy.month,
          year: copy.year,
          range: copy.range,
          fromMonth: copy.fromMonth,
          toMonth: copy.toMonth,
          apply: copy.apply,
        }}
      />

      <p className="text-sm text-muted">{periodLabel} · {copy.salesNote}</p>

      <ProfitKpis
        salesLabel={copy.sales}
        salesValue={money(totals.salesCents)}
        salesChart={chartMonths.map((row) => row.sales)}
        salesTrend={salesTrend}
        ordersLabel={copy.orders}
        ordersValue={String(totals.orderCount)}
        averageLabel={copy.averageOrder}
        averageValue={money(average)}
        profitLabel={copy.profit}
        profitValue={money(totals.profitCents)}
        profitChart={chartMonths.map((row) => row.profit)}
        profitNegative={totals.profitCents < 0}
        marginLabel={copy.margin}
        marginValue={formatPercent(margin, locale, copy.noMargin)}
        previousLabel={copy.previousPeriod}
        previousValue={money(report.previous.profitCents)}
        payrollLabel={copy.payroll}
        payrollValue={money(totals.payrollCents)}
        fixedLabel={copy.fixed}
        fixedValue={money(totals.fixedCents)}
        invoicesLabel={copy.invoices}
        invoicesValue={money(totals.invoiceCents)}
        expensesLabel={copy.expenses}
        expensesValue={money(totals.expensesCents)}
        ratioLabel={copy.expenseRatio}
        ratioValue={formatPercent(expenseRatio, locale, copy.noMargin)}
        bestMonthLabel={copy.bestMonth}
        bestMonthValue={best ? `${monthLabel(best.month, locale)} · ${money(best.profitCents)}` : copy.noMargin}
        bestMonthNegative={Boolean(best && best.profitCents < 0)}
      />

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.vsPrevious}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {comparisons.map((item) => (
            <div key={item.key} className="rounded-2xl border border-line bg-surface-muted/40 p-4">
              <p className="text-sm text-muted">{item.label}</p>
              <p className="mt-2 text-lg font-semibold tabular-nums">{money(item.current)}</p>
              <p className="mt-1 text-xs text-muted">{copy.previous}: {money(item.previous)}</p>
              <p
                className={`mt-2 text-sm font-medium ${
                  item.direction === "up" ? "text-emerald-700" : item.direction === "down" ? "text-red-600" : "text-muted"
                }`}
              >
                {item.direction === "up" ? "↑" : item.direction === "down" ? "↓" : "→"} {item.changeLabel} · {item.directionLabel}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.monthlyChart}</h2>
        <div className="mt-4">
          <ProfitBars months={chartMonths} salesLabel={copy.sales} expensesLabel={copy.expenses} profitLabel={copy.profit} />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold">{copy.profitTrend}</h2>
          <div className="mt-4">
            <ProfitTrend months={chartMonths} label={copy.profitTrend} />
          </div>
        </section>
        <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold">{copy.breakdown}</h2>
          <div className="mt-4">
            <ExpenseDonut
              label={copy.breakdown}
              slices={[
                { label: copy.payroll, value: totals.payrollCents, display: money(totals.payrollCents), color: "#FF5A24" },
                { label: copy.fixed, value: totals.fixedCents, display: money(totals.fixedCents), color: "#8B5CF6" },
                { label: copy.invoices, value: totals.invoiceCents, display: money(totals.invoiceCents), color: "#F59E0B" },
              ]}
            />
          </div>
        </section>
      </div>

      <section className="overflow-x-auto rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.monthlyTable}</h2>
        <table className="mt-4 w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 text-start font-medium">{copy.month}</th>
              <th className="py-2 text-start font-medium">{copy.sales}</th>
              <th className="py-2 text-start font-medium">{copy.payroll}</th>
              <th className="py-2 text-start font-medium">{copy.fixed}</th>
              <th className="py-2 text-start font-medium">{copy.invoices}</th>
              <th className="py-2 text-start font-medium">{copy.expenses}</th>
              <th className="py-2 text-start font-medium">{copy.profit}</th>
            </tr>
          </thead>
          <tbody>
            {report.months.map((row) => (
              <tr key={row.month} className="border-b border-line last:border-0">
                <td className="py-3">{monthLabel(row.month, locale)}</td>
                <td className="py-3 tabular-nums">{money(row.salesCents)}</td>
                <td className="py-3 tabular-nums">{money(row.payrollCents)}</td>
                <td className="py-3 tabular-nums">{money(row.fixedCents)}</td>
                <td className="py-3 tabular-nums">{money(row.invoiceCents)}</td>
                <td className="py-3 tabular-nums">{money(row.expensesCents)}</td>
                <td className={`py-3 font-medium tabular-nums ${row.profitCents < 0 ? "text-red-600" : "text-emerald-700"}`}>
                  {money(row.profitCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
