import type { OrderFulfillment, OrderStatus } from "@/lib/orders/schema";
import { parseTaxSnapshot } from "@/lib/orders/tax";
import type { Json } from "@/lib/supabase/database.types";
import type { MenuOrderItemRecord, MenuOrderRecord } from "@/modules/orders/queries";

export type OrderRow = {
  id: string;
  business_id: string;
  customer_user_id: string;
  public_code: string;
  fulfillment: string;
  status: string;
  payment_method: string;
  order_source?: string | null;
  table_id?: string | null;
  table_number: string | null;
  delivery_address_snapshot: Json | null;
  currency: string;
  subtotal_cents: number;
  delivery_fee_cents: number;
  discount_cents: number;
  tva_cents?: number | null;
  tax_cents?: number | null;
  tax_snapshot?: Json | null;
  coupon_code: string | null;
  total_cents: number;
  customer_note: string | null;
  customer_name: string | null;
  customer_email: string | null;
  created_at: string;
  businesses?:
    | { name: string; slug: string; logo_path: string | null }
    | { name: string; slug: string; logo_path: string | null }[]
    | null;
};

/** Maps a `menu_orders` row to the app record. Shared by the server and the POS browser client. */
export function toOrderRecord(order: OrderRow, items: MenuOrderItemRecord[]): MenuOrderRecord {
  const business = Array.isArray(order.businesses) ? order.businesses[0] : order.businesses;
  const fulfillment: OrderFulfillment =
    order.fulfillment === "delivery"
      ? "delivery"
      : order.fulfillment === "takeaway"
        ? "takeaway"
        : "dine_in";
  return {
    id: order.id,
    businessId: order.business_id,
    customerUserId: order.customer_user_id,
    publicCode: order.public_code,
    fulfillment,
    status: order.status as OrderStatus,
    paymentMethod: "cash",
    orderSource: order.order_source === "pos" ? "pos" : "online",
    tableId: order.table_id ?? null,
    tableNumber: order.table_number,
    deliveryAddressSnapshot: order.delivery_address_snapshot,
    currency: order.currency,
    subtotalCents: order.subtotal_cents,
    deliveryFeeCents: order.delivery_fee_cents,
    discountCents: order.discount_cents,
    tvaCents: order.tva_cents ?? 0,
    taxCents: order.tax_cents ?? 0,
    taxes: parseTaxSnapshot(order.tax_snapshot),
    couponCode: order.coupon_code,
    totalCents: order.total_cents,
    customerNote: order.customer_note,
    createdAt: order.created_at,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    businessName: business?.name ?? null,
    businessSlug: business?.slug ?? null,
    businessLogoPath: business?.logo_path ?? null,
    items,
  };
}
