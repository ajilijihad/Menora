"use server";

import { revalidatePath } from "next/cache";

import { parseBusinessId } from "@/lib/businesses/ids";
import { parseFloorPlanSavePayload, type TableMessageCode } from "@/lib/tables/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireFeaturePermission } from "@/modules/team/permissions";
import {
  listFloorAreas,
  listFloorElements,
  listRestaurantTables,
  type FloorAreaRecord,
  type FloorElementRecord,
  type RestaurantTableRecord,
} from "@/modules/tables/queries";

export type TablesActionResult =
  | {
      ok: true;
      areas: FloorAreaRecord[];
      tables: RestaurantTableRecord[];
      elements: FloorElementRecord[];
    }
  | { ok: false; message: TableMessageCode };

function revalidateTables(businessId: string) {
  revalidatePath(`/en/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/tables`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/pos`);
  revalidatePath(`/en/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/ar/dashboard/businesses/${businessId}/reservations`);
  revalidatePath(`/fr/dashboard/businesses/${businessId}/reservations`);
}

export async function saveFloorPlanAction(payload: {
  businessId: string;
  areas: unknown;
  tables: unknown;
  elements: unknown;
  deletedTableIds?: unknown;
  deletedElementIds?: unknown;
  deletedAreaIds?: unknown;
}): Promise<TablesActionResult> {
  const businessId = parseBusinessId(payload.businessId);
  if (!businessId) {
    return { ok: false, message: "not_found" };
  }

  const parsed = parseFloorPlanSavePayload({
    areas: payload.areas,
    tables: payload.tables,
    elements: payload.elements,
    deletedTableIds: payload.deletedTableIds,
    deletedElementIds: payload.deletedElementIds,
    deletedAreaIds: payload.deletedAreaIds,
  });
  if (!parsed.ok) {
    return parsed;
  }

  const creating =
    parsed.data.areas.some((area) => area.isNew)
    || parsed.data.tables.some((table) => table.isNew)
    || parsed.data.elements.some((element) => element.isNew);
  const deleting =
    parsed.data.deletedTableIds.length > 0
    || parsed.data.deletedElementIds.length > 0
    || parsed.data.deletedAreaIds.length > 0;
  const editing =
    parsed.data.areas.some((area) => !area.isNew)
    || parsed.data.tables.some((table) => !table.isNew)
    || parsed.data.elements.some((element) => !element.isNew);

  if (creating) {
    const gate = await requireFeaturePermission(businessId, "tables", "create");
    if (!gate.ok) return { ok: false, message: "forbidden" };
  }
  if (editing) {
    const gate = await requireFeaturePermission(businessId, "tables", "edit");
    if (!gate.ok) return { ok: false, message: "forbidden" };
  }
  if (deleting) {
    const gate = await requireFeaturePermission(businessId, "tables", "delete");
    if (!gate.ok) return { ok: false, message: "forbidden" };
  }
  if (!creating && !editing && !deleting) {
    const gate = await requireFeaturePermission(businessId, "tables", "view");
    if (!gate.ok) return { ok: false, message: "forbidden" };
  }

  const addingTables = parsed.data.tables.filter((table) => table.isNew).length;
  if (addingTables > 0) {
    const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
    if (!(await hasPlanRoom(businessId, "tables", addingTables))) {
      return { ok: false, message: "plan_limit" };
    }
  }

  const supabase = await createServerSupabaseClient();

  for (const [index, area] of parsed.data.areas.entries()) {
    const row = {
      id: area.id,
      business_id: businessId,
      name: area.name,
      sort_order: index,
    };
    if (area.isNew) {
      const { error } = await supabase.from("restaurant_floor_areas").insert(row);
      if (error) {
        return { ok: false, message: error.code === "23505" ? "area_name_taken" : "save_failed" };
      }
    } else {
      const { error } = await supabase
        .from("restaurant_floor_areas")
        .update({ name: row.name, sort_order: row.sort_order })
        .eq("id", area.id)
        .eq("business_id", businessId);
      if (error) {
        return { ok: false, message: error.code === "23505" ? "area_name_taken" : "save_failed" };
      }
    }
  }

  if (parsed.data.deletedTableIds.length > 0) {
    const [activeOrders, activeReservations] = await Promise.all([
      supabase
        .from("menu_orders")
        .select("table_id")
        .eq("business_id", businessId)
        .in("table_id", parsed.data.deletedTableIds)
        .in("status", ["pending", "accepted", "preparing", "ready"])
        .limit(1)
        .maybeSingle(),
      supabase
        .from("menu_reservations")
        .select("table_id")
        .eq("business_id", businessId)
        .in("table_id", parsed.data.deletedTableIds)
        .in("status", ["pending", "confirmed"])
        .limit(1)
        .maybeSingle(),
    ]);

    if (activeOrders.data?.table_id || activeReservations.data?.table_id) {
      return { ok: false, message: "table_in_use" };
    }

    const { error } = await supabase
      .from("restaurant_tables")
      .delete()
      .eq("business_id", businessId)
      .in("id", parsed.data.deletedTableIds);
    if (error) {
      return { ok: false, message: "save_failed" };
    }
  }

  if (parsed.data.deletedElementIds.length > 0) {
    const { error } = await supabase
      .from("restaurant_floor_elements")
      .delete()
      .eq("business_id", businessId)
      .in("id", parsed.data.deletedElementIds);
    if (error) {
      return { ok: false, message: "save_failed" };
    }
  }

  for (const [index, table] of parsed.data.tables.entries()) {
    const row = {
      id: table.id,
      business_id: businessId,
      area_id: table.areaId,
      label: table.label,
      seats: table.seats,
      shape: table.shape,
      pos_x: table.posX,
      pos_y: table.posY,
      width: table.width,
      height: table.height,
      rotation_deg: table.rotationDeg,
      is_active: table.isActive,
      reservation_enabled: table.reservationEnabled,
      notes: table.notes,
      sort_order: index,
      group_id: table.groupId ?? null,
    };

    if (table.isNew) {
      const { error } = await supabase.from("restaurant_tables").insert(row);
      if (error) {
        return { ok: false, message: error.code === "23505" ? "label_taken" : "save_failed" };
      }
    } else {
      const { error } = await supabase
        .from("restaurant_tables")
        .update({
          area_id: row.area_id,
          label: row.label,
          seats: row.seats,
          shape: row.shape,
          pos_x: row.pos_x,
          pos_y: row.pos_y,
          width: row.width,
          height: row.height,
          rotation_deg: row.rotation_deg,
          is_active: row.is_active,
          reservation_enabled: row.reservation_enabled,
          notes: row.notes,
          sort_order: row.sort_order,
          group_id: row.group_id,
        })
        .eq("id", table.id)
        .eq("business_id", businessId);
      if (error) {
        return { ok: false, message: error.code === "23505" ? "label_taken" : "save_failed" };
      }
    }
  }

  for (const [index, element] of parsed.data.elements.entries()) {
    const row = {
      id: element.id,
      business_id: businessId,
      area_id: element.areaId,
      element_type: element.elementType,
      label: element.label,
      pos_x: element.posX,
      pos_y: element.posY,
      width: element.width,
      height: element.height,
      rotation_deg: element.rotationDeg,
      sort_order: index,
      group_id: element.groupId ?? null,
    };

    if (element.isNew) {
      const { error } = await supabase.from("restaurant_floor_elements").insert(row);
      if (error) {
        return { ok: false, message: "save_failed" };
      }
    } else {
      const { error } = await supabase
        .from("restaurant_floor_elements")
        .update({
          area_id: row.area_id,
          element_type: row.element_type,
          label: row.label,
          pos_x: row.pos_x,
          pos_y: row.pos_y,
          width: row.width,
          height: row.height,
          rotation_deg: row.rotation_deg,
          sort_order: row.sort_order,
          group_id: row.group_id,
        })
        .eq("id", element.id)
        .eq("business_id", businessId);
      if (error) {
        return { ok: false, message: "save_failed" };
      }
    }
  }

  if (parsed.data.deletedAreaIds.length > 0) {
    const { count: leftoverTables } = await supabase
      .from("restaurant_tables")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId)
      .in("area_id", parsed.data.deletedAreaIds);
    const { count: leftoverElements } = await supabase
      .from("restaurant_floor_elements")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId)
      .in("area_id", parsed.data.deletedAreaIds);

    if ((leftoverTables ?? 0) > 0 || (leftoverElements ?? 0) > 0) {
      return { ok: false, message: "area_in_use" };
    }

    const { error } = await supabase
      .from("restaurant_floor_areas")
      .delete()
      .eq("business_id", businessId)
      .in("id", parsed.data.deletedAreaIds);
    if (error) {
      return { ok: false, message: "save_failed" };
    }
  }

  revalidateTables(businessId);

  const [areas, tables, elements] = await Promise.all([
    listFloorAreas(businessId),
    listRestaurantTables(businessId),
    listFloorElements(businessId),
  ]);

  return { ok: true, areas, tables, elements };
}
