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

export type ReorderCartPayload = {
  businessId: string;
  lines: ReorderCartLine[];
};

const storagePrefix = "menora:reorder-cart:";

export function reorderCartStorageKey(businessId: string) {
  return `${storagePrefix}${businessId}`;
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
  sessionStorage.setItem(reorderCartStorageKey(payload.businessId), JSON.stringify(payload));
}

export function readReorderCart(businessId: string): ReorderCartPayload | null {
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
    return parsed;
  } catch {
    return null;
  }
}

export function clearReorderCart(businessId: string) {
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
