import "server-only";

import { applyPlanToPublicMenu, type PlanShape } from "@/lib/billing/plan-features";
import { getPublicEnv } from "@/lib/env/public";
import type { BusinessRecord } from "@/lib/businesses/record";
import { appearanceFromRow, type MenuAppearance } from "@/lib/menus/appearance";
import { assemblePublicMenu, resolveMenuTheme, type PublicMenu } from "@/lib/menus/public-menu";
import { throwQueryError } from "@/lib/supabase/query-error";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { businessCurrency } from "./queries";
import { toPublicOrdering } from "./public-query";

const themeColumns =
  "menu_theme, primary_color, accent_color, background_color, text_color, font_choice, type_scale, card_layout, image_ratio, radius_px, spacing_step, nav_style, featured_style";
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

export async function loadAppearanceRows(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const [
    currency,
    themeResult,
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
  ] = await Promise.all([
    businessCurrency(businessId),
    supabase.from("business_theme_settings").select(themeColumns).eq("business_id", businessId).maybeSingle(),
    supabase
      .from("menu_categories")
      .select(categoryColumnsFr)
      .eq("business_id", businessId)
      .eq("is_active", true)
      .eq("is_published", true)
      .order("sort_order"),
    supabase
      .from("menu_products")
      .select(productColumnsFr)
      .eq("business_id", businessId)
      .eq("is_active", true)
      .eq("is_published", true)
      .order("sort_order"),
    supabase.from("product_variants").select(optionColumnsFr).eq("business_id", businessId).eq("is_active", true).order("sort_order"),
    supabase.from("product_addons").select(optionColumnsFr).eq("business_id", businessId).eq("is_active", true).order("sort_order"),
    supabase.from("product_images").select(imageColumns).eq("business_id", businessId).order("sort_order"),
    supabase
      .from("business_ads")
      .select("id, image_path, link_url, placement, sort_order")
      .eq("business_id", businessId)
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false }),
    supabase.rpc("published_best_sellers", { target_business_id: businessId }),
    supabase.rpc("published_ordering_settings", { target_business_id: businessId }),
    supabase.rpc("published_business_rating_summary", { target_business_id: businessId }),
    supabase.rpc("published_business_taxes", { target_business_id: businessId }),
  ]);

  const frenchMissing = [categoriesResult, productsResult, variantsResult, addonsResult].some((result) =>
    missingFrench(result.error),
  );
  const [categoriesReady, productsReady, variantsReady, addonsReady] = frenchMissing
    ? await Promise.all([
        supabase
          .from("menu_categories")
          .select(categoryColumns)
          .eq("business_id", businessId)
          .eq("is_active", true)
          .eq("is_published", true)
          .order("sort_order"),
        supabase
          .from("menu_products")
          .select(productColumns)
          .eq("business_id", businessId)
          .eq("is_active", true)
          .eq("is_published", true)
          .order("sort_order"),
        supabase.from("product_variants").select(optionColumns).eq("business_id", businessId).eq("is_active", true).order("sort_order"),
        supabase.from("product_addons").select(optionColumns).eq("business_id", businessId).eq("is_active", true).order("sort_order"),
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

  return {
    currency,
    theme: themeResult.data,
    categories: categoriesReady.data ?? [],
    products: productsReady.data ?? [],
    variants: variantsReady.data ?? [],
    addons: addonsReady.data ?? [],
    images: imagesResult.data ?? [],
    ads: adsResult.data ?? [],
    bestSellers: bestSellersResult.data ?? [],
    ordering: orderingResult.error
      ? null
      : Array.isArray(orderingResult.data)
        ? orderingResult.data[0] ?? null
        : orderingResult.data ?? null,
    rating: ratingResult.error
      ? null
      : Array.isArray(ratingResult.data)
        ? ratingResult.data[0] ?? null
        : ratingResult.data ?? null,
    taxes: taxesResult.error ? [] : taxesResult.data ?? [],
  };
}

export function appearancePreview(
  business: BusinessRecord,
  rows: Awaited<ReturnType<typeof loadAppearanceRows>>,
  plan: PlanShape,
): { appearance: MenuAppearance; menu: PublicMenu } {
  const theme = resolveMenuTheme(rows.theme?.menu_theme, business.businessType);
  const appearance = appearanceFromRow(theme, rows.theme);
  const ordering = toPublicOrdering(rows.ordering, rows.taxes);
  const bestSellerRanks: Record<string, number> = {};
  for (const row of rows.bestSellers) {
    if (row.product_id && typeof row.rank === "number" && row.rank >= 1 && row.rank <= 5) {
      bestSellerRanks[row.product_id] = row.rank;
    }
  }

  const reviewCount = Number(rows.rating?.review_count ?? 0);
  const averageRaw = rows.rating?.average_rating;
  const average = averageRaw === null || averageRaw === undefined ? null : Number(averageRaw);
  const showRatings =
    typeof rows.rating?.show_ratings === "boolean" ? rows.rating.show_ratings : ordering.showRatings;
  const rating =
    showRatings && reviewCount > 0 && average !== null && Number.isFinite(average)
      ? { average, count: reviewCount }
      : null;

  const menu = assemblePublicMenu({
    businessId: business.id,
    business: {
      name: business.name,
      name_ar: business.nameAr,
      name_fr: business.nameFr,
      slug: business.slug,
      description: business.description,
      description_ar: business.descriptionAr,
      description_fr: business.descriptionFr,
      currency: rows.currency,
      business_type: business.businessType,
      logo_path: business.logoPath,
      cover_path: business.coverPath,
      phone: business.phone,
      address: business.address,
      map_url: business.mapUrl,
      opening_hours: business.openingHours,
      social_links: business.socialLinks,
      default_language: business.defaultLanguage,
      enabled_languages: business.enabledLanguages,
      time_zone: business.timeZone,
    },
    theme,
    themeSettings: rows.theme,
    supabaseUrl: getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
    categories: rows.categories,
    products: rows.products,
    variants: rows.variants,
    addons: rows.addons,
    images: rows.images,
    ads: rows.ads,
    bestSellerRanks,
    ordering,
    rating,
  });

  if (!menu) {
    throw new Error("The business menu could not be prepared for preview.");
  }

  return { appearance, menu: applyPlanToPublicMenu({ ...menu, appearance }, plan) };
}
