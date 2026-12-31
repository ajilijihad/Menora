import { z } from "zod";

import { parseBusinessId } from "@/lib/businesses/ids";

import { isCurrencyCode, minorUnits, type CurrencyCode } from "./money";

export const dietaryLabels = [
  "vegetarian",
  "vegan",
  "spicy",
  "gluten",
  "dairy",
  "nuts",
  "shellfish",
  "sesame",
] as const;

export type DietaryLabel = (typeof dietaryLabels)[number];

export const menuFilters = ["all", "published", "draft", "out_of_stock", "featured"] as const;
export type MenuFilter = (typeof menuFilters)[number];

export const menuMessageCodes = [
  "name_required",
  "name_too_long",
  "name_ar_required",
  "name_ar_too_long",
  "description_too_long",
  "price_invalid",
  "discount_invalid",
  "category_invalid",
  "labels_invalid",
  "variant_invalid",
  "addon_invalid",
  "theme_invalid",
  "appearance_invalid",
  "image_type",
  "image_too_large",
  "image_failed",
  "image_limit",
  "forbidden",
  "not_found",
  "save_failed",
  "name_taken",
  "saved",
  "created",
  "deleted",
  "rate_limited",
  "unconfigured",
  "plan_limit",
  "category_plan_limit",
  "theme_locked",
] as const;

export type MenuMessageCode = (typeof menuMessageCodes)[number];

export type PricedOption = {
  id: string | null;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  priceCents: number;
  isActive: boolean;
};

export type CategoryInput = {
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  isActive: boolean;
  isPublished: boolean;
};

export type ProductInput = {
  categoryId: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  priceCents: number;
  discountPercent: number | null;
  isActive: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  freeDelivery: boolean;
  priceIncludesTva: boolean;
  pointsEarn: number;
  stockStatus: "in_stock" | "out_of_stock";
  dietaryLabels: DietaryLabel[];
  variants: PricedOption[];
  addons: PricedOption[];
};

export const categoryNameMax = 120;
export const categoryDescriptionMax = 2000;
export const productNameMax = 160;
export const productDescriptionMax = 4000;

const categorySchema = z.object({
  name: z.string().trim().min(1).max(categoryNameMax),
  nameAr: z.string().trim().max(categoryNameMax).nullable(),
  nameFr: z.string().trim().max(categoryNameMax).nullable(),
  description: z.string().trim().max(categoryDescriptionMax).nullable(),
  descriptionAr: z.string().trim().max(categoryDescriptionMax).nullable(),
  descriptionFr: z.string().trim().max(categoryDescriptionMax).nullable(),
  isActive: z.boolean(),
  isPublished: z.boolean(),
});

const optionSchema = z.object({
  id: z.string().nullable(),
  name: z.string().trim().min(1).max(120),
  nameAr: z.string().trim().min(1).max(120).nullable(),
  nameFr: z.string().trim().max(120).nullable(),
  priceCents: z.number().int().min(0).max(2_000_000_000),
  isActive: z.boolean(),
});

const productSchema = categorySchema.extend({
  categoryId: z.string(),
  description: z.string().trim().max(productDescriptionMax).nullable(),
  descriptionAr: z.string().trim().max(productDescriptionMax).nullable(),
  descriptionFr: z.string().trim().max(productDescriptionMax).nullable(),
  name: z.string().trim().min(1).max(productNameMax),
  nameAr: z.string().trim().max(productNameMax).nullable(),
  nameFr: z.string().trim().max(productNameMax).nullable(),
  priceCents: z.number().int().min(0).max(2_000_000_000),
  discountPercent: z.number().int().min(1).max(90).nullable(),
  isFeatured: z.boolean(),
  freeDelivery: z.boolean(),
  priceIncludesTva: z.boolean(),
  pointsEarn: z.number().int().min(0).max(1_000_000),
  stockStatus: z.enum(["in_stock", "out_of_stock"]),
  dietaryLabels: z.array(z.enum(dietaryLabels)).max(dietaryLabels.length),
  variants: z.array(optionSchema).max(20),
  addons: z.array(optionSchema).max(30),
});

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optionalText(value: unknown): string | null {
  const trimmed = text(value);
  return trimmed.length === 0 ? null : trimmed;
}

function checked(source: Record<string, unknown>, name: string): boolean {
  const value = source[name];
  if (Array.isArray(value)) {
    return value.some((entry) => entry === "on" || entry === "true" || entry === "1");
  }
  return value === "on" || value === "true" || value === "1";
}

function strings(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((entry): entry is string => typeof entry === "string");
  }
  if (typeof value === "string") {
    return [value];
  }
  return [];
}

export function readFormLists(formData: FormData): Record<string, unknown> {
  const source: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string") {
      continue;
    }
    const existing = source[key];
    if (Array.isArray(existing)) {
      existing.push(value);
    } else if (typeof existing === "string") {
      source[key] = [existing, value];
    } else {
      source[key] = value;
    }
  }
  return source;
}

function options(
  source: Record<string, unknown>,
  prefix: "variant" | "addon",
  exponent: number,
): PricedOption[] | null {
  const names = strings(source[`${prefix}Name`]);
  const arabic = strings(source[`${prefix}NameAr`]);
  const french = strings(source[`${prefix}NameFr`]);
  const prices = strings(source[`${prefix}Price`]);
  const ids = strings(source[`${prefix}Id`]);
  const active = strings(source[`${prefix}Active`]);
  const length = Math.max(names.length, arabic.length, french.length, prices.length, ids.length, active.length);
  if (
    length > 0 &&
    [names, arabic, french, prices, ids, active].some((list) => list.length !== length)
  ) {
    return null;
  }

  const rows: PricedOption[] = [];
  for (let index = 0; index < length; index += 1) {
    const name = text(names[index]);
    const nameAr = optionalText(arabic[index]);
    const nameFr = optionalText(french[index]);
    const price = text(prices[index]);
    const id = text(ids[index]);
    const isActive = active[index] !== "0";
    if (!name && !nameAr && !nameFr && !price && !id) {
      continue;
    }
    const priceCents = minorUnits(price || "0", exponent);
    const parsedId = id ? parseBusinessId(id) : null;
    if (!name || priceCents === null || (id && !parsedId)) {
      return null;
    }
    rows.push({ id: parsedId, name, nameAr, nameFr, priceCents, isActive });
  }

  const seen = new Set<string>();
  for (const row of rows) {
    const key = row.name.toLowerCase();
    if (seen.has(key)) {
      return null;
    }
    seen.add(key);
  }

  return rows;
}

export function parseCategoryForm(
  source: Record<string, unknown>,
): { ok: true; data: CategoryInput } | { ok: false; message: MenuMessageCode } {
  const candidate = {
    name: text(source.name),
    nameAr: optionalText(source.nameAr),
    nameFr: optionalText(source.nameFr),
    description: optionalText(source.description),
    descriptionAr: optionalText(source.descriptionAr),
    descriptionFr: optionalText(source.descriptionFr),
    isActive: checked(source, "isActive"),
    isPublished: checked(source, "isPublished"),
  };
  const parsed = categorySchema.safeParse(candidate);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    if (field === "name") {
      return { ok: false, message: candidate.name.length > 120 ? "name_too_long" : "name_required" };
    }
    if (field === "nameAr") {
      return { ok: false, message: "name_ar_too_long" };
    }
    if (field === "nameFr") {
      return { ok: false, message: "name_too_long" };
    }
    return { ok: false, message: "description_too_long" };
  }
  return { ok: true, data: parsed.data };
}

export function parseProductForm(
  source: Record<string, unknown>,
  exponent: number,
): { ok: true; data: ProductInput } | { ok: false; message: MenuMessageCode } {
  const priceCents = minorUnits(text(source.price), exponent);
  const discountText = text(source.discount);
  const discountPercent = parseDiscountPercent(discountText);
  const labels = strings(source.label).filter((label): label is DietaryLabel =>
    dietaryLabels.some((allowed) => allowed === label),
  );
  const variants = options(source, "variant", exponent);
  const addons = options(source, "addon", exponent);
  const categoryId = parseBusinessId(source.categoryId);

  if (priceCents === null) {
    return { ok: false, message: "price_invalid" };
  }
  if (discountText && discountPercent === null) {
    return { ok: false, message: "discount_invalid" };
  }
  if (!categoryId) {
    return { ok: false, message: "category_invalid" };
  }
  if (strings(source.label).length !== labels.length) {
    return { ok: false, message: "labels_invalid" };
  }
  if (!variants) {
    return { ok: false, message: "variant_invalid" };
  }
  if (!addons) {
    return { ok: false, message: "addon_invalid" };
  }

  const pointsEarnRaw = Number(text(source.pointsEarn) || "0");
  const pointsEarn = Number.isInteger(pointsEarnRaw) ? pointsEarnRaw : NaN;
  if (!Number.isInteger(pointsEarn) || pointsEarn < 0 || pointsEarn > 1_000_000) {
    return { ok: false, message: "price_invalid" };
  }

  const candidate = {
    categoryId,
    name: text(source.name),
    nameAr: optionalText(source.nameAr),
    nameFr: optionalText(source.nameFr),
    description: optionalText(source.description),
    descriptionAr: optionalText(source.descriptionAr),
    descriptionFr: optionalText(source.descriptionFr),
    priceCents,
    discountPercent,
    isActive: checked(source, "isActive"),
    isPublished: checked(source, "isPublished"),
    isFeatured: checked(source, "isFeatured"),
    freeDelivery: checked(source, "freeDelivery"),
    priceIncludesTva: checked(source, "priceIncludesTva"),
    pointsEarn,
    stockStatus: source.outOfStock === "on" || source.outOfStock === "1" ? "out_of_stock" : "in_stock",
    dietaryLabels: labels,
    variants,
    addons,
  } as const;

  const parsed = productSchema.safeParse(candidate);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    if (field === "name") {
      return { ok: false, message: candidate.name.length > 160 ? "name_too_long" : "name_required" };
    }
    if (field === "nameAr") {
      return { ok: false, message: "name_ar_too_long" };
    }
    if (field === "nameFr") {
      return { ok: false, message: "name_too_long" };
    }
    if (field === "discountPercent") return { ok: false, message: "discount_invalid" };
    if (field === "variants") return { ok: false, message: "variant_invalid" };
    if (field === "addons") return { ok: false, message: "addon_invalid" };
    if (field === "dietaryLabels") return { ok: false, message: "labels_invalid" };
    if (field.startsWith("description")) return { ok: false, message: "description_too_long" };
    return { ok: false, message: "save_failed" };
  }

  return { ok: true, data: parsed.data };
}

function parseDiscountPercent(value: string): number | null {
  if (!value) {
    return null;
  }
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 90) {
    return null;
  }
  return amount;
}

export function parseCurrency(value: unknown): CurrencyCode | null {
  const code = text(value).toUpperCase();
  return isCurrencyCode(code) ? code : null;
}

export function parseMenuFilter(value: unknown): MenuFilter {
  const filter = text(value);
  return menuFilters.find((item) => item === filter) ?? "all";
}

export function parsePage(value: unknown): number {
  const page = Number(text(value) || "1");
  if (!Number.isInteger(page) || page < 1 || page > 10_000) {
    return 1;
  }
  return page;
}

export function searchTerm(value: unknown): string {
  return text(value)
    .slice(0, 80)
    .replace(/[%_,\\]/g, "")
    .trim();
}

export function messageFromMenuQuery(value: string | string[] | undefined): MenuMessageCode | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return menuMessageCodes.find((code) => code === raw) ?? null;
}
