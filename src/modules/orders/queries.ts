import "server-only";

import { getAuthenticatedUser } from "@/modules/auth";
import type { OrderFulfillment, OrderStatus, OrderingSettingsInput } from "@/lib/orders/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

export type OrderingSettingsRecord = OrderingSettingsInput;

export type CustomerAddressRecord = {
  id: string;
  label: string;
  line1: string;
  notes: string | null;
  isDefault: boolean;
};

export type MenuOrderItemRecord = {
  id: string;
  productId: string | null;
  name: string;
  nameAr: string | null;
  unitPriceCents: number;
  quantity: number;
  optionsSnapshot: Json;
  sortOrder: number;
};

export type MenuOrderRecord = {
  id: string;
  businessId: string;
  customerUserId: string;
  publicCode: string;
  fulfillment: OrderFulfillment;
  status: OrderStatus;
  paymentMethod: "cash";
  orderSource: "online" | "pos";
  tableNumber: string | null;
  deliveryAddressSnapshot: Json | null;
  currency: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  discountCents: number;
  couponCode: string | null;
  totalCents: number;
  customerNote: string | null;
  createdAt: string;
  customerName: string | null;
  customerEmail: string | null;
  businessName: string | null;
  businessSlug: string | null;
  businessLogoPath: string | null;
  items: MenuOrderItemRecord[];
};

export async function getOrderingSettings(businessId: string): Promise<OrderingSettingsRecord> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_ordering_settings")
    .select(
      "ordering_enabled, delivery_enabled, dine_in_enabled, delivery_fee_cents, free_delivery_min_cents",
    )
    .eq("business_id", businessId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return {
      orderingEnabled: false,
      deliveryEnabled: true,
      dineInEnabled: true,
      deliveryFeeCents: 0,
      freeDeliveryMinCents: null,
    };
  }

  return {
    orderingEnabled: data.ordering_enabled,
    deliveryEnabled: data.delivery_enabled,
    dineInEnabled: data.dine_in_enabled,
    deliveryFeeCents: data.delivery_fee_cents,
    freeDeliveryMinCents: data.free_delivery_min_cents,
  };
}

export async function listBusinessOrders(businessId: string, limit = 50): Promise<MenuOrderRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  const orders = data ?? [];
  const itemsByOrder = await loadItemsByOrder(orders.map((order) => order.id));
  return orders.map((order) => toOrderRecord(order, itemsByOrder.get(order.id) ?? []));
}

export async function getBusinessOrder(
  businessId: string,
  orderId: string,
): Promise<MenuOrderRecord | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
    )
    .eq("business_id", businessId)
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }

  const itemsByOrder = await loadItemsByOrder([data.id]);
  return toOrderRecord(data, itemsByOrder.get(data.id) ?? []);
}

export async function listCustomerOrders(limit = 40): Promise<MenuOrderRecord[]> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at, businesses(name, slug, logo_path)",
    )
    .eq("customer_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  const orders = data ?? [];
  const itemsByOrder = await loadItemsByOrder(orders.map((order) => order.id));
  return orders.map((order) => toOrderRecord(order, itemsByOrder.get(order.id) ?? []));
}

export async function listCustomerAddresses(): Promise<CustomerAddressRecord[]> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("customer_addresses")
    .select("id, label, line1, notes, is_default")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    label: row.label,
    line1: row.line1,
    notes: row.notes,
    isDefault: row.is_default,
  }));
}

async function loadItemsByOrder(orderIds: string[]): Promise<Map<string, MenuOrderItemRecord[]>> {
  const map = new Map<string, MenuOrderItemRecord[]>();
  if (orderIds.length === 0) {
    return map;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_order_items")
    .select("id, order_id, product_id, name, name_ar, unit_price_cents, quantity, options_snapshot, sort_order")
    .in("order_id", orderIds)
    .order("sort_order", { ascending: true });

  if (error) {
    throw error;
  }

  for (const row of data ?? []) {
    const list = map.get(row.order_id) ?? [];
    list.push({
      id: row.id,
      productId: row.product_id,
      name: row.name,
      nameAr: row.name_ar,
      unitPriceCents: row.unit_price_cents,
      quantity: row.quantity,
      optionsSnapshot: row.options_snapshot,
      sortOrder: row.sort_order,
    });
    map.set(row.order_id, list);
  }

  return map;
}

function toOrderRecord(
  order: {
    id: string;
    business_id: string;
    customer_user_id: string;
    public_code: string;
    fulfillment: string;
    status: string;
    payment_method: string;
    order_source?: string | null;
    table_number: string | null;
    delivery_address_snapshot: Json | null;
    currency: string;
    subtotal_cents: number;
    delivery_fee_cents: number;
    discount_cents: number;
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
  },
  items: MenuOrderItemRecord[],
): MenuOrderRecord {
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
    tableNumber: order.table_number,
    deliveryAddressSnapshot: order.delivery_address_snapshot,
    currency: order.currency,
    subtotalCents: order.subtotal_cents,
    deliveryFeeCents: order.delivery_fee_cents,
    discountCents: order.discount_cents,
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
