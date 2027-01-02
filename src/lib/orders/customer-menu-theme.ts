import "server-only";

import { cookies } from "next/headers";

import { appearanceFromRow, type MenuAppearance } from "@/lib/menus/appearance";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { loadPublishedMenuAppearance } from "@/modules/menus/public-query";

export function menuSlugFromPath(path: string | null | undefined): string | null {
  if (!path) return null;
  const match = path.split("?")[0]?.match(/\/menu\/([^/]+)/);
  return parseLastMenuSlug(match?.[1]);
}

export async function resolveCustomerMenuAppearance(options?: {
  slug?: string | null;
  nextPath?: string | null;
}): Promise<MenuAppearance> {
  const cookieStore = await cookies();
  const slug =
    parseLastMenuSlug(options?.slug ?? undefined)
    ?? menuSlugFromPath(options?.nextPath)
    ?? parseLastMenuSlug(cookieStore.get(LAST_MENU_COOKIE)?.value);

  if (slug) {
    const appearance = await loadPublishedMenuAppearance(slug);
    if (appearance) {
      return appearance;
    }
  }

  return appearanceFromRow("fresh-green", { menu_theme: "fresh-green" });
}
