import { parseBrandColor } from "@/lib/businesses/brand-color";

export const defaultDashboardBackground = "#f7f9fc";

export const dashboardBackgroundPresets = [
  "#f7f9fc",
  "#ffffff",
  "#f4efe6",
  "#eef6f2",
  "#eef2fb",
  "#f8eef1",
  "#111827",
] as const;

export const dashboardFonts = ["plex", "noto", "cairo", "tajawal"] as const;
export type DashboardFont = (typeof dashboardFonts)[number];

export const dashboardFontSizes = ["small", "medium", "large"] as const;
export type DashboardFontSize = (typeof dashboardFontSizes)[number];

export type DashboardAppearance = {
  color: string | null;
  background: string | null;
  font: DashboardFont;
  fontSize: DashboardFontSize;
};

export const defaultDashboardAppearance: DashboardAppearance = {
  color: null,
  background: null,
  font: "plex",
  fontSize: "medium",
};

const fontStacks: Record<DashboardFont, string> = {
  plex: "var(--font-plex), var(--font-geist-sans), var(--font-noto-arabic), sans-serif",
  noto: "var(--font-noto-arabic), var(--font-geist-sans), sans-serif",
  cairo: "var(--font-cairo), var(--font-noto-arabic), sans-serif",
  tajawal: "var(--font-tajawal), var(--font-noto-arabic), sans-serif",
};

export function parseDashboardFont(value: unknown): DashboardFont | null {
  return typeof value === "string" && (dashboardFonts as readonly string[]).includes(value)
    ? (value as DashboardFont)
    : null;
}

export function parseDashboardFontSize(value: unknown): DashboardFontSize | null {
  return typeof value === "string" && (dashboardFontSizes as readonly string[]).includes(value)
    ? (value as DashboardFontSize)
    : null;
}

export function appearanceStorageKey(accountId: string, field: "background" | "font" | "fontSize") {
  return `menor-account-${field}:${accountId}`;
}

export function readStoredAppearance(accountId: string): Partial<DashboardAppearance> {
  try {
    const background = parseBrandColor(window.localStorage.getItem(appearanceStorageKey(accountId, "background")));
    const font = parseDashboardFont(window.localStorage.getItem(appearanceStorageKey(accountId, "font")));
    const fontSize = parseDashboardFontSize(window.localStorage.getItem(appearanceStorageKey(accountId, "fontSize")));
    return {
      ...(background ? { background } : {}),
      ...(font ? { font } : {}),
      ...(fontSize ? { fontSize } : {}),
    };
  } catch {
    return {};
  }
}

export function clearStoredAppearance(accountId: string) {
  storeAppearanceField(accountId, "background", null);
  storeAppearanceField(accountId, "font", null);
  storeAppearanceField(accountId, "fontSize", null);
}

export function storeAppearanceField(
  accountId: string,
  field: "background" | "font" | "fontSize",
  value: string | null,
) {
  try {
    const key = appearanceStorageKey(accountId, field);
    if (!value) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // The choice still applies for this page if storage is unavailable.
  }
}

const rootFontSize: Record<DashboardFontSize, string> = {
  small: "14px",
  medium: "16px",
  large: "20px",
};

const appearanceStyleId = "menor-dashboard-appearance";

export function applyDashboardAppearance(appearance: Pick<DashboardAppearance, "background" | "font" | "fontSize">) {
  const root = document.documentElement;
  const size = rootFontSize[appearance.fontSize];
  const stack = fontStacks[appearance.font];
  root.dataset.dashboardScale = appearance.fontSize;
  root.dataset.dashboardFont = appearance.font;
  root.style.setProperty("--dashboard-root-size", size);
  root.style.setProperty("font-size", size, "important");
  root.style.setProperty("--font-sans", stack);
  document.body.style.fontFamily = stack;
  document.body.style.fontSize = "1rem";
  appearanceStyleTag().textContent = `html{font-size:${size}!important}body,[data-dashboard]{font-size:1rem;font-family:${stack}}`;
  applyDashboardBackground(appearance.background);
}

export function clearDashboardAppearance() {
  const root = document.documentElement;
  delete root.dataset.dashboardScale;
  delete root.dataset.dashboardFont;
  root.style.removeProperty("--font-sans");
  root.style.removeProperty("--dashboard-root-size");
  root.style.removeProperty("font-size");
  document.body.style.removeProperty("font-family");
  document.body.style.removeProperty("font-size");
  document.getElementById(appearanceStyleId)?.remove();
  applyDashboardBackground(null);
}

function appearanceStyleTag() {
  const existing = document.getElementById(appearanceStyleId);
  if (existing instanceof HTMLStyleElement) return existing;
  const tag = document.createElement("style");
  tag.id = appearanceStyleId;
  document.head.appendChild(tag);
  return tag;
}

function applyDashboardBackground(color: string | null) {
  const root = document.documentElement;
  const properties = ["--background", "--foreground", "--surface", "--surface-muted", "--sidebar", "--line", "--muted"];
  if (!color) {
    for (const property of properties) root.style.removeProperty(property);
    return;
  }

  const background = parseBrandColor(color) ?? defaultDashboardBackground;
  const dark = relativeLuminance(background) < 0.45;
  root.style.setProperty("--background", background);
  root.style.setProperty("--foreground", dark ? "#f8fafc" : "#111827");
  root.style.setProperty("--surface", dark ? shift(background, 16) : "#ffffff");
  root.style.setProperty("--surface-muted", dark ? shift(background, 10) : shift(background, -6));
  root.style.setProperty("--sidebar", dark ? shift(background, 12) : "#ffffff");
  root.style.setProperty("--line", dark ? shift(background, 28) : shift(background, -14));
  root.style.setProperty("--muted", dark ? "#a6b4c8" : "#64748b");
}

function relativeLuminance(color: string) {
  const channels = [1, 3, 5].map((index) => {
    const value = Number.parseInt(color.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function shift(color: string, amount: number) {
  const channels = [1, 3, 5].map((index) => {
    const value = Number.parseInt(color.slice(index, index + 2), 16) + amount;
    return Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}
