import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { LoyaltyEditor } from "@/components/orders/loyalty-editor";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { listLoyaltyProducts } from "@/modules/orders/loyalty";
import { getOrderingSettings } from "@/modules/orders/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).orders.loyaltyTitle,
    robots: { index: false, follow: false },
  };
}

export default function LoyaltyPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <LoyaltyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function LoyaltyContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, (id) =>
    Promise.all([getOrderingSettings(id), businessCurrency(id), listLoyaltyProducts(id)]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  const [settings, currency, products] = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.loyaltyTitle}</h1>
        <p className="mt-1 text-sm text-muted">{copy.loyaltyDescription}</p>
      </div>

      {noticeText ? (
        <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice>
      ) : null}

      <LoyaltyEditor
        locale={locale}
        businessId={business.id}
        currency={currency}
        copy={copy}
        pointsEnabled={settings.pointsEnabled}
        pointsEarnMode={settings.pointsEarnMode}
        pointsPerCurrency={settings.pointsPerCurrency}
        pointsEarnPerCurrency={settings.pointsEarnPerCurrency}
        products={products}
      />
    </main>
  );
}
