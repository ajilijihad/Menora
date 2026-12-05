import "server-only";

import type { BusinessNotificationRecord, NotificationKind } from "@/lib/notifications/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/modules/auth";

export type { BusinessNotificationRecord, NotificationKind };

function asMetadata(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

export async function listBusinessNotifications(
  businessId: string,
  limit = 30,
): Promise<BusinessNotificationRecord[]> {
  const user = await getAuthenticatedUser();
  if (!user) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_notifications")
    .select("id, business_id, kind, entity_id, metadata, created_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(Math.min(200, Math.max(1, limit)));

  if (error || !data) {
    return [];
  }

  const ids = data.map((row) => row.id);
  const readIds = new Set<string>();
  if (ids.length > 0) {
    const reads = await supabase
      .from("business_notification_reads")
      .select("notification_id")
      .eq("user_id", user.id)
      .in("notification_id", ids);
    for (const row of reads.data ?? []) {
      readIds.add(row.notification_id);
    }
  }

  return data.map((row) => ({
    id: row.id,
    businessId: row.business_id,
    kind: row.kind,
    entityId: row.entity_id,
    metadata: asMetadata(row.metadata),
    createdAt: row.created_at,
    read: readIds.has(row.id),
  }));
}

export async function countUnreadBusinessNotifications(businessId: string): Promise<number> {
  const items = await listBusinessNotifications(businessId, 50);
  return items.filter((item) => !item.read).length;
}
