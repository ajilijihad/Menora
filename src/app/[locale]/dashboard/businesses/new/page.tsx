import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { BusinessForm } from "@/components/business/business-form";
import { blankBusinessForm } from "@/components/business/form-values";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { appOrigin } from "@/lib/menus/public-url";
import { getPublicEnv } from "@/lib/env/public";
import { resolveStaffLandingPath } from "@/modules/team/queries";

type NewBusinessPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: NewBusinessPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  return {
    title: getDictionary(locale).business.createTitle,
    robots: { index: false, follow: false },
  };
}

export default function NewBusinessPage({ params }: NewBusinessPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <NewBusinessContent params={params} />
    </Suspense>
  );
}

async function NewBusinessContent({ params }: NewBusinessPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const staffHome = await resolveStaffLandingPath(locale);
  if (staffHome) {
    redirect(staffHome);
  }
  const copy = getDictionary(locale).business;
  let menuOrigin: string | null = null;
  try {
    menuOrigin = appOrigin(getPublicEnv().NEXT_PUBLIC_APP_URL, process.env.NODE_ENV ?? "development");
  } catch {
    menuOrigin = null;
  }

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col">
      <BusinessForm
        locale={locale}
        copy={copy}
        mode="create"
        initial={blankBusinessForm()}
        logoUrl={null}
        coverUrl={null}
        menuOrigin={menuOrigin}
      />
    </main>
  );
}
