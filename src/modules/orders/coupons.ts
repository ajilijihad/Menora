"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseBusinessId } from "@/lib/businesses/ids";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { normalizeCouponCode, parseCouponForm } from "@/lib/orders/coupons";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/modules/auth";
import { businessCurrency } from "@/modules/menus/queries";

export type BusinessCouponRecord = {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minSubtotalCents: number | null;
  maxDiscountCents: number | null;
  maxRedemptions: number | null;
  redemptionCount: number;
  isActive: boolean;
  createdAt: string;
};

function couponsPath(locale: string, businessId: string, notice?: string) {
  const base = `/${locale}/dashboard/businesses/${businessId}/coupons`;
  return notice ? `${base}?notice=${notice}` : base;
}

export async function listBusinessCoupons(businessId: string): Promise<BusinessCouponRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_coupons")
    .select(
      "id, code, discount_type, discount_value, min_subtotal_cents, max_discount_cents, max_redemptions, redemption_count, is_active, created_at",
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    code: row.code,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    minSubtotalCents: row.min_subtotal_cents,
    maxDiscountCents: row.max_discount_cents,
    maxRedemptions: row.max_redemptions,
    redemptionCount: row.redemption_count,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));
}

export type PreviewCouponResult =
  | { ok: true; couponId: string; code: string; discountCents: number }
  | { ok: false; message: OrderMessageCode };

export async function previewCouponAction(payload: {
  businessId: string;
  code: string;
  subtotalCents: number;
}): Promise<PreviewCouponResult> {
  const user = await getVerifiedUser();
  if (!user) {
    return { ok: false, message: "auth_required" };
  }

  const businessId = parseBusinessId(payload.businessId);
  const code = normalizeCouponCode(payload.code);
  const subtotalCents = Number.isFinite(payload.subtotalCents)
    ? Math.round(payload.subtotalCents)
    : -1;
  if (!businessId || !code || subtotalCents < 0) {
    return { ok: false, message: "coupon_invalid" };
  }

  const { loadBusinessEntitlement } = await import("@/modules/billing/plan-guard");
  if (!(await loadBusinessEntitlement(businessId)).featureCoupons) {
    return { ok: false, message: "coupon_invalid" };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("lookup_business_coupon", {
    target_business_id: businessId,
    raw_code: code,
    subtotal_cents: subtotalCents,
  });

  if (error) {
    return { ok: false, message: "coupon_invalid" };
  }

  const row = Array.isArray(data) ? data[0] : data;
  const discountCents = Number(row?.discount_cents);
  if (!row?.coupon_id || !row.code || !Number.isFinite(discountCents) || discountCents <= 0) {
    return { ok: false, message: "coupon_invalid" };
  }

  return {
    ok: true,
    couponId: row.coupon_id,
    code: row.code,
    discountCents,
  };
}

export async function saveCouponAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const couponId = parseBusinessId(formData.get("couponId"));
  if (!isLocale(locale) || !businessId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "coupons", couponId ? "edit" : "create");
  if (!gate.ok) {
    redirect(couponsPath(locale, businessId, "forbidden"));
  }

  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency) ?? 2;
  const parsed = parseCouponForm(Object.fromEntries(formData.entries()), exponent);
  if (!parsed.ok) {
    redirect(couponsPath(locale, businessId, parsed.message));
  }

  if (!couponId) {
    const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
    if (!(await hasPlanRoom(businessId, "coupons"))) {
      redirect(couponsPath(locale, businessId, "plan_limit"));
    }
  }

  const supabase = await createServerSupabaseClient();
  const payload = {
    code: parsed.data.code,
    discount_type: parsed.data.discountType,
    discount_value: parsed.data.discountValue,
    min_subtotal_cents: parsed.data.minSubtotalCents,
    max_discount_cents: parsed.data.maxDiscountCents,
    max_redemptions: parsed.data.maxRedemptions,
    is_active: parsed.data.isActive,
  };

  const { error } = couponId
    ? await supabase
        .from("business_coupons")
        .update(payload)
        .eq("id", couponId)
        .eq("business_id", businessId)
    : await supabase.from("business_coupons").insert({
        business_id: businessId,
        ...payload,
      });

  if (error) {
    redirect(couponsPath(locale, businessId, error.code === "23505" ? "coupon_taken" : "save_failed"));
  }

  revalidatePath(couponsPath(locale, businessId));
  redirect(couponsPath(locale, businessId, "saved"));
}

export async function toggleCouponAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const couponId = parseBusinessId(formData.get("couponId"));
  const nextActive = formData.get("isActive") === "true";
  if (!isLocale(locale) || !businessId || !couponId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "coupons", "edit");
  if (!gate.ok) {
    redirect(couponsPath(locale, businessId, "forbidden"));
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_coupons")
    .update({ is_active: nextActive })
    .eq("id", couponId)
    .eq("business_id", businessId);

  if (error) {
    redirect(couponsPath(locale, businessId, "save_failed"));
  }

  revalidatePath(couponsPath(locale, businessId));
  redirect(couponsPath(locale, businessId, "saved"));
}

export async function deleteCouponAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "en");
  const businessId = parseBusinessId(formData.get("businessId"));
  const couponId = parseBusinessId(formData.get("couponId"));
  if (!isLocale(locale) || !businessId || !couponId) {
    redirect(`/${locale || "en"}/dashboard`);
  }

  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "coupons", "delete");
  if (!gate.ok) {
    redirect(couponsPath(locale, businessId, "forbidden"));
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_coupons")
    .delete()
    .eq("id", couponId)
    .eq("business_id", businessId);

  if (error) {
    redirect(couponsPath(locale, businessId, "save_failed"));
  }

  revalidatePath(couponsPath(locale, businessId));
  redirect(couponsPath(locale, businessId, "saved"));
}
