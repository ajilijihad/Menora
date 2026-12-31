import type { Metadata, Viewport } from "next";
import { Cairo, Geist, Geist_Mono, IBM_Plex_Sans_Arabic, Noto_Sans_Arabic, Tajawal } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { PlatformBrandStyle } from "@/components/business/platform-brand-style";
import { PlatformLoaderStyle } from "@/components/business/platform-loader-style";
import { RouteLoader } from "@/components/navigation/route-loader";
import { SiteHeader } from "@/components/site-header";
import { ThemeSync } from "@/components/theme/theme-toggle";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { homepageImageUrl, homepageLoaderUrl } from "@/lib/homepage/media";
import { localizedText } from "@/lib/homepage/schema";
import { isLocale, localeDir } from "@/lib/i18n/locales";
import { loadHomepage } from "@/modules/homepage/queries";

import "../globals.css";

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
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const dict = getDictionary(locale);
  const page = await loadHomepage();
  const brand = localizedText(page.content.site.name, locale).trim() || dict.brand;
  let icon: string | null = null;
  try {
    icon = homepageImageUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, page.content.site.iconPath);
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }
  const iconPath = page.content.site.iconPath;
  const type = icon ? faviconMime(iconPath) : undefined;
  const descriptor = icon ? (type ? { url: icon, type } : icon) : "/brand-favicon.ico";
  return {
    title: {
      default: brand,
      template: `%s · ${brand}`,
    },
    description: dict.home.description,
    icons: { icon: descriptor, shortcut: descriptor },
  };
}

function faviconMime(path: string) {
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".ico")) return "image/x-icon";
  return undefined;
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ar" }, { locale: "fr" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const page = await loadHomepage();
  let loaderUrl: string | null = null;
  try {
    loaderUrl = homepageLoaderUrl(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, page.content.site.loaderPath);
  } catch (error) {
    if (!(error instanceof EnvConfigError)) {
      throw error;
    }
  }

  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      suppressHydrationWarning
      data-loader-image={loaderUrl ? "" : undefined}
      data-loader-src={loaderUrl ?? undefined}
      className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} ${plex.variable} ${cairo.variable} ${tajawal.variable} h-full antialiased`}
    >
      <body data-locale={locale} className="flex min-h-full flex-col">
        <PlatformBrandStyle color={page.content.site.brandColor} />
        <PlatformLoaderStyle imageUrl={loaderUrl} />
        <ThemeSync />
        <RouteLoader imageUrl={loaderUrl} />
        <Suspense fallback={<header className="hidden" />}>
          <SiteHeader locale={locale} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
