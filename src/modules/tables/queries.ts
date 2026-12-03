"use server";

import type { FloorElementType, TableShape } from "@/lib/tables/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type RestaurantTableRecord = {
  id: string;
  businessId: string;
  label: string;
  seats: number;
  shape: TableShape;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  isActive: boolean;
  notes: string | null;
  sortOrder: number;
  groupId: string | null;
  occupied: boolean;
};

export type FloorElementRecord = {
  id: string;
  businessId: string;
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

async function occupiedTableIds(businessId: string): Promise<Set<string>> {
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

export async function listRestaurantTables(
  businessId: string,
  options: { activeOnly?: boolean } = {},
): Promise<RestaurantTableRecord[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("restaurant_tables")
    .select(
      "id, business_id, label, seats, shape, pos_x, pos_y, width, height, rotation_deg, is_active, notes, sort_order, group_id",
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

  const occupied = await occupiedTableIds(businessId);
  return data.map((row) => ({
    id: row.id,
    businessId: row.business_id,
    label: row.label,
    seats: row.seats,
    shape: row.shape as TableShape,
    posX: row.pos_x,
    posY: row.pos_y,
    width: row.width,
    height: row.height,
    rotationDeg: row.rotation_deg,
    isActive: row.is_active,
    notes: row.notes,
    sortOrder: row.sort_order,
    groupId: row.group_id ?? null,
    occupied: occupied.has(row.id),
  }));
}

export async function listFloorElements(businessId: string): Promise<FloorElementRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("restaurant_floor_elements")
    .select(
      "id, business_id, element_type, label, pos_x, pos_y, width, height, rotation_deg, sort_order, group_id",
    )
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    businessId: row.business_id,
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
