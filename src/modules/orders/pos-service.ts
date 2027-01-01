import "server-only";

import { createHash } from "node:crypto";

import { connection } from "next/server";
import { z } from "zod";

import { isBusinessRole } from "@/lib/businesses/access";
import { parseBusinessId } from "@/lib/businesses/ids";
import { canTransitionOrderStatus, parsePosFulfillment, type PosTable } from "@/lib/orders/pos";
import { pricePosOrder } from "@/lib/orders/pos-pricing";
import { toOrderRecord } from "@/lib/orders/record";
import {
  makeOrderPublicCode,
  orderStatuses,
  type OrderFulfillment,
  type OrderMessageCode,
  type OrderStatus,
  type PlaceOrderLineInput,
} from "@/lib/orders/schema";
import { taxSnapshotJson } from "@/lib/orders/tax";
import { throwQueryError } from "@/lib/supabase/query-error";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { TeamAction } from "@/lib/team/features";
import { getPublishedMenu } from "@/modules/menus/public-query";
import type { MenuOrderRecord } from "@/modules/orders/queries";
import { canAccessFeature, featureAccessFor, toPermissionKeys } from "@/modules/team/queries";

export type PosPlaceResult =
  | { ok: true; order: MenuOrderRecord }
  | { ok: false; message: OrderMessageCode };

export type PosStatusResult =
  | { ok: true; status: OrderStatus }
  | { ok: false; message: OrderMessageCode };

type PosSession = {
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
  userId: string;
  email: string | null;
};

const orderColumns =
  "id, business_id, customer_user_id, public_code, fulfillment, status, payment_method, order_source, table_id, table_number, delivery_address_snapshot, currency, subtotal_cents, delivery_fee_cents, discount_cents, tva_cents, tax_cents, tax_snapshot, coupon_code, total_cents, customer_note, customer_name, customer_email, created_at";

const UNIQUE_VIOLATION = "23505";

/**
 * Database errors carry a code. Without one the request never got an answer, so
 * the outcome is unknown: throw, and let the cashier retry the same order id.
 */
function throwIfUnanswered(error: { code?: string; message: string } | null) {
  if (error && !error.code) {
    throw new Error(`Supabase did not answer: ${error.message}`);
  }
}

/**
 * Signature-checked session. The token is verified locally, which saves a round trip;
 * membership and permissions are still read from the database on every call.
 */
async function posSession(): Promise<PosSession | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return null;
  return { supabase, userId, email: data.claims.email ?? null };
}

/** Same rules as `requireFeaturePermission(businessId, "pos", action)`, in one round trip. */
async function canUsePos(session: PosSession, businessId: string, action: TeamAction): Promise<boolean> {
  const [member, staff] = await Promise.all([
    session.supabase
      .from("business_members")
      .select("role")
      .eq("business_id", businessId)
      .eq("user_id", session.userId)
      .maybeSingle(),
    session.supabase
      .from("hr_employees")
      .select("id, team_roles(team_role_permissions(feature, action))")
      .eq("business_id", businessId)
      .eq("auth_user_id", session.userId)
      .maybeSingle(),
  ]);
  if (member.error) throwQueryError(member.error);
  if (staff.error) throwQueryError(staff.error);
  if (!member.data || !isBusinessRole(member.data.role)) return false;

  let staffPermissions: ReturnType<typeof toPermissionKeys> | null = null;
  if (staff.data) {
    const joined = staff.data.team_roles;
    const role = Array.isArray(joined) ? joined[0] : joined;
    staffPermissions = toPermissionKeys(role?.team_role_permissions);
  }
  const access = featureAccessFor(member.data.role, staffPermissions ? new Set(staffPermissions) : null);
  if (!canAccessFeature(access, "pos", action)) return false;
  const suspended = await session.supabase.from("businesses").select("suspended_at").eq("id", businessId).maybeSingle();
  if (suspended.error) throwQueryError(suspended.error);
  if (suspended.data?.suspended_at) return false;
  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  return (await loadBusinessEntitlement(businessId)).featurePos;
}

const lineSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable(),
  addonIds: z.array(z.string().uuid()).max(30),
  quantity: z.number().int().min(1).max(99),
  name: z.string().trim().min(1).max(200),
  unitPriceCents: z.number().int().min(0).max(2_000_000_000),
});

type ParsedOrder = {
  id: string;
  publicCode: string;
  businessId: string;
  slug: string;
  fulfillment: OrderFulfillment;
  tableId: string | null;
  customerNote: string | null;
  deliveryLine: string | null;
  lines: PlaceOrderLineInput[];
};

function trimmed(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseOrder(raw: unknown): { ok: true; data: ParsedOrder } | { ok: false; message: OrderMessageCode } {
  if (!raw || typeof raw !== "object") return { ok: false, message: "cart_invalid" };
  const source = raw as Record<string, unknown>;

  const id = parseBusinessId(source.id);
  const businessId = parseBusinessId(source.businessId);
  const slug = trimmed(source.slug).toLowerCase();
  if (!id || !businessId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    return { ok: false, message: "not_found" };
  }

  const fulfillment = parsePosFulfillment(source.fulfillment);
  if (!fulfillment) return { ok: false, message: "fulfillment_invalid" };

  const tableId = fulfillment === "dine_in" ? parseBusinessId(source.tableId) : null;
  if (fulfillment === "dine_in" && !tableId) return { ok: false, message: "table_required" };

  const deliveryLine = trimmed(source.deliveryLine);
  if (fulfillment === "delivery" && deliveryLine.length < 3) return { ok: false, message: "address_required" };

  const customerNote = trimmed(source.customerNote);
  if (customerNote.length > 500) return { ok: false, message: "cart_invalid" };

  if (!Array.isArray(source.lines) || source.lines.length === 0) return { ok: false, message: "cart_empty" };
  const lines = z.array(lineSchema).safeParse(source.lines);
  if (!lines.success) return { ok: false, message: "cart_invalid" };

  const publicCode = trimmed(source.publicCode);
  return {
    ok: true,
    data: {
      id,
      publicCode: /^[A-Z0-9]{6}$/.test(publicCode) ? publicCode : makeOrderPublicCode(),
      businessId,
      slug,
      fulfillment,
      tableId,
      customerNote: customerNote || null,
      deliveryLine: fulfillment === "delivery" ? deliveryLine : null,
      lines: lines.data,
    },
  };
}

/** Stable per order and position, so saving the same order twice cannot duplicate its items. */
function orderItemId(orderId: string, index: number): string {
  const hash = createHash("sha256").update(`${orderId}:${index}`).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

/**
 * Saves a cashier order. Safe to call again with the same `id`: after a dropped
 * connection the retry finds the saved order instead of creating a second one.
 */
export async function placePosOrder(raw: unknown): Promise<PosPlaceResult> {
  const session = await posSession();
  if (!session) return { ok: false, message: "auth_required" };

  const parsed = parseOrder(raw);
  if (!parsed.ok) return parsed;
  const input = parsed.data;
  const { supabase, userId } = session;

  const [allowed, menuResult, tableResult, profileResult] = await Promise.all([
    canUsePos(session, input.businessId, "create"),
    getPublishedMenu(input.slug),
    input.tableId
      ? supabase
          .from("restaurant_tables")
          .select("label, is_active")
          .eq("id", input.tableId)
          .eq("business_id", input.businessId)
          .maybeSingle()
      : null,
    supabase.from("profiles").select("full_name, email").eq("id", userId).maybeSingle(),
  ]);

  if (!allowed) return { ok: false, message: "forbidden" };
  const { loadBusinessEntitlement, hasPlanRoom } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(input.businessId);
  if (!plan.featurePos) return { ok: false, message: "forbidden" };
  if (!(await hasPlanRoom(input.businessId, "orders"))) return { ok: false, message: "plan_limit" };
  if (menuResult.status !== "ready" || menuResult.menu.businessId !== input.businessId) {
    return { ok: false, message: "ordering_disabled" };
  }
  if (tableResult) {
    throwIfUnanswered(tableResult.error);
    if (tableResult.error || !tableResult.data) return { ok: false, message: "table_required" };
    if (!tableResult.data.is_active) return { ok: false, message: "table_inactive" };
  }

  const menu = menuResult.menu;
  // Cashiers can place any fulfillment type regardless of public online toggles.
  const priced = pricePosOrder({
    categories: menu.categories,
    ordering: plan.featureTax ? menu.ordering : { ...menu.ordering, tvaEnabled: false, taxes: [] },
    fulfillment: input.fulfillment,
    lines: input.lines,
  });
  if (!priced) return { ok: false, message: "cart_invalid" };

  const profile = profileResult.data;
  const insertOrder = (publicCode: string) =>
    supabase
      .from("menu_orders")
      .insert({
        id: input.id,
        business_id: input.businessId,
        customer_user_id: userId,
        public_code: publicCode,
        fulfillment: input.fulfillment,
        status: "preparing",
        payment_method: "cash",
        order_source: "pos",
        table_id: input.tableId,
        table_number: tableResult?.data?.label ?? null,
        delivery_address_snapshot: input.deliveryLine
          ? { label: "POS", line1: input.deliveryLine, notes: null }
          : null,
        currency: menu.currency,
        subtotal_cents: priced.subtotalCents,
        delivery_fee_cents: priced.deliveryFeeCents,
        tva_cents: priced.tvaCents,
        tax_cents: priced.taxCents,
        tax_snapshot: priced.taxes.length > 0 ? taxSnapshotJson(priced.taxes) : null,
        discount_cents: 0,
        coupon_code: null,
        coupon_id: null,
        total_cents: priced.totalCents,
        customer_note: input.customerNote,
        customer_name: profile?.full_name?.slice(0, 120) || "Walk-in",
        customer_email: (profile?.email ?? session.email)?.slice(0, 320) ?? null,
      })
      .select(orderColumns)
      .maybeSingle();

  let publicCode = input.publicCode;
  let saved: Awaited<ReturnType<typeof insertOrder>>["data"] = null;

  for (let attempt = 0; attempt < 5 && !saved; attempt += 1) {
    const inserted = await insertOrder(publicCode);
    throwIfUnanswered(inserted.error);
    if (inserted.data) {
      saved = inserted.data;
    } else if (inserted.error?.code !== UNIQUE_VIOLATION) {
      console.error("placePosOrder insert failed", inserted.error);
      return { ok: false, message: "save_failed" };
    } else if (inserted.error.message.includes("public_code")) {
      publicCode = makeOrderPublicCode();
    } else {
      // This id is already stored: an earlier attempt got through.
      const existing = await supabase
        .from("menu_orders")
        .select(orderColumns)
        .eq("id", input.id)
        .eq("business_id", input.businessId)
        .eq("customer_user_id", userId)
        .eq("order_source", "pos")
        .neq("status", "cancelled")
        .maybeSingle();
      throwIfUnanswered(existing.error);
      if (!existing.data) return { ok: false, message: "save_failed" };
      saved = existing.data;
    }
  }
  if (!saved) return { ok: false, message: "save_failed" };

  const itemRows = priced.lines.map((line, index) => ({
    id: orderItemId(input.id, index),
    order_id: input.id,
    product_id: line.productId,
    name: line.name,
    name_ar: line.nameAr,
    name_fr: line.nameFr,
    unit_price_cents: line.unitPriceCents,
    quantity: line.quantity,
    options_snapshot: line.optionsSnapshot,
    sort_order: index,
  }));
  const insertedItems = await supabase.from("menu_order_items").insert(itemRows);
  const itemsError = (insertedItems.error?.message ?? "").includes("name_fr")
    ? (await supabase.from("menu_order_items").insert(itemRows.map(({ name_fr: _nameFr, ...row }) => row))).error
    : insertedItems.error;
  throwIfUnanswered(itemsError);
  if (itemsError && itemsError.code !== UNIQUE_VIOLATION) {
    console.error("placePosOrder items insert failed", itemsError);
    // Members cannot delete orders, so an order without items is cancelled instead.
    await supabase
      .from("menu_orders")
      .update({ status: "cancelled" })
      .eq("id", input.id)
      .eq("business_id", input.businessId);
    return { ok: false, message: "save_failed" };
  }

  return {
    ok: true,
    order: toOrderRecord(
      saved,
      itemRows.map((item) => ({
        id: item.id,
        productId: item.product_id,
        name: item.name,
        nameAr: item.name_ar,
        nameFr: item.name_fr ?? null,
        unitPriceCents: item.unit_price_cents,
        quantity: item.quantity,
        optionsSnapshot: item.options_snapshot,
        sortOrder: item.sort_order,
        imageUrl: null,
      })),
    ),
  };
}

const statusSchema = z.object({ from: z.enum(orderStatuses), to: z.enum(orderStatuses) });

/** Moves an order one workflow step. Repeating a step that already happened succeeds. */
export async function setPosOrderStatus(raw: unknown): Promise<PosStatusResult> {
  const session = await posSession();
  if (!session) return { ok: false, message: "auth_required" };

  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const businessId = parseBusinessId(source.businessId);
  const orderId = parseBusinessId(source.orderId);
  if (!businessId || !orderId) return { ok: false, message: "not_found" };
  const step = statusSchema.safeParse(source);
  if (!step.success || !canTransitionOrderStatus(step.data.from, step.data.to)) {
    return { ok: false, message: "status_conflict" };
  }
  const { from, to } = step.data;

  if (!(await canUsePos(session, businessId, "edit"))) return { ok: false, message: "forbidden" };

  const { supabase } = session;
  const updated = await supabase
    .from("menu_orders")
    .update({ status: to })
    .eq("id", orderId)
    .eq("business_id", businessId)
    .eq("status", from)
    .select("id")
    .maybeSingle();
  throwIfUnanswered(updated.error);
  if (updated.error) {
    console.error("setPosOrderStatus update failed", updated.error);
    return { ok: false, message: "save_failed" };
  }

  if (!updated.data) {
    const current = await supabase
      .from("menu_orders")
      .select("status")
      .eq("id", orderId)
      .eq("business_id", businessId)
      .maybeSingle();
    throwIfUnanswered(current.error);
    if (!current.data) return { ok: false, message: "not_found" };
    if (current.data.status !== to) return { ok: false, message: "status_conflict" };
  }

  // Both functions apply points once per order, so a retry cannot double them.
  if (to === "completed" || to === "cancelled") {
    const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
    if ((await loadBusinessEntitlement(businessId)).featureLoyalty) {
      const { error } = await supabase.rpc(
        to === "completed" ? "award_order_loyalty_points" : "refund_order_loyalty_points",
        { target_order_id: orderId },
      );
      if (error) console.error("POS loyalty update failed", error.message);
    }
  }

  return { ok: true, status: to };
}

/** Active tables for the cashier. Occupancy is derived in the browser from the live orders. */
export async function listPosTables(businessId: string): Promise<PosTable[]> {
  // The Supabase client reads the clock to check the session, which must not happen
  // while prerendering. Other queries get this from `getAuthenticatedUser()`.
  await connection();
  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  if (!(await loadBusinessEntitlement(businessId)).featurePos) return [];
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("restaurant_tables")
    .select("id, area_id, label, seats, sort_order, restaurant_floor_areas(name, sort_order)")
    .eq("business_id", businessId)
    .eq("is_active", true);
  if (error || !data) return [];

  return data
    .map((row) => {
      const joined = row.restaurant_floor_areas;
      const area = Array.isArray(joined) ? joined[0] : joined;
      return {
        table: {
          id: row.id,
          areaId: row.area_id,
          areaName: area?.name ?? "Main",
          label: row.label,
          seats: row.seats,
        },
        areaSort: area?.sort_order ?? 0,
        sort: row.sort_order,
      };
    })
    .sort(
      (a, b) =>
        a.areaSort - b.areaSort
        || a.table.areaName.localeCompare(b.table.areaName)
        || a.sort - b.sort
        || a.table.label.localeCompare(b.table.label),
    )
    .map((entry) => entry.table);
}
