"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { getPublishedMenu } from "@/modules/menus/public-query";
import {
  earnPointsFromOrderTotal,
  earnPointsFromProducts,
  maxRedeemablePoints,
  pointsToDiscountCents,
} from "@/lib/orders/loyalty";
import {
  deliveryFeeForSubtotal,
  makeOrderPublicCode,
  parseCustomerAddressForm,
  parseLoyaltySettingsForm,
  parseOrderingSettingsForm,
  parsePlaceOrderPayload,
  parseProductPointsForm,
  type OrderMessageCode,
} from "@/lib/orders/schema";
import { isCustomerAccount } from "@/lib/auth/account-kind";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getVerifiedUser, getOwnProfile } from "@/modules/auth";
import { chargedUnitMinor, sumActiveTaxes, sumLineTva, taxSnapshotJson } from "@/lib/orders/tax";
import { businessCurrency } from "@/modules/menus/queries";
import {
  getCustomerLoyaltyBalance,
  redeemLoyaltyPoints,
} from "@/modules/orders/loyalty";
import {
  getOrderingSettings,
  listPublishedOrderingTables,
  type PublicOrderingTable,
} from "@/modules/orders/queries";
import { readFormLists } from "@/lib/menus/schema";
import type { Database, Json } from "@/lib/supabase/database.types";

type MenuOrderInsert = Database["public"]["Tables"]["menu_orders"]["Insert"];

function ordersPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/orders`;
  return notice ? `${base}?notice=${notice}` : base;
}

function loyaltyPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/loyalty`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function saveOrderingSettingsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "orders", "edit");
  if (!gate.ok) {
    redirect(ordersPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency) ?? 2;
  const parsed = parseOrderingSettingsForm(readFormLists(formData), exponent);
  if (!parsed.ok) {
    redirect(ordersPath(locale, businessId, parsed.message));
  }

  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(businessId);
  const orderingEnabled = plan.featureOrdering && parsed.data.orderingEnabled;
  const deliveryEnabled = orderingEnabled && parsed.data.deliveryEnabled;
  const dineInEnabled = plan.featureTables && parsed.data.dineInEnabled;

  const current = await getOrderingSettings(businessId);
  const supabase = await createServerSupabaseClient();
  const payload = {
    business_id: businessId,
    ordering_enabled: orderingEnabled,
    delivery_enabled: deliveryEnabled,
    dine_in_enabled: dineInEnabled,
    reservation_enabled: current.reservationEnabled,
    reservation_max_duration_minutes: current.reservationMaxDurationMinutes,
    delivery_fee_cents: parsed.data.deliveryFeeCents,
    free_delivery_min_cents: parsed.data.freeDeliveryMinCents,
    delivery_eta_minutes: parsed.data.deliveryEtaMinutes,
    show_ratings: current.showRatings,
    points_enabled: current.pointsEnabled,
    points_earn_mode: current.pointsEarnMode,
    points_per_currency: current.pointsPerCurrency,
    points_earn_per_currency: current.pointsEarnPerCurrency,
    tva_enabled: current.tvaEnabled,
    tva_rate_percent: current.tvaRatePercent,
    prices_include_tva: current.pricesIncludeTva,
  };

  const updated = await supabase
    .from("business_ordering_settings")
    .update({
      ordering_enabled: orderingEnabled,
      delivery_enabled: deliveryEnabled,
      dine_in_enabled: dineInEnabled,
      delivery_fee_cents: payload.delivery_fee_cents,
      free_delivery_min_cents: payload.free_delivery_min_cents,
      delivery_eta_minutes: payload.delivery_eta_minutes,
    })
    .eq("business_id", businessId)
    .select("business_id");

  if (updated.error) {
    redirect(ordersPath(locale, businessId, "save_failed"));
  }

  if (!updated.data?.length) {
    const inserted = await supabase.from("business_ordering_settings").insert(payload).select("business_id");
    if (inserted.error || !inserted.data?.length) {
      redirect(ordersPath(locale, businessId, "save_failed"));
    }
  }

  refreshPublicMenu(business.slug);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/${locale}/menu/${business.slug}`);
  redirect(ordersPath(locale, businessId, "saved"));
}

export async function saveLoyaltySettingsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "loyalty", "edit");
  if (!gate.ok) {
    redirect(loyaltyPath(locale, businessId, "forbidden"));
  }
  const business = gate.business;

  const source = readFormLists(formData);
  const parsed = parseLoyaltySettingsForm(source);
  if (!parsed.ok) {
    redirect(loyaltyPath(locale, businessId, parsed.message));
  }

  const productIds = String(formData.get("productIds") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => parseBusinessId(id))
    .filter((id): id is string => Boolean(id));

  const productPoints = parseProductPointsForm(source, productIds);
  if (!productPoints.ok) {
    redirect(loyaltyPath(locale, businessId, productPoints.message));
  }

  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(businessId);
  const current = await getOrderingSettings(businessId);
  const supabase = await createServerSupabaseClient();
  const payload = {
    business_id: businessId,
    ordering_enabled: current.orderingEnabled,
    delivery_enabled: current.deliveryEnabled,
    dine_in_enabled: current.dineInEnabled,
    reservation_enabled: current.reservationEnabled,
    reservation_max_duration_minutes: current.reservationMaxDurationMinutes,
    delivery_fee_cents: current.deliveryFeeCents,
    free_delivery_min_cents: current.freeDeliveryMinCents,
    delivery_eta_minutes: current.deliveryEtaMinutes,
    show_ratings: current.showRatings,
    points_enabled: plan.featureLoyalty && parsed.data.pointsEnabled,
    points_earn_mode: parsed.data.pointsEarnMode,
    points_per_currency: parsed.data.pointsPerCurrency,
    points_earn_per_currency: parsed.data.pointsEarnPerCurrency,
    tva_enabled: current.tvaEnabled,
    tva_rate_percent: current.tvaRatePercent,
    prices_include_tva: current.pricesIncludeTva,
  };

  const updated = await supabase
    .from("business_ordering_settings")
    .update({
      points_enabled: payload.points_enabled,
      points_earn_mode: payload.points_earn_mode,
      points_per_currency: payload.points_per_currency,
      points_earn_per_currency: payload.points_earn_per_currency,
    })
    .eq("business_id", businessId)
    .select("business_id");

  if (updated.error) {
    redirect(loyaltyPath(locale, businessId, "save_failed"));
  }

  if (!updated.data?.length) {
    const inserted = await supabase.from("business_ordering_settings").insert(payload).select("business_id");
    if (inserted.error || !inserted.data?.length) {
      redirect(loyaltyPath(locale, businessId, "save_failed"));
    }
  }

  if (parsed.data.pointsEarnMode === "product" && productPoints.data.length > 0) {
    for (const row of productPoints.data) {
      const { error } = await supabase
        .from("menu_products")
        .update({ points_earn: row.pointsEarn })
        .eq("business_id", businessId)
        .eq("id", row.productId);
      if (error) {
        redirect(loyaltyPath(locale, businessId, "save_failed"));
      }
    }
  }

  refreshPublicMenu(business.slug);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/loyalty`);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/menu`);
  revalidatePath(`/${locale}/menu/${business.slug}`);
  redirect(loyaltyPath(locale, businessId, "saved"));
}

export async function saveCustomerAddressAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  if (!isLocale(locale)) {
    redirect("/en/account/addresses");
  }

  const user = await getVerifiedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account/addresses`)}`);
  }

  const parsed = parseCustomerAddressForm(readFormLists(formData));
  if (!parsed.ok) {
    redirect(`/${locale}/account/addresses?notice=${parsed.message}`);
  }

  const addressId = parseBusinessId(formData.get("addressId"));
  const supabase = await createServerSupabaseClient();

  if (addressId) {
    const current = await supabase
      .from("customer_addresses")
      .select("label, line1, notes, is_default")
      .eq("id", addressId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (current.error) {
      redirect(`/${locale}/account/addresses?notice=save_failed`);
    }
    if (
      current.data
      && current.data.label === parsed.data.label
      && current.data.line1 === parsed.data.line1
      && (current.data.notes ?? null) === parsed.data.notes
      && current.data.is_default === parsed.data.isDefault
    ) {
      redirect(`/${locale}/account/addresses`);
    }

    const { error } = await supabase
      .from("customer_addresses")
      .update({
        label: parsed.data.label,
        line1: parsed.data.line1,
        notes: parsed.data.notes,
        is_default: parsed.data.isDefault,
      })
      .eq("id", addressId)
      .eq("user_id", user.id);
    if (error) {
      redirect(`/${locale}/account/addresses?notice=save_failed`);
    }
  } else {
    const { error } = await supabase.from("customer_addresses").insert({
      user_id: user.id,
      label: parsed.data.label,
      line1: parsed.data.line1,
      notes: parsed.data.notes,
      is_default: parsed.data.isDefault,
    });
    if (error) {
      redirect(`/${locale}/account/addresses?notice=save_failed`);
    }
  }

  revalidatePath(`/${locale}/account/addresses`);
  redirect(`/${locale}/account/addresses?notice=saved`);
}

export async function deleteCustomerAddressAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const addressId = parseBusinessId(formData.get("addressId"));
  if (!isLocale(locale) || !addressId) {
    redirect("/en/account/addresses");
  }

  const user = await getVerifiedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account/addresses`)}`);
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("customer_addresses").delete().eq("id", addressId).eq("user_id", user.id);
  revalidatePath(`/${locale}/account/addresses`);
  redirect(`/${locale}/account/addresses?notice=saved`);
}

export type PlaceOrderResult =
  | { ok: true; orderId: string; publicCode: string }
  | { ok: false; message: OrderMessageCode };

export async function placeMenuOrderAction(payload: unknown): Promise<PlaceOrderResult> {
  const user = await getVerifiedUser();
  if (!user) {
    return { ok: false, message: "auth_required" };
  }

  const profile = await getOwnProfile();
  if (!isCustomerAccount(profile?.account_kind)) {
    return { ok: false, message: "auth_required" };
  }

  const parsed = parsePlaceOrderPayload(payload);
  if (!parsed.ok) {
    return parsed;
  }

  const supabase = await createServerSupabaseClient();
  const menuResult = await getPublishedMenu(parsed.data.slug);
  if (menuResult.status !== "ready" || menuResult.menu.businessId !== parsed.data.businessId) {
    return { ok: false, message: "ordering_disabled" };
  }

  const ordering = menuResult.menu.ordering;
  const { loadBusinessEntitlement, hasPlanRoom } = await import("@/modules/billing/plan-guard");
  const plan = await loadBusinessEntitlement(menuResult.menu.businessId);
  if (!plan.featureOrdering || !ordering.enabled) {
    return { ok: false, message: "ordering_disabled" };
  }
  if (!(await hasPlanRoom(menuResult.menu.businessId, "orders"))) {
    return { ok: false, message: "plan_limit" };
  }
  if (parsed.data.fulfillment === "delivery" && !ordering.deliveryEnabled) {
    return { ok: false, message: "fulfillment_invalid" };
  }
  if (parsed.data.fulfillment === "dine_in" && !ordering.dineInEnabled) {
    return { ok: false, message: "fulfillment_invalid" };
  }
  if (parsed.data.fulfillment === "takeaway") {
    return { ok: false, message: "fulfillment_invalid" };
  }

  const pricedLines: Array<{
    productId: string;
    name: string;
    nameAr: string | null;
    nameFr: string | null;
    unitPriceCents: number;
    grossUnitPriceCents: number;
    quantity: number;
    pointsEarn: number;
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
      plan.featureTax && ordering.tvaEnabled,
      ordering.tvaRatePercent,
    );

    pricedLines.push({
      productId: product.id,
      name: line.name.slice(0, 200),
      nameAr: product.nameAr,
      nameFr: product.nameFr,
      unitPriceCents,
      grossUnitPriceCents,
      quantity: line.quantity,
      pointsEarn: typeof product.pointsEarn === "number" ? product.pointsEarn : 0,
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
  const tvaCents = plan.featureTax
    ? sumLineTva(
        pricedLines.map((line) => ({
          priceCents: line.grossUnitPriceCents,
          quantity: line.quantity,
        })),
        ordering.tvaRatePercent,
        ordering.tvaEnabled,
        ordering.pricesIncludeTva,
      )
    : 0;
  const appliedTaxes = (plan.featureTax ? ordering.taxes : []).map((tax) => ({
    id: tax.id,
    name: tax.name,
    amountCents: tax.amountCents,
  }));
  const taxCents = sumActiveTaxes(appliedTaxes);

  let discountCents = 0;
  let couponId: string | null = null;
  let couponCode: string | null = null;
  if (parsed.data.couponCode && !plan.featureCoupons) {
    return { ok: false, message: "coupon_invalid" };
  }
  if (parsed.data.couponCode) {
    const couponLookup = await supabase.rpc("lookup_business_coupon", {
      target_business_id: menuResult.menu.businessId,
      raw_code: parsed.data.couponCode,
      subtotal_cents: subtotalCents,
    });
    const couponRow = Array.isArray(couponLookup.data) ? couponLookup.data[0] : couponLookup.data;
    if (couponLookup.error || !couponRow?.coupon_id || !couponRow.code || !couponRow.discount_cents) {
      return { ok: false, message: "coupon_invalid" };
    }
    couponId = couponRow.coupon_id;
    couponCode = couponRow.code;
    discountCents = couponRow.discount_cents;
  }

  const exponent = currencyExponent(menuResult.menu.currency) ?? 2;
  const pointsEnabled = plan.featureLoyalty && ordering.pointsEnabled === true;
  const pointsPerCurrency = ordering.pointsPerCurrency ?? 10;
  const pointsEarnPerCurrency = ordering.pointsEarnPerCurrency ?? 1;
  const pointsEarnMode = ordering.pointsEarnMode === "product" ? "product" : "order_total";

  let pointsEarned = 0;
  if (pointsEnabled) {
    pointsEarned =
      pointsEarnMode === "product"
        ? earnPointsFromProducts(pricedLines)
        : earnPointsFromOrderTotal(subtotalCents, pointsEarnPerCurrency, exponent);
  }

  let pointsRedeemed = 0;
  let pointsDiscountCents = 0;
  if (pointsEnabled && parsed.data.redeemPoints) {
    const balance = await getCustomerLoyaltyBalance(menuResult.menu.businessId, user.id);
    // Points may cover the full payable (subtotal + TVA + taxes + delivery − coupon).
    const payableBeforePoints = Math.max(
      0,
      subtotalCents + deliveryFeeCents + tvaCents + taxCents - discountCents,
    );
    pointsRedeemed = maxRedeemablePoints({
      balance,
      payableCents: payableBeforePoints,
      pointsPerCurrency,
      exponent,
    });
    pointsDiscountCents = pointsToDiscountCents(pointsRedeemed, pointsPerCurrency, exponent);
    if (pointsRedeemed > 0) {
      const redeemed = await redeemLoyaltyPoints({
        businessId: menuResult.menu.businessId,
        userId: user.id,
        points: pointsRedeemed,
      });
      if (!redeemed.ok) {
        return { ok: false, message: "points_invalid" };
      }
    }
  }

  const totalCents = Math.max(
    0,
    subtotalCents + deliveryFeeCents + tvaCents + taxCents - discountCents - pointsDiscountCents,
  );

  let deliverySnapshot: Json | null = null;
  if (parsed.data.fulfillment === "delivery" && parsed.data.addressId) {
    const address = await supabase
      .from("customer_addresses")
      .select("id, label, line1, notes")
      .eq("id", parsed.data.addressId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (address.error || !address.data) {
      return { ok: false, message: "address_required" };
    }
    deliverySnapshot = {
      id: address.data.id,
      label: address.data.label,
      line1: address.data.line1,
      notes: address.data.notes,
    };
  }

  let resolvedTableId: string | null = null;
  let resolvedTableNumber: string | null = null;
  let stayDurationMinutes: number | null = null;
  if (parsed.data.fulfillment === "dine_in") {
    if (
      parsed.data.stayDurationMinutes === null
      || parsed.data.stayDurationMinutes > ordering.reservationMaxDurationMinutes
    ) {
      return { ok: false, message: "duration_invalid" };
    }

    const tables = await listPublishedOrderingTables(menuResult.menu.businessId);
    const selected = tables.find((table) => table.id === parsed.data.tableId) ?? null;
    if (!selected) {
      return { ok: false, message: "table_inactive" };
    }
    if (selected.occupied) {
      return { ok: false, message: "table_occupied" };
    }

    const reserved = await supabase.rpc("reserved_table_ids_at", {
      target_business_id: menuResult.menu.businessId,
      target_reserved_at: new Date().toISOString(),
      target_duration_minutes: parsed.data.stayDurationMinutes,
    });
    if (!reserved.error && (reserved.data ?? []).some((row) => row.table_id === selected.id)) {
      return { ok: false, message: "table_occupied" };
    }

    resolvedTableId = selected.id;
    resolvedTableNumber = selected.label;
    stayDurationMinutes = parsed.data.stayDurationMinutes;
  }

  const customerUserId = user.id;
  const customerEmail = profile?.email?.slice(0, 320) ?? user.email?.slice(0, 320) ?? null;
  const customerName = profile?.full_name?.slice(0, 120) ?? null;
  const customerNote = parsed.data.customerNote;
  const fulfillment = parsed.data.fulfillment;
  const businessId = menuResult.menu.businessId;
  const currency = menuResult.menu.currency;
  let publicCode = makeOrderPublicCode();
  let orderId: string | null = null;

  function buildPayload(includeStay: boolean): MenuOrderInsert {
    return {
      business_id: businessId,
      customer_user_id: customerUserId,
      public_code: publicCode,
      fulfillment,
      status: "pending",
      payment_method: "cash",
      table_id: resolvedTableId,
      table_number: resolvedTableNumber,
      delivery_address_snapshot: deliverySnapshot,
      currency,
      subtotal_cents: subtotalCents,
      delivery_fee_cents: deliveryFeeCents,
      tva_cents: tvaCents,
      tax_cents: taxCents,
      tax_snapshot: appliedTaxes.length > 0 ? taxSnapshotJson(appliedTaxes) : null,
      discount_cents: discountCents + pointsDiscountCents,
      coupon_code: couponCode,
      coupon_id: couponId,
      total_cents: totalCents,
      order_source: "online",
      customer_note: customerNote,
      customer_name: customerName,
      customer_email: customerEmail,
      points_earned: pointsEarned,
      points_redeemed: pointsRedeemed,
      points_discount_cents: pointsDiscountCents,
      points_awarded: false,
      ...(includeStay && stayDurationMinutes !== null
        ? { stay_duration_minutes: stayDurationMinutes }
        : {}),
    };
  }

  async function refundRedeemedPoints() {
    if (pointsRedeemed <= 0) return;
    try {
      const { createAdminSupabaseClient } = await import("@/lib/supabase/admin");
      const admin = createAdminSupabaseClient();
      await admin.rpc("adjust_loyalty_balance", {
        target_business_id: businessId,
        target_user_id: customerUserId,
        delta_points: pointsRedeemed,
      });
    } catch (error) {
      console.error("refund redeemed points failed", error);
    }
  }

  function isMissingStayColumn(error: { code?: string; message?: string; details?: string } | null) {
    if (!error) return false;
    const message = `${error.message ?? ""} ${error.details ?? ""}`;
    return error.code === "PGRST204" || message.includes("stay_duration_minutes");
  }

  type InsertClient = {
    from: typeof supabase.from;
  };

  async function tryInsert(client: InsertClient, includeStay: boolean) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const inserted = await client
        .from("menu_orders")
        .insert(buildPayload(includeStay))
        .select("id")
        .maybeSingle();
      if (!inserted.error && inserted.data?.id) {
        return { orderId: inserted.data.id, error: null as null };
      }
      if (inserted.error?.code === "23505") {
        publicCode = makeOrderPublicCode();
        continue;
      }
      return { orderId: null as string | null, error: inserted.error };
    }
    return { orderId: null as string | null, error: { message: "exhausted retries" } };
  }

  // Prefer a normal customer insert. If stay_duration_minutes is not migrated yet,
  // retry without it. If RLS still blocks, fall back to service-role insert.
  let includeStay = stayDurationMinutes !== null;
  let insertResult = await tryInsert(supabase, includeStay);
  if (insertResult.error && includeStay && isMissingStayColumn(insertResult.error)) {
    includeStay = false;
    insertResult = await tryInsert(supabase, false);
  }

  if (!insertResult.orderId) {
    try {
      const { createAdminSupabaseClient } = await import("@/lib/supabase/admin");
      const admin = createAdminSupabaseClient();
      insertResult = await tryInsert(admin, includeStay);
      if (insertResult.error && includeStay && isMissingStayColumn(insertResult.error)) {
        includeStay = false;
        insertResult = await tryInsert(admin, false);
      }
    } catch (error) {
      console.error("placeMenuOrderAction admin fallback unavailable", error);
    }
  }

  if (!insertResult.orderId) {
    console.error("placeMenuOrderAction insert failed", insertResult.error);
    await refundRedeemedPoints();
    return { ok: false, message: "save_failed" };
  }
  orderId = insertResult.orderId;

  const itemRows = pricedLines.map((line, index) => ({
    order_id: orderId!,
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
    ? (
        await supabase.from("menu_order_items").insert(
          itemRows.map(({ name_fr: _nameFr, ...row }) => row),
        )
      ).error
    : insertedItems.error;

  if (itemsError) {
    await supabase.from("menu_orders").delete().eq("id", orderId).eq("customer_user_id", user.id);
    await refundRedeemedPoints();
    return { ok: false, message: "save_failed" };
  }

  if (couponId) {
    const redeemed = await supabase.rpc("redeem_business_coupon", { target_coupon_id: couponId });
    if (redeemed.error || redeemed.data === false) {
      await supabase.from("menu_orders").delete().eq("id", orderId).eq("customer_user_id", user.id);
      await refundRedeemedPoints();
      return { ok: false, message: "coupon_invalid" };
    }
  }

  revalidatePath(`/en/menu/${menuResult.menu.slug}`);
  revalidatePath(`/ar/menu/${menuResult.menu.slug}`);
  revalidatePath(`/fr/menu/${menuResult.menu.slug}`);
  revalidatePath(`/en/dashboard/businesses/${menuResult.menu.businessId}/tables`);
  revalidatePath(`/ar/dashboard/businesses/${menuResult.menu.businessId}/tables`);
  revalidatePath(`/fr/dashboard/businesses/${menuResult.menu.businessId}/tables`);
  revalidatePath(`/en/dashboard/businesses/${menuResult.menu.businessId}/pos`);
  revalidatePath(`/ar/dashboard/businesses/${menuResult.menu.businessId}/pos`);
  revalidatePath(`/fr/dashboard/businesses/${menuResult.menu.businessId}/pos`);
  return { ok: true, orderId, publicCode };
}

export async function listOrderingTablesAction(
  businessId: string,
): Promise<PublicOrderingTable[]> {
  const id = parseBusinessId(businessId);
  if (!id) return [];
  return listPublishedOrderingTables(id);
}

export async function getLoyaltyBalanceAction(businessId: string): Promise<number> {
  const id = parseBusinessId(businessId);
  if (!id) return 0;
  const user = await getVerifiedUser();
  if (!user) return 0;
  return getCustomerLoyaltyBalance(id, user.id);
}
