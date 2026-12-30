import "server-only";

import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { getPublishedMenu } from "@/modules/menus/public-query";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { EnvConfigError } from "@/lib/env/error";

export type CustomerCouponRecord = {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minSubtotalCents: number | null;
  maxDiscountCents: number | null;
  endsAt: string | null;
  remainingUses: number | null;
  currency: string;
  businessSlug: string;
};

export async function listCustomerMenuCoupons(slug: string): Promise<CustomerCouponRecord[]> {
  const published = await getPublishedMenu(slug);
  if (published.status !== "ready") {
    return [];
  }

  const entitlement = await loadBusinessEntitlement(published.menu.businessId);
  if (!entitlement.featureCoupons) {
    return [];
  }

  let admin;
  try {
    admin = createAdminSupabaseClient();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return [];
    }
    throw error;
  }

  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("business_coupons")
    .select(
      "id, code, discount_type, discount_value, min_subtotal_cents, max_discount_cents, starts_at, ends_at, max_redemptions, redemption_count, is_active",
    )
    .eq("business_id", published.menu.businessId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data
    .filter((row) => {
      if (row.starts_at && row.starts_at > now) return false;
      if (row.ends_at && row.ends_at < now) return false;
      if (row.max_redemptions !== null && row.redemption_count >= row.max_redemptions) return false;
      return row.discount_type === "percent" || row.discount_type === "fixed";
    })
    .map((row) => ({
      id: row.id,
      code: row.code,
      discountType: row.discount_type,
      discountValue: row.discount_value,
      minSubtotalCents: row.min_subtotal_cents,
      maxDiscountCents: row.max_discount_cents,
      endsAt: row.ends_at,
      remainingUses:
        row.max_redemptions !== null
          ? Math.max(0, row.max_redemptions - row.redemption_count)
          : null,
      currency: published.menu.currency,
      businessSlug: published.menu.slug,
    }));
}
