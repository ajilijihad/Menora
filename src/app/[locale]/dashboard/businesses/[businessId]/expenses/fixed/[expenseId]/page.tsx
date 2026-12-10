import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { ExpenseNav } from "@/components/expenses/expense-nav";
import { FixedExpenseForm } from "@/components/expenses/fixed-expense-form";
import { ConfirmForm } from "@/components/menu/confirm-form";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { expenseNotice } from "@/lib/expenses/notice";
import { todayIso } from "@/lib/hr/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { getMyBusiness } from "@/modules/businesses/queries";
import { deleteFixedExpenseAction } from "@/modules/expenses/actions";
import { getFixedExpense } from "@/modules/expenses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; expenseId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).expenses.editFixed, robots: { index: false, follow: false } };
}

export default function FixedExpensePage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <FixedExpenseContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function FixedExpenseContent({ params, searchParams }: PageProps) {
  const { locale, businessId, expenseId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();
  const expense = await getFixedExpense(business.id, expenseId);
  if (!expense) notFound();

  const copy = getDictionary(locale).expenses;
  const query = await searchParams;
  const notice = expenseNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const currency = await businessCurrency(business.id);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.editFixed}</h1>
          <p className="mt-1 text-sm text-muted">{expense.name}</p>
        </div>
        <ConfirmForm
          action={deleteFixedExpenseAction}
          title={copy.deleteFixedTitle}
          description={copy.deleteFixedBody}
          confirmLabel={copy.delete}
          cancelLabel={copy.cancel}
          pendingLabel={copy.deleting}
          triggerLabel={copy.delete}
          fields={{ locale, businessId: business.id, expenseId: expense.id }}
        />
      </div>
      <ExpenseNav locale={locale} businessId={business.id} copy={copy} current="fixed" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <FixedExpenseForm
        locale={locale}
        businessId={business.id}
        copy={copy}
        expense={expense}
        exponent={currencyExponent(currency) ?? 2}
        today={todayIso()}
      />
    </main>
  );
}
