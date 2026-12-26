"use client";

import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { BusinessNotificationRecord, NotificationKind } from "@/lib/notifications/schema";
import { notificationKinds } from "@/lib/notifications/schema";

type CachedNotifications = {
  at: number;
  notifications: BusinessNotificationRecord[];
  unreadCount: number;
};

const CACHE_MS = 12_000;
const cache = new Map<string, CachedNotifications>();

function asMetadata(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function isKind(value: string): value is NotificationKind {
  return (notificationKinds as readonly string[]).includes(value);
}

export function rememberBrowserNotifications(
  businessId: string,
  notifications: BusinessNotificationRecord[],
  limit = notifications.length,
) {
  cache.set(`${businessId}:${limit}`, {
    at: Date.now(),
    notifications,
    unreadCount: notifications.filter((item) => !item.read).length,
  });
}

export function forgetBrowserNotifications(businessId: string) {
  for (const key of cache.keys()) {
    if (key.startsWith(`${businessId}:`)) cache.delete(key);
  }
}

export async function loadBrowserNotifications(
  businessId: string,
  limit = 8,
  options?: { fresh?: boolean },
): Promise<{ ok: true; notifications: BusinessNotificationRecord[]; unreadCount: number } | { ok: false }> {
  const cacheKey = `${businessId}:${limit}`;
  const cached = cache.get(cacheKey);
  if (!options?.fresh && cached && Date.now() - cached.at < CACHE_MS) {
    return {
      ok: true,
      notifications: cached.notifications,
      unreadCount: cached.unreadCount,
    };
  }

  const supabase = createBrowserSupabaseClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    return { ok: false };
  }

  const capped = Math.min(200, Math.max(1, limit));
  const { data, error } = await supabase
    .from("business_notifications")
    .select("id, business_id, kind, entity_id, metadata, created_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(capped);

  if (error || !data) {
    return { ok: false };
  }

  const ids = data.map((row) => row.id);
  const readIds = new Set<string>();
  if (ids.length > 0) {
    const reads = await supabase
      .from("business_notification_reads")
      .select("notification_id")
      .eq("user_id", userId)
      .in("notification_id", ids);
    for (const row of reads.data ?? []) {
      readIds.add(row.notification_id);
    }
  }

  const notifications = data.flatMap((row) => {
    if (!isKind(row.kind)) return [];
    return [
      {
        id: row.id,
        businessId: row.business_id,
        kind: row.kind,
        entityId: row.entity_id,
        metadata: asMetadata(row.metadata),
        createdAt: row.created_at,
        read: readIds.has(row.id),
      } satisfies BusinessNotificationRecord,
    ];
  });

  rememberBrowserNotifications(businessId, notifications, capped);
  return {
    ok: true,
    notifications,
    unreadCount: notifications.filter((item) => !item.read).length,
  };
}
