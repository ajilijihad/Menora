export const locales = ["en", "ar", "fr"] as const;

export type Locale = (typeof locales)[number];

export const LOCALE_COOKIE = "menor-locale";

const localePrefix = /^\/(en|ar|fr)(?=\/|$)/;

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "ar" || value === "fr";
}

export function localeDir(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function localeNativeName(locale: Locale): string {
  if (locale === "ar") return "العربية";
  if (locale === "fr") return "Français";
  return "English";
}

export function localeFromPathname(pathname: string | null | undefined): Locale | null {
  const match = pathname?.match(/^\/(en|ar|fr)(?:\/|$)/);
  return match && isLocale(match[1]) ? match[1] : null;
}

export function replaceLocalePrefix(pathname: string, locale: Locale): string {
  if (localeFromPathname(pathname)) {
    return pathname.replace(localePrefix, `/${locale}`);
  }

  return pathname === "/" ? `/${locale}` : `/${locale}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export function preferredLocale(
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Locale {
  if (isLocale(cookieValue)) {
    return cookieValue;
  }

  const tags = (acceptLanguage ?? "")
    .toLowerCase()
    .split(",")
    .map((part) => part.trim().split(";")[0] ?? "");

  for (const tag of tags) {
    if (tag === "ar" || tag.startsWith("ar-")) return "ar";
    if (tag === "fr" || tag.startsWith("fr-")) return "fr";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }

  return "en";
}

/**
 * Returns a locale-prefixed path when the request is outside `/en`, `/ar`, and `/fr`.
 * Auth callbacks stay unprefixed so Supabase can redirect to a stable URL.
 */
const publicMenuPattern = /^\/menu\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export function publicMenuSlug(pathname: string): string | null {
  return publicMenuPattern.exec(pathname)?.[1] ?? null;
}

export function isPublicMenuPath(pathname: string | null | undefined): boolean {
  if (!pathname) {
    return false;
  }

  return pathname === "/menu" || pathname.startsWith("/menu/") || /^\/(en|ar|fr)\/menu(?:\/|$)/.test(pathname);
}

/**
 * Internal path for `/menu/business-slug`. The browser address stays unprefixed.
 * `lang` selects the locale when it is `en`, `ar`, or `fr`; otherwise the locale cookie wins.
 */
export function publicMenuRewritePath(
  pathname: string,
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined,
  lang: string | null | undefined,
  menuLang?: string | null,
  businessDefault?: string | null,
): string | null {
  const slug = publicMenuSlug(pathname);
  if (!slug) {
    return null;
  }

  const explicit = isLocale(lang) ? lang : isLocale(menuLang) ? menuLang : null;
  const locale =
    explicit
    ?? (isLocale(cookieValue) ? cookieValue : null)
    ?? (isLocale(businessDefault) ? businessDefault : null)
    ?? preferredLocale(null, acceptLanguage);
  return `/${locale}/menu/${slug}`;
}

export function normalizeEnabledLanguages(
  value: unknown,
  defaultLanguage: string | null | undefined,
): Locale[] {
  const fallback = isLocale(defaultLanguage) ? defaultLanguage : "en";
  if (value == null) {
    return [...locales];
  }

  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.replace(/[{}]/g, "").split(",")
      : [];
  const selected = new Set(
    raw
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item): item is Locale => isLocale(item)),
  );
  selected.add(fallback);
  const enabled = locales.filter((item) => selected.has(item));
  return enabled.length > 0 ? enabled : [fallback];
}

export function publicMenuLanguages(
  enabledLanguages: readonly Locale[] | null | undefined,
  defaultLanguage: string | null | undefined,
  bilingual: boolean,
): Locale[] {
  const fallback = isLocale(defaultLanguage) ? defaultLanguage : "en";
  if (!bilingual) {
    return [fallback];
  }

  return normalizeEnabledLanguages(enabledLanguages ?? locales, fallback);
}

/**
 * A saved locale cookie wins when that language is offered. Otherwise the
 * business default is used.
 */
export function publicMenuLocale(
  cookieValue: string | null | undefined,
  businessDefault: string | null | undefined,
  enabledLanguages: readonly Locale[] | null | undefined,
  explicit: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Locale {
  if (isLocale(explicit)) {
    return explicit;
  }

  const fallback = isLocale(businessDefault) ? businessDefault : preferredLocale(null, acceptLanguage);
  const allowed = publicMenuLanguages(enabledLanguages, fallback, true);
  if (isLocale(cookieValue) && allowed.includes(cookieValue)) {
    return cookieValue;
  }

  return allowed.includes(fallback) ? fallback : (allowed[0] ?? fallback);
}

export function menuLanguageChoice(
  cookieValue: string | null | undefined,
  businessDefault: string | null | undefined,
  pathLocale: Locale,
  enabledLanguages?: readonly Locale[] | null,
): { locale: Locale; redirect: boolean } {
  const fallback = isLocale(businessDefault) ? businessDefault : "en";
  const allowed = publicMenuLanguages(enabledLanguages, fallback, true);
  if (isLocale(cookieValue) && allowed.includes(cookieValue)) {
    return { locale: cookieValue, redirect: cookieValue !== pathLocale };
  }

  const locale = allowed.includes(fallback) ? fallback : (allowed[0] ?? "en");
  return { locale, redirect: locale !== pathLocale };
}

export function localeRedirectPath(
  pathname: string,
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined,
): string | null {
  if (
    pathname.startsWith("/auth/")
    || pathname.startsWith("/api/")
    || pathname === "/menu-sw.js"
    || pathname === "/robots.txt"
    || pathname === "/sitemap.xml"
  ) {
    return null;
  }

  if (localeFromPathname(pathname)) {
    return null;
  }

  const locale = preferredLocale(cookieValue, acceptLanguage);
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
}

export function localeHrefs(pathWithQuery: string): Record<Locale, string> {
  const path = pathWithQuery.startsWith("/") ? pathWithQuery : `/${pathWithQuery}`;
  return {
    en: `/en${path}`,
    ar: `/ar${path}`,
    fr: `/fr${path}`,
  };
}

export function localeCookieOptions() {
  return {
    path: "/",
    sameSite: "lax" as const,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  };
}
