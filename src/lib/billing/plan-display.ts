import { planCountFields, type StoredPlan } from "@/lib/billing/plan-catalog";
import type { PlanDisplayCopy } from "@/lib/i18n/plan-display-copy";
import { menuThemes } from "@/lib/menus/appearance";

type CountForm = (typeof planCountFields)[number]["form"];
type FlagForm =
  | "featureOrdering"
  | "featurePos"
  | "featureReservations"
  | "featureTables"
  | "featureCoupons"
  | "featureAds"
  | "featureHr"
  | "featureExpenses"
  | "featureTeam";

export type PlanDisplayItem = {
  text: string;
  value?: string;
  included: boolean;
};

const countGate: Record<CountForm, FlagForm | FlagForm[] | null> = {
  maxMenuViews: null,
  maxEmployees: "featureHr",
  maxTeamRoles: "featureTeam",
  maxTables: "featureTables",
  maxBannerAds: "featureAds",
  maxIntroAds: "featureAds",
  maxCoupons: "featureCoupons",
  maxFixedExpenses: "featureExpenses",
  maxInvoices: "featureExpenses",
  maxMonthlyOrders: ["featureOrdering", "featurePos"],
  maxMonthlyReservations: "featureReservations",
};

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

function featureOn(plan: StoredPlan, gate: FlagForm | FlagForm[] | null): boolean {
  if (gate === null) {
    return true;
  }
  if (Array.isArray(gate)) {
    return gate.some((flag) => plan[flag]);
  }
  return plan[gate];
}

function countValue(value: number | null, unlimited: string): string | undefined {
  if (value === null) {
    return unlimited;
  }
  if (value === 0) {
    return undefined;
  }
  return String(value);
}

export function planDisplayItems(plan: StoredPlan, copy: PlanDisplayCopy): PlanDisplayItem[] {
  const items: PlanDisplayItem[] = [
    { text: copy.businesses, value: String(plan.maxBusinesses), included: true },
    { text: copy.products, value: String(plan.maxProducts), included: true },
    { text: copy.categories, value: String(plan.maxCategories), included: true },
  ];

  for (const theme of menuThemes) {
    items.push({
      text: fill(copy.menuStyle, { name: copy.styleNames[theme] }),
      included: plan.allowedThemes.includes(theme),
    });
  }

  for (const field of planCountFields) {
    const value = plan[field.form];
    const enabled = featureOn(plan, countGate[field.form]);
    const included = enabled && value !== 0;
    items.push(included
      ? { text: copy.counts[field.label], value: countValue(value, copy.unlimited), included }
      : { text: copy.counts[field.label], included });
  }

  items.push(plan.featureAnalytics
    ? { text: copy.analytics, value: fill(copy.analyticsDays, { count: plan.analyticsRetentionDays }), included: true }
    : { text: copy.analytics, included: false });

  items.push({
    text: copy.domains,
    included: plan.customDomains,
  });

  items.push(
    { text: copy.features.ordering, included: plan.featureOrdering },
    { text: copy.features.pos, included: plan.featurePos },
    { text: copy.features.loyalty, included: plan.featureLoyalty },
    { text: copy.features.reviews, included: plan.featureReviews },
    { text: copy.features.tax, included: plan.featureTax },
    { text: copy.features.profit, included: plan.featureProfit },
    { text: copy.features.qr, included: plan.featureQr },
    { text: copy.features.bilingual, included: plan.featureBilingual },
  );

  return items;
}
