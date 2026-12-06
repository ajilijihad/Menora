export type PersistedCartLine = {
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  nameSecondary: string | null;
  imageUrl: string | null;
  priceMinor: number;
  quantity: number;
};

const storagePrefix = "menora:menu-cart:";

export function menuCartStorageKey(businessId: string) {
  return `${storagePrefix}${businessId}`;
}

export function readPersistedCart(businessId: string): PersistedCartLine[] {
  if (typeof window === "undefined") {
    return [];
  }
  const raw = sessionStorage.getItem(menuCartStorageKey(businessId));
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as { businessId?: string; lines?: PersistedCartLine[] };
    if (
      !parsed
      || parsed.businessId !== businessId
      || !Array.isArray(parsed.lines)
    ) {
      return [];
    }
    return parsed.lines.filter(
      (line) =>
        line
        && typeof line.productId === "string"
        && typeof line.name === "string"
        && typeof line.priceMinor === "number"
        && typeof line.quantity === "number"
        && line.quantity > 0
        && Array.isArray(line.addonIds),
    );
  } catch {
    return [];
  }
}

export function writePersistedCart(
  businessId: string,
  lines: PersistedCartLine[],
) {
  if (typeof window === "undefined") {
    return;
  }
  if (lines.length === 0) {
    sessionStorage.removeItem(menuCartStorageKey(businessId));
    return;
  }
  sessionStorage.setItem(
    menuCartStorageKey(businessId),
    JSON.stringify({ businessId, lines }),
  );
}

export function clearPersistedCart(businessId: string) {
  if (typeof window === "undefined") {
    return;
  }
  sessionStorage.removeItem(menuCartStorageKey(businessId));
}
