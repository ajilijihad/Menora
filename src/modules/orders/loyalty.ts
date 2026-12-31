import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type LoyaltyProductRow = {
  id: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  categoryId: string;
  categoryName: string | null;
  categoryNameAr: string | null;
  categoryNameFr: string | null;
  categorySortOrder: number;
  pointsEarn: number;
  isPublished: boolean;
};

export async function listLoyaltyProducts(businessId: string): Promise<LoyaltyProductRow[]> {
  const supabase = await createServerSupabaseClient();
  let [productsResult, categoriesResult] = await Promise.all([
    supabase
      .from("menu_products")
      .select("id, category_id, name, name_ar, name_fr, points_earn, is_published")
      .eq("business_id", businessId)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("menu_categories")
      .select("id, name, name_ar, name_fr, sort_order")
      .eq("business_id", businessId)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if ((productsResult.error?.message ?? "").includes("name_fr") || (categoriesResult.error?.message ?? "").includes("name_fr")) {
    [productsResult, categoriesResult] = await Promise.all([
      supabase
        .from("menu_products")
        .select("id, category_id, name, name_ar, points_earn, is_published")
        .eq("business_id", businessId)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("menu_categories")
        .select("id, name, name_ar, sort_order")
        .eq("business_id", businessId)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
    ]) as typeof productsResult extends never ? never : [typeof productsResult, typeof categoriesResult];
  }

  if (productsResult.error) {
    console.error("listLoyaltyProducts failed", productsResult.error.message);
    return [];
  }

  const categories = new Map(
    (categoriesResult.data ?? []).map((row) => [
      row.id,
      {
        name: row.name as string,
        nameAr: (row.name_ar as string | null) ?? null,
        nameFr: (row.name_fr as string | null) ?? null,
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
      },
    ]),
  );

  return (productsResult.data ?? [])
    .map((row) => {
      const category = categories.get(row.category_id) ?? null;
      return {
        id: row.id,
        name: row.name,
        nameAr: row.name_ar,
        nameFr: row.name_fr ?? null,
        categoryId: row.category_id,
        categoryName: category?.name ?? null,
        categoryNameAr: category?.nameAr ?? null,
        categoryNameFr: category?.nameFr ?? null,
        categorySortOrder: category?.sortOrder ?? Number.MAX_SAFE_INTEGER,
        pointsEarn: row.points_earn ?? 0,
        isPublished: row.is_published === true,
      };
    })
    .sort((a, b) => {
      if (a.categorySortOrder !== b.categorySortOrder) {
        return a.categorySortOrder - b.categorySortOrder;
      }
      return a.name.localeCompare(b.name);
    });
}

export async function getCustomerLoyaltyBalance(
  businessId: string,
  userId?: string,
): Promise<number> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_loyalty_balance", {
    target_business_id: businessId,
    ...(userId ? { target_user_id: userId } : {}),
  });
  if (error) {
    console.error("get_loyalty_balance failed", error.message);
    return 0;
  }
  return typeof data === "number" && Number.isFinite(data) ? Math.max(0, data) : 0;
}

export async function listCustomerLoyaltyBalances(userId: string): Promise<
  Array<{
    businessId: string;
    businessName: string;
    businessSlug: string;
    currency: string;
    balance: number;
    pointsPerCurrency: number;
  }>
> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("customer_loyalty_balances")
    .select("business_id, balance")
    .eq("user_id", userId)
    .gt("balance", 0);

  if (error || !data?.length) {
    return [];
  }

  const rows = [];
  for (const row of data) {
    const [business, settings] = await Promise.all([
      supabase
        .from("businesses")
        .select("id, name, slug, currency")
        .eq("id", row.business_id)
        .maybeSingle(),
      supabase
        .from("business_ordering_settings")
        .select("points_per_currency, points_enabled")
        .eq("business_id", row.business_id)
        .maybeSingle(),
    ]);
    if (!business.data) continue;
    if (settings.data && settings.data.points_enabled === false) continue;
    rows.push({
      businessId: row.business_id,
      businessName: business.data.name,
      businessSlug: business.data.slug,
      currency: business.data.currency,
      balance: row.balance,
      pointsPerCurrency: settings.data?.points_per_currency ?? 10,
    });
  }
  return rows;
}

export async function redeemLoyaltyPoints(input: {
  businessId: string;
  userId: string;
  points: number;
}): Promise<{ ok: true; balance: number } | { ok: false }> {
  if (input.points <= 0) {
    return { ok: true, balance: await getCustomerLoyaltyBalance(input.businessId, input.userId) };
  }
  try {
    const { createAdminSupabaseClient } = await import("@/lib/supabase/admin");
    const admin = createAdminSupabaseClient();
    const { data, error } = await admin.rpc("adjust_loyalty_balance", {
      target_business_id: input.businessId,
      target_user_id: input.userId,
      delta_points: -input.points,
    });
    if (error || typeof data !== "number") {
      console.error("redeemLoyaltyPoints failed", error?.message);
      return { ok: false };
    }
    return { ok: true, balance: data };
  } catch (error) {
    console.error("redeemLoyaltyPoints unavailable", error);
    return { ok: false };
  }
}

