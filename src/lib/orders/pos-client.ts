"use client";

import { toOrderRecord } from "@/lib/orders/record";
import type { OrderFulfillment, OrderStatus, PlaceOrderLineInput } from "@/lib/orders/schema";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MenuOrderRecord } from "@/modules/orders/queries";
import type { PosPlaceResult, PosStatusResult } from "@/modules/orders/pos-service";
import { throwQueryError } from "@/lib/supabase/query-error";

const ORDER_LIMIT = 120;
const REQUEST_TIMEOUT_MS = 20_000;
/** Browsers reject keepalive requests above 64 KB. */
const KEEPALIVE_LIMIT = 60_000;

const orderColumns =
  "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_id, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at, menu_order_items(id, product_id, name, name_ar, name_fr, unit_price_cents, quantity, options_snapshot, sort_order)";
const orderColumnsWithoutFrench =
  "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_id, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at, menu_order_items(id, product_id, name, name_ar, unit_price_cents, quantity, options_snapshot, sort_order)";

export type PosOrderPayload = {
  id: string;
  publicCode: string;
  businessId: string;
  slug: string;
  fulfillment: OrderFulfillment;
  tableId: string | null;
  deliveryLine: string | null;
  customerNote: string | null;
  lines: PlaceOrderLineInput[];
};

/** Latest orders with their items, straight from Supabase. Row-level security limits them to members. */
export async function fetchPosOrders(businessId: string, orderId?: string): Promise<MenuOrderRecord[]> {
  let query = createBrowserSupabaseClient()
    .from("menu_orders")
    .select(orderColumns)
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "menu_order_items", ascending: true })
    .limit(ORDER_LIMIT);
  if (orderId) query = query.eq("id", orderId);

  let { data, error } = await query;
  if (error && (error.message ?? "").includes("name_fr")) {
    let fallback = createBrowserSupabaseClient()
      .from("menu_orders")
      .select(orderColumnsWithoutFrench)
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .order("sort_order", { referencedTable: "menu_order_items", ascending: true })
      .limit(ORDER_LIMIT);
    if (orderId) fallback = fallback.eq("id", orderId);
    const fallbackResult = await fallback;
    data = fallbackResult.data as typeof data;
    error = fallbackResult.error;
  }
  if (error) throwQueryError(error);
  return (data ?? []).map((row) =>
    toOrderRecord(
      row,
      row.menu_order_items.map((item) => ({
        id: item.id,
        productId: item.product_id,
        name: item.name,
        nameAr: item.name_ar,
        nameFr: "name_fr" in item ? item.name_fr : null,
        unitPriceCents: item.unit_price_cents,
        quantity: item.quantity,
        optionsSnapshot: item.options_snapshot,
        sortOrder: item.sort_order,
        imageUrl: null,
      })),
    ),
  );
}

/** Resolves with the server's decision. Throws when there was no clear answer. */
async function callPos<T>(method: "POST" | "PATCH", payload: unknown): Promise<T> {
  const body = JSON.stringify(payload);
  const response = await fetch("/api/pos/orders", {
    method,
    headers: { "content-type": "application/json" },
    body,
    // Lets the request finish if the cashier closes the page.
    keepalive: body.length < KEEPALIVE_LIMIT,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (response.status >= 500) throw new Error(`POS request failed: ${response.status}`);
  return (await response.json()) as T;
}

async function withRetry<T>(run: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

export function sendPosOrder(payload: PosOrderPayload): Promise<PosPlaceResult> {
  return withRetry(() => callPos<PosPlaceResult>("POST", payload));
}

export function sendPosStatus(payload: {
  businessId: string;
  orderId: string;
  from: OrderStatus;
  to: OrderStatus;
}): Promise<PosStatusResult> {
  return withRetry(() => callPos<PosStatusResult>("PATCH", payload));
}

/** `crypto.randomUUID` is missing on plain-http addresses such as a tablet on the local network. */
export function newOrderId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
