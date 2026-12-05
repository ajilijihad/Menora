export const tableShapes = ["round", "square", "rectangle"] as const;
export type TableShape = (typeof tableShapes)[number];

export const floorElementTypes = [
  "area",
  "wall",
  "plant",
  "divider",
  "entrance",
  "counter",
  "text",
  "floor_wood",
  "floor_tile",
  "floor_carpet",
  "floor_marble",
  "light_pendant",
  "light_wall",
  "light_spot",
  "light_strip",
] as const;
export type FloorElementType = (typeof floorElementTypes)[number];

export const floorElementGroups = [
  {
    id: "structure",
    types: ["wall", "divider", "entrance", "counter", "area", "text"] as const,
  },
  {
    id: "floors",
    types: ["floor_wood", "floor_tile", "floor_carpet", "floor_marble"] as const,
  },
  {
    id: "lights",
    types: ["light_pendant", "light_wall", "light_spot", "light_strip"] as const,
  },
  {
    id: "decor",
    types: ["plant"] as const,
  },
] as const;

export const tableMessageCodes = [
  "saved",
  "save_failed",
  "not_found",
  "forbidden",
  "label_invalid",
  "label_taken",
  "seats_invalid",
  "shape_invalid",
  "layout_invalid",
  "table_in_use",
  "area_name_invalid",
  "area_name_taken",
  "area_in_use",
  "last_area",
] as const;
export type TableMessageCode = (typeof tableMessageCodes)[number];

export type RestaurantTableInput = {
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
};

export type FloorPlanTableDraft = RestaurantTableInput & {
  id: string;
  areaId: string;
  groupId?: string | null;
  isNew?: boolean;
};

export type FloorPlanElementDraft = {
  id: string;
  areaId: string;
  elementType: FloorElementType;
  label: string | null;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  groupId?: string | null;
  isNew?: boolean;
};

export type FloorPlanAreaDraft = {
  id: string;
  name: string;
  sortOrder: number;
  isNew?: boolean;
};

const canvasWidth = 1100;
const canvasHeight = 700;

export const floorCanvas = { width: canvasWidth, height: canvasHeight } as const;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberOr(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function parseTableShape(value: unknown): TableShape | null {
  return tableShapes.find((shape) => shape === value) ?? null;
}

export function parseFloorElementType(value: unknown): FloorElementType | null {
  return floorElementTypes.find((type) => type === value) ?? null;
}

export function defaultSizeForShape(shape: TableShape): { width: number; height: number } {
  if (shape === "round") return { width: 110, height: 110 };
  if (shape === "square") return { width: 100, height: 100 };
  return { width: 140, height: 90 };
}

export function defaultElementSize(type: FloorElementType): { width: number; height: number } {
  if (type === "wall") return { width: 180, height: 16 };
  if (type === "divider") return { width: 140, height: 20 };
  if (type === "counter") return { width: 200, height: 70 };
  if (type === "entrance") return { width: 100, height: 40 };
  if (type === "plant") return { width: 48, height: 48 };
  if (type === "text") return { width: 120, height: 36 };
  return { width: 160, height: 100 };
}

export function clampLayout(
  posX: number,
  posY: number,
  width: number,
  height: number,
): { posX: number; posY: number; width: number; height: number } {
  const w = Math.min(320, Math.max(48, width));
  const h = Math.min(320, Math.max(48, height));
  return {
    width: w,
    height: h,
    posX: Math.min(canvasWidth - w, Math.max(0, posX)),
    posY: Math.min(canvasHeight - h, Math.max(0, posY)),
  };
}

export function clampElementLayout(
  posX: number,
  posY: number,
  width: number,
  height: number,
): { posX: number; posY: number; width: number; height: number } {
  const w = Math.min(800, Math.max(16, width));
  const h = Math.min(800, Math.max(16, height));
  return {
    width: w,
    height: h,
    posX: Math.min(canvasWidth - w, Math.max(0, posX)),
    posY: Math.min(canvasHeight - h, Math.max(0, posY)),
  };
}

export function normalizeTableLabel(value: unknown): string {
  return text(value).toUpperCase();
}

export function validateTableDraft(
  source: Record<string, unknown>,
): { ok: true; data: RestaurantTableInput } | { ok: false; message: TableMessageCode } {
  const label = normalizeTableLabel(source.label);
  if (label.length < 1 || label.length > 20 || !/^[A-Z0-9][A-Z0-9 _-]{0,19}$/.test(label)) {
    return { ok: false, message: "label_invalid" };
  }

  const seats = Math.round(numberOr(source.seats, 0));
  if (seats < 1 || seats > 50) {
    return { ok: false, message: "seats_invalid" };
  }

  const shape = parseTableShape(source.shape);
  if (!shape) {
    return { ok: false, message: "shape_invalid" };
  }

  const size = defaultSizeForShape(shape);
  const layout = clampLayout(
    numberOr(source.posX, 80 + Math.random() * 200),
    numberOr(source.posY, 80 + Math.random() * 160),
    numberOr(source.width, size.width),
    numberOr(source.height, size.height),
  );
  const rotationDeg = ((Math.round(numberOr(source.rotationDeg, 0)) % 360) + 360) % 360;
  const notesRaw = text(source.notes);

  return {
    ok: true,
    data: {
      label,
      seats,
      shape,
      posX: layout.posX,
      posY: layout.posY,
      width: layout.width,
      height: layout.height,
      rotationDeg,
      isActive: source.isActive !== "false" && source.isActive !== false,
      reservationEnabled: source.reservationEnabled !== "false" && source.reservationEnabled !== false,
      notes: notesRaw.length > 0 ? notesRaw.slice(0, 300) : null,
    },
  };
}

/** @deprecated Use validateTableDraft */
export const parseCreateTableForm = validateTableDraft;

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function normalizeAreaName(value: unknown): string {
  return text(value).replace(/\s+/g, " ").slice(0, 40);
}

export function parseFloorPlanSavePayload(raw: unknown):
  | {
      ok: true;
      data: {
        areas: FloorPlanAreaDraft[];
        tables: FloorPlanTableDraft[];
        elements: FloorPlanElementDraft[];
        deletedTableIds: string[];
        deletedElementIds: string[];
        deletedAreaIds: string[];
      };
    }
  | { ok: false; message: TableMessageCode } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "layout_invalid" };
  }
  const source = raw as Record<string, unknown>;
  if (!Array.isArray(source.tables) || !Array.isArray(source.elements) || !Array.isArray(source.areas)) {
    return { ok: false, message: "layout_invalid" };
  }

  const areas: FloorPlanAreaDraft[] = [];
  const seenAreaNames = new Set<string>();
  const areaIds = new Set<string>();

  for (const [index, entry] of source.areas.entries()) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, message: "layout_invalid" };
    }
    const row = entry as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    if (!isUuid(id)) {
      return { ok: false, message: "layout_invalid" };
    }
    const name = normalizeAreaName(row.name);
    if (name.length < 1) {
      return { ok: false, message: "area_name_invalid" };
    }
    const nameKey = name.toLowerCase();
    if (seenAreaNames.has(nameKey)) {
      return { ok: false, message: "area_name_taken" };
    }
    seenAreaNames.add(nameKey);
    areaIds.add(id);
    areas.push({
      id,
      name,
      sortOrder: Math.max(0, Math.round(numberOr(row.sortOrder, index))),
      isNew: row.isNew === true,
    });
  }

  if (areas.length === 0) {
    return { ok: false, message: "last_area" };
  }

  const tables: FloorPlanTableDraft[] = [];
  const seenLabels = new Set<string>();

  for (const entry of source.tables) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, message: "layout_invalid" };
    }
    const row = entry as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    const areaId = typeof row.areaId === "string" ? row.areaId : "";
    if (!isUuid(id) || !isUuid(areaId) || !areaIds.has(areaId)) {
      return { ok: false, message: "layout_invalid" };
    }
    const parsed = validateTableDraft(row);
    if (!parsed.ok) {
      return parsed;
    }
    const key = `${areaId}:${parsed.data.label.toLowerCase()}`;
    if (seenLabels.has(key)) {
      return { ok: false, message: "label_taken" };
    }
    seenLabels.add(key);
    const groupIdRaw = typeof row.groupId === "string" ? row.groupId : null;
    tables.push({
      id,
      areaId,
      isNew: row.isNew === true,
      groupId: groupIdRaw && isUuid(groupIdRaw) ? groupIdRaw : null,
      ...parsed.data,
    });
  }

  const elements: FloorPlanElementDraft[] = [];
  for (const entry of source.elements) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, message: "layout_invalid" };
    }
    const row = entry as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    const areaId = typeof row.areaId === "string" ? row.areaId : "";
    if (!isUuid(id) || !isUuid(areaId) || !areaIds.has(areaId)) {
      return { ok: false, message: "layout_invalid" };
    }
    const elementType = parseFloorElementType(row.elementType);
    if (!elementType) {
      return { ok: false, message: "layout_invalid" };
    }
    const defaults = defaultElementSize(elementType);
    const layout = clampElementLayout(
      numberOr(row.posX, 40),
      numberOr(row.posY, 40),
      numberOr(row.width, defaults.width),
      numberOr(row.height, defaults.height),
    );
    const labelRaw = text(row.label);
    const groupIdRaw = typeof row.groupId === "string" ? row.groupId : null;
    elements.push({
      id,
      areaId,
      isNew: row.isNew === true,
      elementType,
      label: labelRaw.length > 0 ? labelRaw.slice(0, 40) : null,
      posX: layout.posX,
      posY: layout.posY,
      width: layout.width,
      height: layout.height,
      rotationDeg: ((Math.round(numberOr(row.rotationDeg, 0)) % 360) + 360) % 360,
      groupId: groupIdRaw && isUuid(groupIdRaw) ? groupIdRaw : null,
    });
  }

  const deletedTableIds = Array.isArray(source.deletedTableIds)
    ? source.deletedTableIds.filter((id): id is string => typeof id === "string" && isUuid(id))
    : [];
  const deletedElementIds = Array.isArray(source.deletedElementIds)
    ? source.deletedElementIds.filter((id): id is string => typeof id === "string" && isUuid(id))
    : [];
  const deletedAreaIds = Array.isArray(source.deletedAreaIds)
    ? source.deletedAreaIds.filter((id): id is string => typeof id === "string" && isUuid(id))
    : [];

  for (const areaId of deletedAreaIds) {
    if (areaIds.has(areaId)) {
      return { ok: false, message: "layout_invalid" };
    }
    if (
      tables.some((table) => table.areaId === areaId)
      || elements.some((element) => element.areaId === areaId)
    ) {
      return { ok: false, message: "area_in_use" };
    }
  }

  return {
    ok: true,
    data: { areas, tables, elements, deletedTableIds, deletedElementIds, deletedAreaIds },
  };
}
