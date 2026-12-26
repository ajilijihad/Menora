"use client";

import { Plus, X } from "lucide-react";
import { useId, useState } from "react";

import { FixedExpenseForm } from "@/components/expenses/fixed-expense-form";
import { ConfirmForm } from "@/components/menu/confirm-form";
import type { ExpensesCopy } from "@/lib/i18n/expenses-copy";
import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import { monthlyEquivalent } from "@/lib/expenses/schema";
import { deleteFixedExpenseAction } from "@/modules/expenses/actions";
import type { FixedExpenseRecord } from "@/modules/expenses/queries";

export function FixedExpensesBoard({
  locale,
  businessId,
  copy,
  expenses,
  currency,
  exponent,
  today,
  initialExpenseId,
  initialAdd,
}: {
  locale: Locale;
  businessId: string;
  copy: ExpensesCopy;
  expenses: FixedExpenseRecord[];
  currency: string;
  exponent: number;
  today: string;
  initialExpenseId: string | null;
  initialAdd: boolean;
}) {
  const titleId = useId();
  const [openId, setOpenId] = useState<string | "new" | null>(() => {
    if (initialAdd) return "new";
    if (initialExpenseId && expenses.some((expense) => expense.id === initialExpenseId)) return initialExpenseId;
    return null;
  });
  const editing = openId && openId !== "new" ? expenses.find((expense) => expense.id === openId) ?? null : null;
  const creating = openId === "new";

  return (
    <>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpenId("new")}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          <Plus className="size-4" aria-hidden="true" />
          {copy.addFixed}
        </button>
      </div>

      {expenses.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyFixed}</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="scrollbar-brand overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line bg-surface-muted/50 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{copy.name}</th>
                  <th className="px-4 py-3 text-start">{copy.category}</th>
                  <th className="px-4 py-3 text-start">{copy.frequency}</th>
                  <th className="px-4 py-3 text-start">{copy.amount}</th>
                  <th className="px-4 py-3 text-start">{copy.monthlyCost}</th>
                  <th className="px-4 py-3 text-start">{copy.status}</th>
                  <th className="px-4 py-3 text-start">{copy.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{expense.name}</p>
                      <p className="text-xs text-muted">{expense.vendor ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3">{copy.fixedCategories[expense.category]}</td>
                    <td className="px-4 py-3">{copy.frequencies[expense.frequency]}</td>
                    <td className="px-4 py-3 tabular-nums">{formatMoney(expense.amountCents, currency, locale)}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {formatMoney(monthlyEquivalent(expense.amountCents, expense.frequency), currency, locale)}
                    </td>
                    <td className="px-4 py-3">{expense.isActive ? copy.active : copy.inactive}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setOpenId(expense.id)}
                        className="text-sm font-medium text-brand"
                      >
                        {copy.open}
                      </button>
                    </td>
                  </tr>
                ))}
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
                  {editing ? copy.editFixed : copy.addFixed}
                </h2>
                {editing ? <p className="mt-0.5 truncate text-sm text-muted">{editing.name}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {editing ? (
                  <ConfirmForm
                    action={deleteFixedExpenseAction}
                    title={copy.deleteFixedTitle}
                    description={copy.deleteFixedBody}
                    confirmLabel={copy.delete}
                    cancelLabel={copy.cancel}
                    pendingLabel={copy.deleting}
                    triggerLabel={copy.delete}
                    triggerClassName="inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    fields={{ locale, businessId, expenseId: editing.id }}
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
              <FixedExpenseForm
                key={editing?.id ?? "new"}
                locale={locale}
                businessId={businessId}
                copy={copy}
                expense={editing}
                exponent={exponent}
                today={today}
                embedded
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
