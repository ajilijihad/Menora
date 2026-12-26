import { isIsoDay, monthOf, shiftMonth } from "@/lib/calendar/month";
import { currentMonthStart, inclusiveDays, monthEnd, monthStart, overlapDays } from "@/lib/hr/schema";

import { fixedExpenseApplies, monthlyEquivalent, type FixedExpenseFrequency } from "./schema";

export type ExpenseRange = { from: string; to: string };

export function defaultExpenseRange(now = new Date()): ExpenseRange {
  const from = currentMonthStart(now);
  return { from, to: monthEnd(from) };
}

export function parseExpenseRange(
  fromValue: string | undefined,
  toValue: string | undefined,
  monthValue: string | undefined,
  now = new Date(),
): ExpenseRange {
  if (fromValue && toValue && isIsoDay(fromValue) && isIsoDay(toValue) && fromValue <= toValue) {
    return { from: fromValue, to: toValue };
  }

  const month = monthValue ? monthStart(monthValue) : null;
  if (month) return { from: month, to: monthEnd(month) };
  return defaultExpenseRange(now);
}

export function expenseRangeQuery(range: ExpenseRange): string {
  return `from=${range.from}&to=${range.to}`;
}

export function monthsOverlapping(from: string, to: string): string[] {
  const months: string[] = [];
  let cursor = monthOf(from);
  const last = monthOf(to);
  while (cursor <= last) {
    months.push(cursor);
    cursor = shiftMonth(cursor, 1);
  }
  return months;
}

type FixedCost = {
  amountCents: number;
  frequency: FixedExpenseFrequency;
  isActive: boolean;
  startDate: string;
  endDate: string | null;
};

/** Full-month ranges keep the monthly equivalent. Partial months are prorated by overlapping days. */
export function fixedCostsInRange(expenses: FixedCost[], from: string, to: string): number {
  let total = 0;
  for (const month of monthsOverlapping(from, to)) {
    const start = month;
    const end = monthEnd(month);
    const daysInMonth = inclusiveDays(start, end);
    for (const expense of expenses) {
      if (!fixedExpenseApplies(expense, start, end)) continue;
      const expenseStart = expense.startDate > start ? expense.startDate : start;
      const expenseEnd = expense.endDate && expense.endDate < end ? expense.endDate : end;
      const days = overlapDays(expenseStart, expenseEnd, from, to);
      if (days <= 0 || daysInMonth <= 0) continue;
      const monthly = monthlyEquivalent(expense.amountCents, expense.frequency);
      total += days === daysInMonth ? monthly : Math.round((monthly * days) / daysInMonth);
    }
  }
  return total;
}
