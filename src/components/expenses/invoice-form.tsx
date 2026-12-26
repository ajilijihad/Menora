"use client";

import { useFormDirty } from "@/hooks/use-form-dirty";
import { invoiceCategories, invoiceMethods, invoiceStatuses } from "@/lib/expenses/schema";
import type { ExpensesCopy } from "@/lib/i18n/expenses-copy";
import { formatMinor } from "@/lib/menus/money";
import { saveInvoiceAction } from "@/modules/expenses/actions";
import type { InvoiceRecord } from "@/modules/expenses/queries";

import { ExpenseSubmitButton } from "./expense-submit-button";

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function InvoiceForm({
  locale,
  businessId,
  copy,
  invoice,
  exponent,
  today,
  from,
  to,
  embedded = false,
}: {
  locale: string;
  businessId: string;
  copy: ExpensesCopy;
  invoice?: InvoiceRecord | null;
  exponent: number;
  today: string;
  from?: string;
  to?: string;
  embedded?: boolean;
}) {
  const { dirty, formProps } = useFormDirty(invoice?.id ?? "new");
  const isEdit = Boolean(invoice);

  return (
    <form action={saveInvoiceAction} className="space-y-5" {...(isEdit ? formProps : {})}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      {invoice ? <input type="hidden" name="invoiceId" value={invoice.id} /> : null}
      {from && to ? (
        <>
          <input type="hidden" name="from" value={from} />
          <input type="hidden" name="to" value={to} />
        </>
      ) : null}

      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.name}</span>
            <input name="name" required defaultValue={invoice?.name ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.vendor}</span>
            <input name="vendor" defaultValue={invoice?.vendor ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.invoiceNumber}</span>
            <input name="invoiceNumber" defaultValue={invoice?.invoiceNumber ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.category}</span>
            <select name="category" defaultValue={invoice?.category ?? "produce"} className={fieldClass}>
              {invoiceCategories.map((category) => (
                <option key={category} value={category}>
                  {copy.invoiceCategories[category]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.amount}</span>
            <input
              name="amount"
              required
              inputMode="decimal"
              defaultValue={invoice ? formatMinor(invoice.amountCents, exponent) : ""}
              className={fieldClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.tax}</span>
            <input
              name="tax"
              inputMode="decimal"
              defaultValue={invoice ? formatMinor(invoice.taxCents, exponent) : "0"}
              className={fieldClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.date}</span>
            <input type="date" name="invoiceDate" required defaultValue={invoice?.invoiceDate ?? today} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.dueDate}</span>
            <input type="date" name="dueDate" defaultValue={invoice?.dueDate ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.status}</span>
            <select name="paymentStatus" defaultValue={invoice?.paymentStatus ?? "unpaid"} className={fieldClass}>
              {invoiceStatuses.map((status) => (
                <option key={status} value={status}>
                  {copy.statuses[status]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.paidAmount}</span>
            <input
              name="paidAmount"
              inputMode="decimal"
              defaultValue={invoice ? formatMinor(invoice.paidAmountCents, exponent) : "0"}
              className={fieldClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.method}</span>
            <select name="paymentMethod" defaultValue={invoice?.paymentMethod ?? ""} className={fieldClass}>
              <option value="">—</option>
              {invoiceMethods.map((method) => (
                <option key={method} value={method}>
                  {copy.methods[method]}
                </option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.notes}</span>
            <input name="notes" defaultValue={invoice?.notes ?? ""} className={fieldClass} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.image}</span>
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
            <span className="mt-1 block text-xs text-muted">{copy.imageHint}</span>
          </label>
          {invoice?.imageUrl ? (
            <div className="sm:col-span-2">
              {/* Signed receipt URLs are short-lived and not on a fixed image host. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={invoice.imageUrl} alt={copy.image} className="max-h-72 min-h-24 min-w-24 rounded-2xl border border-line bg-surface-muted object-contain" />
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" name="removeImage" />
                {copy.removeImage}
              </label>
            </div>
          ) : invoice ? (
            <p className="text-sm text-muted sm:col-span-2">{copy.noImage}</p>
          ) : null}
        </div>
      </section>

      <div className="flex justify-end">
        <ExpenseSubmitButton idleLabel={copy.save} pendingLabel={copy.saving} disabled={isEdit && !dirty} />
      </div>
    </form>
  );
}
