import { planLimitsFromRow, type StoredPlan } from "@/lib/billing/plan-catalog";

export const subscriptionStatuses = ["pending", "active", "past_due", "canceled", "expired"] as const;
export type SubscriptionStatus = (typeof subscriptionStatuses)[number];

export type PlanLimits = StoredPlan;

export type SubscriptionSnapshot = {
  status: SubscriptionStatus;
  planCode: string;
  amountCents: number;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  requestedPlanCode: string | null;
};

export type Entitlement = PlanLimits & {
  source: "subscription" | "free";
  effectiveStatus: SubscriptionStatus;
  paid: boolean;
};

const fallbackFree: PlanLimits = planLimitsFromRow({
  code: "free",
  name: "Free",
  description: null,
  amount_cents: 0,
  currency: "USD",
  is_active: true,
  max_businesses: 1,
  max_products: 25,
  max_categories: 10,
  max_themes: 1,
  analytics_retention_days: 7,
  custom_domains: false,
});

export function isSubscriptionCurrent(
  status: SubscriptionStatus,
  periodEnd: string | null,
  now: Date,
): boolean {
  if (status !== "active") {
    return false;
  }

  if (!periodEnd) {
    return true;
  }

  const end = new Date(periodEnd).getTime();
  return Number.isFinite(end) && end > now.getTime();
}

export function effectiveStatus(subscription: SubscriptionSnapshot, now: Date): SubscriptionStatus {
  if (
    subscription.status === "active"
    && subscription.currentPeriodEnd
    && !isSubscriptionCurrent(subscription.status, subscription.currentPeriodEnd, now)
  ) {
    return "expired";
  }

  return subscription.status;
}

export function resolveEntitlement(
  subscription: SubscriptionSnapshot | null,
  plans: PlanLimits[],
  now: Date,
): Entitlement {
  const free = plans.find((plan) => plan.code === "free" && plan.isActive) ?? fallbackFree;
  const current = subscription && isSubscriptionCurrent(subscription.status, subscription.currentPeriodEnd, now)
    ? plans.find((plan) => plan.code === subscription.planCode && plan.isActive) ?? null
    : null;
  const plan = current ?? free;
  const status = subscription ? effectiveStatus(subscription, now) : "active";

  return {
    ...plan,
    source: current ? "subscription" : "free",
    effectiveStatus: current ? status : subscription ? status : "active",
    paid: plan.amountCents > 0,
  };
}

export function withinLimit(used: number, max: number): boolean {
  return used < max;
}

/**
 * A paid selection only records a request. Free can start immediately.
 * Callers must not copy a client-supplied status or expiration onto the row.
 */
export function planSelection(
  current: SubscriptionSnapshot,
  selected: PlanLimits,
  now: Date,
): { kind: "free" } | { kind: "request" } | { kind: "unavailable" } {
  if (!selected.isActive) {
    return { kind: "unavailable" };
  }

  if (selected.amountCents === 0) {
    return { kind: "free" };
  }

  if (current.planCode === selected.code && isSubscriptionCurrent(current.status, current.currentPeriodEnd, now)) {
    return { kind: "unavailable" };
  }

  return { kind: "request" };
}
