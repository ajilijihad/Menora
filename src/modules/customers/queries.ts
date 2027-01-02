import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type BusinessCustomerRecord = {
  userId: string;
  name: string;
  email: string | null;
  phone: string | null;
  ordersCount: number;
  reservationsCount: number;
  lastActivityAt: string;
  firstSeenAt: string;
};

const PAGE_SIZE = 1000;

async function readAllPages<T>(
  load: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; from < 50_000; from += PAGE_SIZE) {
    const result = await load(from, from + PAGE_SIZE - 1);
    const page = result.data ?? [];
    rows.push(...page);
    if (result.error || page.length < PAGE_SIZE) {
      return rows;
    }
  }
  return rows;
}

export async function listBusinessCustomers(
  businessId: string,
): Promise<BusinessCustomerRecord[]> {
  const supabase = await createServerSupabaseClient();

  const [orders, reservations] = await Promise.all([
    readAllPages((from, to) =>
      supabase
        .from("menu_orders")
        .select("customer_user_id, customer_name, customer_email, created_at")
        .eq("business_id", businessId)
        .eq("order_source", "online")
        .order("created_at", { ascending: false })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("menu_reservations")
        .select("customer_user_id, guest_name, guest_phone, created_at")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .range(from, to),
    ),
  ]);

  type Acc = {
    userId: string;
    name: string;
    email: string | null;
    phone: string | null;
    ordersCount: number;
    reservationsCount: number;
    lastActivityAt: string;
    firstSeenAt: string;
  };

  const map = new Map<string, Acc>();

  for (const row of orders) {
    const userId = row.customer_user_id;
    if (!userId) continue;
    const existing = map.get(userId);
    if (!existing) {
      map.set(userId, {
        userId,
        name: row.customer_name?.trim() || "Customer",
        email: row.customer_email,
        phone: null,
        ordersCount: 1,
        reservationsCount: 0,
        lastActivityAt: row.created_at,
        firstSeenAt: row.created_at,
      });
      continue;
    }
    existing.ordersCount += 1;
    if (!existing.email && row.customer_email) existing.email = row.customer_email;
    if (row.customer_name?.trim() && existing.name === "Customer") {
      existing.name = row.customer_name.trim();
    }
    if (row.created_at > existing.lastActivityAt) existing.lastActivityAt = row.created_at;
    if (row.created_at < existing.firstSeenAt) existing.firstSeenAt = row.created_at;
  }

  for (const row of reservations) {
    const userId = row.customer_user_id;
    if (!userId) continue;
    const existing = map.get(userId);
    if (!existing) {
      map.set(userId, {
        userId,
        name: row.guest_name?.trim() || "Guest",
        email: null,
        phone: row.guest_phone,
        ordersCount: 0,
        reservationsCount: 1,
        lastActivityAt: row.created_at,
        firstSeenAt: row.created_at,
      });
      continue;
    }
    existing.reservationsCount += 1;
    if (!existing.phone && row.guest_phone) existing.phone = row.guest_phone;
    if (row.guest_name?.trim() && (existing.name === "Customer" || existing.name === "Guest")) {
      existing.name = row.guest_name.trim();
    }
    if (row.created_at > existing.lastActivityAt) existing.lastActivityAt = row.created_at;
    if (row.created_at < existing.firstSeenAt) existing.firstSeenAt = row.created_at;
  }

  return [...map.values()].sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
}
