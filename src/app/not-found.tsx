import type { Metadata } from "next";
import { Suspense } from "react";

import { PlatformBrandStyle } from "@/components/business/platform-brand-style";
import { PlatformLoaderProvider } from "@/components/business/platform-loader-provider";
import { PlatformLoaderStyle } from "@/components/business/platform-loader-style";
import { NotFoundDocumentAttrs } from "@/components/states/not-found-document-attrs";
import { NotFoundScreen } from "@/components/states/not-found-screen";
import { LoadingState } from "@/components/states/loading-state";
import { loadPlatformBrand } from "@/lib/homepage/platform-brand";
import { resolveRequestLocale } from "@/lib/i18n/request-locale";
import { requestPathname } from "@/middleware-path";
import { loadPlatformLoaderUrl } from "@/modules/homepage/queries";

import "./globals.css";

export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const loaderUrl = await loadPlatformLoaderUrl();

  return (
    <PlatformLoaderProvider imageUrl={loaderUrl}>
      <PlatformLoaderStyle imageUrl={loaderUrl} />
      <div className="flex min-h-dvh flex-col bg-background font-sans text-foreground">
        <Suspense fallback={<LoadingState fullscreen />}>
          <LocalizedRootNotFound />
        </Suspense>
      </div>
    </PlatformLoaderProvider>
  );
}

async function LocalizedRootNotFound() {
  const locale = await resolveRequestLocale();
  const pathname = await requestPathname();
  const brand = await loadPlatformBrand(locale);

  return (
    <>
      <PlatformBrandStyle color={brand.brandColor} />
      <NotFoundDocumentAttrs locale={locale} />
      <NotFoundScreen
        locale={locale}
        pathname={pathname}
        standalone
        brandName={brand.name}
        logoUrl={brand.logoUrl}
      />
    </>
  );
}
