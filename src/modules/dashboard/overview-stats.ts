import "server-only";

import { distinctCustomerCount, reviewStats, todayOrderStats } from "@/lib/dashboard/overview-metrics";
import { startOfDayIso } from "@/lib/dashboard/overview";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  canAccessFeature,
  type BusinessFeatureAccess,
} from "@/modules/team/queries";

export type PlatformOverviewStats = {
  ordersToday: number | null;
  revenueTodayCents: number | null;
  activeOrders: number | null;
  reservationsToday: number | null;
  averageRating: number | null;
  reviewCount: number | null;
  customers: number | null;
  employees: number | null;
  activeCoupons: number | null;
};

const empty: PlatformOverviewStats = {
  ordersToday: null,
  revenueTodayCents: null,
  activeOrders: null,
  reservationsToday: null,
  averageRating: null,
  reviewCount: null,
  customers: null,
  employees: null,
  activeCoupons: null,
};

const PAGE_SIZE = 1000;

async function fetchAllRows<T>(
  loadPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[] | null> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await loadPage(from, from + PAGE_SIZE - 1);
    if (error) return null;
    const page = data ?? [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

/** Platform-wide KPIs for the business home. Each metric respects the viewer's team permissions. */
export async function loadPlatformOverviewStats(
  businessId: string,
  timeZone: string,
  access: BusinessFeatureAccess | null,
): Promise<PlatformOverviewStats> {
  const supabase = await createServerSupabaseClient();
  const now = new Date();
  const dayStart = startOfDayIso(timeZone, now);
  const dayEnd = new Date(Date.parse(dayStart) + 86_400_000).toISOString();
  const stats: PlatformOverviewStats = { ...empty };
  const tasks: Array<Promise<void>> = [];

  if (canAccessFeature(access, "orders", "view")) {
    tasks.push(
      (async () => {
        const [today, active] = await Promise.all([
          fetchAllRows((from, to) =>
            supabase
              .from("menu_orders")
              .select("total_cents, status")
              .eq("business_id", businessId)
              .gte("created_at", dayStart)
              .lt("created_at", dayEnd)
              .range(from, to),
          ),
          supabase
            .from("menu_orders")
            .select("id", { count: "exact", head: true })
            .eq("business_id", businessId)
            .in("status", ["pending", "accepted", "preparing", "ready"]),
        ]);
        if (today) {
          const totals = todayOrderStats(today);
          stats.ordersToday = totals.ordersToday;
          stats.revenueTodayCents = totals.revenueTodayCents;
        }
        if (!active.error) stats.activeOrders = active.count ?? 0;
      })(),
    );
  }

  if (canAccessFeature(access, "customers", "view")) {
    tasks.push(
      (async () => {
        const rows = await fetchAllRows((from, to) =>
          supabase.from("menu_orders").select("customer_user_id").eq("business_id", businessId).range(from, to),
        );
        if (rows) {
          stats.customers = distinctCustomerCount(rows.map((row) => row.customer_user_id));
        }
      })(),
    );
  }

  if (canAccessFeature(access, "reservations", "view")) {
    tasks.push(
      (async () => {
        const { count, error } = await supabase
          .from("menu_reservations")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .in("status", ["pending", "confirmed"])
          .gte("reserved_at", dayStart)
          .lt("reserved_at", dayEnd);
        if (!error) stats.reservationsToday = count ?? 0;
      })(),
    );
  }

  if (canAccessFeature(access, "reviews", "view")) {
    tasks.push(
      (async () => {
        const rows = await fetchAllRows((from, to) =>
          supabase
            .from("menu_order_reviews")
            .select("rating")
            .eq("business_id", businessId)
            .eq("is_visible", true)
            .range(from, to),
        );
        if (rows) {
          const reviews = reviewStats(rows.map((row) => row.rating));
          stats.reviewCount = reviews.reviewCount;
          stats.averageRating = reviews.averageRating;
        }
      })(),
    );
  }

  if (canAccessFeature(access, "hr", "view")) {
    tasks.push(
      (async () => {
        const { count, error } = await supabase
          .from("hr_employees")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("status", "active");
        if (!error) stats.employees = count ?? 0;
      })(),
    );
  }

  if (canAccessFeature(access, "coupons", "view")) {
    tasks.push(
      (async () => {
        const { count, error } = await supabase
          .from("business_coupons")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_active", true);
        if (!error) stats.activeCoupons = count ?? 0;
      })(),
    );
  }

  await Promise.all(tasks);
  return stats;
}
