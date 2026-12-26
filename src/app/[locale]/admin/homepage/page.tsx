import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LoadingState } from "@/components/states/loading-state";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { homeChrome } from "@/lib/i18n/home-copy";
import { homepageEditorCopy } from "@/lib/i18n/homepage-editor-copy";
import { isLocale } from "@/lib/i18n/locales";
import { menuQrSvg } from "@/lib/menus/qr-code";
import { appOrigin } from "@/lib/menus/public-url";
import { loadHomepageForEditor } from "@/modules/homepage/queries";

const HomepageEditor = dynamic(
  () => import("@/components/admin/homepage-editor").then((module) => ({ default: module.HomepageEditor })),
  {
    loading: () => (
      <main className="flex flex-1 flex-col justify-center">
        <LoadingState fullscreen />
      </main>
    ),
  },
);

type PageProps = {
  params: Promise<{ locale: string }>;
};

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }
  return { title: homepageEditorCopy(locale).title, robots: { index: false, follow: false } };
}

export default function AdminHomepagePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <EditorContent params={params} />
    </Suspense>
  );
}

async function EditorContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const loaded = await loadHomepageForEditor();
  let mediaBase: string | null = null;
  let origin: string | null = null;
  try {
    const env = getPublicEnv();
    mediaBase = env.NEXT_PUBLIC_SUPABASE_URL;
    origin = appOrigin(env.NEXT_PUBLIC_APP_URL, process.env.NODE_ENV ?? "development");
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }
  const qrSvg = origin ? await menuQrSvg(`${origin}/${locale}/register`) : null;

  return (
    <HomepageEditor
      locale={locale}
      copy={homepageEditorCopy(locale)}
      initial={loaded.content}
      plans={loaded.plans}
      storedValid={loaded.valid && !loaded.unavailable}
      storageReady={!loaded.unavailable}
      mediaBase={mediaBase}
      qrSvg={qrSvg}
      brand={dict.brand}
      dashboardLabel={dict.nav.dashboard}
      chrome={{ en: homeChrome("en"), ar: homeChrome("ar") }}
    />
  );
}
