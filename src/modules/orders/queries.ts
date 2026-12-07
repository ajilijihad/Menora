import "server-only";

import { getPublicEnv } from "@/lib/env/public";
import { menuImageUrl } from "@/lib/menus/media";
import { parsePointsEarnMode } from "@/lib/orders/loyalty";
import {
  defaultTvaRatePercent,
  parseTaxSnapshot,
  parseTvaRatePercent,
  type AppliedTax,
} from "@/lib/orders/tax";
import type { OrderFulfillment, OrderStatus, OrderingSettingsInput } from "@/lib/orders/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { getAuthenticatedUser } from "@/modules/auth";

export type OrderingSettingsRecord = OrderingSettingsInput;

export type PublicOrderingTable = {
  id: string;
  label: string;
  seats: number;
  areaId: string;
  areaName: string;
  areaSortOrder: number;
  occupied: boolean;
};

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
  imageUrl: string | null;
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
  tvaCents: number;
  taxCents: number;
  taxes: AppliedTax[];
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
      "ordering_enabled, delivery_enabled, dine_in_enabled, reservation_enabled, reservation_max_duration_minutes, delivery_fee_cents, free_delivery_min_cents, delivery_eta_minutes, show_ratings, points_enabled, points_earn_mode, points_per_currency, points_earn_per_currency, tva_enabled, tva_rate_percent, prices_include_tva",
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
      reservationEnabled: false,
      reservationMaxDurationMinutes: 180,
      deliveryFeeCents: 0,
      freeDeliveryMinCents: null,
      deliveryEtaMinutes: null,
      showRatings: true,
      pointsEnabled: false,
      pointsEarnMode: "order_total",
      pointsPerCurrency: 10,
      pointsEarnPerCurrency: 1,
      tvaEnabled: false,
      tvaRatePercent: defaultTvaRatePercent,
      pricesIncludeTva: false,
    };
  }

  return {
    orderingEnabled: data.ordering_enabled,
    deliveryEnabled: data.delivery_enabled,
    dineInEnabled: data.dine_in_enabled,
    reservationEnabled: data.reservation_enabled,
    reservationMaxDurationMinutes: data.reservation_max_duration_minutes,
    deliveryFeeCents: data.delivery_fee_cents,
    freeDeliveryMinCents: data.free_delivery_min_cents,
    deliveryEtaMinutes: data.delivery_eta_minutes,
    showRatings: data.show_ratings !== false,
    pointsEnabled: data.points_enabled === true,
    pointsEarnMode: parsePointsEarnMode(data.points_earn_mode),
    pointsPerCurrency: data.points_per_currency,
    pointsEarnPerCurrency: data.points_earn_per_currency,
    tvaEnabled: data.tva_enabled === true,
    tvaRatePercent: parseTvaRatePercent(data.tva_rate_percent),
    pricesIncludeTva: data.prices_include_tva === true,
  };
}

export async function listBusinessOrders(businessId: string, limit = 50): Promise<MenuOrderRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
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

export async function listBusinessOrdersPaginated(
  businessId: string,
  options: { page?: number; pageSize?: number; codeQuery?: string | null } = {},
): Promise<{
  orders: MenuOrderRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const pageSize = Math.min(50, Math.max(1, Math.round(options.pageSize ?? 10)));
  const requestedPage = Math.max(1, Math.round(options.page ?? 1));
  const codeQuery = normalizeOrderCodeQuery(options.codeQuery);
  const supabase = await createServerSupabaseClient();

  let countQuery = supabase
    .from("menu_orders")
    .select("id", { count: "exact", head: true })
    .eq("business_id", businessId);
  if (codeQuery) {
    countQuery = countQuery.ilike("public_code", `%${codeQuery}%`);
  }

  const countResult = await countQuery;

  if (countResult.error) {
    throw countResult.error;
  }

  const total = countResult.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const page = Math.min(requestedPage, totalPages);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  if (total === 0) {
    return { orders: [], total: 0, page: 1, pageSize, totalPages: 1 };
  }

  let listQuery = supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .range(from, to);
  if (codeQuery) {
    listQuery = listQuery.ilike("public_code", `%${codeQuery}%`);
  }

  const { data, error } = await listQuery;

  if (error) {
    throw error;
  }

  const orders = data ?? [];
  const itemsByOrder = await loadItemsByOrder(orders.map((order) => order.id));
  return {
    orders: orders.map((order) => toOrderRecord(order, itemsByOrder.get(order.id) ?? [])),
    total,
    page,
    pageSize,
    totalPages,
  };
}

function normalizeOrderCodeQuery(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/^#+/, "").toUpperCase();
  if (!cleaned) return null;
  // Keep the pattern safe for PostgREST ilike (no wildcards from user input).
  const safe = cleaned.replace(/[%_,]/g, "").slice(0, 32);
  return safe || null;
}

export async function getBusinessOrder(
  businessId: string,
  orderId: string,
): Promise<MenuOrderRecord | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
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

export type ActiveCustomerOrder = {
  id: string;
  publicCode: string;
  status: OrderStatus;
  fulfillment: OrderFulfillment;
};

const activeOrderStatuses: OrderStatus[] = ["pending", "accepted", "preparing", "ready"];

export async function listActiveCustomerOrdersForBusiness(
  businessId: string,
): Promise<ActiveCustomerOrder[]> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select("id, public_code, status, fulfillment")
    .eq("customer_user_id", user.id)
    .eq("business_id", businessId)
    .in("status", activeOrderStatuses)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    publicCode: row.public_code,
    status: row.status as OrderStatus,
    fulfillment: row.fulfillment as OrderFulfillment,
  }));
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getOwnedOrderForReorder(
  orderId: string,
  businessId: string,
): Promise<MenuOrderRecord | null> {
  if (!uuidPattern.test(orderId)) {
    return null;
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at",
    )
    .eq("id", orderId)
    .eq("business_id", businessId)
    .eq("customer_user_id", user.id)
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
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at, businesses(name, slug, logo_path)",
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

export async function getCustomerOrder(orderId: string): Promise<MenuOrderRecord | null> {
  if (!uuidPattern.test(orderId)) {
    return null;
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_orders")
    .select(
      "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at, businesses(name, slug, logo_path)",
    )
    .eq("id", orderId)
    .eq("customer_user_id", user.id)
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

async function loadProductImageUrls(productIds: string[]): Promise<Map<string, string>> {
  const imageByProduct = new Map<string, string>();
  if (productIds.length === 0) {
    return imageByProduct;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("product_id, image_path, sort_order")
    .in("product_id", productIds)
    .order("sort_order", { ascending: true });

  if (error) {
    throw error;
  }

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  for (const row of data ?? []) {
    if (imageByProduct.has(row.product_id)) {
      continue;
    }
    const url = menuImageUrl(supabaseUrl, row.image_path);
    if (url) {
      imageByProduct.set(row.product_id, url);
    }
  }

  return imageByProduct;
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

  const rows = data ?? [];
  const productIds = [
    ...new Set(
      rows
        .map((row) => row.product_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  ];
  const imageByProduct = await loadProductImageUrls(productIds);

  for (const row of rows) {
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
      imageUrl: row.product_id ? imageByProduct.get(row.product_id) ?? null : null,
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

export async function listPublishedOrderingTables(
  businessId: string,
): Promise<PublicOrderingTable[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("published_ordering_tables", {
    target_business_id: businessId,
  });
  if (!error && data) {
    return data.map((row) => ({
      id: row.id,
      label: row.label,
      seats: row.seats,
      areaId: row.area_id,
      areaName: row.area_name,
      areaSortOrder: row.area_sort_order,
      occupied: Boolean(row.occupied),
    }));
  }

  // Fallback when the RPC migration is not applied yet (or RPC errors).
  return listOrderingTablesViaAdmin(businessId);
}

async function listOrderingTablesViaAdmin(businessId: string): Promise<PublicOrderingTable[]> {
  try {
    const { createAdminSupabaseClient } = await import("@/lib/supabase/admin");
    const admin = createAdminSupabaseClient();

    const business = await admin
      .from("businesses")
      .select("id, status, is_published")
      .eq("id", businessId)
      .maybeSingle();
    if (business.error || !business.data) return [];
    if (business.data.status !== "active" || !business.data.is_published) return [];

    const { data, error } = await admin
      .from("restaurant_tables")
      .select(
        "id, label, seats, area_id, sort_order, restaurant_floor_areas(name, sort_order)",
      )
      .eq("business_id", businessId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("label", { ascending: true });
    if (error || !data) {
      // Older schemas may lack area joins; retry a minimal select.
      const plain = await admin
        .from("restaurant_tables")
        .select("id, label, seats, sort_order")
        .eq("business_id", businessId)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("label", { ascending: true });
      if (plain.error || !plain.data) return [];

      const openOrdersPlain = await admin
        .from("menu_orders")
        .select("table_id")
        .eq("business_id", businessId)
        .not("table_id", "is", null)
        .in("status", ["pending", "accepted", "preparing", "ready"]);
      const occupiedPlain = new Set<string>();
      for (const row of openOrdersPlain.data ?? []) {
        if (row.table_id) occupiedPlain.add(row.table_id);
      }

      return plain.data.map((row) => ({
        id: row.id,
        label: row.label,
        seats: row.seats,
        areaId: businessId,
        areaName: "Main",
        areaSortOrder: 0,
        occupied: occupiedPlain.has(row.id),
      }));
    }

    const openOrders = await admin
      .from("menu_orders")
      .select("table_id")
      .eq("business_id", businessId)
      .not("table_id", "is", null)
      .in("status", ["pending", "accepted", "preparing", "ready"]);
    const occupied = new Set<string>();
    for (const row of openOrders.data ?? []) {
      if (row.table_id) occupied.add(row.table_id);
    }

    const mapped = data.map((row) => {
      const areaJoin = row.restaurant_floor_areas;
      const area = Array.isArray(areaJoin) ? areaJoin[0] : areaJoin;
      return {
        id: row.id,
        label: row.label,
        seats: row.seats,
        areaId: row.area_id,
        areaName: area?.name ?? "Main",
        areaSortOrder: area?.sort_order ?? 0,
        occupied: occupied.has(row.id),
      };
    });

    mapped.sort((a, b) => {
      if (a.areaSortOrder !== b.areaSortOrder) return a.areaSortOrder - b.areaSortOrder;
      if (a.areaName !== b.areaName) return a.areaName.localeCompare(b.areaName);
      return a.label.localeCompare(b.label);
    });

    return mapped;
  } catch {
    return [];
  }
}
