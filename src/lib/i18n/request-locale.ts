import "server-only";

import { cookies, headers } from "next/headers";

import { requestPathname } from "@/middleware-path";

import { LOCALE_COOKIE, localeFromPathname, preferredLocale, type Locale } from "./locales";

export async function resolveRequestLocale(): Promise<Locale> {
  const pathname = await requestPathname();
  const fromPath = localeFromPathname(pathname);
  if (fromPath) {
    return fromPath;
  }

  const headerStore = await headers();
  const cookieStore = await cookies();
  return preferredLocale(
    cookieStore.get(LOCALE_COOKIE)?.value,
    headerStore.get("accept-language"),
  );
}
