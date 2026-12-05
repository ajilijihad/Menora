"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { refreshPublicMenu } from "@/lib/menus/refresh-public-menu";
import { getPublishedMenu } from "@/modules/menus/public-query";
import { canTransitionOrderStatus } from "@/lib/orders/pos";
import {
  deliveryFeeForSubtotal,
  makeOrderPublicCode,
  parseCustomerAddressForm,
  parseOrderingSettingsForm,
  parseOrderStatus,
  parsePlaceOrderPayload,
  type OrderMessageCode,
  type OrderStatus,
} from "@/lib/orders/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";
import { getOrderingSettings } from "@/modules/orders/queries";
import { readFormLists } from "@/lib/menus/schema";
import type { Json } from "@/lib/supabase/database.types";

function ordersPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/orders`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function saveOrderingSettingsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) {
    redirect(ordersPath(locale, businessId, "forbidden"));
  }

  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency) ?? 2;
  const parsed = parseOrderingSettingsForm(readFormLists(formData), exponent);
  if (!parsed.ok) {
    redirect(ordersPath(locale, businessId, parsed.message));
  }

  const current = await getOrderingSettings(businessId);
  const supabase = await createServerSupabaseClient();
  const payload = {
    business_id: businessId,
    ordering_enabled: parsed.data.orderingEnabled,
    delivery_enabled: parsed.data.deliveryEnabled,
    dine_in_enabled: parsed.data.dineInEnabled,
    reservation_enabled: current.reservationEnabled,
    reservation_max_duration_minutes: current.reservationMaxDurationMinutes,
    delivery_fee_cents: parsed.data.deliveryFeeCents,
    free_delivery_min_cents: parsed.data.freeDeliveryMinCents,
  };

  const updated = await supabase
    .from("business_ordering_settings")
    .update({
      ordering_enabled: payload.ordering_enabled,
      delivery_enabled: payload.delivery_enabled,
      dine_in_enabled: payload.dine_in_enabled,
      delivery_fee_cents: payload.delivery_fee_cents,
      free_delivery_min_cents: payload.free_delivery_min_cents,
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

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const orderId = parseBusinessId(formData.get("orderId"));
  const status = parseOrderStatus(formData.get("status"));
  if (!isLocale(locale) || !businessId || !orderId || !status) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) {
    redirect(ordersPath(locale, businessId, "forbidden"));
  }

  const supabase = await createServerSupabaseClient();
  const current = await supabase
    .from("menu_orders")
    .select("status")
    .eq("id", orderId)
    .eq("business_id", businessId)
    .maybeSingle();
  const fromStatus = current.data?.status as OrderStatus | undefined;
  if (!fromStatus || !canTransitionOrderStatus(fromStatus, status)) {
    redirect(ordersPath(locale, businessId, "status_conflict"));
  }

  const { error } = await supabase
    .from("menu_orders")
    .update({ status })
    .eq("id", orderId)
    .eq("business_id", businessId)
    .eq("status", fromStatus);

  if (error) {
    redirect(ordersPath(locale, businessId, "save_failed"));
  }

  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/orders`);
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/orders/${orderId}`);

  const returnTo = String(formData.get("returnTo") ?? "");
  const returnPage = Number(formData.get("returnPage") ?? "1");
  if (returnTo === "list") {
    const params = new URLSearchParams({ notice: "saved", order: orderId });
    if (Number.isFinite(returnPage) && returnPage > 1) {
      params.set("page", String(Math.floor(returnPage)));
    }
    redirect(`/${locale}/dashboard/businesses/${businessId}/orders?${params.toString()}`);
  }

  redirect(`/${locale}/dashboard/businesses/${businessId}/orders/${orderId}?notice=saved`);
}

export async function saveCustomerAddressAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  if (!isLocale(locale)) {
    redirect("/en/account/addresses");
  }

  const user = await getAuthenticatedUser();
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

  const user = await getAuthenticatedUser();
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
  const user = await getAuthenticatedUser();
  if (!user) {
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
  if (!ordering.enabled) {
    return { ok: false, message: "ordering_disabled" };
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
    unitPriceCents: number;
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

    const unitPriceCents =
      (variant ? variant.priceMinor : product.priceMinor)
      + addons.reduce((sum, option) => sum + option.priceMinor, 0);

    pricedLines.push({
      productId: product.id,
      name: line.name.slice(0, 200),
      nameAr: product.nameAr,
      unitPriceCents,
      quantity: line.quantity,
      optionsSnapshot: {
        variantId: variant?.id ?? null,
        variantName: variant?.name ?? null,
        addons: addons.map((option) => ({ id: option.id, name: option.name, priceMinor: option.priceMinor })),
      },
    });
  }

  const subtotalCents = pricedLines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const deliveryFeeCents =
    parsed.data.fulfillment === "delivery"
      ? deliveryFeeForSubtotal(subtotalCents, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;

  let discountCents = 0;
  let couponId: string | null = null;
  let couponCode: string | null = null;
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

  const totalCents = subtotalCents + deliveryFeeCents - discountCents;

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
        status: "pending",
        payment_method: "cash",
        table_number: parsed.data.tableNumber,
        delivery_address_snapshot: deliverySnapshot,
        currency: menuResult.menu.currency,
        subtotal_cents: subtotalCents,
        delivery_fee_cents: deliveryFeeCents,
        discount_cents: discountCents,
        coupon_code: couponCode,
        coupon_id: couponId,
        total_cents: totalCents,
        order_source: "online",
        customer_note: parsed.data.customerNote,
        customer_name: profile?.full_name?.slice(0, 120) ?? null,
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
    await supabase.from("menu_orders").delete().eq("id", orderId).eq("customer_user_id", user.id);
    return { ok: false, message: "save_failed" };
  }

  if (couponId) {
    const redeemed = await supabase.rpc("redeem_business_coupon", { target_coupon_id: couponId });
    if (redeemed.error || redeemed.data === false) {
      await supabase.from("menu_orders").delete().eq("id", orderId).eq("customer_user_id", user.id);
      return { ok: false, message: "coupon_invalid" };
    }
  }

  revalidatePath(`/en/menu/${menuResult.menu.slug}`);
  revalidatePath(`/ar/menu/${menuResult.menu.slug}`);
  return { ok: true, orderId, publicCode };
}
