"use client";

import { X } from "lucide-react";
import { useId, useState } from "react";

import { ExpenseSubmitButton } from "@/components/expenses/expense-submit-button";
import { InvoiceForm } from "@/components/expenses/invoice-form";
import { ConfirmForm } from "@/components/menu/confirm-form";
import type { ExpensesCopy } from "@/lib/i18n/expenses-copy";
import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import { deleteInvoiceAction, setInvoicePaymentAction } from "@/modules/expenses/actions";
import type { InvoiceRecord } from "@/modules/expenses/queries";

export function InvoicesBoard({
  locale,
  businessId,
  copy,
  invoices,
  currency,
  exponent,
  today,
  from,
  to,
  initialInvoice,
  initialAdd,
}: {
  locale: Locale;
  businessId: string;
  copy: ExpensesCopy;
  invoices: InvoiceRecord[];
  currency: string;
  exponent: number;
  today: string;
  from: string;
  to: string;
  initialInvoice: InvoiceRecord | null;
  initialAdd: boolean;
}) {
  const titleId = useId();
  const [openId, setOpenId] = useState<string | "new" | null>(() => {
    if (initialAdd) return "new";
    if (initialInvoice) return initialInvoice.id;
    return null;
  });
  const editing =
    openId && openId !== "new"
      ? invoices.find((invoice) => invoice.id === openId) ?? (initialInvoice?.id === openId ? initialInvoice : null)
      : null;
  const creating = openId === "new";

  return (
    <>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpenId("new")}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {copy.addInvoice}
        </button>
      </div>

      {invoices.length === 0 ? (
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
                {invoices.map((invoice) => {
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
                          <button
                            type="button"
                            onClick={() => setOpenId(invoice.id)}
                            className="text-sm font-medium text-brand"
                          >
                            {copy.open}
                          </button>
                          <form action={setInvoicePaymentAction}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="businessId" value={businessId} />
                            <input type="hidden" name="invoiceId" value={invoice.id} />
                            <input type="hidden" name="from" value={from} />
                            <input type="hidden" name="to" value={to} />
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

      {creating || editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <button
            type="button"
            aria-label={copy.cancel}
            className="absolute inset-0 cursor-default"
            onClick={() => setOpenId(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={titleId} className="truncate text-lg font-semibold">
                  {editing ? copy.editInvoice : copy.addInvoice}
                </h2>
                {editing ? <p className="mt-0.5 truncate text-sm text-muted">{editing.name}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {editing ? (
                  <ConfirmForm
                    action={deleteInvoiceAction}
                    title={copy.deleteInvoiceTitle}
                    description={copy.deleteInvoiceBody}
                    confirmLabel={copy.delete}
                    cancelLabel={copy.cancel}
                    pendingLabel={copy.deleting}
                    triggerLabel={copy.delete}
                    triggerClassName="inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    fields={{ locale, businessId, invoiceId: editing.id }}
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  aria-label={copy.cancel}
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-surface-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pe-1">
              <InvoiceForm
                key={editing?.id ?? "new"}
                locale={locale}
                businessId={businessId}
                copy={copy}
                invoice={editing}
                exponent={exponent}
                today={today}
                from={from}
                to={to}
                embedded
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
