import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { menuThemes } from "@/lib/menus/appearance";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { appearancePreview, loadAppearanceRows } from "@/modules/menus/appearance-query";

const AppearanceEditor = dynamic(
  () => import("@/components/menu/appearance-editor").then((module) => ({ default: module.AppearanceEditor })),
  {
    loading: () => (
      <LoadingState fill />
    ),
  },
);

type AppearancePageProps = {
  params: Promise<{ locale: string; businessId: string }>;
};

export async function generateMetadata({ params }: AppearancePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return { title: getDictionary(locale).appearance.title, robots: { index: false, follow: false } };
}

export default function AppearancePage({ params }: AppearancePageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState fill />
      }
    >
      <AppearanceContent params={params} />
    </Suspense>
  );
}

async function AppearanceContent({ params }: AppearancePageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const loading = preload(businessId, loadAppearanceRows);
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const [rows, entitlement] = await Promise.all([loading, loadBusinessEntitlement(business.id)]);
  const preview = appearancePreview(business, rows, entitlement);
  const allowedThemes = entitlement.allowedThemes.length > 0 ? entitlement.allowedThemes : menuThemes;
  const backHref = `/${locale}/dashboard/businesses/${business.id}/menu`;

  return (
    <main className="flex flex-col gap-4 pb-4">
      <div>
        <Link href={backHref} className="inline-flex min-h-10 items-center text-sm font-medium underline-offset-4 hover:underline">
          {dict.appearance.back}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{dict.appearance.title}</h1>
      </div>
      <AppearanceEditor
        locale={locale}
        copy={dict.appearance}
        menuCopy={dict.menu}
        publicCopy={dict.publicMenu}
        businessId={business.id}
        backHref={backHref}
        appearance={preview.appearance}
        menu={preview.menu}
        allowedThemes={allowedThemes}
        canEdit={canEditBusiness(business.role)}
      />
    </main>
  );
}
