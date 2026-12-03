import { redirect } from "next/navigation";

import { isLocale } from "@/lib/i18n/locales";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; orderId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrderDetailPage({ params, searchParams }: PageProps) {
  const { locale, businessId, orderId } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) {
    redirect("/en/dashboard");
  }

  const next = new URLSearchParams();
  next.set("order", orderId);
  if (typeof query.notice === "string") next.set("notice", query.notice);
  redirect(`/${locale}/dashboard/businesses/${businessId}/orders?${next.toString()}`);
}
