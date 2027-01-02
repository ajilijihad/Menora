import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";

export default function CustomerAppLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <CustomerAppReady params={params}>{children}</CustomerAppReady>
    </Suspense>
  );
}

async function CustomerAppReady({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  await requireCustomerAccount(locale, `/${locale}/account`);

  const copy = getDictionary(locale as Locale).orders;

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      {children}
    </CustomerAppShell>
  );
}
