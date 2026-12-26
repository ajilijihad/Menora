import type { OrderFulfillment, OrderStatus } from "./schema";

export type PosTable = {
  id: string;
  areaId: string;
  areaName: string;
  label: string;
  seats: number;
};

export const posBoardColumns = ["received", "preparing", "ready", "completed"] as const;
export type PosBoardColumn = (typeof posBoardColumns)[number];

export function boardColumnForStatus(status: OrderStatus): PosBoardColumn | null {
  if (status === "pending" || status === "accepted") return "received";
  if (status === "preparing") return "preparing";
  if (status === "ready") return "ready";
  if (status === "completed") return "completed";
  return null;
}

export function isNewOnlineOrder(status: OrderStatus, createdAt: string, now = Date.now()): boolean {
  if (status !== "pending" && status !== "accepted") return false;
  const created = Date.parse(createdAt);
  if (!Number.isFinite(created)) return true;
  return now - created < 15 * 60_000;
}

/** Allowed cashier workflow steps (server must enforce). */
export function nextStatusForWorkflow(status: OrderStatus): OrderStatus | null {
  if (status === "pending" || status === "accepted") return "preparing";
  if (status === "preparing") return "ready";
  if (status === "ready") return "completed";
  return null;
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (to === "cancelled") {
    return from === "pending" || from === "accepted" || from === "preparing";
  }
  return nextStatusForWorkflow(from) === to;
}

export type PosFulfillment = OrderFulfillment | "takeaway";

export function parsePosFulfillment(value: unknown): PosFulfillment | null {
  if (value === "delivery" || value === "dine_in" || value === "takeaway") {
    return value;
  }
  return null;
}

export function relativeTimeLabel(
  iso: string,
  locale: string,
  now = Date.now(),
): string {
  const created = Date.parse(iso);
  if (!Number.isFinite(created)) return "";
  const diffSec = Math.max(0, Math.round((now - created) / 1000));
  const rtf = new Intl.RelativeTimeFormat(locale === "ar" ? "ar" : "en", { numeric: "auto" });
  if (diffSec < 60) return rtf.format(-diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return rtf.format(-diffMin, "minute");
  const diffHour = Math.round(diffMin / 60);
  if (diffHour < 48) return rtf.format(-diffHour, "hour");
  return rtf.format(-Math.round(diffHour / 24), "day");
}
