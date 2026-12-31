import type { Metadata } from "next";

import type { Locale } from "@/lib/i18n/locales";
import { appOrigin, canonicalMenuUrl } from "@/lib/menus/public-url";

export function absoluteMenuUrl(slug: string, appUrl: string, nodeEnv: string): string | null {
  return canonicalMenuUrl(slug, appUrl, nodeEnv);
}

export function publishedMenuMetadata(input: {
  name: string;
  description: string;
  slug: string;
  locale: Locale;
  imageUrl: string | null;
  appUrl: string;
  nodeEnv: string;
  enabledLanguages?: readonly Locale[];
}): Metadata {
  const canonical = absoluteMenuUrl(input.slug, input.appUrl, input.nodeEnv) ?? `/menu/${input.slug}`;
  const image = absoluteHttp(input.imageUrl);
  const offered = input.enabledLanguages?.length ? input.enabledLanguages : (["en", "ar", "fr"] as const);
  const languages = Object.fromEntries(offered.map((item) => [item, withLang(canonical, item)]));

  return {
    title: { absolute: input.name },
    description: input.description,
    alternates: { canonical, languages },
    openGraph: {
      title: input.name,
      description: input.description,
      url: canonical,
      type: "website",
      locale: input.locale === "ar" ? "ar_AR" : input.locale === "fr" ? "fr_FR" : "en_US",
      images: image ? [{ url: image, alt: input.name }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: input.name,
      description: input.description,
      images: image ? [image] : undefined,
    },
    robots: { index: true, follow: true },
  };
}

export function sitemapOrigin(appUrl: string, nodeEnv: string): string | null {
  return appOrigin(appUrl, nodeEnv);
}

function withLang(canonical: string, locale: Locale): string {
  const separator = canonical.includes("?") ? "&" : "?";
  return `${canonical}${separator}lang=${locale}`;
}

function absoluteHttp(value: string | null): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
