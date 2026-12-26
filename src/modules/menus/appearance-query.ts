import "server-only";

import { getPublicEnv } from "@/lib/env/public";
import type { BusinessRecord } from "@/lib/businesses/record";
import { appearanceFromRow, type MenuAppearance } from "@/lib/menus/appearance";
import { assemblePublicMenu, resolveMenuTheme, type PublicMenu } from "@/lib/menus/public-menu";
import { throwQueryError } from "@/lib/supabase/query-error";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { businessCurrency } from "./queries";

const themeColumns =
  "menu_theme, primary_color, accent_color, background_color, text_color, font_choice, type_scale, card_layout, image_ratio, radius_px, spacing_step, nav_style, featured_style";
const categoryColumns = "id, name, name_ar, description, description_ar, icon, image_path, sort_order";
const productColumns =
  "id, category_id, name, name_ar, description, description_ar, price_cents, discount_percent, compare_at_cents, stock_status, is_featured, free_delivery, price_includes_tva, points_earn, dietary_labels, sort_order";
const optionColumns = "id, product_id, name, name_ar, price_cents, sort_order";
const imageColumns = "product_id, image_path, sort_order";

export async function loadAppearanceRows(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const [currency, themeResult, categoriesResult, productsResult, variantsResult, addonsResult, imagesResult] =
    await Promise.all([
      businessCurrency(businessId),
      supabase.from("business_theme_settings").select(themeColumns).eq("business_id", businessId).maybeSingle(),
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
      supabase.from("product_images").select(imageColumns).eq("business_id", businessId).order("sort_order"),
    ]);

  const failure = [themeResult, categoriesResult, productsResult, variantsResult, addonsResult, imagesResult].find(
    (result) => result.error,
  );
  if (failure?.error) {
    throwQueryError(failure.error);
  }

  return {
    currency,
    theme: themeResult.data,
    categories: categoriesResult.data ?? [],
    products: productsResult.data ?? [],
    variants: variantsResult.data ?? [],
    addons: addonsResult.data ?? [],
    images: imagesResult.data ?? [],
  };
}

export function appearancePreview(
  business: BusinessRecord,
  rows: Awaited<ReturnType<typeof loadAppearanceRows>>,
): { appearance: MenuAppearance; menu: PublicMenu } {
  const theme = resolveMenuTheme(rows.theme?.menu_theme, business.businessType);
  const appearance = appearanceFromRow(theme, rows.theme);
  const menu = assemblePublicMenu({
    businessId: business.id,
    business: {
      name: business.name,
      slug: business.slug,
      description: business.description,
      currency: rows.currency,
      business_type: business.businessType,
      logo_path: business.logoPath,
      cover_path: business.coverPath,
      phone: business.phone,
      address: business.address,
      map_url: business.mapUrl,
      opening_hours: business.openingHours,
      social_links: business.socialLinks,
    },
    theme,
    themeSettings: rows.theme,
    supabaseUrl: getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
    categories: rows.categories,
    products: rows.products,
    variants: rows.variants,
    addons: rows.addons,
    images: rows.images,
  });

  if (!menu) {
    throw new Error("The business menu could not be prepared for preview.");
  }

  return { appearance, menu: { ...menu, appearance } };
}
