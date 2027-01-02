import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

import { resolveEntitlement, type Entitlement, type SubscriptionSnapshot } from "@/lib/billing/entitlements";
import {
  basePlanColumns,
  fullPlanColumns,
  isMissingAllowedThemesColumn,
  isMissingPlanCapabilityColumn,
  planLimitsFromRow,
  themePlanColumns,
  type PlanLimitSource,
} from "@/lib/billing/plan-catalog";
import { EnvConfigError } from "@/lib/env/error";
import { publicPlansCacheTag } from "@/lib/homepage/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type PlanReader = Awaited<ReturnType<typeof createServerSupabaseClient>>;

async function planReader(): Promise<PlanReader> {
  try {
    return createAdminSupabaseClient();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return createServerSupabaseClient();
    }
    throw error;
  }
}

const readCachedPlanRows = cache(async function readCachedPlanRows(): Promise<Array<PlanLimitSource & { id: string }>> {
  try {
    createAdminSupabaseClient();
    return await readPlanRowsCached();
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return readPlanRows(await createServerSupabaseClient());
    }
    throw error;
  }
});

async function readPlanRowsCached(): Promise<Array<PlanLimitSource & { id: string }>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicPlansCacheTag);
  return readPlanRows(createAdminSupabaseClient());
}

const loadBusinessOwnerId = cache(async function loadBusinessOwnerId(businessId: string): Promise<string> {
  const client = await planReader();
  const business = await client.from("businesses").select("owner_id").eq("id", businessId).maybeSingle();
  return business.data?.owner_id ?? "";
});

const loadOwnedBusinessIds = cache(async function loadOwnedBusinessIds(ownerId: string): Promise<string[]> {
  if (!ownerId) return [];
  const client = await planReader();
  const owned = await client.from("businesses").select("id").eq("owner_id", ownerId);
  return (owned.data ?? []).map((row) => row.id);
});

const loadOwnerActiveSubscriptions = cache(async function loadOwnerActiveSubscriptions(ownerId: string) {
  const businessIds = await loadOwnedBusinessIds(ownerId);
  if (!businessIds.length) {
    return [] as Array<{
      plan_id: string;
      status: string;
      current_period_start: string | null;
      current_period_end: string | null;
    }>;
  }
  const client = await planReader();
  const subscriptions = await client
    .from("subscriptions")
    .select("plan_id, status, current_period_start, current_period_end")
    .in("business_id", businessIds)
    .eq("status", "active");
  return subscriptions.data ?? [];
});

async function readPlanRows(client: PlanReader): Promise<Array<PlanLimitSource & { id: string }>> {
  const themed = await client.from("subscription_plans").select(themePlanColumns);
  if (!themed.error) {
    return (themed.data ?? []) as Array<PlanLimitSource & { id: string }>;
  }
  const full = isMissingAllowedThemesColumn(themed.error)
    ? await client.from("subscription_plans").select(fullPlanColumns)
    : themed;
  if (!full.error) {
    return (full.data ?? []) as Array<PlanLimitSource & { id: string }>;
  }
  if (!isMissingPlanCapabilityColumn(full.error) && !isMissingAllowedThemesColumn(themed.error)) {
    return [];
  }
  const basic = await client.from("subscription_plans").select(basePlanColumns);
  if (basic.error) {
    return [];
  }
  return (basic.data ?? []) as Array<PlanLimitSource & { id: string }>;
}

function monthStartIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export const loadBusinessEntitlement = cache(async (businessId: string): Promise<Entitlement> => {
  const [ownerId, rows] = await Promise.all([loadBusinessOwnerId(businessId), readCachedPlanRows()]);
  const subscriptions = await loadOwnerActiveSubscriptions(ownerId);
  return entitlementFromSubscriptions(subscriptions, rows, new Date());
});

export async function loadBusinessEntitlements(businessIds: string[]): Promise<Map<string, Entitlement>> {
  const unique = [...new Set(businessIds.filter(Boolean))];
  const entitlements = new Map<string, Entitlement>();
  if (unique.length === 0) {
    return entitlements;
  }

  const client = await planReader();
  const [planRows, owners] = await Promise.all([
    readCachedPlanRows(),
    client.from("businesses").select("id, owner_id").in("id", unique),
  ]);
  const ownerByBusiness = new Map((owners.data ?? []).map((row) => [row.id, row.owner_id]));
  const ownerIds = [...new Set([...ownerByBusiness.values()].filter(Boolean))];
  const owned = ownerIds.length
    ? await client.from("businesses").select("id, owner_id").in("owner_id", ownerIds)
    : { data: [] as Array<{ id: string; owner_id: string }> };
  const allOwnedIds = [...new Set((owned.data ?? []).map((row) => row.id))];
  const subscriptions = allOwnedIds.length
    ? await client
        .from("subscriptions")
        .select("business_id, plan_id, status, current_period_start, current_period_end")
        .in("business_id", allOwnedIds)
        .eq("status", "active")
    : { data: [] as Array<{
        business_id: string;
        plan_id: string;
        status: string;
        current_period_start: string | null;
        current_period_end: string | null;
      }> };

  const subscriptionsByOwner = new Map<string, typeof subscriptions.data>();
  const ownerByOwnedId = new Map((owned.data ?? []).map((row) => [row.id, row.owner_id]));
  for (const row of subscriptions.data ?? []) {
    const ownerId = ownerByOwnedId.get(row.business_id);
    if (!ownerId) continue;
    const list = subscriptionsByOwner.get(ownerId) ?? [];
    list.push(row);
    subscriptionsByOwner.set(ownerId, list);
  }

  const now = new Date();
  for (const businessId of unique) {
    const ownerId = ownerByBusiness.get(businessId) ?? "";
    entitlements.set(
      businessId,
      entitlementFromSubscriptions(subscriptionsByOwner.get(ownerId) ?? [], planRows, now),
    );
  }
  return entitlements;
}

function entitlementFromSubscriptions(
  subscriptions: Array<{
    plan_id: string;
    status: string;
    current_period_start: string | null;
    current_period_end: string | null;
  }>,
  rows: Array<PlanLimitSource & { id: string }>,
  now: Date,
): Entitlement {
  const plans = rows.map((row) => ({ id: row.id, plan: planLimitsFromRow(row) }));
  let best: { plan: Entitlement; snapshot: SubscriptionSnapshot } | null = null;
  for (const subscription of subscriptions) {
    const match = plans.find((entry) => entry.id === subscription.plan_id);
    if (!match?.plan.isActive) {
      continue;
    }
    if (subscription.current_period_end) {
      const end = new Date(subscription.current_period_end).getTime();
      if (Number.isFinite(end) && end <= now.getTime()) {
        continue;
      }
    }
    if (best && match.plan.amountCents < best.plan.amountCents) {
      continue;
    }
    best = {
      plan: { ...match.plan, source: "subscription", effectiveStatus: "active", paid: match.plan.amountCents > 0 },
      snapshot: {
        status: "active",
        planCode: match.plan.code,
        amountCents: match.plan.amountCents,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        requestedPlanCode: null,
      },
    };
  }
  return resolveEntitlement(best?.snapshot ?? null, plans.map((entry) => entry.plan), now);
}

export type PlanRoom =
  | "coupons"
  | "employees"
  | "roles"
  | "tables"
  | "fixedExpenses"
  | "invoices"
  | "orders"
  | "reservations"
  | "bannerAds"
  | "introAds"
  | "menuViews";

function roomLimit(plan: Entitlement, room: PlanRoom): number | null {
  switch (room) {
    case "coupons":
      return plan.featureCoupons ? plan.maxCoupons : 0;
    case "employees":
      return plan.featureHr ? plan.maxEmployees : 0;
    case "roles":
      return plan.featureTeam ? plan.maxTeamRoles : 0;
    case "tables":
      return plan.featureTables ? plan.maxTables : 0;
    case "fixedExpenses":
      return plan.featureExpenses ? plan.maxFixedExpenses : 0;
    case "invoices":
      return plan.featureExpenses ? plan.maxInvoices : 0;
    case "orders":
      return plan.featureOrdering || plan.featurePos ? plan.maxMonthlyOrders : 0;
    case "reservations":
      return plan.featureReservations ? plan.maxMonthlyReservations : 0;
    case "bannerAds":
      return plan.featureAds ? plan.maxBannerAds : 0;
    case "introAds":
      return plan.featureAds ? plan.maxIntroAds : 0;
    case "menuViews":
      return plan.featureAnalytics ? plan.maxMenuViews : 0;
    default:
      return 0;
  }
}

export async function hasPlanRoom(businessId: string, room: PlanRoom, adding = 1): Promise<boolean> {
  const plan = await loadBusinessEntitlement(businessId);
  const max = roomLimit(plan, room);
  if (max === null) {
    return true;
  }
  if (adding < 1 || adding > max) {
    return false;
  }
  const client = await planReader();
  const since = monthStartIso();
  const count = await (async () => {
    switch (room) {
      case "coupons":
        return client.from("business_coupons").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "employees":
        return client.from("hr_employees").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "roles":
        return client.from("team_roles").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "tables":
        return client.from("restaurant_tables").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "fixedExpenses":
        return client.from("business_fixed_expenses").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "invoices":
        return client.from("business_invoices").select("id", { count: "exact", head: true }).eq("business_id", businessId);
      case "orders":
        return client.from("menu_orders").select("id", { count: "exact", head: true }).eq("business_id", businessId).gte("created_at", since);
      case "reservations":
        return client.from("menu_reservations").select("id", { count: "exact", head: true }).eq("business_id", businessId).gte("created_at", since);
      case "bannerAds":
        return client.from("business_ads").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("placement", "banner");
      case "introAds":
        return client.from("business_ads").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("placement", "intro");
      case "menuViews":
        return client
          .from("analytics_events")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("event_name", "menu_view")
          .gte("occurred_at", since);
      default:
        return { count: max, error: null };
    }
  })();
  if (count.error) {
    return false;
  }
  return (count.count ?? 0) + adding <= max;
}
