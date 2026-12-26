"use client";

import { useFormDirty } from "@/hooks/use-form-dirty";
import { fixedExpenseCategories, fixedExpenseFrequencies } from "@/lib/expenses/schema";
import type { ExpensesCopy } from "@/lib/i18n/expenses-copy";
import { formatMinor } from "@/lib/menus/money";
import { saveFixedExpenseAction } from "@/modules/expenses/actions";
import type { FixedExpenseRecord } from "@/modules/expenses/queries";

import { ExpenseSubmitButton } from "./expense-submit-button";

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function FixedExpenseForm({
  locale,
  businessId,
  copy,
  expense,
  exponent,
  today,
  embedded = false,
}: {
  locale: string;
  businessId: string;
  copy: ExpensesCopy;
  expense?: FixedExpenseRecord | null;
  exponent: number;
  today: string;
  embedded?: boolean;
}) {
  const { dirty, formProps } = useFormDirty(expense?.id ?? "new");
  const isEdit = Boolean(expense);

  return (
    <form action={saveFixedExpenseAction} className="space-y-5" {...(isEdit ? formProps : {})}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      {expense ? <input type="hidden" name="expenseId" value={expense.id} /> : null}
      <section className={embedded ? "" : "rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.name}</span>
            <input name="name" required defaultValue={expense?.name ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.vendor}</span>
            <input name="vendor" defaultValue={expense?.vendor ?? ""} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.category}</span>
            <select name="category" defaultValue={expense?.category ?? "rent"} className={fieldClass}>
              {fixedExpenseCategories.map((category) => (
                <option key={category} value={category}>
                  {copy.fixedCategories[category]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.frequency}</span>
            <select name="frequency" defaultValue={expense?.frequency ?? "monthly"} className={fieldClass}>
              {fixedExpenseFrequencies.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {copy.frequencies[frequency]}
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
              defaultValue={expense ? formatMinor(expense.amountCents, exponent) : ""}
              className={fieldClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.dueDay}</span>
            <input
              name="dueDay"
              type="number"
              min={1}
              max={31}
              defaultValue={expense?.dueDay ?? ""}
              className={fieldClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.startDate}</span>
            <input type="date" name="startDate" required defaultValue={expense?.startDate ?? today} className={fieldClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">{copy.endDate}</span>
            <input type="date" name="endDate" defaultValue={expense?.endDate ?? ""} className={fieldClass} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">{copy.notes}</span>
            <input name="notes" defaultValue={expense?.notes ?? ""} className={fieldClass} />
          </label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="isActive" defaultChecked={expense?.isActive ?? true} />
            {copy.active}
          </label>
        </div>
      </section>
      <div className="flex justify-end">
        <ExpenseSubmitButton idleLabel={copy.save} pendingLabel={copy.saving} disabled={isEdit && !dirty} />
      </div>
    </form>
  );
}
