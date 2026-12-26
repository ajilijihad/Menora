import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { ExpenseRangeFilter } from "@/components/expenses/expense-range-filter";
import { InvoicesBoard } from "@/components/expenses/invoices-board";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { expenseRangeQuery, parseExpenseRange } from "@/lib/expenses/range";
import { invoiceCategories, invoiceStatuses, isInvoiceCategory, isInvoiceStatus } from "@/lib/expenses/schema";
import { expenseNotice } from "@/lib/expenses/notice";
import { todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { getInvoice, listInvoices } from "@/modules/expenses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).expenses.invoices, robots: { index: false, follow: false } };
}

export default function InvoicesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <InvoicesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function InvoicesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const range = parseExpenseRange(
    typeof query.from === "string" ? query.from : undefined,
    typeof query.to === "string" ? query.to : undefined,
    typeof query.month === "string" ? query.month : undefined,
  );
  const loading = preload(businessId, (id) => Promise.all([listInvoices(id, range.from, range.to), businessCurrency(id)]));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.expenses;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const search = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const category = typeof query.category === "string" && isInvoiceCategory(query.category) ? query.category : "";
  const status = typeof query.status === "string" && isInvoiceStatus(query.status) ? query.status : "";
  const today = todayIso();
  const rangeQuery = expenseRangeQuery(range);
  const [invoices, currency] = await loading;
  const filtered = invoices.filter((invoice) => {
    if (category && invoice.category !== category) return false;
    if (status && invoice.paymentStatus !== status) return false;
    if (!search) return true;
    return [invoice.name, invoice.vendor ?? "", invoice.invoiceNumber ?? ""].some((value) =>
      value.toLowerCase().includes(search),
    );
  });
  const invoiceId = typeof query.invoice === "string" ? query.invoice : null;
  const initialInvoice = invoiceId
    ? filtered.find((invoice) => invoice.id === invoiceId) ?? (await getInvoice(business.id, invoiceId))
    : null;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.invoices}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="invoices" rangeQuery={rangeQuery} />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <ExpenseRangeFilter
        locale={locale}
        from={range.from}
        to={range.to}
        today={today}
        fromLabel={copy.from}
        toLabel={copy.to}
        applyLabel={copy.apply}
        labels={dict.calendar}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.searchPlaceholder}</span>
          <input
            name="q"
            defaultValue={typeof query.q === "string" ? query.q : ""}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.category}</span>
          <select name="category" defaultValue={category} className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
            <option value="">{copy.allCategories}</option>
            {invoiceCategories.map((item) => (
              <option key={item} value={item}>
                {copy.invoiceCategories[item]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.status}</span>
          <select name="status" defaultValue={status} className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
            <option value="">{copy.allStatuses}</option>
            {invoiceStatuses.map((item) => (
              <option key={item} value={item}>
                {copy.statuses[item]}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium">
            {copy.filter}
          </button>
        </div>
      </ExpenseRangeFilter>

      <InvoicesBoard
        locale={locale}
        businessId={business.id}
        copy={copy}
        invoices={filtered}
        currency={currency}
        exponent={currencyExponent(currency) ?? 2}
        today={today}
        from={range.from}
        to={range.to}
        initialInvoice={initialInvoice}
        initialAdd={query.add === "1"}
      />
    </main>
  );
}
