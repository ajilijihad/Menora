import "server-only";

import { fixedExpenseApplies, monthlyEquivalent } from "@/lib/expenses/schema";
import { monthEnd } from "@/lib/hr/schema";
import {
  emptyMonth,
  finalizeMonth,
  monthKeyInZone,
  rangeQueryEnd,
  rangeQueryStart,
  sumMonths,
  type ProfitMonth,
  type ProfitRange,
  type ProfitTotals,
} from "@/lib/reports/profit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { listFixedExpenses } from "@/modules/expenses/queries";
import { throwQueryError } from "@/lib/supabase/query-error";

export type ProfitReport = {
  months: ProfitMonth[];
  totals: ProfitTotals;
  previous: ProfitTotals;
};

async function loadPages<T>(
  fetchPage: (from: number, to: number) => Promise<T[]>,
): Promise<T[]> {
  const pageSize = 1000;
  const rows: T[] = [];
  for (let page = 0; page < 50; page += 1) {
    const chunk = await fetchPage(page * pageSize, page * pageSize + pageSize - 1);
    rows.push(...chunk);
    if (chunk.length < pageSize) break;
  }
  return rows;
}

function safeZone(timeZone: string): string {
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(new Date());
    return timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export async function loadProfitReport(
  businessId: string,
  range: ProfitRange,
  timeZone: string | Promise<string>,
): Promise<ProfitReport> {
  const supabase = await createServerSupabaseClient();
  const covered = [...range.previousMonths, ...range.months];
  const first = covered[0] ?? range.fromMonth;
  const last = covered[covered.length - 1] ?? range.toMonth;
  const wanted = new Set(covered);

  const [orders, invoices, payslips, fixed] = await Promise.all([
    loadPages(async (from, to) => {
      const { data, error } = await supabase
        .from("menu_orders")
        .select("created_at, total_cents, tva_cents, tax_cents")
        .eq("business_id", businessId)
        .eq("status", "completed")
        .gte("created_at", rangeQueryStart(first))
        .lt("created_at", rangeQueryEnd(last))
        .order("created_at", { ascending: true })
        .range(from, to);
      if (error) throwQueryError(error);
      return data ?? [];
    }),
    loadPages(async (from, to) => {
      const { data, error } = await supabase
        .from("business_invoices")
        .select("invoice_date, amount_cents")
        .eq("business_id", businessId)
        .gte("invoice_date", first)
        .lte("invoice_date", monthEnd(last))
        .order("invoice_date", { ascending: true })
        .range(from, to);
      if (error) throwQueryError(error);
      return data ?? [];
    }),
    loadPages(async (from, to) => {
      const { data, error } = await supabase
        .from("hr_payslips")
        .select("period_month, net_cents")
        .eq("business_id", businessId)
        .gte("period_month", first)
        .lte("period_month", last)
        .order("period_month", { ascending: true })
        .range(from, to);
      if (error) throwQueryError(error);
      return data ?? [];
    }),
    listFixedExpenses(businessId),
  ]);

  const zone = safeZone(await timeZone);
  const byMonth = new Map(covered.map((month) => [month, emptyMonth(month)]));

  for (const order of orders) {
    const key = monthKeyInZone(order.created_at, zone);
    if (!key || !wanted.has(key)) continue;
    const row = byMonth.get(key);
    if (!row) continue;
    row.salesCents += Math.max(0, order.total_cents - Math.max(0, order.tva_cents) - Math.max(0, order.tax_cents));
    row.orderCount += 1;
  }

  for (const invoice of invoices) {
    const key = `${invoice.invoice_date.slice(0, 7)}-01`;
    const row = byMonth.get(key);
    if (!row) continue;
    row.invoiceCents += invoice.amount_cents;
  }

  for (const payslip of payslips) {
    const key = payslip.period_month.slice(0, 10);
    const row = byMonth.get(key) ?? byMonth.get(`${payslip.period_month.slice(0, 7)}-01`);
    if (!row) continue;
    row.payrollCents += payslip.net_cents;
  }

  for (const month of covered) {
    const row = byMonth.get(month);
    if (!row) continue;
    row.fixedCents = fixed
      .filter((expense) => fixedExpenseApplies(expense, month, monthEnd(month)))
      .reduce((sum, expense) => sum + monthlyEquivalent(expense.amountCents, expense.frequency), 0);
  }

  const months = range.months.map((month) => finalizeMonth(byMonth.get(month) ?? emptyMonth(month)));
  const previousRows = range.previousMonths.map((month) => finalizeMonth(byMonth.get(month) ?? emptyMonth(month)));

  return {
    months,
    totals: sumMonths(months),
    previous: sumMonths(previousRows),
  };
}
