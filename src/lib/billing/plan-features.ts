import type { PlanCapabilities } from "@/lib/billing/plan-catalog";
import type { PublicMenu, PublicOrdering } from "@/lib/menus/public-menu";
import type { TeamFeature } from "@/lib/team/features";

export type PlanShape = PlanCapabilities & { customDomains: boolean };

const alwaysAvailable: TeamFeature[] = ["dashboard", "menu", "design", "customers", "settings"];

export function planAllowsFeature(plan: PlanShape, feature: TeamFeature): boolean {
  switch (feature) {
    case "dashboard":
    case "menu":
    case "design":
    case "customers":
    case "settings":
      return true;
    case "orders":
      return plan.featureOrdering || plan.featurePos;
    case "pos":
      return plan.featurePos;
    case "tables":
      return plan.featureTables;
    case "reservations":
      return plan.featureReservations;
    case "ads":
      return plan.featureAds;
    case "reviews":
      return plan.featureReviews;
    case "coupons":
      return plan.featureCoupons;
    case "loyalty":
      return plan.featureLoyalty;
    case "tax":
      return plan.featureTax;
    case "hr":
      return plan.featureHr;
    case "expenses":
      return plan.featureExpenses;
    case "profit":
      return plan.featureProfit;
    case "team":
      return plan.featureTeam;
    case "analytics":
      return plan.featureAnalytics;
    case "qr":
      return plan.featureQr;
    case "domain":
      return plan.customDomains;
    default:
      return false;
  }
}

export function planNavFeatures(plan: PlanShape): TeamFeature[] {
  const optional: TeamFeature[] = [
    "orders",
    "pos",
    "tables",
    "reservations",
    "ads",
    "reviews",
    "coupons",
    "loyalty",
    "tax",
    "hr",
    "expenses",
    "profit",
    "team",
    "analytics",
    "qr",
    "domain",
  ];
  return [...alwaysAvailable, ...optional.filter((feature) => planAllowsFeature(plan, feature))];
}

export function applyPlanToPublicMenu(menu: PublicMenu, plan: PlanShape): PublicMenu {
  const ordering: PublicOrdering = { ...menu.ordering };
  if (!plan.featureOrdering) {
    ordering.enabled = false;
    ordering.deliveryEnabled = false;
    ordering.dineInEnabled = false;
  }
  if (!plan.featureReservations) {
    ordering.reservationEnabled = false;
  }
  if (!plan.featureTables) {
    ordering.dineInEnabled = false;
  }
  if (!plan.featureLoyalty) {
    ordering.pointsEnabled = false;
  }
  if (!plan.featureTax) {
    ordering.tvaEnabled = false;
    ordering.taxes = [];
  }
  if (!plan.featureReviews) {
    ordering.showRatings = false;
  }
  return {
    ...menu,
    ordering,
    ads: plan.featureAds ? menu.ads : [],
    introAds: plan.featureAds ? menu.introAds : [],
    rating: plan.featureReviews ? menu.rating : null,
  };
}
