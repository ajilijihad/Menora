import type { TeamFeature } from "@/lib/team/features";

const SEGMENT_FEATURE: Record<string, TeamFeature> = {
  menu: "menu",
  orders: "orders",
  pos: "pos",
  tables: "tables",
  reservations: "reservations",
  customers: "customers",
  ads: "ads",
  reviews: "reviews",
  coupons: "coupons",
  loyalty: "loyalty",
  tax: "tax",
  hr: "hr",
  expenses: "expenses",
  profit: "profit",
  team: "team",
  analytics: "analytics",
  domain: "domain",
  settings: "settings",
  delete: "settings",
};

/** Map a business dashboard pathname to a feature, or "home" for the business root. */
export function featureFromBusinessPathname(
  pathname: string,
  businessId: string,
): TeamFeature | "home" | null {
  const marker = `/dashboard/businesses/${businessId}`;
  const at = pathname.toLowerCase().indexOf(marker.toLowerCase());
  if (at < 0) return null;
  const rest = pathname.slice(at + marker.length).replace(/^\//, "");
  if (!rest) return "home";

  const segments = rest.split("/").filter(Boolean);
  const first = segments[0]?.toLowerCase() ?? "";
  if (first === "menu") {
    if (segments.includes("appearance")) return "design";
    if (segments.includes("qr")) return "qr";
    return "menu";
  }
  return SEGMENT_FEATURE[first] ?? null;
}

export function businessHomePath(locale: string, businessId: string, notice?: string): string {
  const base = `/${locale}/dashboard/businesses/${businessId}`;
  return notice ? `${base}?notice=${notice}` : base;
}

/**
 * Staff post-login landing: always the business home (welcome + role feature links).
 * Never auto-open the first permitted feature (e.g. POS).
 */
export function staffLandingPath(
  locale: string,
  businessId: string,
  _viewFeatures?: ReadonlySet<TeamFeature>,
): string {
  return businessHomePath(locale, businessId);
}
