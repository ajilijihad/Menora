import type { ExpenseMessageCode } from "@/lib/expenses/schema";
import { expenseSuccessNotices, type ExpensesCopy } from "@/lib/i18n/expenses-copy";

export function expenseNotice(copy: ExpensesCopy, notice: string | null) {
  if (!notice || !(notice in copy.messages)) return null;
  const code = notice as ExpenseMessageCode;
  return {
    text: copy.messages[code],
    tone: expenseSuccessNotices.has(code) ? ("success" as const) : ("error" as const),
  };
}
