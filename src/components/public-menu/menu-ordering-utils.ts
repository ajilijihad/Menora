import type { PublicProduct } from "@/lib/menus/public-menu";
import { writePersistedCart, readPersistedCart } from "@/lib/orders/menu-cart";
import {
  cartLineId,
  isReorderSeedConsumed,
  markReorderSeedConsumed,
  peekConsumedReorderSeed,
  readReorderCart,
  type ReorderCartLine,
} from "@/lib/orders/reorder-cart";

export type CartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  nameSecondary: string | null;
  imageUrl: string | null;
  priceMinor: number;
  quantity: number;
};

export type AppliedCoupon = {
  code: string;
  discountCents: number;
};

export type PendingAdd = {
  product: PublicProduct;
  variantId: string | null;
  addonIds: string[];
  quantity: number;
};

export function mergeCartLines(
  source: Array<{
    productId: string;
    variantId: string | null;
    addonIds: string[];
    name: string;
    nameSecondary: string | null;
    imageUrl: string | null;
    priceMinor: number;
    quantity: number;
  }>,
): CartLine[] {
  const merged = new Map<string, CartLine>();
  for (const line of source) {
    const id = cartLineId(line.productId, line.variantId, line.addonIds);
    const existing = merged.get(id);
    if (existing) {
      existing.quantity += line.quantity;
      continue;
    }
    merged.set(id, {
      id,
      productId: line.productId,
      variantId: line.variantId,
      addonIds: line.addonIds,
      name: line.name,
      nameSecondary: line.nameSecondary,
      imageUrl: line.imageUrl,
      priceMinor: line.priceMinor,
      quantity: line.quantity,
    });
  }
  return [...merged.values()];
}

function cartLinesFromReorder(businessId: string): CartLine[] {
  const payload = readReorderCart(businessId);
  if (!payload) {
    return [];
  }
  return mergeCartLines(payload.lines);
}

export function toPersistedLines(lines: CartLine[]) {
  return lines.map((line) => ({
    productId: line.productId,
    variantId: line.variantId,
    addonIds: line.addonIds,
    name: line.name,
    nameSecondary: line.nameSecondary,
    imageUrl: line.imageUrl,
    priceMinor: line.priceMinor,
    quantity: line.quantity,
  }));
}

export function loadInitialCart(
  businessId: string,
  initialCartLines: ReorderCartLine[],
): CartLine[] {
  if (typeof window === "undefined") {
    return initialCartLines.length > 0 ? mergeCartLines(initialCartLines) : [];
  }

  if (!isReorderSeedConsumed(businessId)) {
    const seeded =
      initialCartLines.length > 0
        ? mergeCartLines(initialCartLines)
        : cartLinesFromReorder(businessId);
    if (seeded.length > 0) {
      markReorderSeedConsumed(businessId, toPersistedLines(seeded));
      writePersistedCart(businessId, toPersistedLines(seeded));
      return seeded;
    }
  } else {
    const kept = peekConsumedReorderSeed(businessId);
    if (kept && kept.length > 0) {
      return mergeCartLines(kept);
    }
  }

  return mergeCartLines(readPersistedCart(businessId));
}

export function linePriceMinor(
  product: PublicProduct,
  variantId: string | null,
  addonIds: string[],
) {
  const variant =
    product.variants.find((option) => option.id === variantId) ?? null;
  const addonsTotal = product.addons
    .filter((option) => addonIds.includes(option.id))
    .reduce((sum, option) => sum + option.priceMinor, 0);
  const base = variant ? variant.priceMinor : product.priceMinor;
  return base + addonsTotal;
}
