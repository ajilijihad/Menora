import type { Metadata } from "next";
import { Cairo, Geist, Geist_Mono, IBM_Plex_Sans_Arabic, Noto_Sans_Arabic, Tajawal } from "next/font/google";
import { Suspense } from "react";

import { PlatformBrandStyle } from "@/components/business/platform-brand-style";
import { PlatformLoaderProvider } from "@/components/business/platform-loader-provider";
import { PlatformLoaderStyle } from "@/components/business/platform-loader-style";
import { NotFoundDocumentAttrs } from "@/components/states/not-found-document-attrs";
import { NotFoundScreen } from "@/components/states/not-found-screen";
import { LoadingState } from "@/components/states/loading-state";
import { ThemeSync } from "@/components/theme/theme-toggle";
import { loadPlatformBrand } from "@/lib/homepage/platform-brand";
import { loadPlatformLoaderUrl } from "@/modules/homepage/queries";
import { resolveRequestLocale } from "@/lib/i18n/request-locale";
import { requestPathname } from "@/middleware-path";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
});

const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  preload: false,
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: false },
};

export default async function GlobalNotFound() {
  const loaderUrl = await loadPlatformLoaderUrl();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-loader-src={loaderUrl ?? undefined}
      className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} ${plex.variable} ${cairo.variable} ${tajawal.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <PlatformLoaderProvider imageUrl={loaderUrl}>
          <PlatformLoaderStyle imageUrl={loaderUrl} />
          <ThemeSync />
          <Suspense fallback={<LoadingState fullscreen />}>
            <LocalizedGlobalNotFound />
          </Suspense>
        </PlatformLoaderProvider>
      </body>
    </html>
  );
}

async function LocalizedGlobalNotFound() {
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
