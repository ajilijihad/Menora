import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";

export default async function CustomerAppLayout({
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

  const copy = getDictionary(locale).orders;

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      {children}
    </CustomerAppShell>
  );
}
