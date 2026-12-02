import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { formatMinor, currencyExponent } from "@/lib/menus/money";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { saveOrderingSettingsAction } from "@/modules/orders/actions";
import { getOrderingSettings } from "@/modules/orders/queries";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.settingsTitle, robots: { index: false, follow: false } };
}

export default function OrderingSettingsPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState />
        </main>
      }
    >
      <SettingsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SettingsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  const [settings, currency] = await Promise.all([
    getOrderingSettings(business.id),
    businessCurrency(business.id),
  ]);
  const exponent = currencyExponent(currency) ?? 2;
  const feeValue = formatMinor(settings.deliveryFeeCents, exponent);
  const freeValue =
    settings.freeDeliveryMinCents === null ? "" : formatMinor(settings.freeDeliveryMinCents, exponent);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.settingsTitle}</h1>
          <p className="mt-1 text-sm text-muted">{copy.settingsDescription}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/orders`}
          className="rounded-xl border border-line px-3 py-2 text-sm font-medium"
        >
          {copy.backToOrders}
        </Link>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      <form action={saveOrderingSettingsAction} className="space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={business.id} />

        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input type="checkbox" name="orderingEnabled" defaultChecked={settings.orderingEnabled} className="mt-1" />
          <span className="text-sm font-medium">{copy.enableOrdering}</span>
        </label>
        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input type="checkbox" name="deliveryEnabled" defaultChecked={settings.deliveryEnabled} className="mt-1" />
          <span className="text-sm font-medium">{copy.enableDelivery}</span>
        </label>
        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input type="checkbox" name="dineInEnabled" defaultChecked={settings.dineInEnabled} className="mt-1" />
          <span className="text-sm font-medium">{copy.enableDineIn}</span>
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium">{copy.deliveryFee}</span>
          <input
            name="deliveryFee"
            defaultValue={feeValue}
            inputMode="decimal"
            className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium">{copy.freeDeliveryMin}</span>
          <input
            name="freeDeliveryMin"
            defaultValue={freeValue}
            inputMode="decimal"
            className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
          />
          <span className="text-xs text-muted">{copy.freeDeliveryHint}</span>
        </label>

        <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white">
          {copy.saveSettings}
        </button>
      </form>
    </main>
  );
}
