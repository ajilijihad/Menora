import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { PosApp } from "@/components/pos/pos-app";
import { canEditMenu } from "@/lib/businesses/access";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { homepageImageUrl } from "@/lib/homepage/media";
import { localizedText } from "@/lib/homepage/schema";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getMyBusiness } from "@/modules/businesses/queries";
import { loadHomepage } from "@/modules/homepage/queries";
import { getPublishedMenu } from "@/modules/menus/public-query";
import { listPosTables } from "@/modules/orders/pos-service";
import { LoadingState } from "@/components/states/loading-state";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).pos.brand, robots: { index: false, follow: false } };
}

export default function PosPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <PosContent params={params} />
    </Suspense>
  );
}

async function PosContent({ params }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  // Started early and only used after the access check; row-level security applies either way.
  const tablesPromise = listPosTables(businessId);
  const business = await getMyBusiness(businessId);
  if (!business) notFound();
  if (!canEditMenu(business.role)) {
    redirect(`/${locale}/dashboard/businesses/${business.id}`);
  }

  const dict = getDictionary(locale);
  // Orders are loaded by the browser so that the cashier never waits for them.
  const [menuResult, tables, homepage] = await Promise.all([
    getPublishedMenu(business.slug),
    tablesPromise,
    loadHomepage(),
  ]);
  const platformName = localizedText(homepage.content.site.name, locale).trim() || dict.brand;
  let platformLogoUrl: string | null = null;
  try {
    platformLogoUrl = homepageImageUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, homepage.content.site.logoPath);
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }

  if (menuResult.status !== "ready") {
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <div>
          <p className="text-lg font-semibold">{dict.pos.loadFailed}</p>
          <a
            href={`/${locale}/dashboard/businesses/${business.id}/menu`}
            className="mt-3 inline-flex text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            {dict.pos.backDashboard}
          </a>
        </div>
      </div>
    );
  }

  return (
    <PosApp
      locale={locale}
      businessId={business.id}
      businessName={business.name}
      restaurantWhatsApp={business.whatsapp}
      platformName={platformName}
      platformLogoUrl={platformLogoUrl}
      slug={business.slug}
      currency={menuResult.menu.currency}
      ordering={menuResult.menu.ordering}
      categories={menuResult.menu.categories}
      tables={tables}
      copy={dict.pos}
      ordersCopy={dict.orders}
      calendar={dict.calendar}
    />
  );
}
