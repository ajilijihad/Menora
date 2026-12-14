"use server";

import { revalidatePath } from "next/cache";

import { parseBusinessId } from "@/lib/businesses/ids";

import { chargedUnitMinor, sumActiveTaxes, sumLineTva, taxSnapshotJson } from "@/lib/orders/tax";
import { canTransitionOrderStatus, nextStatusForWorkflow, parsePosFulfillment } from "@/lib/orders/pos";
import {
  deliveryFeeForSubtotal,
  makeOrderPublicCode,
  type OrderMessageCode,
  type OrderStatus,
  type PlaceOrderLineInput,
} from "@/lib/orders/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { getPublishedMenu } from "@/modules/menus/public-query";
import {
  awardOrderLoyaltyPoints,
  refundOrderLoyaltyPoints,
} from "@/modules/orders/loyalty";
import { getBusinessOrder, listBusinessOrders, type MenuOrderRecord } from "@/modules/orders/queries";
import { z } from "zod";

export type PosActionResult =
  | { ok: true; orderId: string; publicCode: string }
  | { ok: false; message: OrderMessageCode };

export type AdvanceStatusResult =
  | { ok: true; order: MenuOrderRecord }
  | { ok: false; message: OrderMessageCode };

const placeLineSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable(),
  addonIds: z.array(z.string().uuid()).max(30),
  quantity: z.number().int().min(1).max(99),
  name: z.string().trim().min(1).max(200),
  unitPriceCents: z.number().int().min(0).max(2_000_000_000),
});

function parsePosPayload(raw: unknown):
  | {
      ok: true;
      data: {
        businessId: string;
        slug: string;
        fulfillment: "delivery" | "dine_in" | "takeaway";
        tableId: string | null;
        tableNumber: string | null;
        customerNote: string | null;
        deliveryLine: string | null;
        lines: PlaceOrderLineInput[];
      };
    }
  | { ok: false; message: OrderMessageCode } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "cart_invalid" };
  }
  const source = raw as Record<string, unknown>;
  const businessId = parseBusinessId(source.businessId);
  const slug = typeof source.slug === "string" ? source.slug.trim().toLowerCase() : "";
  if (!businessId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    return { ok: false, message: "not_found" };
  }
  const fulfillment = parsePosFulfillment(source.fulfillment);
  if (!fulfillment) {
    return { ok: false, message: "fulfillment_invalid" };
  }
  const tableId = fulfillment === "dine_in" ? parseBusinessId(source.tableId) : null;
  const tableNumber = typeof source.tableNumber === "string" ? source.tableNumber.trim() : "";
  const customerNote = typeof source.customerNote === "string" ? source.customerNote.trim() : "";
  const deliveryLine = typeof source.deliveryLine === "string" ? source.deliveryLine.trim() : "";

  if (fulfillment === "dine_in" && !tableId) {
    return { ok: false, message: "table_required" };
  }
  if (fulfillment === "delivery" && deliveryLine.length < 3) {
    return { ok: false, message: "address_required" };
  }
  if (customerNote.length > 500) {
    return { ok: false, message: "cart_invalid" };
  }
  if (!Array.isArray(source.lines) || source.lines.length === 0) {
    return { ok: false, message: "cart_empty" };
  }

  const lines: PlaceOrderLineInput[] = [];
  for (const entry of source.lines) {
    const parsed = placeLineSchema.safeParse(entry);
    if (!parsed.success) {
      return { ok: false, message: "cart_invalid" };
    }
    lines.push({
      productId: parsed.data.productId,
      variantId: parsed.data.variantId,
      addonIds: parsed.data.addonIds,
      quantity: parsed.data.quantity,
      name: parsed.data.name,
      unitPriceCents: parsed.data.unitPriceCents,
    });
  }

  return {
    ok: true,
    data: {
      businessId,
      slug,
      fulfillment,
      tableId: fulfillment === "dine_in" ? tableId : null,
      tableNumber: fulfillment === "dine_in" ? (tableNumber.length > 0 ? tableNumber.slice(0, 20) : null) : null,
      customerNote: customerNote.length > 0 ? customerNote : null,
      deliveryLine: fulfillment === "delivery" ? deliveryLine : null,
      lines,
    },
  };
}

export async function placePosOrderAction(payload: unknown): Promise<PosActionResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, message: "auth_required" };
  }

  const parsed = parsePosPayload(payload);
  if (!parsed.ok) {
    return parsed;
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(parsed.data.businessId, "pos", "create");
  if (!gate.ok) {
    return { ok: false, message: "forbidden" };
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const menuResult = await getPublishedMenu(parsed.data.slug);
  if (menuResult.status !== "ready" || menuResult.menu.businessId !== parsed.data.businessId) {
    return { ok: false, message: "ordering_disabled" };
  }

  // Cashiers can place any fulfillment type regardless of public online toggles.
  const ordering = menuResult.menu.ordering;

  let resolvedTableNumber = parsed.data.tableNumber;
  if (parsed.data.fulfillment === "dine_in" && parsed.data.tableId) {
    const tableResult = await supabase
      .from("restaurant_tables")
      .select("id, label, is_active")
      .eq("id", parsed.data.tableId)
      .eq("business_id", parsed.data.businessId)
      .maybeSingle();
    if (tableResult.error || !tableResult.data) {
      return { ok: false, message: "table_required" };
    }
    if (!tableResult.data.is_active) {
      return { ok: false, message: "table_inactive" };
    }
    resolvedTableNumber = tableResult.data.label;
  }

  const pricedLines: Array<{
    productId: string;
    name: string;
    nameAr: string | null;
    unitPriceCents: number;
    grossUnitPriceCents: number;
    quantity: number;
    optionsSnapshot: Json;
  }> = [];

  for (const line of parsed.data.lines) {
    const product = menuResult.menu.categories
      .flatMap((category) => category.products)
      .find((entry) => entry.id === line.productId);
    if (!product || product.unavailable) {
      return { ok: false, message: "cart_invalid" };
    }

    const variant = line.variantId
      ? product.variants.find((option) => option.id === line.variantId) ?? null
      : null;
    if (line.variantId && !variant) {
      return { ok: false, message: "cart_invalid" };
    }
    if (!line.variantId && product.variants.length > 0) {
      return { ok: false, message: "cart_invalid" };
    }

    const addons = product.addons.filter((option) => line.addonIds.includes(option.id));
    if (addons.length !== line.addonIds.length) {
      return { ok: false, message: "cart_invalid" };
    }

    const grossUnitPriceCents =
      (variant ? variant.priceMinor : product.priceMinor)
      + addons.reduce((sum, option) => sum + option.priceMinor, 0);
    const unitPriceCents = chargedUnitMinor(
      grossUnitPriceCents,
      ordering.pricesIncludeTva,
      ordering.tvaEnabled,
      ordering.tvaRatePercent,
    );

    pricedLines.push({
      productId: product.id,
      name: line.name.slice(0, 200),
      nameAr: product.nameAr,
      unitPriceCents,
      grossUnitPriceCents,
      quantity: line.quantity,
      optionsSnapshot: {
        variantId: variant?.id ?? null,
        variantName: variant?.name ?? null,
        addons: addons.map((option) => ({ id: option.id, name: option.name, priceMinor: option.priceMinor })),
      },
    });
  }

  const grossSubtotalCents = pricedLines.reduce(
    (sum, line) => sum + line.grossUnitPriceCents * line.quantity,
    0,
  );
  const subtotalCents = pricedLines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const deliveryFeeCents =
    parsed.data.fulfillment === "delivery"
      ? deliveryFeeForSubtotal(grossSubtotalCents, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;
  const tvaCents = sumLineTva(
    pricedLines.map((line) => ({
      priceCents: line.grossUnitPriceCents,
      quantity: line.quantity,
    })),
    ordering.tvaRatePercent,
    ordering.tvaEnabled,
    ordering.pricesIncludeTva,
  );
  const appliedTaxes = ordering.taxes.map((tax) => ({
    id: tax.id,
    name: tax.name,
    amountCents: tax.amountCents,
  }));
  const taxCents = sumActiveTaxes(appliedTaxes);
  const totalCents = subtotalCents + deliveryFeeCents + tvaCents + taxCents;

  const deliverySnapshot: Json | null =
    parsed.data.fulfillment === "delivery"
      ? { label: "POS", line1: parsed.data.deliveryLine, notes: null }
      : null;

  const profile = await getOwnProfile();
  let publicCode = makeOrderPublicCode();
  let orderId: string | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inserted = await supabase
      .from("menu_orders")
      .insert({
        business_id: menuResult.menu.businessId,
        customer_user_id: user.id,
        public_code: publicCode,
        fulfillment: parsed.data.fulfillment,
        status: "preparing",
        payment_method: "cash",
        order_source: "pos",
        table_id: parsed.data.tableId,
        table_number: resolvedTableNumber,
        delivery_address_snapshot: deliverySnapshot,
        currency: menuResult.menu.currency,
        subtotal_cents: subtotalCents,
        delivery_fee_cents: deliveryFeeCents,
        tva_cents: tvaCents,
        tax_cents: taxCents,
        tax_snapshot: appliedTaxes.length > 0 ? taxSnapshotJson(appliedTaxes) : null,
        discount_cents: 0,
        coupon_code: null,
        coupon_id: null,
        total_cents: totalCents,
        customer_note: parsed.data.customerNote,
        customer_name: profile?.full_name?.slice(0, 120) ?? "Walk-in",
        customer_email: profile?.email?.slice(0, 320) ?? user.email?.slice(0, 320) ?? null,
      })
      .select("id")
      .maybeSingle();

    if (!inserted.error && inserted.data?.id) {
      orderId = inserted.data.id;
      break;
    }
    if (inserted.error?.code === "23505") {
      publicCode = makeOrderPublicCode();
      continue;
    }
    console.error("placePosOrderAction insert failed", inserted.error);
    return { ok: false, message: "save_failed" };
  }

  if (!orderId) {
    return { ok: false, message: "save_failed" };
  }

  const { error: itemsError } = await supabase.from("menu_order_items").insert(
    pricedLines.map((line, index) => ({
      order_id: orderId!,
      product_id: line.productId,
      name: line.name,
      name_ar: line.nameAr,
      unit_price_cents: line.unitPriceCents,
      quantity: line.quantity,
      options_snapshot: line.optionsSnapshot,
      sort_order: index,
    })),
  );

  if (itemsError) {
    console.error("placePosOrderAction items insert failed", itemsError);
    await supabase.from("menu_orders").delete().eq("id", orderId);
    return { ok: false, message: "save_failed" };
  }

  revalidatePath(`/en/dashboard/businesses/${business.id}/orders`);
  revalidatePath(`/ar/dashboard/businesses/${business.id}/orders`);
  revalidatePath(`/en/dashboard/businesses/${business.id}/pos`);
  revalidatePath(`/ar/dashboard/businesses/${business.id}/pos`);
  return { ok: true, orderId, publicCode };
}

export async function advancePosOrderStatusAction(input: {
  businessId: string;
  orderId: string;
  toStatus?: OrderStatus;
}): Promise<AdvanceStatusResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, message: "auth_required" };
  }

  const businessId = parseBusinessId(input.businessId);
  const orderId = parseBusinessId(input.orderId);
  if (!businessId || !orderId) {
    return { ok: false, message: "not_found" };
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "pos", "edit");
  if (!gate.ok) {
    return { ok: false, message: "forbidden" };
  }
  const business = gate.business;

  const supabase = await createServerSupabaseClient();
  const current = await supabase
    .from("menu_orders")
    .select("status")
    .eq("id", orderId)
    .eq("business_id", businessId)
    .maybeSingle();

  const fromStatus = current.data?.status as OrderStatus | undefined;
  if (!fromStatus) {
    return { ok: false, message: "not_found" };
  }

  const toStatus = input.toStatus ?? nextStatusForWorkflow(fromStatus);
  if (!toStatus || !canTransitionOrderStatus(fromStatus, toStatus)) {
    return { ok: false, message: "status_conflict" };
  }

  const { error } = await supabase
    .from("menu_orders")
    .update({ status: toStatus })
    .eq("id", orderId)
    .eq("business_id", businessId)
    .eq("status", fromStatus);

  if (error) {
    return { ok: false, message: "save_failed" };
  }

  if (toStatus === "completed") {
    await awardOrderLoyaltyPoints(orderId);
  }
  if (toStatus === "cancelled") {
    await refundOrderLoyaltyPoints(orderId);
  }

  const order = await getBusinessOrder(businessId, orderId);
  if (!order) {
    return { ok: false, message: "not_found" };
  }

  revalidatePath(`/en/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/en/account`);
  revalidatePath(`/ar/account`);
  return { ok: true, order };
}

export async function refreshPosOrdersAction(businessIdRaw: string): Promise<MenuOrderRecord[]> {
  const businessId = parseBusinessId(businessIdRaw);
  if (!businessId) {
    return [];
  }
  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "pos", "view");
  if (!gate.ok) {
    return [];
  }
  return listBusinessOrders(businessId, 120);
}
