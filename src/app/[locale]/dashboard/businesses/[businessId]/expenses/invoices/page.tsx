import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { ExpenseSubmitButton } from "@/components/expenses/expense-submit-button";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { invoiceCategories, invoiceStatuses, isInvoiceCategory, isInvoiceStatus } from "@/lib/expenses/schema";
import { expenseNotice } from "@/lib/expenses/notice";
import { currentMonthStart, monthStart, todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { getMyBusiness } from "@/modules/businesses/queries";
import { setInvoicePaymentAction } from "@/modules/expenses/actions";
import { listInvoices } from "@/modules/expenses/queries";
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
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <InvoicesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function InvoicesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).expenses;
  const query = await searchParams;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const month = monthStart(typeof query.month === "string" ? query.month : currentMonthStart()) ?? currentMonthStart();
  const search = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const category = typeof query.category === "string" && isInvoiceCategory(query.category) ? query.category : "";
  const status = typeof query.status === "string" && isInvoiceStatus(query.status) ? query.status : "";
  const today = todayIso();
  const [invoices, currency] = await Promise.all([listInvoices(business.id, month), businessCurrency(business.id)]);
  const filtered = invoices.filter((invoice) => {
    if (category && invoice.category !== category) return false;
    if (status && invoice.paymentStatus !== status) return false;
    if (!search) return true;
    return [invoice.name, invoice.vendor ?? "", invoice.invoiceNumber ?? ""].some((value) =>
      value.toLowerCase().includes(search),
    );
  });
  const base = `/${locale}/dashboard/businesses/${business.id}/expenses`;
  const monthKey = month.slice(0, 7);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.invoices}</h1>
          <p className="mt-1 text-sm text-muted">{copy.description}</p>
        </div>
        <Link
          href={`${base}/invoices/new`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addInvoice}
        </Link>
      </div>
      <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="invoices" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label>
          <span className="mb-1.5 block text-sm font-medium">{copy.month}</span>
          <input
            type="month"
            name="month"
            defaultValue={monthKey}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          />
        </label>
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
      </form>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyInvoices}</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{copy.name}</th>
                  <th className="px-4 py-3 text-start">{copy.category}</th>
                  <th className="px-4 py-3 text-start">{copy.date}</th>
                  <th className="px-4 py-3 text-start">{copy.amount}</th>
                  <th className="px-4 py-3 text-start">{copy.remaining}</th>
                  <th className="px-4 py-3 text-start">{copy.status}</th>
                  <th className="px-4 py-3 text-start">{copy.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((invoice) => {
                  const overdue =
                    invoice.paymentStatus !== "paid" && Boolean(invoice.dueDate && invoice.dueDate < today);
                  return (
                    <tr key={invoice.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{invoice.name}</p>
                        <p className="text-xs text-muted">
                          {[invoice.vendor, invoice.invoiceNumber].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">{copy.invoiceCategories[invoice.category]}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {invoice.invoiceDate}
                        {overdue ? <span className="ms-2 text-xs text-red-600">{copy.overdue}</span> : null}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(invoice.amountCents, currency, locale)}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatMoney(invoice.amountCents - invoice.paidAmountCents, currency, locale)}
                      </td>
                      <td className="px-4 py-3">{copy.statuses[invoice.paymentStatus]}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`${base}/invoices/${invoice.id}`} className="text-sm font-medium text-brand">
                            {copy.open}
                          </Link>
                          <form action={setInvoicePaymentAction}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="businessId" value={business.id} />
                            <input type="hidden" name="invoiceId" value={invoice.id} />
                            <input type="hidden" name="month" value={monthKey} />
                            <input
                              type="hidden"
                              name="paymentStatus"
                              value={invoice.paymentStatus === "paid" ? "unpaid" : "paid"}
                            />
                            <ExpenseSubmitButton
                              idleLabel={invoice.paymentStatus === "paid" ? copy.markUnpaid : copy.markPaid}
                              pendingLabel={copy.saving}
                              tone="muted"
                            />
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
