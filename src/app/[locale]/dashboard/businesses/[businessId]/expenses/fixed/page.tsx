import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { FixedExpenseForm } from "@/components/expenses/fixed-expense-form";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { monthlyEquivalent } from "@/lib/expenses/schema";
import { expenseNotice } from "@/lib/expenses/notice";
import { todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listFixedExpenses } from "@/modules/expenses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).expenses.fixed, robots: { index: false, follow: false } };
}

export default function FixedExpensesPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <FixedExpensesContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function FixedExpensesContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).expenses;
  const query = await searchParams;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const [expenses, currency] = await Promise.all([listFixedExpenses(business.id), businessCurrency(business.id)]);
  const base = `/${locale}/dashboard/businesses/${business.id}/expenses`;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.fixed}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="fixed" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <FixedExpenseForm
        locale={locale}
        businessId={business.id}
        copy={copy}
        exponent={currencyExponent(currency) ?? 2}
        today={todayIso()}
      />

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
                      <Link href={`${base}/fixed/${expense.id}`} className="text-sm font-medium text-brand">
                        {copy.open}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
