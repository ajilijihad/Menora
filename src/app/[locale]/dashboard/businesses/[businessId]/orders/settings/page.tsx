import { redirect } from "next/navigation";

import { isLocale } from "@/lib/i18n/locales";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export default async function OrderingSettingsPage({ params }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) {
    redirect("/en/dashboard");
  }
  redirect(`/${locale}/dashboard/businesses/${businessId}/orders`);
}
