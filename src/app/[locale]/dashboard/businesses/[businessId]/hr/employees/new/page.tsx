import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { HrEmployeeForm } from "@/components/hr/hr-employee-form";
import { HrNav } from "@/components/hr/hr-nav";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { hrNotice } from "@/lib/hr/notice";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).hr.addEmployee, robots: { index: false, follow: false } };
}

export default function HrNewEmployeePage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <HrNewEmployeeContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HrNewEmployeeContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const copy = getDictionary(locale).hr;
  const query = await searchParams;
  const notice = hrNotice(copy, typeof query.notice === "string" ? query.notice : null);
  const currency = await businessCurrency(business.id);

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.addEmployee}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>
      <HrNav locale={locale} businessId={business.id} copy={copy} current="employees" />
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <HrEmployeeForm
        locale={locale}
        businessId={business.id}
        copy={copy}
        exponent={currencyExponent(currency) ?? 2}
        currency={currency}
      />
    </main>
  );
}
