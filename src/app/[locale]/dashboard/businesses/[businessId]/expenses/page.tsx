import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { fixedExpenseApplies, monthlyEquivalent } from "@/lib/expenses/schema";
import { expenseNotice } from "@/lib/expenses/notice";
import { currentMonthStart, monthEnd, monthStart, todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listFixedExpenses, listInvoices, listOpenInvoices, monthPayrollCents } from "@/modules/expenses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).expenses.title, robots: { index: false, follow: false } };
}

export default function ExpensesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <ExpensesOverview params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ExpensesOverview({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const selectedMonth = () =>
    monthStart(typeof query.month === "string" ? query.month : currentMonthStart()) ?? currentMonthStart();
  const loading = preload(businessId, (id) =>
    Promise.all([
      listInvoices(id, selectedMonth()),
      listOpenInvoices(id),
      listFixedExpenses(id),
      monthPayrollCents(id, selectedMonth()),
      businessCurrency(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).expenses;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = selectedMonth();
  const today = todayIso();

  const [invoices, openInvoices, fixed, payroll, currency] = await loading;

  const invoiceTotal = invoices.reduce((sum, invoice) => sum + invoice.amountCents, 0);
  const unpaid = openInvoices.reduce((sum, invoice) => sum + (invoice.amountCents - invoice.paidAmountCents), 0);
  const overdue = openInvoices.filter((invoice) => invoice.dueDate && invoice.dueDate < today);
  const fixedMonthly = fixed
    .filter((expense) => fixedExpenseApplies(expense, month, monthEnd(month)))
    .reduce((sum, expense) => sum + monthlyEquivalent(expense.amountCents, expense.frequency), 0);
  const monthTotal = invoiceTotal + fixedMonthly + payroll;
  const byCategory = new Map<string, number>();
  for (const invoice of invoices) {
    byCategory.set(invoice.category, (byCategory.get(invoice.category) ?? 0) + invoice.amountCents);
  }
  const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const base = `/${locale}/dashboard/businesses/${business.id}/expenses`;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="overview" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.month}</span>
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label={copy.monthInvoices} value={formatMoney(invoiceTotal, currency, locale) || "0"} />
        <Stat label={copy.unpaidTotal} value={formatMoney(unpaid, currency, locale) || "0"} />
        <Stat label={copy.overdue} value={String(overdue.length)} />
        <Stat label={copy.fixedMonthly} value={formatMoney(fixedMonthly, currency, locale) || "0"} />
        <Stat label={copy.payrollMonth} value={formatMoney(payroll, currency, locale) || "0"} />
        <Stat label={copy.monthTotal} value={formatMoney(monthTotal, currency, locale) || "0"} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`${base}/invoices?add=1`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addInvoice}
        </Link>
        <Link
          href={`${base}/fixed`}
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium hover:bg-surface-muted"
        >
          {copy.addFixed}
        </Link>
      </div>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold">{copy.byCategory}</h2>
        {categories.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.emptyCategories}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {categories.map(([category, amount]) => (
              <li key={category} className="flex justify-between gap-3 py-3">
                <span>{copy.invoiceCategories[category] ?? category}</span>
                <span className="font-medium tabular-nums">{formatMoney(amount, currency, locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {overdue.length > 0 ? (
        <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold">{copy.overdue}</h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {overdue.map((invoice) => (
              <li key={invoice.id} className="flex flex-wrap justify-between gap-2 py-3">
                <Link href={`${base}/invoices?invoice=${invoice.id}`} className="font-medium hover:text-brand">
                  {invoice.name}
                </Link>
                <span className="tabular-nums">
                  {invoice.dueDate} · {formatMoney(invoice.amountCents - invoice.paidAmountCents, currency, locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
