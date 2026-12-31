import { isSafeMediaPath } from "@/lib/businesses/media";
import {
  businessTypes,
  parseOpeningHours,
  parseSocialLinks,
  socialNetworks,
  timeZones,
  weekDays,
  type BusinessType,
  type OpeningHours,
  type SocialLinks,
  type SocialNetwork,
  type WeekDay,
} from "@/lib/businesses/schema";
import { isPublicSlug } from "@/lib/businesses/slug";
import { normalizeEnabledLanguages, type Locale } from "@/lib/i18n/locales";
import type { PointsEarnMode } from "@/lib/orders/loyalty";
import { defaultTvaRatePercent, displayUnitMinor } from "@/lib/orders/tax";

import { appearanceFromRow, menuThemes, normalizeMenuTheme, type MenuAppearance, type MenuTheme } from "./appearance";
import { parseCategoryIcon, type CategoryIcon } from "./category-icons";
import { isSafeCategoryImagePath, isSafeMenuImagePath, menuImageUrl } from "./media";
import { dietaryLabels, type DietaryLabel } from "./schema";
import { currencyExponent, formatMinor, saleMinorUnits } from "./money";

export { menuThemes, type MenuTheme };

export type PublicOption = {
  id: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  /** Base sale price (what the order is charged before TVA). */
  priceMinor: number;
  /** Price shown to customers: base price plus TVA when TVA applies to the product. */
  displayPriceMinor: number;
  listMinor: number | null;
  priceLabel: string;
};

export type PublicProduct = {
  id: string;
  categoryId: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  /** Base sale price (what the order is charged before TVA). */
  priceMinor: number;
  compareMinor: number | null;
  /** True when the stored price already includes TVA. */
  priceIncludesTva: boolean;
  /** Price shown to customers (base price plus TVA when it applies). */
  displayPriceMinor: number;
  displayCompareMinor: number | null;
  discountPercent: number | null;
  priceLabel: string;
  compareAtLabel: string | null;
  imageUrls: string[];
  unavailable: boolean;
  featured: boolean;
  freeDelivery: boolean;
  pointsEarn: number;
  bestSellerRank: number | null;
  labels: DietaryLabel[];
  variants: PublicOption[];
  addons: PublicOption[];
};

export type PublicCategory = {
  id: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  icon: CategoryIcon | null;
  imageUrl: string | null;
  products: PublicProduct[];
};

export type PublicOrdering = {
  enabled: boolean;
  deliveryEnabled: boolean;
  dineInEnabled: boolean;
  reservationEnabled: boolean;
  reservationMaxDurationMinutes: number;
  deliveryFeeCents: number;
  freeDeliveryMinCents: number | null;
  deliveryEtaMinutes: number | null;
  showRatings: boolean;
  pointsEnabled: boolean;
  pointsEarnMode: PointsEarnMode;
  pointsPerCurrency: number;
  pointsEarnPerCurrency: number;
  tvaEnabled: boolean;
  tvaRatePercent: number;
  pricesIncludeTva: boolean;
  taxes: PublicTax[];
};

export type PublicTax = {
  id: string;
  name: string;
  amountCents: number;
};

export type PublicRating = {
  average: number;
  count: number;
};

export type PublicAd = {
  id: string;
  imageUrl: string;
  linkUrl: string | null;
};

export type AdPlacement = "banner" | "intro";

export type PublicMenu = {
  businessId: string;
  slug: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  businessType: BusinessType;
  description: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  currency: string;
  theme: MenuTheme;
  appearance: MenuAppearance;
  logoUrl: string | null;
  coverUrl: string | null;
  phone: string | null;
  address: string | null;
  mapUrl: string | null;
  hours: OpeningHours;
  socialLinks: SocialLinks;
  timeZone: string;
  ordering: PublicOrdering;
  rating: PublicRating | null;
  defaultLanguage: "en" | "ar" | "fr";
  enabledLanguages: Locale[];
  categories: PublicCategory[];
  featured: PublicProduct[];
  ads: PublicAd[];
  introAds: PublicAd[];
};

export function publicMenuTag(slug: string) {
  return `public-menu-v16:${slug}`;
}

export const disabledPublicOrdering: PublicOrdering = {
  enabled: false,
  deliveryEnabled: false,
  dineInEnabled: false,
  reservationEnabled: false,
  reservationMaxDurationMinutes: 180,
  deliveryFeeCents: 0,
  freeDeliveryMinCents: null,
  showRatings: false,
  deliveryEtaMinutes: null,
  pointsEnabled: false,
  pointsEarnMode: "order_total",
  pointsPerCurrency: 10,
  pointsEarnPerCurrency: 1,
  tvaEnabled: false,
  tvaRatePercent: defaultTvaRatePercent,
  pricesIncludeTva: false,
  taxes: [],
};

export function parseMenuTheme(value: unknown): MenuTheme | null {
  return normalizeMenuTheme(value);
}

export function resolveMenuTheme(stored: string | null | undefined, businessType: string): MenuTheme {
  const chosen = parseMenuTheme(stored);
  if (chosen) {
    return chosen;
  }

  if (businessType === "cafe") {
    return "clean-light";
  }

  if (businessType === "bakery") {
    return "traditional-beige";
  }

  if (businessType === "other") {
    return "fresh-green";
  }

  return "modern-dark";
}

export function localizedPublicMenu(menu: PublicMenu, locale: Locale): PublicMenu {
  const name = localizedText(locale, menu.name, menu.nameAr, menu.nameFr);
  const description =
    locale === "ar"
      ? (menu.descriptionAr ?? menu.description)
      : locale === "fr"
        ? (menu.descriptionFr ?? menu.description)
        : menu.description;
  if (name === menu.name && description === menu.description) {
    return menu;
  }

  return { ...menu, name, description };
}

export function localizedText(
  locale: Locale,
  english: string,
  arabic: string | null,
  french?: string | null,
): string {
  if (locale === "ar") {
    const arabicText = arabic?.trim() ?? "";
    return arabicText.length > 0 ? arabicText : english;
  }

  if (locale === "fr") {
    const frenchText = french?.trim() ?? "";
    return frenchText.length > 0 ? frenchText : english;
  }

  return english;
}

export function secondaryText(
  locale: Locale,
  english: string,
  arabic: string | null,
  french?: string | null,
): string | null {
  const primary = localizedText(locale, english, arabic, french);
  const other = locale === "ar" || locale === "fr" ? english : arabic?.trim() ?? "";
  if (!other || other === primary) {
    return null;
  }

  return other;
}

export function filterPublicMenu(menu: PublicMenu, query: string): PublicMenu {
  const term = query.trim().toLocaleLowerCase();
  if (!term) {
    return menu;
  }

  const categories = menu.categories
    .map((category) => ({
      ...category,
      products: category.products.filter((product) => matchesProduct(product, category, term)),
    }))
    .filter((category) => category.products.length > 0);
  const visible = new Set(categories.flatMap((category) => category.products.map((product) => product.id)));

  return {
    ...menu,
    categories,
    featured: menu.featured.filter((product) => visible.has(product.id)),
  };
}

function matchesProduct(product: PublicProduct, category: PublicCategory, term: string): boolean {
  return [
    product.name,
    product.nameAr,
    product.nameFr,
    product.description,
    product.descriptionAr,
    product.descriptionFr,
    category.name,
    category.nameAr,
    category.nameFr,
    ...product.labels,
    ...product.variants.flatMap((option) => [option.name, option.nameAr, option.nameFr]),
    ...product.addons.flatMap((option) => [option.name, option.nameAr, option.nameFr]),
  ].some((value) => value?.toLocaleLowerCase().includes(term));
}

const phonePattern = /^\+?[0-9][0-9 ()-]{6,31}$/;

export function phoneHref(phone: string | null): string | null {
  if (!phone || !phonePattern.test(phone)) {
    return null;
  }

  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length > 0 ? `tel:${digits}` : null;
}

type BusinessSource = {
  name?: unknown;
  name_ar?: unknown;
  name_fr?: unknown;
  slug?: unknown;
  description?: unknown;
  description_ar?: unknown;
  description_fr?: unknown;
  currency?: unknown;
  business_type?: unknown;
  logo_path?: unknown;
  cover_path?: unknown;
  phone?: unknown;
  address?: unknown;
  map_url?: unknown;
  opening_hours?: unknown;
  social_links?: unknown;
  time_zone?: unknown;
  default_language?: unknown;
  enabled_languages?: unknown;
};

type CategorySource = {
  id?: unknown;
  name?: unknown;
  name_ar?: unknown;
  name_fr?: unknown;
  description?: unknown;
  description_ar?: unknown;
  description_fr?: unknown;
  icon?: unknown;
  image_path?: unknown;
  sort_order?: unknown;
};

type ProductSource = {
  id?: unknown;
  category_id?: unknown;
  name?: unknown;
  name_ar?: unknown;
  name_fr?: unknown;
  description?: unknown;
  description_ar?: unknown;
  description_fr?: unknown;
  price_cents?: unknown;
  discount_percent?: unknown;
  compare_at_cents?: unknown;
  stock_status?: unknown;
  is_featured?: unknown;
  free_delivery?: unknown;
  price_includes_tva?: unknown;
  points_earn?: unknown;
  dietary_labels?: unknown;
  sort_order?: unknown;
};

type OptionSource = {
  id?: unknown;
  product_id?: unknown;
  name?: unknown;
  name_ar?: unknown;
  name_fr?: unknown;
  price_cents?: unknown;
  sort_order?: unknown;
};

type ImageSource = {
  product_id?: unknown;
  image_path?: unknown;
  sort_order?: unknown;
};

type AdSource = {
  id?: unknown;
  image_path?: unknown;
  link_url?: unknown;
  placement?: unknown;
  sort_order?: unknown;
};

type SortableCategory = PublicCategory & { sortOrder: number };
type SortableProduct = PublicProduct & { sortOrder: number };

export function assemblePublicMenu(input: {
  businessId: string;
  business: BusinessSource;
  theme: string | null;
  themeSettings?: Parameters<typeof appearanceFromRow>[1];
  supabaseUrl: string;
  categories: CategorySource[];
  products: ProductSource[];
  variants: OptionSource[];
  addons: OptionSource[];
  images: ImageSource[];
  ads?: AdSource[];
  bestSellerRanks?: Record<string, number>;
  ordering?: PublicOrdering | null;
  rating?: PublicRating | null;
}): PublicMenu | null {
  const slug = typeof input.business.slug === "string" ? input.business.slug : "";
  const name = typeof input.business.name === "string" ? input.business.name.trim() : "";
  if (!isPublicSlug(slug) || name.length === 0 || !textId(input.businessId)) {
    return null;
  }

  const currency = typeof input.business.currency === "string" ? input.business.currency : "";
  const exponent = currencyExponent(currency);
  if (exponent === null) {
    return null;
  }

  const rawType = typeof input.business.business_type === "string" ? input.business.business_type : "other";
  const businessType: BusinessType = businessTypes.find((type) => type === rawType) ?? "other";
  const categories = input.categories
    .map((category) => toCategory(category, input.supabaseUrl, input.businessId))
    .filter((category): category is SortableCategory => category !== null)
    .sort((left, right) => left.sortOrder - right.sortOrder);

  const categoryIds = new Set(categories.map((category) => category.id));
  const variantsByProduct = groupOptions(input.variants, exponent);
  const addonsByProduct = groupOptions(input.addons, exponent);
  const imagesByProduct = groupImages(input.images, input.supabaseUrl, input.businessId);

  const bestSellerRanks = input.bestSellerRanks ?? {};
  const tva: TvaDisplay = {
    enabled: input.ordering?.tvaEnabled === true,
    ratePercent: input.ordering?.tvaRatePercent ?? defaultTvaRatePercent,
    pricesIncludeTva: input.ordering?.pricesIncludeTva === true,
  };
  const products = input.products
    .map((product) =>
      toProduct(
        product,
        exponent,
        currency,
        categoryIds,
        variantsByProduct,
        addonsByProduct,
        imagesByProduct,
        bestSellerRanks,
        tva,
      ),
    )
    .filter((product): product is SortableProduct => product !== null)
    .sort((left, right) => left.sortOrder - right.sortOrder);

  const withProducts = categories
    .map((category) => ({
      ...category,
      products: products.filter((product) => product.categoryId === category.id),
    }))
    .filter((category) => category.products.length > 0);

  const featured = products.filter((product) => product.featured);
  const storedTheme = typeof input.themeSettings?.menu_theme === "string" ? input.themeSettings.menu_theme : input.theme;
  const theme = resolveMenuTheme(storedTheme, businessType);
  const appearance = appearanceFromRow(theme, { ...(input.themeSettings ?? {}), menu_theme: theme });

  return {
    businessId: input.businessId,
    slug,
    name,
    nameAr: optionalText(input.business.name_ar),
    nameFr: optionalText(input.business.name_fr),
    businessType,
    description: optionalText(input.business.description),
    descriptionAr: optionalText(input.business.description_ar),
    descriptionFr: optionalText(input.business.description_fr),
    currency,
    theme: appearance.theme,
    appearance,
    logoUrl: mediaUrl(input.supabaseUrl, input.business.logo_path, "logo"),
    coverUrl: mediaUrl(input.supabaseUrl, input.business.cover_path, "cover"),
    phone: optionalPhone(input.business.phone),
    address: optionalText(input.business.address),
    mapUrl: optionalHttps(input.business.map_url),
    hours: parseOpeningHours(input.business.opening_hours),
    socialLinks: parseSocialLinks(input.business.social_links),
    timeZone: parseTimeZone(input.business.time_zone),
    ordering: input.ordering ?? disabledPublicOrdering,
    rating: input.rating ?? null,
    defaultLanguage: input.business.default_language === "ar" || input.business.default_language === "fr" ? input.business.default_language : "en",
    enabledLanguages: normalizeEnabledLanguages(
      input.business.enabled_languages,
      input.business.default_language === "ar" || input.business.default_language === "fr" ? input.business.default_language : "en",
    ),
    categories: withProducts.map(stripSort),
    featured: featured.map(stripProductSort),
    ads: toPublicAds(input.ads ?? [], input.supabaseUrl, input.businessId, "banner"),
    introAds: toPublicAds(input.ads ?? [], input.supabaseUrl, input.businessId, "intro"),
  };
}

function toPublicAds(
  rows: AdSource[],
  supabaseUrl: string,
  businessId: string,
  placement: AdPlacement,
): PublicAd[] {
  return rows
    .map((row) => {
      const id = textId(row.id);
      const path = typeof row.image_path === "string" ? row.image_path : null;
      const rowPlacement = row.placement === "intro" ? "intro" : "banner";
      if (!id || !path || rowPlacement !== placement || !isSafeMediaPath(businessId, path, "ad")) {
        return null;
      }
      const imageUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/business-media/${path}`;
      const link =
        typeof row.link_url === "string" && /^https:\/\//i.test(row.link_url.trim())
          ? row.link_url.trim()
          : null;
      const sortOrder = typeof row.sort_order === "number" ? row.sort_order : 0;
      return { id, imageUrl, linkUrl: link, sortOrder };
    })
    .filter((ad): ad is PublicAd & { sortOrder: number } => ad !== null)
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(({ sortOrder: _sort, ...ad }) => ad);
}

function toCategory(source: CategorySource, supabaseUrl: string, businessId: string): SortableCategory | null {
  const id = textId(source.id);
  const name = typeof source.name === "string" ? source.name.trim() : "";
  if (!id || name.length === 0) {
    return null;
  }

  const imagePath = typeof source.image_path === "string" ? source.image_path : null;
  const imageUrl =
    imagePath && isSafeCategoryImagePath(businessId, id, imagePath)
      ? menuImageUrl(supabaseUrl, imagePath)
      : null;

  return {
    id,
    name,
    nameAr: optionalText(source.name_ar),
    nameFr: optionalText(source.name_fr),
    description: optionalText(source.description),
    descriptionAr: optionalText(source.description_ar),
    descriptionFr: optionalText(source.description_fr),
    icon: imageUrl ? null : parseCategoryIcon(source.icon),
    imageUrl,
    products: [],
    sortOrder: numberOrZero(source.sort_order),
  };
}

function toProduct(
  source: ProductSource,
  exponent: number,
  currency: string,
  categoryIds: Set<string>,
  variantsByProduct: Map<string, PublicOption[]>,
  addonsByProduct: Map<string, PublicOption[]>,
  imagesByProduct: Map<string, string[]>,
  bestSellerRanks: Record<string, number>,
  tva: TvaDisplay,
): SortableProduct | null {
  const id = textId(source.id);
  const categoryId = textId(source.category_id);
  const name = typeof source.name === "string" ? source.name.trim() : "";
  const storedPrice = integer(source.price_cents);
  if (!id || !categoryId || !categoryIds.has(categoryId) || name.length === 0 || storedPrice === null) {
    return null;
  }

  const priced = publicListPricing(source.discount_percent, storedPrice, integer(source.compare_at_cents));
  const salePrice = priced.pricesAreList
    ? saleMinorUnits(priced.listCents, priced.discountPercent)
    : storedPrice;
  const priceLabel = moneyLabel(salePrice, exponent, currency);
  if (!priceLabel) {
    return null;
  }

  const compareMinor =
    priced.discountPercent !== null && priced.listCents > salePrice ? priced.listCents : null;
  const compareAtLabel = compareMinor !== null ? moneyLabel(compareMinor, exponent, currency) : null;
  const variants = priced.pricesAreList
    ? discountOptions(variantsByProduct.get(id) ?? [], priced.discountPercent, exponent)
    : scaleLegacyVariantLists(variantsByProduct.get(id) ?? [], salePrice, compareMinor, exponent);
  // Business TVA page controls this for every product — not a per-item flag.
  const priceIncludesTva = tva.pricesIncludeTva;
  const display = (amount: number) =>
    displayUnitMinor(amount, priceIncludesTva, tva.enabled, tva.ratePercent);

  return {
    id,
    categoryId,
    name,
    nameAr: optionalText(source.name_ar),
    nameFr: optionalText(source.name_fr),
    description: optionalText(source.description),
    descriptionAr: optionalText(source.description_ar),
    descriptionFr: optionalText(source.description_fr),
    priceMinor: salePrice,
    compareMinor,
    priceIncludesTva,
    displayPriceMinor: display(salePrice),
    displayCompareMinor: compareMinor !== null ? display(compareMinor) : null,
    discountPercent: priced.discountPercent,
    priceLabel,
    compareAtLabel,
    imageUrls: imagesByProduct.get(id) ?? [],
    unavailable: source.stock_status === "out_of_stock",
    featured: source.is_featured === true,
    freeDelivery: source.free_delivery === true,
    pointsEarn:
      typeof source.points_earn === "number"
      && Number.isInteger(source.points_earn)
      && source.points_earn >= 0
        ? source.points_earn
        : 0,
    bestSellerRank:
      typeof bestSellerRanks[id] === "number"
      && bestSellerRanks[id]! >= 1
      && bestSellerRanks[id]! <= 5
        ? bestSellerRanks[id]!
        : null,
    labels: labelsFrom(source.dietary_labels),
    variants: variants.map((option) => ({ ...option, displayPriceMinor: display(option.priceMinor) })),
    addons: (addonsByProduct.get(id) ?? []).map((option) => ({
      ...option,
      displayPriceMinor: display(option.priceMinor),
    })),
    sortOrder: numberOrZero(source.sort_order),
  };
}

type TvaDisplay = { enabled: boolean; ratePercent: number; pricesIncludeTva: boolean };

function discountOptions(
  options: PublicOption[],
  discountPercent: number | null,
  exponent: number,
): PublicOption[] {
  if (discountPercent === null) {
    return options;
  }

  return options.map((option) => {
    const listMinor = option.listMinor ?? option.priceMinor;
    const sale = saleMinorUnits(listMinor, discountPercent);
    return {
      ...option,
      priceMinor: sale,
      listMinor: listMinor > sale ? listMinor : null,
      priceLabel: formatMinor(sale, exponent),
    };
  });
}

function publicListPricing(
  discountPercent: unknown,
  priceCents: number,
  compareAtCents: number | null,
): { listCents: number; discountPercent: number | null; pricesAreList: boolean } {
  if (
    typeof discountPercent === "number"
    && Number.isSafeInteger(discountPercent)
    && discountPercent >= 1
    && discountPercent <= 90
  ) {
    return { listCents: priceCents, discountPercent, pricesAreList: true };
  }
  if (compareAtCents !== null && compareAtCents > priceCents && priceCents > 0) {
    return {
      listCents: compareAtCents,
      discountPercent: Math.max(1, Math.min(90, Math.round((1 - priceCents / compareAtCents) * 100))),
      pricesAreList: false,
    };
  }
  return { listCents: priceCents, discountPercent: null, pricesAreList: true };
}

/** Pre-migration variants are already sale prices; attach proportional list amounts for display. */
function scaleLegacyVariantLists(
  options: PublicOption[],
  salePrice: number,
  listPrice: number | null,
  exponent: number,
): PublicOption[] {
  if (listPrice === null || listPrice <= salePrice || salePrice <= 0) {
    return options;
  }

  return options.map((option) => {
    const listMinor = Math.round((option.priceMinor * listPrice) / salePrice);
    return {
      ...option,
      listMinor: listMinor > option.priceMinor ? listMinor : null,
      priceLabel: formatMinor(option.priceMinor, exponent),
    };
  });
}

function groupOptions(rows: OptionSource[], exponent: number): Map<string, PublicOption[]> {
  const grouped = new Map<string, Array<PublicOption & { sortOrder: number }>>();
  for (const row of rows) {
    const productId = textId(row.product_id);
    const id = textId(row.id);
    const name = typeof row.name === "string" ? row.name.trim() : "";
    const price = integer(row.price_cents);
    if (!productId || !id || name.length === 0 || price === null) {
      continue;
    }

    const priceLabel = formatMinor(price, exponent);
    if (!priceLabel) {
      continue;
    }

    const list = grouped.get(productId) ?? [];
    list.push({
      id,
      name,
      nameAr: optionalText(row.name_ar),
      nameFr: optionalText(row.name_fr),
      priceMinor: price,
      displayPriceMinor: price,
      listMinor: null,
      priceLabel,
      sortOrder: numberOrZero(row.sort_order),
    });
    grouped.set(productId, list);
  }

  const result = new Map<string, PublicOption[]>();
  for (const [productId, list] of grouped) {
    result.set(
      productId,
      list.sort((left, right) => left.sortOrder - right.sortOrder).map(({ sortOrder: _sort, ...option }) => option),
    );
  }

  return result;
}

function groupImages(rows: ImageSource[], supabaseUrl: string, businessId: string | null): Map<string, string[]> {
  const grouped = new Map<string, Array<{ url: string; sortOrder: number }>>();
  for (const row of rows) {
    const productId = textId(row.product_id);
    const path = typeof row.image_path === "string" ? row.image_path : "";
    if (!productId || !businessId || !isSafeMenuImagePath(businessId, productId, path)) {
      continue;
    }

    const list = grouped.get(productId) ?? [];
    list.push({
      url: `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/menu-media/${path}`,
      sortOrder: numberOrZero(row.sort_order),
    });
    grouped.set(productId, list);
  }

  const result = new Map<string, string[]>();
  for (const [productId, list] of grouped) {
    // Public UI only renders the primary image; keep payload small.
    const primary = list.sort((left, right) => left.sortOrder - right.sortOrder)[0];
    result.set(productId, primary ? [primary.url] : []);
  }

  return result;
}

function mediaUrl(supabaseUrl: string, path: unknown, kind: "logo" | "cover" | "ad"): string | null {
  if (typeof path !== "string") {
    return null;
  }

  const businessId = path.split("/")[0] ?? "";
  if (!isSafeMediaPath(businessId, path, kind)) {
    return null;
  }

  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/business-media/${path}`;
}

function moneyLabel(amount: number, exponent: number, currency: string): string | null {
  const formatted = formatMinor(amount, exponent);
  return formatted ? `${formatted} ${currency}` : null;
}

function labelsFrom(value: unknown): DietaryLabel[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return dietaryLabels.filter((label) => value.includes(label));
}

function stripSort(category: SortableCategory): PublicCategory {
  const { sortOrder: _sort, ...rest } = category;
  return rest;
}

function stripProductSort(product: SortableProduct): PublicProduct {
  const { sortOrder: _sort, ...rest } = product;
  return rest;
}

function textId(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function optionalText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function optionalPhone(value: unknown): string | null {
  const phone = optionalText(value);
  return phone && phonePattern.test(phone) ? phone : null;
}

function optionalHttps(value: unknown): string | null {
  const url = optionalText(value);
  if (!url || !url.startsWith("https://") || url.length > 500) {
    return null;
  }

  return url;
}

function integer(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function hasOpenHours(hours: OpeningHours): boolean {
  return weekDays.some((day) => !hours[day].closed);
}

export function orderedDays(): readonly WeekDay[] {
  return weekDays;
}

export function orderedSocials(): readonly SocialNetwork[] {
  return socialNetworks;
}

export function menuHasContent(menu: PublicMenu): boolean {
  return menu.categories.some((category) => category.products.length > 0);
}

const weekdayLongToKey: Record<string, WeekDay> = {
  Monday: "monday",
  Tuesday: "tuesday",
  Wednesday: "wednesday",
  Thursday: "thursday",
  Friday: "friday",
  Saturday: "saturday",
  Sunday: "sunday",
};

function clockToMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) {
    return null;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

export function restaurantLocalDay(
  timeZone: string,
  now: Date = new Date(),
): WeekDay | null {
  try {
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
    }).format(now);
    return weekdayLongToKey[weekday] ?? null;
  } catch {
    return null;
  }
}

/** Returns whether the restaurant is open right now in its configured timezone. Null when the schedule cannot be evaluated. */
export function isRestaurantOpenNow(
  hours: OpeningHours,
  timeZone: string,
  now: Date = new Date(),
): boolean | null {
  let weekday: string | undefined;
  let hour: string | undefined;
  let minute: string | undefined;

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);

    for (const part of parts) {
      if (part.type === "weekday") weekday = part.value;
      if (part.type === "hour") hour = part.value;
      if (part.type === "minute") minute = part.value;
    }
  } catch {
    return null;
  }

  const day = weekday ? weekdayLongToKey[weekday] : null;
  if (!day || hour === undefined || minute === undefined) {
    return null;
  }

  const today = hours[day];
  if (today.closed) {
    return false;
  }
  if (today.open24) {
    return true;
  }

  const opens = clockToMinutes(today.opens);
  const closes = clockToMinutes(today.closes);
  const current = Number(hour) * 60 + Number(minute);
  if (opens === null || closes === null || !Number.isFinite(current)) {
    return null;
  }

  // OpeningHours schema requires opens < closes (no overnight spans).
  return current >= opens && current < closes;
}

export function mapsDestinationUrl(mapUrl: string | null, address: string | null): string | null {
  if (mapUrl) {
    return mapUrl;
  }

  const place = address?.trim() ?? "";
  if (!place) {
    return null;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

function parseTimeZone(value: unknown): string {
  if (typeof value !== "string") {
    return "UTC";
  }

  const trimmed = value.trim();
  if ((timeZones as readonly string[]).includes(trimmed)) {
    return trimmed;
  }

  if (/^[A-Za-z0-9_+-]{1,32}(?:\/[A-Za-z0-9_+-]{1,32}){0,2}$/.test(trimmed)) {
    return trimmed;
  }

  return "UTC";
}
