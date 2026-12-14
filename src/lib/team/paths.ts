import { TEAM_FEATURES, type TeamFeature } from "@/lib/team/features";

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

/** Preferred landing path: dashboard if allowed, else first viewable feature, else home welcome. */
export function staffLandingPath(
  locale: string,
  businessId: string,
  viewFeatures: ReadonlySet<TeamFeature>,
): string {
  if (viewFeatures.has("dashboard")) {
    return businessHomePath(locale, businessId);
  }
  const order: TeamFeature[] = [
    "pos",
    "orders",
    "reservations",
    "tables",
    "menu",
    "customers",
    "reviews",
    "coupons",
    "analytics",
    "design",
    "qr",
    "ads",
    "loyalty",
    "tax",
    "hr",
    "expenses",
    "profit",
    "team",
    "domain",
    "settings",
  ];
  for (const feature of order) {
    if (!viewFeatures.has(feature)) continue;
    if (feature === "design") return `/${locale}/dashboard/businesses/${businessId}/menu/appearance`;
    if (feature === "qr") return `/${locale}/dashboard/businesses/${businessId}/menu/qr`;
    if ((TEAM_FEATURES as readonly string[]).includes(feature) && feature !== "dashboard") {
      return `/${locale}/dashboard/businesses/${businessId}/${feature}`;
    }
  }
  return businessHomePath(locale, businessId);
}
