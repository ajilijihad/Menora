import type { NotificationsCopy } from "@/lib/i18n/notifications-copy";
import type { Locale } from "@/lib/i18n/locales";
import type {
  BusinessNotificationRecord,
  NotificationKind,
} from "@/lib/notifications/schema";

function metaString(metadata: Record<string, unknown>, key: string, fallback = ""): string {
  const value = metadata[key];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function notificationBody(
  item: BusinessNotificationRecord,
  copy: NotificationsCopy,
): string {
  const name = metaString(item.metadata, "customerName", "Customer");
  if (item.kind === "new_customer") {
    return copy.newCustomerBody.replace("{name}", name);
  }
  if (item.kind === "new_order") {
    return copy.newOrderBody
      .replace("{code}", metaString(item.metadata, "code", "—"))
      .replace("{name}", name);
  }
  return copy.newReservationBody
    .replace("{code}", metaString(item.metadata, "code", "—"))
    .replace("{name}", name)
    .replace("{table}", metaString(item.metadata, "tableLabel", "—"));
}

export function notificationHref(
  locale: Locale,
  businessId: string,
  kind: NotificationKind,
): string {
  if (kind === "new_order") {
    return `/${locale}/dashboard/businesses/${businessId}/orders`;
  }
  if (kind === "new_reservation") {
    return `/${locale}/dashboard/businesses/${businessId}/reservations`;
  }
  return `/${locale}/dashboard/businesses/${businessId}/customers`;
}

export function formatNotificationWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
