import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { ExpenseRangeFilter } from "@/components/expenses/expense-range-filter";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { expenseRangeQuery, fixedCostsInRange, parseExpenseRange } from "@/lib/expenses/range";
import { expenseNotice } from "@/lib/expenses/notice";
import { todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listFixedExpenses, listInvoices, listOpenInvoices, payrollCentsInRange } from "@/modules/expenses/queries";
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
        <LoadingState fill />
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
  const range = parseExpenseRange(
    typeof query.from === "string" ? query.from : undefined,
    typeof query.to === "string" ? query.to : undefined,
    typeof query.month === "string" ? query.month : undefined,
  );
  const loading = preload(businessId, (id) =>
    Promise.all([
      listInvoices(id, range.from, range.to),
      listOpenInvoices(id),
      listFixedExpenses(id),
      payrollCentsInRange(id, range.from, range.to),
      businessCurrency(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.expenses;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const today = todayIso();
  const rangeQuery = expenseRangeQuery(range);

  const [invoices, openInvoices, fixed, payroll, currency] = await loading;

  const invoiceTotal = invoices.reduce((sum, invoice) => sum + invoice.amountCents, 0);
  const unpaid = openInvoices.reduce((sum, invoice) => sum + (invoice.amountCents - invoice.paidAmountCents), 0);
  const overdue = openInvoices.filter((invoice) => invoice.dueDate && invoice.dueDate < today);
  const fixedTotal = fixedCostsInRange(fixed, range.from, range.to);
  const periodTotal = invoiceTotal + fixedTotal + payroll;
  const base = `/${locale}/dashboard/businesses/${business.id}/expenses`;
  const invoicesHref = `${base}/invoices?${rangeQuery}`;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="overview" rangeQuery={rangeQuery} />
        <ExpenseRangeFilter
          locale={locale}
          from={range.from}
          to={range.to}
          today={today}
          fromLabel={copy.from}
          toLabel={copy.to}
          applyLabel={copy.apply}
          labels={dict.calendar}
        />
      </div>
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label={copy.monthInvoices} value={formatMoney(invoiceTotal, currency, locale) || "0"} href={invoicesHref} />
        <Stat label={copy.unpaidTotal} value={formatMoney(unpaid, currency, locale) || "0"} href={invoicesHref} />
        <Stat label={copy.overdue} value={String(overdue.length)} href={overdue.length > 0 ? "#overdue-invoices" : invoicesHref} />
        <Stat label={copy.fixedMonthly} value={formatMoney(fixedTotal, currency, locale) || "0"} href={`${base}/fixed`} />
        <Stat
          label={copy.payrollMonth}
          value={formatMoney(payroll, currency, locale) || "0"}
          href={`/${locale}/dashboard/businesses/${business.id}/hr/payroll`}
        />
        <Stat label={copy.monthTotal} value={formatMoney(periodTotal, currency, locale) || "0"} emphasis />
      </div>

      {overdue.length > 0 ? (
        <section id="overdue-invoices" className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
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

function Stat({
  label,
  value,
  href,
  emphasis = false,
}: {
  label: string;
  value: string;
  href?: string;
  emphasis?: boolean;
}) {
  const className = `rounded-3xl border p-5 shadow-[var(--shadow-card)] ${
    emphasis ? "border-brand/30 bg-brand/5" : "border-line bg-surface"
  } ${href ? "transition hover:border-brand/40" : ""}`;
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </>
  );

  if (!href) {
    return <div className={className}>{body}</div>;
  }

  return (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}
