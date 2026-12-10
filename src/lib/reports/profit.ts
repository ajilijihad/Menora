import { currentMonthStart, monthEnd, monthStart } from "@/lib/hr/schema";

export type ProfitPeriod = "month" | "year" | "range";

export type ProfitRange = {
  period: ProfitPeriod;
  fromMonth: string;
  toMonth: string;
  months: string[];
  previousMonths: string[];
  year: number;
};

export type ProfitMonth = {
  month: string;
  salesCents: number;
  orderCount: number;
  payrollCents: number;
  fixedCents: number;
  invoiceCents: number;
  expensesCents: number;
  profitCents: number;
};

export type ProfitTotals = {
  salesCents: number;
  orderCount: number;
  payrollCents: number;
  fixedCents: number;
  invoiceCents: number;
  expensesCents: number;
  profitCents: number;
};

export type ChangeDirection = "up" | "down" | "flat";

const maxMonths = 36;

export function shiftMonth(monthStartDate: string, delta: number): string {
  const year = Number(monthStartDate.slice(0, 4));
  const month = Number(monthStartDate.slice(5, 7));
  const index = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;
  return `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;
}

export function monthsBetween(fromMonth: string, toMonth: string): string[] {
  const months: string[] = [];
  let cursor = fromMonth;
  while (cursor <= toMonth && months.length < maxMonths) {
    months.push(cursor);
    cursor = shiftMonth(cursor, 1);
  }
  return months;
}

function previousSpan(months: string[]): string[] {
  if (months.length === 0) return [];
  const length = months.length;
  const end = shiftMonth(months[0] ?? currentMonthStart(), -1);
  const start = shiftMonth(end, -(length - 1));
  return monthsBetween(start, end);
}

export function parseProfitRange(input: {
  period?: string;
  month?: string;
  year?: string;
  from?: string;
  to?: string;
}): ProfitRange {
  const period: ProfitPeriod = input.period === "year" || input.period === "range" ? input.period : "month";
  const current = currentMonthStart();

  if (period === "year") {
    const parsedYear = Number(input.year);
    const year = Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : Number(current.slice(0, 4));
    const fromMonth = `${year}-01-01`;
    const toMonth = `${year}-12-01`;
    const months = monthsBetween(fromMonth, toMonth);
    return { period, fromMonth, toMonth, months, previousMonths: previousSpan(months), year };
  }

  if (period === "range") {
    const fromMonth = monthStart(input.from ?? "") ?? current;
    const toMonth = monthStart(input.to ?? "") ?? fromMonth;
    const start = fromMonth <= toMonth ? fromMonth : toMonth;
    let end = fromMonth <= toMonth ? toMonth : fromMonth;
    const span = monthsBetween(start, end);
    if (span.length === maxMonths && shiftMonth(span[span.length - 1] ?? start, 1) <= end) {
      end = span[span.length - 1] ?? end;
    }
    const months = monthsBetween(start, end);
    return {
      period,
      fromMonth: start,
      toMonth: end,
      months,
      previousMonths: previousSpan(months),
      year: Number(start.slice(0, 4)),
    };
  }

  const fromMonth = monthStart(input.month ?? "") ?? current;
  return {
    period: "month",
    fromMonth,
    toMonth: fromMonth,
    months: [fromMonth],
    previousMonths: previousSpan([fromMonth]),
    year: Number(fromMonth.slice(0, 4)),
  };
}

export function emptyMonth(month: string): ProfitMonth {
  return {
    month,
    salesCents: 0,
    orderCount: 0,
    payrollCents: 0,
    fixedCents: 0,
    invoiceCents: 0,
    expensesCents: 0,
    profitCents: 0,
  };
}

export function finalizeMonth(row: ProfitMonth): ProfitMonth {
  const expensesCents = row.payrollCents + row.fixedCents + row.invoiceCents;
  return { ...row, expensesCents, profitCents: row.salesCents - expensesCents };
}

export function sumMonths(rows: ProfitMonth[]): ProfitTotals {
  return rows.reduce<ProfitTotals>(
    (total, row) => ({
      salesCents: total.salesCents + row.salesCents,
      orderCount: total.orderCount + row.orderCount,
      payrollCents: total.payrollCents + row.payrollCents,
      fixedCents: total.fixedCents + row.fixedCents,
      invoiceCents: total.invoiceCents + row.invoiceCents,
      expensesCents: total.expensesCents + row.expensesCents,
      profitCents: total.profitCents + row.profitCents,
    }),
    {
      salesCents: 0,
      orderCount: 0,
      payrollCents: 0,
      fixedCents: 0,
      invoiceCents: 0,
      expensesCents: 0,
      profitCents: 0,
    },
  );
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function changeDirection(current: number, previous: number): ChangeDirection {
  if (current > previous) return "up";
  if (current < previous) return "down";
  return "flat";
}

export function marginPercent(profitCents: number, salesCents: number): number | null {
  if (salesCents === 0) return null;
  return (profitCents / salesCents) * 100;
}

export function netOrderSales(totalCents: number, tvaCents: number, taxCents: number): number {
  return Math.max(0, totalCents - Math.max(0, tvaCents) - Math.max(0, taxCents));
}

export function monthKeyInZone(iso: string, timeZone: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
    }).formatToParts(date);
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    if (!year || !month) return null;
    return `${year}-${month}-01`;
  } catch {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-01`;
  }
}

export function rangeQueryStart(month: string): string {
  const start = Date.parse(`${month}T00:00:00.000Z`) - 2 * 86_400_000;
  return new Date(start).toISOString();
}

export function rangeQueryEnd(month: string): string {
  const end = Date.parse(`${monthEnd(month)}T00:00:00.000Z`) + 3 * 86_400_000;
  return new Date(end).toISOString();
}

export function majorUnits(amountCents: number, exponent: number): number {
  return amountCents / 10 ** exponent;
}

export function monthLabel(month: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}T00:00:00Z`),
  );
}
