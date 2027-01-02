import "server-only";

import { cache } from "react";

import { parseBusinessId } from "@/lib/businesses/ids";
import { parseCategoryIcon, type CategoryIcon } from "@/lib/menus/category-icons";
import { dietaryLabels, type DietaryLabel, type MenuFilter } from "@/lib/menus/schema";
import { isCurrencyCode, type CurrencyCode } from "@/lib/menus/money";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { throwQueryError } from "@/lib/supabase/query-error";

export type MenuCategoryRecord = {
  id: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  icon: CategoryIcon | null;
  imagePath: string | null;
  sortOrder: number;
  isActive: boolean;
  isPublished: boolean;
};

export type MenuOptionRecord = {
  id: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  priceCents: number;
  sortOrder: number;
  isActive: boolean;
};

export type MenuImageRecord = {
  id: string;
  path: string;
  sortOrder: number;
};

export type MenuProductRecord = {
  id: string;
  categoryId: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  priceCents: number;
  discountPercent: number | null;
  imagePath: string | null;
  sortOrder: number;
  isActive: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  freeDelivery: boolean;
  priceIncludesTva: boolean;
  pointsEarn: number;
  stockStatus: "in_stock" | "out_of_stock";
  dietaryLabels: DietaryLabel[];
  images: MenuImageRecord[];
  variants: MenuOptionRecord[];
  addons: MenuOptionRecord[];
};

const pageSize = 10;

function labels(value: unknown): DietaryLabel[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((label): label is DietaryLabel =>
    dietaryLabels.some((allowed) => allowed === label),
  );
}

const categoryColumns =
  "id, name, name_ar, description, description_ar, icon, image_path, sort_order, is_active, is_published";
const categoryColumnsFr = `${categoryColumns}, name_fr, description_fr`;
const productColumns =
  "id, category_id, name, name_ar, description, description_ar, price_cents, discount_percent, compare_at_cents, image_path, sort_order, is_active, is_published, is_featured, free_delivery, price_includes_tva, points_earn, stock_status, dietary_labels";
const productColumnsFr = `${productColumns}, name_fr, description_fr`;
const optionColumns = "id, name, name_ar, price_cents, sort_order, is_active";
const optionColumnsFr = `${optionColumns}, name_fr`;

function missingFrench(error: { message?: string } | null): boolean {
  const message = error?.message ?? "";
  return message.includes("name_fr") || message.includes("description_fr");
}

function categoryFrom(row: {
  id: string;
  name: string;
  name_ar: string | null;
  name_fr?: string | null;
  description: string | null;
  description_ar: string | null;
  description_fr?: string | null;
  icon: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
  is_published: boolean;
}): MenuCategoryRecord {
  return {
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    nameFr: row.name_fr ?? null,
    icon: parseCategoryIcon(row.icon),
    imagePath: row.image_path,
    description: row.description,
    descriptionAr: row.description_ar,
    descriptionFr: row.description_fr ?? null,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    isPublished: row.is_published,
  };
}

export const businessCurrency = cache(async function businessCurrency(businessId: string): Promise<CurrencyCode> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .select("currency")
    .eq("id", businessId)
    .maybeSingle();
  if (error) {
    throwQueryError(error);
  }
  return data && isCurrencyCode(data.currency) ? data.currency : "USD";
});

async function readCategoryIds(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  businessId: string,
): Promise<Array<{ category_id: string }>> {
  const pageSize = 1000;
  const rows: Array<{ category_id: string }> = [];
  for (let from = 0; from < 50_000; from += pageSize) {
    const result = await supabase
      .from("menu_products")
      .select("category_id")
      .eq("business_id", businessId)
      .range(from, from + pageSize - 1);
    if (result.error) {
      throwQueryError(result.error);
    }
    const page = result.data ?? [];
    rows.push(...page);
    if (page.length < pageSize) {
      return rows;
    }
  }
  return rows;
}

export async function menuStats(businessId: string): Promise<{
  products: number;
  published: number;
  byCategory: Map<string, number>;
}> {
  const supabase = await createServerSupabaseClient();
  const [all, published, rows] = await Promise.all([
    supabase.from("menu_products").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    supabase.from("menu_products").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("is_published", true),
    readCategoryIds(supabase, businessId),
  ]);
  if (all.error) {
    throwQueryError(all.error);
  }
  if (published.error) {
    throwQueryError(published.error);
  }

  const byCategory = new Map<string, number>();
  for (const row of rows) {
    byCategory.set(row.category_id, (byCategory.get(row.category_id) ?? 0) + 1);
  }

  return {
    products: all.count ?? 0,
    published: published.count ?? 0,
    byCategory,
  };
}

export async function listCategories(businessId: string): Promise<MenuCategoryRecord[]> {
  const supabase = await createServerSupabaseClient();
  let result = await supabase
    .from("menu_categories")
    .select(categoryColumnsFr)
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (result.error && missingFrench(result.error)) {
    result = await supabase
      .from("menu_categories")
      .select(categoryColumns)
      .eq("business_id", businessId)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }) as typeof result;
  }
  if (result.error) {
    throwQueryError(result.error);
  }
  return (result.data ?? []).map(categoryFrom);
}

export async function getCategory(
  businessId: string,
  categoryId: string,
): Promise<MenuCategoryRecord | null> {
  const id = parseBusinessId(categoryId);
  if (!id) {
    return null;
  }
  const supabase = await createServerSupabaseClient();
  let result = await supabase
    .from("menu_categories")
    .select(categoryColumnsFr)
    .eq("business_id", businessId)
    .eq("id", id)
    .maybeSingle();
  if (result.error && missingFrench(result.error)) {
    result = await supabase
      .from("menu_categories")
      .select(categoryColumns)
      .eq("business_id", businessId)
      .eq("id", id)
      .maybeSingle() as typeof result;
  }
  if (result.error) {
    throwQueryError(result.error);
  }
  return result.data ? categoryFrom(result.data) : null;
}

export async function listProducts(
  businessId: string,
  options: { term: string; filter: MenuFilter; categoryId: string | null; page: number },
): Promise<{ products: MenuProductRecord[]; total: number; pageSize: number }> {
  const supabase = await createServerSupabaseClient();
  const buildListQuery = (includeFrench: boolean) => {
    let query = includeFrench
      ? supabase.from("menu_products").select(productColumnsFr, { count: "exact" }).eq("business_id", businessId)
      : supabase.from("menu_products").select(productColumns, { count: "exact" }).eq("business_id", businessId);

  if (options.categoryId) {
    query = query.eq("category_id", options.categoryId);
  }
  if (options.filter === "published") {
    query = query.eq("is_published", true);
  }
  if (options.filter === "draft") {
    query = query.eq("is_published", false);
  }
  if (options.filter === "out_of_stock") {
    query = query.eq("stock_status", "out_of_stock");
  }
  if (options.filter === "featured") {
    query = query.eq("is_featured", true);
  }
    if (options.term) {
      query = includeFrench
        ? query.or(`name.ilike.%${options.term}%,name_ar.ilike.%${options.term}%,name_fr.ilike.%${options.term}%`)
        : query.or(`name.ilike.%${options.term}%,name_ar.ilike.%${options.term}%`);
    }
    return query;
  };

  const from = (options.page - 1) * pageSize;
  let listed = await buildListQuery(true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .range(from, from + pageSize - 1);
  if (listed.error && missingFrench(listed.error)) {
    listed = await buildListQuery(false)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })
      .range(from, from + pageSize - 1) as typeof listed;
  }
  const { data, error, count } = listed;

  if (error) {
    throwQueryError(error);
  }

  return {
    products: (data ?? []).map((row) => {
      const priced = productListPricing(row.discount_percent, row.price_cents, row.compare_at_cents);
      return {
        id: row.id,
        categoryId: row.category_id,
        name: row.name,
        nameAr: row.name_ar,
        nameFr: "name_fr" in row ? row.name_fr ?? null : null,
        description: row.description,
        descriptionAr: row.description_ar,
        descriptionFr: "description_fr" in row ? row.description_fr ?? null : null,
        priceCents: priced.listCents,
        discountPercent: priced.discountPercent,
        imagePath: row.image_path,
        sortOrder: row.sort_order,
        isActive: row.is_active,
        isPublished: row.is_published,
        isFeatured: row.is_featured,
        freeDelivery: row.free_delivery === true,
        priceIncludesTva: row.price_includes_tva === true,
        pointsEarn: row.points_earn ?? 0,
        stockStatus: row.stock_status,
        dietaryLabels: labels(row.dietary_labels),
        images: [],
        variants: [],
        addons: [],
      };
    }),
    total: count ?? 0,
    pageSize,
  };
}

export async function getProduct(
  businessId: string,
  productId: string,
): Promise<MenuProductRecord | null> {
  const id = parseBusinessId(productId);
  if (!id) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  let productResult = await supabase
    .from("menu_products")
    .select(productColumnsFr)
    .eq("business_id", businessId)
    .eq("id", id)
    .maybeSingle();
  if (productResult.error && missingFrench(productResult.error)) {
    productResult = await supabase
      .from("menu_products")
      .select(productColumns)
      .eq("business_id", businessId)
      .eq("id", id)
      .maybeSingle() as typeof productResult;
  }
  const { data, error } = productResult;

  if (error) {
    throwQueryError(error);
  }
  if (!data) {
    return null;
  }

  const loadOptions = async (table: "product_variants" | "product_addons") => {
    let options = await supabase
      .from(table)
      .select(optionColumnsFr)
      .eq("business_id", businessId)
      .eq("product_id", id)
      .order("sort_order", { ascending: true });
    if (options.error && missingFrench(options.error)) {
      options = await supabase
        .from(table)
        .select(optionColumns)
        .eq("business_id", businessId)
        .eq("product_id", id)
        .order("sort_order", { ascending: true }) as typeof options;
    }
    return options;
  };

  const [images, variants, addons] = await Promise.all([
    supabase
      .from("product_images")
      .select("id, image_path, sort_order")
      .eq("business_id", businessId)
      .eq("product_id", id)
      .order("sort_order", { ascending: true }),
    loadOptions("product_variants"),
    loadOptions("product_addons"),
  ]);

  if (images.error || variants.error || addons.error) {
    throwQueryError(images.error ?? variants.error ?? addons.error);
  }

  const priced = productListPricing(data.discount_percent, data.price_cents, data.compare_at_cents);

  return {
    id: data.id,
    categoryId: data.category_id,
    name: data.name,
    nameAr: data.name_ar,
    nameFr: data.name_fr ?? null,
    description: data.description,
    descriptionAr: data.description_ar,
    descriptionFr: data.description_fr ?? null,
    priceCents: priced.listCents,
    discountPercent: priced.discountPercent,
    imagePath: data.image_path,
    sortOrder: data.sort_order,
    isActive: data.is_active,
    isPublished: data.is_published,
    isFeatured: data.is_featured,
    freeDelivery: data.free_delivery === true,
    priceIncludesTva: data.price_includes_tva === true,
    pointsEarn: data.points_earn ?? 0,
    stockStatus: data.stock_status,
    dietaryLabels: labels(data.dietary_labels),
    images: (images.data ?? []).map((image) => ({
      id: image.id,
      path: image.image_path,
      sortOrder: image.sort_order,
    })),
    variants: (variants.data ?? []).map(optionFrom),
    addons: (addons.data ?? []).map(optionFrom),
  };
}

/** The saved theme name. Pass it to `resolveMenuTheme` with the business type. */
export async function menuThemeSetting(businessId: string): Promise<string | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_theme_settings")
    .select("menu_theme")
    .eq("business_id", businessId)
    .maybeSingle();
  if (error) {
    throwQueryError(error);
  }

  return data?.menu_theme ?? null;
}

function optionFrom(row: {
  id: string;
  name: string;
  name_ar: string | null;
  name_fr?: string | null;
  price_cents: number;
  sort_order: number;
  is_active: boolean;
}): MenuOptionRecord {
  return {
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    nameFr: row.name_fr ?? null,
    priceCents: row.price_cents,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

/** Normalize stored product pricing to list price + optional percent discount. */
function productListPricing(
  discountPercent: unknown,
  priceCents: number,
  compareAtCents: number | null,
): { listCents: number; discountPercent: number | null } {
  if (typeof discountPercent === "number" && Number.isSafeInteger(discountPercent) && discountPercent >= 1 && discountPercent <= 90) {
    return { listCents: priceCents, discountPercent };
  }
  if (compareAtCents !== null && compareAtCents > priceCents && priceCents > 0) {
    return {
      listCents: compareAtCents,
      discountPercent: Math.max(1, Math.min(90, Math.round((1 - priceCents / compareAtCents) * 100))),
    };
  }
  return { listCents: priceCents, discountPercent: null };
}
