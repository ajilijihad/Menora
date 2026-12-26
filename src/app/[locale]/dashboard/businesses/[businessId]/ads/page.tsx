import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AdsEditor } from "@/components/ads/ads-editor";
import { Notice } from "@/components/auth/notice";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import type { AdsCopy } from "@/lib/i18n/ads-copy";
import { publicMediaUrl } from "@/lib/businesses/media";
import { getPublicEnv } from "@/lib/env/public";
import { listBusinessAds } from "@/modules/ads/queries";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDictionary(locale).ads.title,
    robots: { index: false, follow: false },
  };
}

export default function AdsPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fill />
        </main>
      }
    >
      <AdsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function AdsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, listBusinessAds);
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.ads;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages
      ? copy.messages[notice as keyof AdsCopy["messages"]]
      : null;

  const ads = await loading;
  let supabaseUrl = "";
  try {
    supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  } catch {
    supabaseUrl = "";
  }

  const withUrls = ads.map((ad) => ({
    ...ad,
    imageUrl: supabaseUrl ? publicMediaUrl(supabaseUrl, ad.imagePath) : null,
  }));

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.description}</p>
      </div>

      {noticeText ? (
        <Notice tone={notice === "saved" || notice === "deleted" ? "success" : "error"}>
          {noticeText}
        </Notice>
      ) : null}

      <AdsEditor locale={locale} businessId={business.id} copy={copy} ads={withUrls} />
    </main>
  );
}
