import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

import { applyPlanToPublicMenu } from "@/lib/billing/plan-features";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { isPublicSlug } from "@/lib/businesses/slug";
import { parsePointsEarnMode } from "@/lib/orders/loyalty";
import { parseTvaRatePercent } from "@/lib/orders/tax";
import { appearanceFromRow, type MenuAppearance } from "@/lib/menus/appearance";
import {
  assemblePublicMenu,
  disabledPublicOrdering,
  publicMenuTag,
  resolveMenuTheme,
  type PublicMenu,
  type PublicOrdering,
  type PublicTax,
} from "@/lib/menus/public-menu";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { loadBusinessEntitlement } from "@/modules/billing/plan-guard";
import { throwQueryError } from "@/lib/supabase/query-error";

export type PublicMenuResult =
  | { status: "ready"; menu: PublicMenu }
  | { status: "missing" }
  | { status: "unconfigured" };

const categoryColumns = "id, name, name_ar, description, description_ar, icon, image_path, sort_order";
const categoryColumnsFr = `${categoryColumns}, name_fr, description_fr`;
const productColumns =
  "id, category_id, name, name_ar, description, description_ar, price_cents, discount_percent, compare_at_cents, stock_status, is_featured, free_delivery, price_includes_tva, points_earn, dietary_labels, sort_order";
const productColumnsFr = `${productColumns}, name_fr, description_fr`;
const optionColumns = "id, product_id, name, name_ar, price_cents, sort_order";
const optionColumnsFr = `${optionColumns}, name_fr`;

function missingFrench(error: { message?: string } | null): boolean {
  const message = error?.message ?? "";
  return message.includes("name_fr") || message.includes("description_fr");
}
const imageColumns = "product_id, image_path, sort_order";

export const resolvePublishedSlug = cache(async function resolvePublishedSlug(
  slug: string,
): Promise<{ status: "ready"; slug: string } | { status: "missing" } | { status: "unconfigured" }> {
  if (!isPublicSlug(slug)) {
    return { status: "missing" };
  }

  try {
    getPublicEnv();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { status: "unconfigured" };
    }

    throw error;
  }

  return loadPublishedSlug(slug);
});

async function loadPublishedSlug(
  slug: string,
): Promise<{ status: "ready"; slug: string } | { status: "missing" }> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_menu_slug", { target_slug: slug });
  if (error) {
    throwQueryError(error);
  }

  return data ? { status: "ready", slug: data } : { status: "missing" };
}

/** Public visits skip the suspend-restore check unless the published menu is missing. */
export const getPublishedMenuForVisit = cache(async function getPublishedMenuForVisit(
  slug: string,
): Promise<PublicMenuResult> {
  const first = await getPublishedMenu(slug);
  if (first.status !== "missing") {
    return first;
  }

  const { restorePublishedMenuForSlug } = await import("@/modules/admin/restore-published-menu");
  const restored = await restorePublishedMenuForSlug(slug);
  if (!restored) {
    return first;
  }

  // React cache still holds the first missing result for this request.
  return loadPublishedMenu(slug);
});

export const getPublishedMenu = cache(async function getPublishedMenu(slug: string): Promise<PublicMenuResult> {
  if (!isPublicSlug(slug)) {
    return { status: "missing" };
  }

  try {
    getPublicEnv();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { status: "unconfigured" };
    }

    throw error;
  }

  return loadPublishedMenu(slug);
});

const appearanceThemeColumns =
  "menu_theme, primary_color, accent_color, background_color, text_color, font_choice, type_scale, card_layout, image_ratio, radius_px, spacing_step, nav_style, featured_style";

/** Theme-only read for the customer account shell. Avoids loading the full catalog. */
export const loadPublishedMenuAppearance = cache(async function loadPublishedMenuAppearance(
  slug: string,
): Promise<MenuAppearance | null> {
  if (!isPublicSlug(slug)) {
    return null;
  }
  try {
    getPublicEnv();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return null;
    }
    throw error;
  }
  return readPublishedMenuAppearance(slug);
});

async function readPublishedMenuAppearance(slug: string): Promise<MenuAppearance | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_business", { target_slug: slug });
  if (error) {
    throwQueryError(error);
  }
  const business = data?.[0];
  if (!business) {
    return null;
  }

  const themeResult = await supabase
    .from("business_theme_settings")
    .select(appearanceThemeColumns)
    .eq("business_id", business.id)
    .maybeSingle();
  const storedTheme = typeof themeResult.data?.menu_theme === "string" ? themeResult.data.menu_theme : "modern-dark";
  const entitled = await supabase.rpc("entitled_menu_theme", {
    target_business_id: business.id,
    stored_theme: storedTheme,
  });
  if (entitled.error) {
    throwQueryError(entitled.error);
  }

  const theme = resolveMenuTheme(entitled.data, business.business_type);
  return appearanceFromRow(
    theme,
    themeResult.data ? { ...themeResult.data, menu_theme: theme } : null,
  );
}

export const loadPublicMenuEntitlement = cache(async function loadPublicMenuEntitlement(
  slug: string,
  businessId: string,
) {
  return readPublicMenuEntitlement(slug, businessId);
});

async function readPublicMenuEntitlement(slug: string, businessId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));
  return loadBusinessEntitlement(businessId);
}

async function loadPublishedMenu(slug: string): Promise<PublicMenuResult> {
  "use cache";
  cacheLife("minutes");
  // Includes the saved public layout, so a theme change must refresh this tag.
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_business", { target_slug: slug });
  if (error) {
    throwQueryError(error);
  }

  const business = data?.[0];
  if (!business) {
    return { status: "missing" };
  }

  const entitlementPromise = readPublicMenuEntitlement(slug, business.id);

  // Theme entitlement needs the stored theme; start theme first so the RPC can
  // overlap the remaining menu fan-out instead of waiting for every query.
  const themePromise = supabase
    .from("business_theme_settings")
    .select(
      "menu_theme, primary_color, accent_color, background_color, text_color, font_choice, type_scale, card_layout, image_ratio, radius_px, spacing_step, nav_style, featured_style",
    )
    .eq("business_id", business.id)
    .maybeSingle();

  const menuFanOutPromise = Promise.all([
    supabase
      .from("menu_categories")
      .select(categoryColumnsFr)
      .eq("business_id", business.id)
      .eq("is_active", true)
      .eq("is_published", true)
      .order("sort_order"),
    supabase
      .from("menu_products")
      .select(productColumnsFr)
      .eq("business_id", business.id)
      .eq("is_active", true)
      .eq("is_published", true)
      .order("sort_order"),
    supabase
      .from("product_variants")
      .select(optionColumnsFr)
      .eq("business_id", business.id)
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("product_addons")
      .select(optionColumnsFr)
      .eq("business_id", business.id)
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("product_images").select(imageColumns).eq("business_id", business.id).order("sort_order"),
    supabase
      .from("business_ads")
      .select("id, image_path, link_url, placement, sort_order")
      .eq("business_id", business.id)
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false }),
    supabase.rpc("published_best_sellers", { target_business_id: business.id }),
    supabase.rpc("published_ordering_settings", { target_business_id: business.id }),
    supabase.rpc("published_business_rating_summary", { target_business_id: business.id }),
    supabase.rpc("published_business_taxes", { target_business_id: business.id }),
  ]);

  const themeResult = await themePromise;
  const storedTheme = typeof themeResult.data?.menu_theme === "string" ? themeResult.data.menu_theme : "modern-dark";
  const [
    entitled,
    [
      categoriesResult,
      productsResult,
      variantsResult,
      addonsResult,
      imagesResult,
      adsResult,
      bestSellersResult,
      orderingResult,
      ratingResult,
      taxesResult,
    ],
  ] = await Promise.all([
    supabase.rpc("entitled_menu_theme", {
      target_business_id: business.id,
      stored_theme: storedTheme,
    }),
    menuFanOutPromise,
  ]);

  const frenchMissing = [categoriesResult, productsResult, variantsResult, addonsResult].some((result) =>
    missingFrench(result.error),
  );
  const [categoriesReady, productsReady, variantsReady, addonsReady] = frenchMissing
    ? await Promise.all([
        supabase
          .from("menu_categories")
          .select(categoryColumns)
          .eq("business_id", business.id)
          .eq("is_active", true)
          .eq("is_published", true)
          .order("sort_order"),
        supabase
          .from("menu_products")
          .select(productColumns)
          .eq("business_id", business.id)
          .eq("is_active", true)
          .eq("is_published", true)
          .order("sort_order"),
        supabase
          .from("product_variants")
          .select(optionColumns)
          .eq("business_id", business.id)
          .eq("is_active", true)
          .order("sort_order"),
        supabase
          .from("product_addons")
          .select(optionColumns)
          .eq("business_id", business.id)
          .eq("is_active", true)
          .order("sort_order"),
      ])
    : [categoriesResult, productsResult, variantsResult, addonsResult];

  const failure = [
    themeResult,
    categoriesReady,
    productsReady,
    variantsReady,
    addonsReady,
    imagesResult,
    adsResult,
    bestSellersResult,
  ].find((result) => result.error);
  if (failure?.error) {
    throwQueryError(failure.error);
  }

  const bestSellerRanks: Record<string, number> = {};
  for (const row of bestSellersResult.data ?? []) {
    if (row.product_id && typeof row.rank === "number" && row.rank >= 1 && row.rank <= 5) {
      bestSellerRanks[row.product_id] = row.rank;
    }
  }

  if (entitled.error || !entitled.data) {
    throwQueryError(entitled.error ?? new Error("menu theme entitlement unavailable"));
  }

  if (orderingResult.error) {
    console.error("published_ordering_settings failed", orderingResult.error);
  }
  const orderingRow = orderingResult.error
    ? null
    : Array.isArray(orderingResult.data)
      ? orderingResult.data[0] ?? null
      : orderingResult.data ?? null;
  const ordering = toPublicOrdering(
    orderingRow,
    taxesResult.error ? [] : taxesResult.data ?? [],
  );
  const ratingRow = ratingResult.error
    ? null
    : Array.isArray(ratingResult.data)
      ? ratingResult.data[0]
      : ratingResult.data;
  const reviewCount = Number(ratingRow?.review_count ?? 0);
  const averageRaw = ratingRow?.average_rating;
  const average =
    averageRaw === null || averageRaw === undefined ? null : Number(averageRaw);
  const showRatings =
    typeof ratingRow?.show_ratings === "boolean"
      ? ratingRow.show_ratings
      : ordering.showRatings;
  const rating =
    showRatings
    && reviewCount > 0
    && average !== null
    && Number.isFinite(average)
      ? { average, count: reviewCount }
      : null;

  const menu = assemblePublicMenu({
    businessId: business.id,
    business,
    theme: entitled.data,
    themeSettings: themeResult.data ? { ...themeResult.data, menu_theme: entitled.data } : null,
    supabaseUrl: getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
    categories: categoriesReady.data ?? [],
    products: productsReady.data ?? [],
    variants: variantsReady.data ?? [],
    addons: addonsReady.data ?? [],
    images: imagesResult.data ?? [],
    ads: adsResult.data ?? [],
    bestSellerRanks,
    ordering,
    rating,
  });

  if (!menu) {
    return { status: "missing" };
  }

  const entitlement = await entitlementPromise;
  return { status: "ready", menu: applyPlanToPublicMenu(menu, entitlement) };
}

export function toPublicOrdering(row: {
  ordering_enabled?: boolean;
  delivery_enabled?: boolean;
  dine_in_enabled?: boolean;
  reservation_enabled?: boolean;
  reservation_max_duration_minutes?: number;
  delivery_fee_cents?: number;
  free_delivery_min_cents?: number | null;
  delivery_eta_minutes?: number | null;
  show_ratings?: boolean;
  points_enabled?: boolean;
  points_earn_mode?: string;
  points_per_currency?: number;
  points_earn_per_currency?: number;
  tva_enabled?: boolean;
  tva_rate_percent?: number;
  prices_include_tva?: boolean;
} | null, taxRows: Array<{ id: string; name: string; amount_cents: number }> = []): PublicOrdering {
  if (!row) {
    return disabledPublicOrdering;
  }

  const taxes: PublicTax[] = taxRows
    .filter(
      (tax) =>
        typeof tax.id === "string"
        && typeof tax.name === "string"
        && tax.name.length > 0
        && Number.isSafeInteger(tax.amount_cents)
        && tax.amount_cents > 0,
    )
    .map((tax) => ({ id: tax.id, name: tax.name, amountCents: tax.amount_cents }));

  const maxDuration = row.reservation_max_duration_minutes;
  const eta = row.delivery_eta_minutes;
  return {
    enabled: row.ordering_enabled === true,
    deliveryEnabled: row.delivery_enabled !== false,
    dineInEnabled: row.dine_in_enabled !== false,
    reservationEnabled: row.reservation_enabled === true,
    reservationMaxDurationMinutes:
      typeof maxDuration === "number" && Number.isInteger(maxDuration) && maxDuration >= 30 && maxDuration <= 480
        ? maxDuration
        : 180,
    deliveryFeeCents:
      typeof row.delivery_fee_cents === "number" && Number.isSafeInteger(row.delivery_fee_cents) && row.delivery_fee_cents >= 0
        ? row.delivery_fee_cents
        : 0,
    freeDeliveryMinCents:
      typeof row.free_delivery_min_cents === "number" && Number.isSafeInteger(row.free_delivery_min_cents) && row.free_delivery_min_cents > 0
        ? row.free_delivery_min_cents
        : null,
    deliveryEtaMinutes:
      typeof eta === "number" && Number.isInteger(eta) && eta >= 5 && eta <= 180 ? eta : null,
    showRatings: row.show_ratings !== false,
    pointsEnabled: row.points_enabled === true,
    pointsEarnMode: parsePointsEarnMode(row.points_earn_mode),
    pointsPerCurrency:
      typeof row.points_per_currency === "number"
      && Number.isInteger(row.points_per_currency)
      && row.points_per_currency >= 1
      && row.points_per_currency <= 100_000
        ? row.points_per_currency
        : 10,
    pointsEarnPerCurrency:
      typeof row.points_earn_per_currency === "number"
      && Number.isInteger(row.points_earn_per_currency)
      && row.points_earn_per_currency >= 0
      && row.points_earn_per_currency <= 100_000
        ? row.points_earn_per_currency
        : 1,
    tvaEnabled: row.tva_enabled === true,
    tvaRatePercent: parseTvaRatePercent(row.tva_rate_percent),
    pricesIncludeTva: row.prices_include_tva === true,
    taxes,
  };
}
