import "server-only";

import { revalidateTag } from "next/cache";
import { cache } from "react";

import { wasPublishedBeforeSuspend } from "@/lib/admin/restore-published-menu";
import { EnvConfigError } from "@/lib/env/error";
import { publicMenuTag } from "@/lib/menus/public-menu";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

function adminClient() {
  try {
    return createAdminSupabaseClient();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }
    throw error;
  }
}

/** After reactivation, put back a menu that suspension unpublished. */
export async function restorePublishedMenuAfterReactivation(
  businessId: string,
  refreshCache = false,
): Promise<boolean> {
  const admin = adminClient();
  if (!admin) {
    return false;
  }

  const current = await admin
    .from("businesses")
    .select("id, slug, status, is_published, suspended_at")
    .eq("id", businessId)
    .maybeSingle();
  if (
    current.error
    || !current.data
    || current.data.suspended_at
    || current.data.status !== "active"
    || current.data.is_published
  ) {
    return false;
  }

  const lastSuspend = await admin
    .from("admin_audit_logs")
    .select("before_data")
    .eq("target_id", businessId)
    .eq("action", "business_suspended")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastSuspend.error || !wasPublishedBeforeSuspend(lastSuspend.data?.before_data)) {
    return false;
  }

  const restored = await admin
    .from("businesses")
    .update({ is_published: true })
    .eq("id", businessId)
    .eq("status", "active")
    .is("suspended_at", null)
    .select("slug, is_published")
    .maybeSingle();
  if (restored.error || !restored.data?.is_published) {
    return false;
  }

  if (refreshCache && restored.data.slug) {
    refreshPublicMenu(restored.data.slug);
  }
  return true;
}

export const restorePublishedMenuForSlug = cache(async function restorePublishedMenuForSlug(slug: string): Promise<boolean> {
  const admin = adminClient();
  if (!admin || !slug) {
    return false;
  }

  const current = await admin
    .from("businesses")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (current.error || !current.data) {
    return false;
  }

  const restored = await restorePublishedMenuAfterReactivation(current.data.id);
  if (restored) {
    try {
      revalidateTag(publicMenuTag(slug), { expire: 0 });
    } catch {
      // Cache refresh is best-effort outside a Server Action.
    }
  }
  return restored;
});
