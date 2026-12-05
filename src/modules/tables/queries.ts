"use server";

import type { FloorElementType, TableShape } from "@/lib/tables/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type FloorAreaRecord = {
  id: string;
  businessId: string;
  name: string;
  sortOrder: number;
};

export type RestaurantTableRecord = {
  id: string;
  businessId: string;
  areaId: string;
  areaName: string;
  label: string;
  seats: number;
  shape: TableShape;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  isActive: boolean;
  reservationEnabled: boolean;
  notes: string | null;
  sortOrder: number;
  groupId: string | null;
  /** Open dine-in/POS order currently on this table. */
  occupied: boolean;
  /** Pending/confirmed reservation overlapping now. */
  reservedNow: boolean;
  /** Any pending/confirmed reservation (blocks delete). */
  hasReservations: boolean;
};

export type FloorElementRecord = {
  id: string;
  businessId: string;
  areaId: string;
  elementType: FloorElementType;
  label: string | null;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  sortOrder: number;
  groupId: string | null;
};

async function openOrderTableIds(businessId: string): Promise<Set<string>> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("menu_orders")
    .select("table_id")
    .eq("business_id", businessId)
    .not("table_id", "is", null)
    .in("status", ["pending", "accepted", "preparing", "ready"]);
  const ids = new Set<string>();
  for (const row of data ?? []) {
    if (row.table_id) ids.add(row.table_id);
  }
  return ids;
}

async function reservationTableFlags(businessId: string): Promise<{
  reservedNow: Set<string>;
  hasReservations: Set<string>;
}> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("menu_reservations")
    .select("table_id, reserved_at, duration_minutes, status")
    .eq("business_id", businessId)
    .not("table_id", "is", null)
    .in("status", ["pending", "confirmed"]);

  const reservedNow = new Set<string>();
  const hasReservations = new Set<string>();
  const now = Date.now();

  for (const row of data ?? []) {
    if (!row.table_id) continue;
    hasReservations.add(row.table_id);
    const start = new Date(row.reserved_at).getTime();
    if (Number.isNaN(start)) continue;
    const duration = Number.isFinite(row.duration_minutes) ? row.duration_minutes : 120;
    const end = start + Math.max(30, duration) * 60_000;
    if (start <= now && now < end) {
      reservedNow.add(row.table_id);
    }
  }

  return { reservedNow, hasReservations };
}

export async function listFloorAreas(businessId: string): Promise<FloorAreaRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("restaurant_floor_areas")
    .select("id, business_id, name, sort_order")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return [];
  }

  if (!data || data.length === 0) {
    const { data: created, error: insertError } = await supabase
      .from("restaurant_floor_areas")
      .insert({ business_id: businessId, name: "Main", sort_order: 0 })
      .select("id, business_id, name, sort_order")
      .single();
    if (insertError || !created) {
      return [];
    }
    return [
      {
        id: created.id,
        businessId: created.business_id,
        name: created.name,
        sortOrder: created.sort_order,
      },
    ];
  }

  return data.map((row) => ({
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    sortOrder: row.sort_order,
  }));
}

export async function listRestaurantTables(
  businessId: string,
  options: { activeOnly?: boolean } = {},
): Promise<RestaurantTableRecord[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("restaurant_tables")
    .select(
      "id, business_id, area_id, label, seats, shape, pos_x, pos_y, width, height, rotation_deg, is_active, reservation_enabled, notes, sort_order, group_id, restaurant_floor_areas(name, sort_order)",
    )
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("label", { ascending: true });

  if (options.activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error || !data) {
    return [];
  }

  const [orderIds, reservationFlags] = await Promise.all([
    openOrderTableIds(businessId),
    reservationTableFlags(businessId),
  ]);

  const mapped = data.map((row) => {
    const areaJoin = row.restaurant_floor_areas;
    const area = Array.isArray(areaJoin) ? areaJoin[0] : areaJoin;
    return {
      id: row.id,
      businessId: row.business_id,
      areaId: row.area_id,
      areaName: area?.name ?? "Main",
      areaSortOrder: area?.sort_order ?? 0,
      label: row.label,
      seats: row.seats,
      shape: row.shape as TableShape,
      posX: row.pos_x,
      posY: row.pos_y,
      width: row.width,
      height: row.height,
      rotationDeg: row.rotation_deg,
      isActive: row.is_active,
      reservationEnabled: row.reservation_enabled,
      notes: row.notes,
      sortOrder: row.sort_order,
      groupId: row.group_id ?? null,
      occupied: orderIds.has(row.id),
      reservedNow: reservationFlags.reservedNow.has(row.id),
      hasReservations: reservationFlags.hasReservations.has(row.id),
    };
  });

  mapped.sort((a, b) => {
    if (a.areaSortOrder !== b.areaSortOrder) return a.areaSortOrder - b.areaSortOrder;
    if (a.areaName !== b.areaName) return a.areaName.localeCompare(b.areaName);
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.label.localeCompare(b.label);
  });

  return mapped.map(({ areaSortOrder: _ignored, ...table }) => table);
}

export async function listFloorElements(businessId: string): Promise<FloorElementRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("restaurant_floor_elements")
    .select(
      "id, business_id, area_id, element_type, label, pos_x, pos_y, width, height, rotation_deg, sort_order, group_id",
    )
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    businessId: row.business_id,
    areaId: row.area_id,
    elementType: row.element_type as FloorElementType,
    label: row.label,
    posX: row.pos_x,
    posY: row.pos_y,
    width: row.width,
    height: row.height,
    rotationDeg: row.rotation_deg,
    sortOrder: row.sort_order,
    groupId: row.group_id ?? null,
  }));
}
