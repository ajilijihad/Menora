"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import {
  parseQuickActionIds,
  quickActionsCookieName,
} from "@/lib/dashboard/quick-action-catalog";
import { parseBusinessId } from "@/lib/businesses/ids";
import { getMyBusiness } from "@/modules/businesses/queries";

/** Saves which quick actions the user pinned for a business (stored per browser). */
export async function saveQuickActionsAction(
  rawBusinessId: string,
  rawIds: string[],
  locale: string,
): Promise<{ ok: boolean }> {
  const businessId = parseBusinessId(rawBusinessId);
  if (!businessId) return { ok: false };
  const business = await getMyBusiness(businessId);
  if (!business || business.suspendedAt) return { ok: false };

  const ids = parseQuickActionIds(Array.isArray(rawIds) ? rawIds.join(",") : "") ?? [];
  const store = await cookies();
  store.set(quickActionsCookieName(business.id), ids.length > 0 ? ids.join(",") : "none", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath(`/${locale === "ar" || locale === "fr" ? locale : "en"}/dashboard/businesses/${business.id}`);
  return { ok: true };
}

export async function resetQuickActionsAction(rawBusinessId: string, locale: string): Promise<{ ok: boolean }> {
  const businessId = parseBusinessId(rawBusinessId);
  if (!businessId) return { ok: false };
  const store = await cookies();
  store.set(quickActionsCookieName(businessId), "", { path: "/", maxAge: 0 });
  revalidatePath(`/${locale === "ar" || locale === "fr" ? locale : "en"}/dashboard/businesses/${businessId}`);
  return { ok: true };
}
