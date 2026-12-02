import { isPublicSlug } from "@/lib/businesses/slug";

export const LAST_MENU_COOKIE = "menora_last_menu";

export function parseLastMenuSlug(value: string | undefined): string | null {
  if (!value) return null;
  let raw = value.trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const slug = raw.toLowerCase();
  return isPublicSlug(slug) ? slug : null;
}

export function lastMenuCookieOptions() {
  return {
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
    sameSite: "lax" as const,
    httpOnly: false,
  };
}
