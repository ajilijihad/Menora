import { NextResponse, type NextRequest } from "next/server";

import { sessionGate } from "@/lib/auth/access";
import { requestHost, shouldResolveCustomHost } from "@/lib/domains/host";
import { hasPublicSupabaseEnv, getPublicEnv } from "@/lib/env/public";
import { isPublicSlug } from "@/lib/businesses/slug";
import {
  isLocale,
  type Locale,
  LOCALE_COOKIE,
  localeCookieOptions,
  localeFromPathname,
  localeRedirectPath,
  preferredLocale,
  publicMenuLocale,
  publicMenuRewritePath,
  publicMenuSlug,
} from "@/lib/i18n/locales";
import { updateSession } from "@/lib/supabase/proxy";

function nextWithPath(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-menor-pathname", request.nextUrl.pathname);
  headers.set("x-menor-search", request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/auth/")
    || pathname.startsWith("/api/")
    || pathname.startsWith("/sounds/")
    || pathname === "/menu-sw.js"
    || pathname === "/robots.txt"
    || pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  const lang = request.nextUrl.searchParams.get("lang");
  const menuLang = request.nextUrl.searchParams.get("menu-lang");
  if (publicMenuSlug(pathname) && isLocale(lang)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("lang");
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, lang, localeCookieOptions());
    return response;
  }

  const customSlug = await customMenuSlug(request);
  const keepCustomPath =
    pathname === "/menu-sw.js" || pathname.endsWith("/manifest.webmanifest");
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const acceptLanguage = request.headers.get("accept-language");
  const menuSlug = customSlug && !keepCustomPath ? customSlug : publicMenuSlug(pathname);
  const languageInfo = menuSlug ? await publishedMenuLocaleInfo(menuSlug) : null;
  const menuLocale = menuSlug
    ? publicMenuLocale(
        cookieLocale,
        languageInfo?.defaultLanguage,
        languageInfo?.enabledLanguages,
        isLocale(lang) ? lang : menuLang,
        acceptLanguage,
      )
    : null;
  const rewritePath = customSlug && !keepCustomPath && menuLocale
    ? `/${menuLocale}/menu/${customSlug}`
    : publicMenuRewritePath(
    pathname,
    menuLocale ?? cookieLocale,
    acceptLanguage,
    lang,
    menuLang,
    languageInfo?.defaultLanguage,
  );

  const localized = rewritePath
    ? null
    : localeRedirectPath(
        pathname,
        request.cookies.get(LOCALE_COOKIE)?.value,
        request.headers.get("accept-language"),
      );

  if (localized) {
    const url = request.nextUrl.clone();
    url.pathname = localized;
    return NextResponse.redirect(url);
  }

  if (!hasPublicSupabaseEnv()) {
    if (rewritePath) {
      const response = rewritePublicMenu(request, rewritePath);
      if (menuLocale) {
        response.cookies.set(LOCALE_COOKIE, menuLocale, localeCookieOptions());
      }
      return response;
    }

    const gate = sessionGate(pathname, false, request.nextUrl.search);
    if (gate.type === "redirect") {
      const url = request.nextUrl.clone();
      url.pathname = gate.pathname;
      url.search = gate.search;
      return NextResponse.redirect(url);
    }

    const response = nextWithPath(request);
    const locale = localeFromPathname(pathname);
    if (locale) {
      response.cookies.set(LOCALE_COOKIE, locale, localeCookieOptions());
    }
    return response;
  }

  const response = await updateSession(request, rewritePath ?? undefined);
  if (menuLocale && rewritePath) {
    response.cookies.set(LOCALE_COOKIE, menuLocale, localeCookieOptions());
  }
  return response;
}

const localeInfoCache = new Map<string, {
  at: number;
  value: { defaultLanguage: Locale; enabledLanguages: Locale[] } | null;
}>();
const LOCALE_INFO_TTL_MS = 60_000;

async function publishedMenuLocaleInfo(
  slug: string,
): Promise<{ defaultLanguage: Locale; enabledLanguages: Locale[] } | null> {
  if (!hasPublicSupabaseEnv() || !isPublicSlug(slug)) {
    return null;
  }

  const cached = localeInfoCache.get(slug);
  if (cached && Date.now() - cached.at < LOCALE_INFO_TTL_MS) {
    return cached.value;
  }

  const env = getPublicEnv();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/published_business`, {
      method: "POST",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ target_slug: slug }),
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      return null;
    }
    const rows = (await response.json()) as Array<{
      default_language?: unknown;
      enabled_languages?: unknown;
    }>;
    const language = rows[0]?.default_language;
    if (typeof language !== "string" || !isLocale(language)) {
      localeInfoCache.set(slug, { at: Date.now(), value: null });
      return null;
    }
    const enabled = Array.isArray(rows[0]?.enabled_languages)
      ? rows[0].enabled_languages.filter((item): item is Locale => typeof item === "string" && isLocale(item))
      : [];
    const value = {
      defaultLanguage: language,
      enabledLanguages: enabled.length > 0 ? enabled : [language],
    };
    localeInfoCache.set(slug, { at: Date.now(), value });
    return value;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function customMenuSlug(request: NextRequest): Promise<string | null> {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  let appHost = "";
  try {
    appHost = new URL(getPublicEnv().NEXT_PUBLIC_APP_URL).hostname;
  } catch {
    return null;
  }

  const host = requestHost(request.headers.get("host"));
  if (!shouldResolveCustomHost(host, appHost)) {
    return null;
  }

  const env = getPublicEnv();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/active_menu_host`, {
      method: "POST",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ target_host: host }),
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      return null;
    }
    const slug = await response.json();
    return typeof slug === "string" && isPublicSlug(slug) ? slug : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function rewritePublicMenu(request: NextRequest, rewritePath: string) {
  const url = request.nextUrl.clone();
  url.pathname = rewritePath;
  url.searchParams.delete("lang");
  url.searchParams.delete("menu-lang");
  const headers = new Headers(request.headers);
  headers.set("x-menor-pathname", request.nextUrl.pathname);
  headers.set("x-menor-search", request.nextUrl.search);
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|wav|ogg|m4a)$).*)",
  ],
};
