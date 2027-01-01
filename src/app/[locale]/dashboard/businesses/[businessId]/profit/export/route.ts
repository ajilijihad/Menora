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
  type ChangeDirection,
} from "@/lib/reports/profit";
import { buildXlsx } from "@/lib/reports/xlsx";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { loadProfitReport } from "@/modules/reports/queries";

type RouteContext = {
  params: Promise<{ locale: string; businessId: string }>;
};

function directionLabel(direction: ChangeDirection, up: string, down: string, flat: string): string {
  if (direction === "up") return up;
  if (direction === "down") return down;
  return flat;
}

export async function GET(request: Request, context: RouteContext) {
  const { locale, businessId } = await context.params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });

  const business = await getMyBusiness(businessId);
  if (!business || business.suspendedAt || !canEditBusiness(business.role)) return new Response(null, { status: 404 });
  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  if (!(await loadBusinessEntitlement(businessId)).featureProfit) return new Response(null, { status: 404 });

  const url = new URL(request.url);
  const range = parseProfitRange({
    period: url.searchParams.get("period") ?? undefined,
    month: url.searchParams.get("month") ?? undefined,
    year: url.searchParams.get("year") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  });
  const copy = getDictionary(locale).reports;
  const [report, currency] = await Promise.all([
    loadProfitReport(business.id, range, business.timeZone),
    businessCurrency(business.id),
  ]);
  const exponent = currencyExponent(currency) ?? 2;
  const money = (amount: number) => majorUnits(amount, exponent);
  const totals = report.totals;
  const margin = marginPercent(totals.profitCents, totals.salesCents);
  const periodLabel =
    range.period === "year"
      ? String(range.year)
      : range.period === "range"
        ? `${range.fromMonth.slice(0, 7)} - ${range.toMonth.slice(0, 7)}`
        : range.fromMonth.slice(0, 7);

  const comparisonRows = [
    [copy.sales, totals.salesCents, report.previous.salesCents],
    [copy.payroll, totals.payrollCents, report.previous.payrollCents],
    [copy.fixed, totals.fixedCents, report.previous.fixedCents],
    [copy.invoices, totals.invoiceCents, report.previous.invoiceCents],
    [copy.expenses, totals.expensesCents, report.previous.expensesCents],
    [copy.profit, totals.profitCents, report.previous.profitCents],
  ].map(([label, current, previous]) => {
    const currentValue = Number(current);
    const previousValue = Number(previous);
    const change = percentChange(currentValue, previousValue);
    return [
      String(label),
      money(currentValue),
      money(previousValue),
      change === null ? copy.fresh : Number(change.toFixed(1)),
      directionLabel(changeDirection(currentValue, previousValue), copy.up, copy.down, copy.flat),
    ];
  });

  const file = buildXlsx([
    {
      name: copy.summarySheet,
      rows: [
        [copy.business, business.name],
        [copy.reportPeriod, periodLabel],
        [copy.currency, currency],
        [copy.sales, money(totals.salesCents)],
        [copy.payroll, money(totals.payrollCents)],
        [copy.fixed, money(totals.fixedCents)],
        [copy.invoices, money(totals.invoiceCents)],
        [copy.expenses, money(totals.expensesCents)],
        [copy.profit, money(totals.profitCents)],
        [copy.margin, margin === null ? copy.noMargin : Number(margin.toFixed(1))],
        [copy.orders, totals.orderCount],
        [copy.averageOrder, totals.orderCount === 0 ? 0 : money(Math.round(totals.salesCents / totals.orderCount))],
      ],
    },
    {
      name: copy.monthlySheet,
      rows: [
        [copy.month, copy.sales, copy.payroll, copy.fixed, copy.invoices, copy.expenses, copy.profit, copy.orders],
        ...report.months.map((row) => [
          monthLabel(row.month, locale),
          money(row.salesCents),
          money(row.payrollCents),
          money(row.fixedCents),
          money(row.invoiceCents),
          money(row.expensesCents),
          money(row.profitCents),
          row.orderCount,
        ]),
      ],
    },
    {
      name: copy.comparisonSheet,
      rows: [[copy.metric, copy.current, copy.previous, copy.change, copy.direction], ...comparisonRows],
    },
  ]);

  const filename = `profit-report-${range.fromMonth.slice(0, 7)}-${range.toMonth.slice(0, 7)}.xlsx`;
  return new Response(Buffer.from(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
