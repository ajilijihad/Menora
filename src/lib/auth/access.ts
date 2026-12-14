import { localeFromPathname, type Locale } from "../i18n/locales";
import { safeNextPath } from "./paths";

export type SessionGate =
  | { type: "allow" }
  | { type: "redirect"; pathname: string; search: string };

const guestOnly = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/verify-email",
  "/account/login",
  "/account/register",
]);

function pathAfterLocale(pathname: string, locale: Locale): string {
  const prefix = `/${locale}`;
  const rest = pathname.slice(prefix.length);
  return rest.length === 0 ? "/" : rest;
}

function isCustomerAuthPath(rest: string): boolean {
  return rest === "/account/login" || rest === "/account/register";
}

function isCustomerProtectedPath(rest: string): boolean {
  if (isCustomerAuthPath(rest)) {
    return false;
  }
  return rest === "/account" || rest.startsWith("/account/");
}

export function sessionGate(pathname: string, isAuthenticated: boolean, search = ""): SessionGate {
  const locale = localeFromPathname(pathname);
  if (!locale) {
    return { type: "allow" };
  }

  const rest = pathAfterLocale(pathname, locale);
  const isProtected =
    rest === "/dashboard" ||
    rest.startsWith("/dashboard/") ||
    rest === "/admin" ||
    rest.startsWith("/admin/") ||
    isCustomerProtectedPath(rest);

  if (isProtected && !isAuthenticated) {
    const next = safeNextPath(`${pathname}${search}`) ?? pathname;
    const loginPath = isCustomerProtectedPath(rest)
      ? `/${locale}/account/login`
      : `/${locale}/login`;
    return {
      type: "redirect",
      pathname: loginPath,
      search: `?next=${encodeURIComponent(next)}`,
    };
  }

  if (guestOnly.has(rest) && isAuthenticated) {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const next = safeNextPath(params.get("next"));
    const fallback = isCustomerAuthPath(rest)
      ? `/${locale}/account`
      : `/${locale}/dashboard`;
    // safeNextPath may keep ?query — never put that into URL.pathname (it becomes %3F).
    const target = next ?? fallback;
    const queryAt = target.indexOf("?");
    return {
      type: "redirect",
      pathname: queryAt >= 0 ? target.slice(0, queryAt) : target,
      search: queryAt >= 0 ? target.slice(queryAt) : "",
    };
  }

  return { type: "allow" };
}

export function canAccessAdmin(input: { userId: string; appointed: boolean } | null): boolean {
  return Boolean(input?.userId) && input?.appointed === true;
}

export function canResetPassword(hasVerifiedSession: boolean): boolean {
  return hasVerifiedSession;
}
