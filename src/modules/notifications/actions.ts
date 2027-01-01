"use server";

import { revalidatePath } from "next/cache";

import { parseBusinessId } from "@/lib/businesses/ids";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/modules/auth";
import { getMyBusiness } from "@/modules/businesses/queries";
import type { BusinessNotificationRecord } from "@/lib/notifications/schema";
import { listBusinessNotifications } from "@/modules/notifications/queries";

export type NotificationsActionResult =
  | { ok: true; notifications: BusinessNotificationRecord[]; unreadCount: number }
  | { ok: false; message: "forbidden" | "not_found" | "save_failed" };

function revalidateNotifications(businessId: string) {
  revalidatePath(`/en/dashboard/businesses/${businessId}`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/notifications`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/notifications`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/notifications`);
}

export async function loadBusinessNotificationsAction(
  businessIdRaw: string,
  limit = 30,
): Promise<NotificationsActionResult> {
  const businessId = parseBusinessId(businessIdRaw);
  if (!businessId) {
    return { ok: false, message: "not_found" };
  }
  const business = await getMyBusiness(businessId);
  if (!business || business.suspendedAt) {
    return { ok: false, message: "forbidden" };
  }
  const notifications = await listBusinessNotifications(businessId, limit);
  return {
    ok: true,
    notifications,
    unreadCount: notifications.filter((item) => !item.read).length,
  };
}

export async function markNotificationReadAction(input: {
  businessId: string;
  notificationId: string;
}): Promise<NotificationsActionResult> {
  const businessId = parseBusinessId(input.businessId);
  const notificationId = parseBusinessId(input.notificationId);
  if (!businessId || !notificationId) {
    return { ok: false, message: "not_found" };
  }

  const user = await getVerifiedUser();
  const business = await getMyBusiness(businessId);
  if (!user || !business || business.suspendedAt) {
    return { ok: false, message: "forbidden" };
  }

  const supabase = await createServerSupabaseClient();
  const owned = await supabase
    .from("business_notifications")
    .select("id")
    .eq("id", notificationId)
    .eq("business_id", businessId)
    .maybeSingle();
  if (!owned.data?.id) {
    return { ok: false, message: "not_found" };
  }

  const { error } = await supabase.from("business_notification_reads").upsert(
    {
      notification_id: notificationId,
      user_id: user.id,
    },
    { onConflict: "notification_id,user_id", ignoreDuplicates: true },
  );
  if (error) {
    return { ok: false, message: "save_failed" };
  }

  revalidateNotifications(businessId);
  const notifications = await listBusinessNotifications(businessId, 200);
  return {
    ok: true,
    notifications,
    unreadCount: notifications.filter((item) => !item.read).length,
  };
}

export async function markAllNotificationsReadAction(
  businessIdRaw: string,
): Promise<NotificationsActionResult> {
  const businessId = parseBusinessId(businessIdRaw);
  if (!businessId) {
    return { ok: false, message: "not_found" };
  }

  const user = await getVerifiedUser();
  const business = await getMyBusiness(businessId);
  if (!user || !business || business.suspendedAt) {
    return { ok: false, message: "forbidden" };
  }

  const notifications = await listBusinessNotifications(businessId, 200);
  const unread = notifications.filter((item) => !item.read);
  if (unread.length > 0) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("business_notification_reads").upsert(
      unread.map((item) => ({
        notification_id: item.id,
        user_id: user.id,
      })),
      { onConflict: "notification_id,user_id", ignoreDuplicates: true },
    );
    if (error) {
      return { ok: false, message: "save_failed" };
    }
  }

  revalidateNotifications(businessId);
  const next = await listBusinessNotifications(businessId, 200);
  return {
    ok: true,
    notifications: next.map((item) => ({ ...item, read: true })),
    unreadCount: 0,
  };
}
