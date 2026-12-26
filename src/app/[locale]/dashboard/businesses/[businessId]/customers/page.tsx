import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomersList } from "@/components/customers/customers-list";
import { LoadingState } from "@/components/states/loading-state";
import { canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { listBusinessCustomers } from "@/modules/customers/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).customers.title,
    robots: { index: false, follow: false },
  };
}

export default function CustomersPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <CustomersContent params={params} />
    </Suspense>
  );
}

async function CustomersContent({ params }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, listBusinessCustomers);
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const dict = getDictionary(locale);
  const customers = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{dict.customers.title}</h1>
        <p className="mt-1 text-sm text-muted">{dict.customers.description}</p>
      </div>
      <CustomersList locale={locale} copy={dict.customers} customers={customers} />
    </main>
  );
}
