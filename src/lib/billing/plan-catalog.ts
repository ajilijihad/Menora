import { normalizeAllowedThemes, type MenuTheme } from "@/lib/menus/appearance";

export const basePlanColumns =
  "id, code, name, description, amount_cents, currency, is_active, max_businesses, max_products, max_categories, max_themes, analytics_retention_days, custom_domains" as const;

export const planCountFields = [
  { form: "maxMenuViews", column: "max_menu_views", label: "menuViews", min: 0, max: 100000, free: 500, starter: 5000, pro: 50000 },
  { form: "maxEmployees", column: "max_employees", label: "employees", min: 0, max: 100000, free: 2, starter: 10, pro: 50 },
  { form: "maxTeamRoles", column: "max_team_roles", label: "roles", min: 0, max: 100000, free: 1, starter: 5, pro: 20 },
  { form: "maxTables", column: "max_tables", label: "tables", min: 0, max: 100000, free: 5, starter: 20, pro: 100 },
  { form: "maxBannerAds", column: "max_banner_ads", label: "banners", min: 0, max: 100000, free: 0, starter: 3, pro: 8 },
  { form: "maxIntroAds", column: "max_intro_ads", label: "intros", min: 0, max: 100000, free: 0, starter: 1, pro: 3 },
  { form: "maxCoupons", column: "max_coupons", label: "coupons", min: 0, max: 100000, free: 1, starter: 10, pro: 50 },
  { form: "maxFixedExpenses", column: "max_fixed_expenses", label: "fixedExpenses", min: 0, max: 100000, free: 3, starter: 15, pro: 100 },
  { form: "maxInvoices", column: "max_invoices", label: "invoices", min: 0, max: 100000, free: 5, starter: 30, pro: 200 },
  { form: "maxMonthlyOrders", column: "max_monthly_orders", label: "orders", min: 0, max: 100000, free: 100, starter: 1000, pro: 10000 },
  { form: "maxMonthlyReservations", column: "max_monthly_reservations", label: "reservations", min: 0, max: 100000, free: 20, starter: 200, pro: 2000 },
] as const;

export const planFlagFields = [
  { form: "featureOrdering", column: "feature_ordering", label: "ordering", free: true, starter: true, pro: true },
  { form: "featurePos", column: "feature_pos", label: "pos", free: false, starter: true, pro: true },
  { form: "featureReservations", column: "feature_reservations", label: "reservations", free: true, starter: true, pro: true },
  { form: "featureTables", column: "feature_tables", label: "tables", free: false, starter: true, pro: true },
  { form: "featureCoupons", column: "feature_coupons", label: "coupons", free: true, starter: true, pro: true },
  { form: "featureLoyalty", column: "feature_loyalty", label: "loyalty", free: false, starter: true, pro: true },
  { form: "featureAds", column: "feature_ads", label: "ads", free: false, starter: true, pro: true },
  { form: "featureReviews", column: "feature_reviews", label: "reviews", free: true, starter: true, pro: true },
  { form: "featureTax", column: "feature_tax", label: "tax", free: true, starter: true, pro: true },
  { form: "featureHr", column: "feature_hr", label: "hr", free: false, starter: true, pro: true },
  { form: "featureExpenses", column: "feature_expenses", label: "expenses", free: false, starter: true, pro: true },
  { form: "featureProfit", column: "feature_profit", label: "profit", free: false, starter: true, pro: true },
  { form: "featureTeam", column: "feature_team", label: "team", free: false, starter: true, pro: true },
  { form: "featureAnalytics", column: "feature_analytics", label: "analytics", free: true, starter: true, pro: true },
  { form: "featureQr", column: "feature_qr", label: "qr", free: true, starter: true, pro: true },
  { form: "featureBilingual", column: "feature_bilingual", label: "bilingual", free: true, starter: true, pro: true },
] as const;

export const themePlanColumns =
  "id, code, name, description, amount_cents, currency, is_active, max_businesses, max_products, max_categories, max_themes, analytics_retention_days, custom_domains, max_menu_views, max_employees, max_team_roles, max_tables, max_banner_ads, max_intro_ads, max_coupons, max_fixed_expenses, max_invoices, max_monthly_orders, max_monthly_reservations, feature_ordering, feature_pos, feature_reservations, feature_tables, feature_coupons, feature_loyalty, feature_ads, feature_reviews, feature_tax, feature_hr, feature_expenses, feature_profit, feature_team, feature_analytics, feature_qr, feature_bilingual, allowed_themes" as const;

export const fullPlanColumns =
  "id, code, name, description, amount_cents, currency, is_active, max_businesses, max_products, max_categories, max_themes, analytics_retention_days, custom_domains, max_menu_views, max_employees, max_team_roles, max_tables, max_banner_ads, max_intro_ads, max_coupons, max_fixed_expenses, max_invoices, max_monthly_orders, max_monthly_reservations, feature_ordering, feature_pos, feature_reservations, feature_tables, feature_coupons, feature_loyalty, feature_ads, feature_reviews, feature_tax, feature_hr, feature_expenses, feature_profit, feature_team, feature_analytics, feature_qr, feature_bilingual" as const;

type PlanTier = "free" | "starter" | "pro";
type CountColumn = (typeof planCountFields)[number]["column"];
type FlagColumn = (typeof planFlagFields)[number]["column"];

export type PlanCapabilities = {
  maxMenuViews: number | null;
  maxEmployees: number | null;
  maxTeamRoles: number | null;
  maxTables: number | null;
  maxBannerAds: number | null;
  maxIntroAds: number | null;
  maxCoupons: number | null;
  maxFixedExpenses: number | null;
  maxInvoices: number | null;
  maxMonthlyOrders: number | null;
  maxMonthlyReservations: number | null;
  featureOrdering: boolean;
  featurePos: boolean;
  featureReservations: boolean;
  featureTables: boolean;
  featureCoupons: boolean;
  featureLoyalty: boolean;
  featureAds: boolean;
  featureReviews: boolean;
  featureTax: boolean;
  featureHr: boolean;
  featureExpenses: boolean;
  featureProfit: boolean;
  featureTeam: boolean;
  featureAnalytics: boolean;
  featureQr: boolean;
  featureBilingual: boolean;
  allowedThemes: MenuTheme[];
};

export type StoredPlan = {
  code: string;
  name: string;
  description: string | null;
  amountCents: number;
  currency: string;
  isActive: boolean;
  maxBusinesses: number;
  maxProducts: number;
  maxCategories: number;
  maxThemes: number;
  analyticsRetentionDays: number;
  customDomains: boolean;
} & PlanCapabilities;

export type PlanLimitSource = {
  code: string;
  name: string;
  description: string | null;
  amount_cents: number;
  currency: string;
  is_active: boolean;
  max_businesses: number;
  max_products: number;
  max_categories: number;
  max_themes: number;
  analytics_retention_days: number;
  custom_domains: boolean;
  allowed_themes?: string[] | null;
} & Partial<Record<CountColumn, number | null>> & Partial<Record<FlagColumn, boolean>>;

export function isMissingAllowedThemesColumn(error: { code?: string; message?: string } | null): boolean {
  return (error?.message ?? "").includes("allowed_themes");
}

export function isMissingPlanCapabilityColumn(error: { code?: string; message?: string } | null): boolean {
  const message = error?.message ?? "";
  return error?.code === "42703"
    || error?.code === "PGRST204"
    || message.includes("max_menu_views")
    || message.includes("feature_ordering");
}

function tierOf(code: string): PlanTier {
  if (code === "starter" || code === "pro") {
    return code;
  }
  return "free";
}

export function planLimitsFromRow(row: PlanLimitSource): StoredPlan {
  const tier = tierOf(row.code);
  const counts = Object.fromEntries(planCountFields.map((field) => {
    const value = row[field.column];
    const stored = value === null || typeof value === "number" ? value : field[tier];
    return [field.form, stored];
  })) as Pick<PlanCapabilities, (typeof planCountFields)[number]["form"]>;
  const flags = Object.fromEntries(planFlagFields.map((field) => {
    const value = row[field.column];
    return [field.form, typeof value === "boolean" ? value : field[tier]];
  })) as Pick<PlanCapabilities, (typeof planFlagFields)[number]["form"]>;

  return {
    code: row.code,
    name: row.name,
    description: row.description,
    amountCents: row.amount_cents,
    currency: row.currency,
    isActive: row.is_active,
    maxBusinesses: row.max_businesses,
    maxProducts: row.max_products,
    maxCategories: row.max_categories,
    maxThemes: row.max_themes,
    analyticsRetentionDays: row.analytics_retention_days,
    customDomains: row.custom_domains,
    allowedThemes: normalizeAllowedThemes(row.allowed_themes, row.max_themes),
    ...counts,
    ...flags,
  };
}
