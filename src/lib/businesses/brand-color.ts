export const defaultBrandColor = "#ff5a24";

export const brandColorPresets = [
  "#ff5a24",
  "#2563eb",
  "#059669",
  "#7c3aed",
  "#e11d48",
  "#0f766e",
  "#111827",
] as const;

const hexPattern = /^#[0-9A-Fa-f]{6}$/;

export function parseBrandColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const color = value.trim();
  return hexPattern.test(color) ? color.toLowerCase() : null;
}

export function brandHoverColor(color: string): string {
  const parsed = parseBrandColor(color) ?? defaultBrandColor;
  const channels = [1, 3, 5].map((index) => {
    const channel = Number.parseInt(parsed.slice(index, index + 2), 16);
    return Math.max(0, Math.round(channel * 0.88)).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

export function applyBrandColor(color: string) {
  const brand = parseBrandColor(color) ?? defaultBrandColor;
  const root = document.documentElement;
  root.style.setProperty("--brand", brand);
  root.style.setProperty("--brand-hover", brandHoverColor(brand));
}

export function brandStorageKey(businessId: string) {
  return `menor-dashboard-color:${businessId}`;
}

export function accountBrandStorageKey(userId: string) {
  return `menor-account-color:${userId}`;
}

export function readStoredBrandColor(businessId: string): string | null {
  return readStoredColor(brandStorageKey(businessId));
}

export function storeBrandColor(businessId: string, color: string) {
  storeColor(brandStorageKey(businessId), color);
}

export function readStoredAccountColor(userId: string): string | null {
  return readStoredColor(accountBrandStorageKey(userId));
}

export function storeAccountColor(userId: string, color: string) {
  storeColor(accountBrandStorageKey(userId), color);
}

export function clearStoredAccountColor(userId: string) {
  try {
    window.localStorage.removeItem(accountBrandStorageKey(userId));
  } catch {
    // The default color still applies for this page if storage is unavailable.
  }
}

function readStoredColor(key: string): string | null {
  try {
    return parseBrandColor(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

function storeColor(key: string, color: string) {
  const parsed = parseBrandColor(color);
  if (!parsed) return;
  try {
    window.localStorage.setItem(key, parsed);
  } catch {
    // The color still applies for this page if storage is unavailable.
  }
}
