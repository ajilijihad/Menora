import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BusinessForm } from "@/components/business/business-form";
import { currencies } from "@/lib/menus/money";
import { businessCurrency } from "@/modules/menus/queries";
import { formValuesFromBusiness } from "@/components/business/form-values";
import { LoadingState } from "@/components/states/loading-state";
import { canDeleteBusiness, canEditBusiness } from "@/lib/businesses/access";
import { businessMediaUrl } from "@/lib/businesses/media-url";
import { messageFromBusinessQuery } from "@/lib/businesses/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { appOrigin } from "@/lib/menus/public-url";
import { getPublicEnv } from "@/lib/env/public";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";

type SettingsPageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: SettingsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return {
    title: getDictionary(locale).business.settingsTitle,
    robots: { index: false, follow: false },
  };
}

export default function BusinessSettingsPage({ params, searchParams }: SettingsPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <SettingsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SettingsContent({
  params,
  searchParams,
}: {
  params: SettingsPageProps["params"];
  searchParams: SettingsPageProps["searchParams"];
}) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const loading = preload(businessId, businessCurrency);
  const business = await getMyBusiness(businessId);
  if (!business) {
    notFound();
  }

  const query = await searchParams;
  const dictionary = getDictionary(locale);
  const copy = dictionary.business;
  const menuCopy = dictionary.menu;
  const currency = await loading;
  const notice = messageFromBusinessQuery(query.notice);
  const canEdit = canEditBusiness(business.role);
  let menuOrigin: string | null = null;
  try {
    menuOrigin = appOrigin(getPublicEnv().NEXT_PUBLIC_APP_URL, process.env.NODE_ENV ?? "development");
  } catch {
    menuOrigin = null;
  }

  return (
    <main className="flex-1 flex-col">
      {canEdit ? (
        <BusinessForm
          locale={locale}
          copy={copy}
          mode="edit"
          businessId={business.id}
          initial={formValuesFromBusiness(business)}
          logoUrl={businessMediaUrl(business.logoPath)}
          coverUrl={businessMediaUrl(business.coverPath)}
          menuOrigin={menuOrigin}
          canDelete={canDeleteBusiness(business.role)}
          deleteHref={`/${locale}/dashboard/businesses/${business.id}/delete`}
          notice={notice}
          currency={currency}
          currencyOptions={currencies.map((item) => ({
            value: item.code,
            label: `${item.code} · ${menuCopy.currencies[item.code]}`,
          }))}
        />
      ) : (
        <>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{copy.settingsTitle}</h1>
          <p className="mt-3 max-w-2xl text-muted">{copy.readOnly}</p>
          <Link
            href={`/${locale}/dashboard/businesses/${business.id}`}
            className="mt-6 text-sm font-medium underline-offset-4 hover:underline"
          >
            {business.name}
          </Link>
        </>
      )}
    </main>
  );
}
