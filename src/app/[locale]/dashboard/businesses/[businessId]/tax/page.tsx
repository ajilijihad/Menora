import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { TaxSettingsEditor } from "@/components/orders/tax-settings-editor";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { getOrderingSettings } from "@/modules/orders/queries";
import { listBusinessTaxes } from "@/modules/orders/tax";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).orders.taxTitle,
    robots: { index: false, follow: false },
  };
}

export default function TaxPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <TaxContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TaxContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, (id) =>
    Promise.all([getOrderingSettings(id), businessCurrency(id), listBusinessTaxes(id)]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  const [settings, currency, taxes] = await loading;

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-lg font-bold text-brand"
          aria-hidden="true"
        >
          %
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{copy.taxTitle}</h1>
          <p className="mt-1 text-sm text-muted">{copy.taxDescription}</p>
        </div>
      </div>

      {noticeText ? (
        <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice>
      ) : null}

      <TaxSettingsEditor
        locale={locale}
        businessId={business.id}
        currency={currency}
        exponent={currencyExponent(currency) ?? 2}
        copy={copy}
        tvaEnabled={settings.tvaEnabled}
        tvaRatePercent={settings.tvaRatePercent}
        pricesIncludeTva={settings.pricesIncludeTva}
        taxes={taxes}
      />
    </main>
  );
}
