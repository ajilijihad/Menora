import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { publicMenuTag } from "@/lib/menus/public-menu";
import type {
  PublicReservationFloorElement,
  PublicReservationTable,
  ReservationStatus,
} from "@/lib/reservations/schema";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/modules/auth";
import { throwQueryError } from "@/lib/supabase/query-error";

export type MenuReservationRecord = {
  id: string;
  businessId: string;
  customerUserId: string;
  publicCode: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  reservedAt: string;
  durationMinutes: number;
  status: ReservationStatus;
  customerNote: string | null;
  tableId: string | null;
  tableLabel: string | null;
  areaName: string | null;
  businessName: string | null;
  businessSlug: string | null;
  createdAt: string;
};

type ReservationRow = {
  id: string;
  business_id: string;
  customer_user_id: string;
  public_code: string;
  guest_name: string;
  guest_phone: string;
  party_size: number;
  reserved_at: string;
  duration_minutes: number;
  status: string;
  customer_note: string | null;
  table_id: string | null;
  table_label: string | null;
  created_at: string;
  businesses?: { name: string; slug: string } | { name: string; slug: string }[] | null;
  restaurant_tables?:
    | {
        label: string;
        restaurant_floor_areas?: { name: string } | { name: string }[] | null;
      }
    | {
        label: string;
        restaurant_floor_areas?: { name: string } | { name: string }[] | null;
      }[]
    | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapRow(row: ReservationRow): MenuReservationRecord {
  const business = one(row.businesses);
  const table = one(row.restaurant_tables);
  const area = one(table?.restaurant_floor_areas);
  return {
    id: row.id,
    businessId: row.business_id,
    customerUserId: row.customer_user_id,
    publicCode: row.public_code,
    guestName: row.guest_name,
    guestPhone: row.guest_phone,
    partySize: row.party_size,
    reservedAt: row.reserved_at,
    durationMinutes: row.duration_minutes,
    status: row.status as ReservationStatus,
    customerNote: row.customer_note,
    tableId: row.table_id,
    tableLabel: row.table_label ?? table?.label ?? null,
    areaName: area?.name ?? null,
    businessName: business?.name ?? null,
    businessSlug: business?.slug ?? null,
    createdAt: row.created_at,
  };
}

const reservationSelect =
  "id, business_id, customer_user_id, public_code, guest_name, guest_phone, party_size, reserved_at, duration_minutes, status, customer_note, table_id, table_label, created_at, businesses(name, slug), restaurant_tables(label, restaurant_floor_areas(name))";

export async function listPublishedReservationTables(
  businessId: string,
  slug: string,
): Promise<PublicReservationTable[]> {
  return readPublishedReservationTables(businessId, slug);
}

async function readPublishedReservationTables(
  businessId: string,
  slug: string,
): Promise<PublicReservationTable[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_reservation_tables", {
    target_business_id: businessId,
  });
  if (error || !data) {
    return [];
  }
  return data.map((row) => ({
    id: row.id,
    label: row.label,
    seats: row.seats,
    shape: row.shape,
    posX: row.pos_x,
    posY: row.pos_y,
    width: row.width,
    height: row.height,
    rotationDeg: row.rotation_deg,
    reservationEnabled: row.reservation_enabled !== false,
    areaId: row.area_id,
    areaName: row.area_name,
    areaSortOrder: row.area_sort_order,
  }));
}

export async function listPublishedReservationFloorElements(
  businessId: string,
  slug: string,
): Promise<PublicReservationFloorElement[]> {
  return readPublishedReservationFloorElements(businessId, slug);
}

async function readPublishedReservationFloorElements(
  businessId: string,
  slug: string,
): Promise<PublicReservationFloorElement[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(publicMenuTag(slug));

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.rpc("published_reservation_floor_elements", {
    target_business_id: businessId,
  });
  if (error || !data) {
    return [];
  }
  return data.map((row) => ({
    id: row.id,
    elementType: row.element_type,
    label: row.label,
    posX: row.pos_x,
    posY: row.pos_y,
    width: row.width,
    height: row.height,
    rotationDeg: row.rotation_deg,
    sortOrder: row.sort_order,
    areaId: row.area_id,
  }));
}

export async function listReservedTableIdsAt(
  businessId: string,
  reservedAt: string,
  durationMinutes = 120,
): Promise<string[]> {
  const when = new Date(reservedAt);
  if (Number.isNaN(when.getTime())) {
    return [];
  }
  const duration = Number.isInteger(durationMinutes) ? durationMinutes : 120;
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("reserved_table_ids_at", {
    target_business_id: businessId,
    target_reserved_at: when.toISOString(),
    target_duration_minutes: duration,
  });
  if (error || !data) {
    return [];
  }
  return data.map((row) => row.table_id).filter(Boolean);
}

export type BusinessReservationStats = {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  today: number;
};

export const RESERVATIONS_PAGE_SIZE = 10;

function normalizeReservationCodeQuery(value: string | null | undefined): string {
  return (value ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export async function businessReservationStats(
  businessId: string,
): Promise<BusinessReservationStats> {
  const supabase = await createServerSupabaseClient();
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const [total, pending, confirmed, completed, cancelled, today] = await Promise.all([
    countReservations(supabase, businessId),
    countReservations(supabase, businessId, { status: "pending" }),
    countReservations(supabase, businessId, { status: "confirmed" }),
    countReservations(supabase, businessId, { status: "completed" }),
    countReservations(supabase, businessId, { status: "cancelled" }),
    countReservations(supabase, businessId, {
      from: start.toISOString(),
      to: end.toISOString(),
      activeOnly: true,
    }),
  ]);

  return { total, pending, confirmed, completed, cancelled, today };
}

async function countReservations(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  businessId: string,
  options: {
    status?: ReservationStatus;
    from?: string;
    to?: string;
    activeOnly?: boolean;
  } = {},
): Promise<number> {
  let query = supabase
    .from("menu_reservations")
    .select("id", { count: "exact", head: true })
    .eq("business_id", businessId);

  if (options.status) {
    query = query.eq("status", options.status);
  }
  if (options.activeOnly) {
    query = query.in("status", ["pending", "confirmed"]);
  }
  if (options.from) {
    query = query.gte("reserved_at", options.from);
  }
  if (options.to) {
    query = query.lte("reserved_at", options.to);
  }

  const { count, error } = await query;
  if (error) {
    throwQueryError(error);
  }
  return count ?? 0;
}

export async function listBusinessReservationsPaginated(
  businessId: string,
  options: { page?: number; pageSize?: number; code?: string | null } = {},
): Promise<{
  reservations: MenuReservationRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  code: string;
}> {
  const pageSize = Math.min(50, Math.max(1, Math.round(options.pageSize ?? RESERVATIONS_PAGE_SIZE)));
  const requestedPage = Math.max(1, Math.round(options.page ?? 1));
  const code = normalizeReservationCodeQuery(options.code);
  const supabase = await createServerSupabaseClient();

  const from = (requestedPage - 1) * pageSize;
  let listQuery = supabase
    .from("menu_reservations")
    .select(reservationSelect, { count: "exact" })
    .eq("business_id", businessId)
    .order("reserved_at", { ascending: true })
    .range(from, from + pageSize - 1);
  if (code) {
    listQuery = listQuery.ilike("public_code", `%${code}%`);
  }

  const { data, error, count } = await listQuery;

  // The requested page is past the end: show the last one.
  if (requestedPage > 1 && (error?.code === "PGRST103" || (!error && data.length === 0))) {
    let countQuery = supabase
      .from("menu_reservations")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId);
    if (code) {
      countQuery = countQuery.ilike("public_code", `%${code}%`);
    }
    const counted = await countQuery;
    if (counted.error) {
      throwQueryError(counted.error);
    }
    const lastPage = Math.max(1, Math.ceil((counted.count ?? 0) / pageSize));
    return listBusinessReservationsPaginated(businessId, {
      ...options,
      page: Math.min(lastPage, requestedPage - 1),
    });
  }
  if (error) {
    throwQueryError(error);
  }

  const total = count ?? data.length;
  return {
    reservations: data.map((row) => mapRow(row as ReservationRow)),
    total,
    page: requestedPage,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    code,
  };
}

export async function listCustomerReservations(limit = 40): Promise<MenuReservationRecord[]> {
  const user = await getAuthenticatedUser();
  if (!user) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("menu_reservations")
    .select(reservationSelect)
    .eq("customer_user_id", user.id)
    .order("reserved_at", { ascending: false })
    .limit(limit);

  if (error) {
    throwQueryError(error);
  }

  return (data ?? []).map((row) => mapRow(row as ReservationRow));
}
