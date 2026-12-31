import type { Locale } from "@/lib/i18n/locales";
import type { Json } from "@/lib/supabase/database.types";

export type ReorderCartLine = {
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  nameSecondary: string | null;
  imageUrl: string | null;
  priceMinor: number;
  quantity: number;
};

type ReorderSourceItem = {
  productId: string | null;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  unitPriceCents: number;
  quantity: number;
  optionsSnapshot: Json;
  imageUrl: string | null;
};

function itemDisplayName(locale: Locale, name: string, nameAr: string | null, nameFr: string | null) {
  if (locale === "ar" && nameAr) return nameAr;
  if (locale === "fr" && nameFr) return nameFr;
  return name;
}

export function buildReorderCartLines(
  items: ReorderSourceItem[],
  locale: Locale,
): ReorderCartLine[] {
  return items.flatMap((item) => {
    if (!item.productId) {
      return [];
    }
    const options = parseOrderOptionsSnapshot(item.optionsSnapshot);
    return [
      {
        productId: item.productId,
        variantId: options.variantId,
        addonIds: options.addonIds,
        name: itemDisplayName(locale, item.name, item.nameAr, item.nameFr),
        nameSecondary:
          locale === "ar" || locale === "fr"
            ? item.name
            : item.nameAr && item.nameAr !== item.name
              ? item.nameAr
              : null,
        imageUrl: item.imageUrl,
        priceMinor: item.unitPriceCents,
        quantity: Math.max(1, item.quantity),
      },
    ];
  });
}

export type ReorderCartPayload = {
  businessId: string;
  lines: ReorderCartLine[];
};

const storagePrefix = "menora:reorder-cart:";
const appliedPrefix = "menora:reorder-applied:";

/** In-memory copy so React Strict Mode remounts still see the payload. */
let memoryPayload: ReorderCartPayload | null = null;
/** Survives Strict Mode remount after the seed is consumed. */
let consumedSeedLines: ReorderCartPayload | null = null;

export function reorderCartStorageKey(businessId: string) {
  return `${storagePrefix}${businessId}`;
}

function reorderAppliedKey(businessId: string) {
  return `${appliedPrefix}${businessId}`;
}

export function isReorderSeedConsumed(businessId: string): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return sessionStorage.getItem(reorderAppliedKey(businessId)) === "1";
}

export function markReorderSeedConsumed(
  businessId: string,
  lines: ReorderCartLine[],
) {
  if (typeof window === "undefined") {
    return;
  }
  sessionStorage.setItem(reorderAppliedKey(businessId), "1");
  consumedSeedLines = { businessId, lines };
  clearReorderCart(businessId);
}

export function peekConsumedReorderSeed(
  businessId: string,
): ReorderCartLine[] | null {
  if (
    consumedSeedLines?.businessId === businessId
    && consumedSeedLines.lines.length > 0
  ) {
    return consumedSeedLines.lines;
  }
  return null;
}

export function discardConsumedReorderMemory(businessId: string) {
  if (consumedSeedLines?.businessId === businessId) {
    consumedSeedLines = null;
  }
}

export function resetReorderSeed(businessId: string) {
  discardConsumedReorderMemory(businessId);
  if (typeof window === "undefined") {
    return;
  }
  sessionStorage.removeItem(reorderAppliedKey(businessId));
}

export function parseOrderOptionsSnapshot(snapshot: Json): {
  variantId: string | null;
  addonIds: string[];
} {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return { variantId: null, addonIds: [] };
  }

  const record = snapshot as Record<string, unknown>;
  const variantId = typeof record.variantId === "string" ? record.variantId : null;
  const rawAddons = Array.isArray(record.addons) ? record.addons : [];
  const addonIds = rawAddons
    .map((entry) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        return null;
      }
      const id = (entry as Record<string, unknown>).id;
      return typeof id === "string" ? id : null;
    })
    .filter((id): id is string => Boolean(id));

  return { variantId, addonIds };
}

export function writeReorderCart(payload: ReorderCartPayload) {
  if (typeof window === "undefined" || payload.lines.length === 0) {
    return;
  }
  resetReorderSeed(payload.businessId);
  memoryPayload = payload;
  sessionStorage.setItem(
    reorderCartStorageKey(payload.businessId),
    JSON.stringify(payload),
  );
}

export function readReorderCart(businessId: string): ReorderCartPayload | null {
  if (memoryPayload?.businessId === businessId && memoryPayload.lines.length > 0) {
    return memoryPayload;
  }
  if (typeof window === "undefined") {
    return null;
  }
  const raw = sessionStorage.getItem(reorderCartStorageKey(businessId));
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as ReorderCartPayload;
    if (
      !parsed
      || parsed.businessId !== businessId
      || !Array.isArray(parsed.lines)
      || parsed.lines.length === 0
    ) {
      return null;
    }
    memoryPayload = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function clearReorderCart(businessId: string) {
  if (memoryPayload?.businessId === businessId) {
    memoryPayload = null;
  }
  if (typeof window === "undefined") {
    return;
  }
  sessionStorage.removeItem(reorderCartStorageKey(businessId));
}

export function cartLineId(
  productId: string,
  variantId: string | null,
  addonIds: string[],
) {
  return [productId, variantId ?? "base", ...[...addonIds].sort()].join(":");
}
