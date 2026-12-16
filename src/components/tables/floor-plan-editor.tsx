"use client";

import {
  Armchair,
  CalendarOff,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  Grid3x3,
  Group,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer,
  Move,
  Pencil,
  Plus,
  RectangleHorizontal,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Ungroup,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import type { TablesCopy } from "@/lib/i18n/tables-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  clampElementLayout,
  clampLayout,
  defaultElementSize,
  defaultSizeForShape,
  floorCanvas,
  floorElementGroups,
  normalizeAreaName,
  normalizeTableLabel,
  validateTableDraft,
  type FloorElementType,
  type TableShape,
} from "@/lib/tables/schema";
import { saveFloorPlanAction } from "@/modules/tables/actions";
import type {
  FloorAreaRecord,
  FloorElementRecord,
  RestaurantTableRecord,
} from "@/modules/tables/queries";

import { FloorElementVisual } from "./floor-element-visual";
import { TableVisual } from "./table-visual";

type LocalArea = FloorAreaRecord & { isNew?: boolean };
type LocalTable = RestaurantTableRecord & { isNew?: boolean };
type LocalElement = FloorElementRecord & { isNew?: boolean };

type SelectionItem = { id: string; kind: "table" | "element" };

type ClipboardPayload = {
  tables: Array<
    Omit<LocalTable, "id" | "occupied" | "reservedNow" | "hasReservations" | "isNew" | "sortOrder">
  >;
  elements: Array<Omit<LocalElement, "id" | "isNew" | "sortOrder">>;
};

type HistorySnapshot = {
  tables: LocalTable[];
  elements: LocalElement[];
};

type ResizeCorner = "nw" | "ne" | "sw" | "se";

type MoveStart = {
  id: string;
  kind: "table" | "element";
  posX: number;
  posY: number;
};

type ResizeStart = {
  id: string;
  kind: "table" | "element";
  posX: number;
  posY: number;
  width: number;
  height: number;
};

type Bounds = { posX: number; posY: number; width: number; height: number };

type DragState =
  | {
      mode: "pan";
      startX: number;
      startY: number;
      originPanX: number;
      originPanY: number;
    }
  | {
      mode: "move";
      originX: number;
      originY: number;
      starts: MoveStart[];
    }
  | {
      mode: "resize";
      id: string;
      kind: "table" | "element";
      corner: ResizeCorner;
      startX: number;
      startY: number;
      startW: number;
      startH: number;
      originX: number;
      originY: number;
      lockRatio: boolean;
    }
  | {
      mode: "resize-group";
      corner: ResizeCorner;
      originX: number;
      originY: number;
      bounds: Bounds;
      starts: ResizeStart[];
    }
  | {
      mode: "rotate";
      id: string;
      kind: "table" | "element";
      centerX: number;
      centerY: number;
      startPointerAngle: number;
      startRotation: number;
    };

type Props = {
  locale: Locale;
  businessId: string;
  copy: TablesCopy;
  initialAreas: FloorAreaRecord[];
  initialTables: RestaurantTableRecord[];
  initialElements: FloorElementRecord[];
  notice?: string | null;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
};

function newId() {
  return crypto.randomUUID();
}

function nextLabel(tables: LocalTable[], areaId?: string) {
  const scoped = areaId ? tables.filter((table) => table.areaId === areaId) : tables;
  const used = new Set(scoped.map((table) => table.label.toLowerCase()));
  for (let index = 1; index < 200; index += 1) {
    const label = `T${index}`;
    if (!used.has(label.toLowerCase())) return label;
  }
  return `T${Date.now().toString().slice(-4)}`;
}

function nextAreaName(areas: LocalArea[], fallback: string) {
  const used = new Set(areas.map((area) => area.name.toLowerCase()));
  if (!used.has(fallback.toLowerCase())) return fallback;
  for (let index = 2; index < 50; index += 1) {
    const name = `${fallback} ${index}`;
    if (!used.has(name.toLowerCase())) return name;
  }
  return `${fallback} ${Date.now().toString().slice(-3)}`;
}

function normalizeRotation(value: number) {
  return ((Math.round(value) % 360) + 360) % 360;
}

function pointerOnCanvas(
  event: { clientX: number; clientY: number },
  canvas: DOMRect,
  zoom: number,
) {
  return {
    x: (event.clientX - canvas.left) / zoom,
    y: (event.clientY - canvas.top) / zoom,
  };
}

function clampPan(
  x: number,
  y: number,
  scale: number,
  viewport: { clientWidth: number; clientHeight: number },
) {
  const canvasW = floorCanvas.width * scale;
  const canvasH = floorCanvas.height * scale;
  const maxX = Math.max(0, (canvasW - viewport.clientWidth) / 2);
  const maxY = Math.max(0, (canvasH - viewport.clientHeight) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

function computeSelectionBounds(
  items: SelectionItem[],
  tables: Array<{ id: string; posX: number; posY: number; width: number; height: number }>,
  elements: Array<{ id: string; posX: number; posY: number; width: number; height: number }>,
): Bounds | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let found = false;

  for (const item of items) {
    const target =
      item.kind === "table"
        ? tables.find((table) => table.id === item.id)
        : elements.find((element) => element.id === item.id);
    if (!target) continue;
    found = true;
    minX = Math.min(minX, target.posX);
    minY = Math.min(minY, target.posY);
    maxX = Math.max(maxX, target.posX + target.width);
    maxY = Math.max(maxY, target.posY + target.height);
  }

  if (!found) return null;
  return { posX: minX, posY: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

export function FloorPlanEditor({
  locale,
  businessId,
  copy,
  initialAreas,
  initialTables,
  initialElements,
  notice,
  canCreate = true,
  canEdit = true,
  canDelete = true,
}: Props) {
  const canMutate = canCreate || canEdit || canDelete;
  const [areas, setAreas] = useState<LocalArea[]>(() =>
    initialAreas.length > 0
      ? initialAreas.map((area) => ({ ...area }))
      : [
          {
            id: newId(),
            businessId,
            name: copy.defaultAreaName,
            sortOrder: 0,
            isNew: true,
          },
        ],
  );
  const [activeAreaId, setActiveAreaId] = useState(
    () => areas[0]?.id ?? initialAreas[0]?.id ?? "",
  );
  const [tables, setTables] = useState<LocalTable[]>(() => initialTables.map((table) => ({ ...table })));

  useEffect(() => {
    const fresh = new Map(initialTables.map((table) => [table.id, table]));
    setTables((current) =>
      current.map((table) => {
        const next = fresh.get(table.id);
        if (!next) return table;
        return {
          ...table,
          occupied: next.occupied,
          reservedNow: next.reservedNow,
          hasReservations: next.hasReservations,
          reservationEnabled: next.reservationEnabled,
          isActive: next.isActive,
          areaId: next.areaId,
          areaName: next.areaName,
        };
      }),
    );
  }, [initialTables]);
  const [elements, setElements] = useState<LocalElement[]>(() =>
    initialElements.map((element) => ({ ...element })),
  );
  const [deletedTableIds, setDeletedTableIds] = useState<string[]>([]);
  const [deletedElementIds, setDeletedElementIds] = useState<string[]>([]);
  const [deletedAreaIds, setDeletedAreaIds] = useState<string[]>([]);
  const [renamingAreaId, setRenamingAreaId] = useState<string | null>(null);
  const [areaNameDraft, setAreaNameDraft] = useState("");
  const [areaDeleteOpen, setAreaDeleteOpen] = useState(false);
  const [areaDeleteConfirm, setAreaDeleteConfirm] = useState("");
  const [areaDeleteError, setAreaDeleteError] = useState<string | null>(null);
  const areaDeleteDialogRef = useRef<HTMLDialogElement | null>(null);
  const [selection, setSelection] = useState<SelectionItem[]>([]);
  const [dirty, setDirty] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [grid, setGrid] = useState(true);
  const [panel, setPanel] = useState<"add" | "edit">("add");
  const [preview, setPreview] = useState(false);
  const [label, setLabel] = useState(() =>
    nextLabel(initialTables, initialAreas[0]?.id ?? areas[0]?.id),
  );
  const [seats, setSeats] = useState(4);
  const [shape, setShape] = useState<TableShape>("round");
  const [formError, setFormError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [fullscreen, setFullscreen] = useState(false);
  const [hasClipboard, setHasClipboard] = useState(false);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [tablesListOpen, setTablesListOpen] = useState(true);
  const dragRef = useRef<DragState | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const clipboardRef = useRef<ClipboardPayload | null>(null);
  const panRef = useRef(pan);
  const panMovedRef = useRef(false);
  panRef.current = pan;
  const latestRef = useRef({
    tables,
    elements,
    selection,
    preview,
    scale: 1,
    activeAreaId,
    areas,
  });
  const renderScale = fitScale * zoom;
  const canPan = zoom > 1;
  latestRef.current = {
    tables,
    elements,
    selection,
    preview,
    scale: renderScale,
    activeAreaId,
    areas,
  };

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === shellRef.current);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    const dialog = areaDeleteDialogRef.current;
    if (!dialog) return;
    if (areaDeleteOpen && !dialog.open) {
      dialog.showModal();
      return;
    }
    if (!areaDeleteOpen && dialog.open) {
      dialog.close();
    }
  }, [areaDeleteOpen]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateFit = () => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (width <= 0 || height <= 0) return;
      const next = Math.min(width / floorCanvas.width, height / floorCanvas.height);
      setFitScale(Number.isFinite(next) && next > 0 ? next : 1);
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [fullscreen]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const step = event.deltaY > 0 ? -0.1 : 0.1;
      setZoom((value) => Math.min(1.6, Math.max(0.8, Number((value + step).toFixed(1)))));
    }

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [fullscreen]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (zoom <= 1) {
      setPan({ x: 0, y: 0 });
      return;
    }
    setPan((current) => clampPan(current.x, current.y, fitScale * zoom, viewport));
  }, [zoom, fitScale]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (zoom <= 1) {
      setPan({ x: 0, y: 0 });
      return;
    }
    setPan((current) => clampPan(current.x, current.y, fitScale * zoom, viewport));
  }, [zoom, fitScale]);

  async function toggleFullscreen() {
    const shell = shellRef.current;
    if (!shell) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await shell.requestFullscreen();
      }
    } catch {
      // Browser may block fullscreen without a gesture or permission.
    }
  }

  const areaTables = tables.filter((table) => table.areaId === activeAreaId);
  const areaElements = elements.filter((element) => element.areaId === activeAreaId);
  const activeArea = areas.find((area) => area.id === activeAreaId) ?? areas[0] ?? null;

  const primary = selection.length === 1 ? selection[0]! : null;
  const selectedTable =
    primary?.kind === "table" ? tables.find((table) => table.id === primary.id) ?? null : null;
  const selectedElement =
    primary?.kind === "element"
      ? elements.find((element) => element.id === primary.id) ?? null
      : null;

  function isSelected(id: string, kind: "table" | "element") {
    return selection.some((item) => item.id === id && item.kind === kind);
  }

  function isAdditiveClick(event: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }) {
    return event.shiftKey || event.ctrlKey || event.metaKey;
  }

  function clearSelection() {
    setSelection([]);
  }

  function commit(nextTables: LocalTable[], nextElements: LocalElement[]) {
    setHistory((current) => [
      ...current.slice(-29),
      { tables: latestRef.current.tables, elements: latestRef.current.elements },
    ]);
    setFuture([]);
    setTables(nextTables);
    setElements(nextElements);
    setDirty(true);
    setSaveMessage(null);
    setFormError(null);
  }

  function markDirty() {
    setDirty(true);
    setSaveMessage(null);
  }

  function selectionForGroup(groupId: string | null | undefined, fallback: SelectionItem): SelectionItem[] {
    if (!groupId) return [fallback];
    const { tables: currentTables, elements: currentElements } = latestRef.current;
    return [
      ...currentTables
        .filter((table) => table.groupId === groupId)
        .map((table) => ({ id: table.id, kind: "table" as const })),
      ...currentElements
        .filter((element) => element.groupId === groupId)
        .map((element) => ({ id: element.id, kind: "element" as const })),
    ];
  }

  function selectTable(table: LocalTable, additive = false) {
    setSelection((current) => {
      if (additive) {
        const exists = current.some((item) => item.id === table.id && item.kind === "table");
        if (exists) return current.filter((item) => !(item.id === table.id && item.kind === "table"));
        return [...current, { id: table.id, kind: "table" }];
      }
      return selectionForGroup(table.groupId, { id: table.id, kind: "table" });
    });
    setLabel(table.label);
    setSeats(table.seats);
    setShape(table.shape);
    setPanel("edit");
    setFormError(null);
  }

  function selectElement(element: LocalElement, additive = false) {
    setSelection((current) => {
      if (additive) {
        const exists = current.some((item) => item.id === element.id && item.kind === "element");
        if (exists) return current.filter((item) => !(item.id === element.id && item.kind === "element"));
        return [...current, { id: element.id, kind: "element" }];
      }
      return selectionForGroup(element.groupId, { id: element.id, kind: "element" });
    });
    setPanel("edit");
    setFormError(null);
  }

  function selectionIsGrouped() {
    const { tables: currentTables, elements: currentElements, selection: currentSelection } =
      latestRef.current;
    if (currentSelection.length < 2) return false;
    const groupIds = currentSelection.map((item) => {
      if (item.kind === "table") {
        return currentTables.find((table) => table.id === item.id)?.groupId ?? null;
      }
      return currentElements.find((element) => element.id === item.id)?.groupId ?? null;
    });
    const first = groupIds[0];
    return Boolean(first) && groupIds.every((id) => id === first);
  }

  function groupSelection() {
    const { tables: currentTables, elements: currentElements, selection: currentSelection } =
      latestRef.current;
    if (currentSelection.length < 2) return;

    if (selectionIsGrouped()) {
      ungroupSelection();
      return;
    }

    const groupId = newId();
    const tableIds = new Set(
      currentSelection.filter((item) => item.kind === "table").map((item) => item.id),
    );
    const elementIds = new Set(
      currentSelection.filter((item) => item.kind === "element").map((item) => item.id),
    );
    commit(
      currentTables.map((table) =>
        tableIds.has(table.id) ? { ...table, groupId } : table,
      ),
      currentElements.map((element) =>
        elementIds.has(element.id) ? { ...element, groupId } : element,
      ),
    );
  }

  function ungroupSelection() {
    const { tables: currentTables, elements: currentElements, selection: currentSelection } =
      latestRef.current;
    if (currentSelection.length === 0) return;
    const tableIds = new Set(
      currentSelection.filter((item) => item.kind === "table").map((item) => item.id),
    );
    const elementIds = new Set(
      currentSelection.filter((item) => item.kind === "element").map((item) => item.id),
    );
    commit(
      currentTables.map((table) =>
        tableIds.has(table.id) ? { ...table, groupId: null } : table,
      ),
      currentElements.map((element) =>
        elementIds.has(element.id) ? { ...element, groupId: null } : element,
      ),
    );
  }

  function selectAllItems() {
    const areaId = latestRef.current.activeAreaId;
    setSelection([
      ...latestRef.current.tables
        .filter((table) => table.areaId === areaId)
        .map((table) => ({ id: table.id, kind: "table" as const })),
      ...latestRef.current.elements
        .filter((element) => element.areaId === areaId)
        .map((element) => ({ id: element.id, kind: "element" as const })),
    ]);
  }

  function copySelection() {
    const { tables: currentTables, elements: currentElements, selection: currentSelection } =
      latestRef.current;
    if (currentSelection.length === 0) return;
    const selectedTableIds = new Set(
      currentSelection.filter((item) => item.kind === "table").map((item) => item.id),
    );
    const selectedElementIds = new Set(
      currentSelection.filter((item) => item.kind === "element").map((item) => item.id),
    );
    const nextClipboard = {
      tables: currentTables
        .filter((table) => selectedTableIds.has(table.id))
        .map(
          ({
            id: _id,
            occupied: _occupied,
            reservedNow: _reservedNow,
            hasReservations: _hasReservations,
            isNew: _isNew,
            sortOrder: _sortOrder,
            ...rest
          }) => rest,
        ),
      elements: currentElements
        .filter((element) => selectedElementIds.has(element.id))
        .map(({ id: _id, isNew: _isNew, sortOrder: _sortOrder, ...rest }) => rest),
    };
    clipboardRef.current = nextClipboard;
    setHasClipboard(nextClipboard.tables.length > 0 || nextClipboard.elements.length > 0);
  }

  function pasteClipboard() {
    const payload = clipboardRef.current;
    if (!payload || (payload.tables.length === 0 && payload.elements.length === 0)) return;
    const {
      tables: currentTables,
      elements: currentElements,
      activeAreaId: pasteAreaId,
      areas: currentAreas,
    } = latestRef.current;
    const pasteAreaName =
      currentAreas.find((area) => area.id === pasteAreaId)?.name ?? copy.defaultAreaName;
    const offset = 24;
    const groupMap = new Map<string, string>();
    const remapGroup = (groupId: string | null | undefined) => {
      if (!groupId) return null;
      const existing = groupMap.get(groupId);
      if (existing) return existing;
      const next = newId();
      groupMap.set(groupId, next);
      return next;
    };
    let workingLabels = currentTables
      .filter((table) => table.areaId === pasteAreaId)
      .map((table) => table.label);
    const pastedTables: LocalTable[] = payload.tables.map((table) => {
      let next = `${table.label}-2`;
      const used = new Set(workingLabels.map((label) => label.toLowerCase()));
      let attempt = 2;
      while (used.has(next.toLowerCase()) && attempt < 99) {
        next = `${table.label}-${attempt}`;
        attempt += 1;
      }
      if (next.length > 20) {
        next = nextLabel(workingLabels.map((label) => ({ label })) as LocalTable[], pasteAreaId);
      }
      workingLabels = [...workingLabels, next];
      const layout = clampLayout(table.posX + offset, table.posY + offset, table.width, table.height);
      return {
        ...table,
        id: newId(),
        areaId: pasteAreaId,
        areaName: pasteAreaName,
        label: normalizeTableLabel(next),
        posX: layout.posX,
        posY: layout.posY,
        occupied: false,
        reservedNow: false,
        hasReservations: false,
        sortOrder: currentTables.length,
        isNew: true,
        groupId: remapGroup(table.groupId),
      };
    });
    const pastedElements: LocalElement[] = payload.elements.map((element) => {
      const layout = clampElementLayout(
        element.posX + offset,
        element.posY + offset,
        element.width,
        element.height,
      );
      return {
        ...element,
        id: newId(),
        areaId: pasteAreaId,
        posX: layout.posX,
        posY: layout.posY,
        sortOrder: currentElements.length,
        isNew: true,
        groupId: remapGroup(element.groupId),
      };
    });
    commit([...currentTables, ...pastedTables], [...currentElements, ...pastedElements]);
    setSelection([
      ...pastedTables.map((table) => ({ id: table.id, kind: "table" as const })),
      ...pastedElements.map((element) => ({ id: element.id, kind: "element" as const })),
    ]);
  }

  function deleteSelection(options: { confirm?: boolean } = {}) {
    const { tables: currentTables, elements: currentElements, selection: currentSelection } =
      latestRef.current;
    if (currentSelection.length === 0) return;

    const tableIds = new Set(
      currentSelection.filter((item) => item.kind === "table").map((item) => item.id),
    );
    const elementIds = new Set(
      currentSelection.filter((item) => item.kind === "element").map((item) => item.id),
    );
    const tablesToRemove = currentTables.filter((table) => tableIds.has(table.id));
    if (
      tablesToRemove.some(
        (table) => table.occupied || table.reservedNow || table.hasReservations,
      )
    ) {
      setFormError(copy.messages.table_in_use);
      return;
    }
    if (options.confirm !== false && tablesToRemove.length > 0) {
      const message =
        currentSelection.length > 1 ? copy.confirmDeleteSelected : copy.confirmDelete;
      if (!window.confirm(message)) return;
    }

    for (const table of tablesToRemove) {
      if (!table.isNew) {
        setDeletedTableIds((current) => [...new Set([...current, table.id])]);
      }
    }
    for (const element of currentElements.filter((item) => elementIds.has(item.id))) {
      if (!element.isNew) {
        setDeletedElementIds((current) => [...new Set([...current, element.id])]);
      }
    }

    const nextTables = currentTables.filter((table) => !tableIds.has(table.id));
    const nextElements = currentElements.filter((element) => !elementIds.has(element.id));
    commit(nextTables, nextElements);
    clearSelection();
    setPanel("add");
    setLabel(nextLabel(nextTables, latestRef.current.activeAreaId));
  }

  function undo() {
    setHistory((current) => {
      if (current.length === 0) return current;
      const previous = current[current.length - 1]!;
      setFuture((f) =>
        [{ tables: latestRef.current.tables, elements: latestRef.current.elements }, ...f].slice(0, 30),
      );
      setTables(previous.tables);
      setElements(previous.elements);
      setDirty(true);
      setSaveMessage(null);
      return current.slice(0, -1);
    });
  }

  function redo() {
    setFuture((current) => {
      if (current.length === 0) return current;
      const next = current[0]!;
      setHistory((h) =>
        [...h, { tables: latestRef.current.tables, elements: latestRef.current.elements }].slice(-30),
      );
      setTables(next.tables);
      setElements(next.elements);
      setDirty(true);
      setSaveMessage(null);
      return current.slice(1);
    });
  }

  const shortcutsRef = useRef({
    selectAllItems,
    copySelection,
    pasteClipboard,
    deleteSelection,
    groupSelection,
    ungroupSelection,
    undo,
    redo,
  });
  shortcutsRef.current = {
    selectAllItems,
    copySelection,
    pasteClipboard,
    deleteSelection,
    groupSelection,
    ungroupSelection,
    undo,
    redo,
  };

  useEffect(() => {
    function isTypingTarget(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
    }

    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;
      if (latestRef.current.preview) return;

      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      const api = shortcutsRef.current;

      if (mod && key === "a") {
        event.preventDefault();
        api.selectAllItems();
        return;
      }
      if (mod && key === "c") {
        event.preventDefault();
        api.copySelection();
        return;
      }
      if (mod && key === "v") {
        event.preventDefault();
        api.pasteClipboard();
        return;
      }
      if (mod && key === "z" && !event.shiftKey) {
        event.preventDefault();
        api.undo();
        return;
      }
      if (mod && (key === "y" || (key === "z" && event.shiftKey))) {
        event.preventDefault();
        api.redo();
        return;
      }
      if (mod && key === "d") {
        event.preventDefault();
        api.copySelection();
        api.pasteClipboard();
        return;
      }
      if (mod && key === "g" && event.shiftKey) {
        event.preventDefault();
        api.ungroupSelection();
        return;
      }
      if (mod && key === "g") {
        event.preventDefault();
        api.groupSelection();
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        api.deleteSelection({ confirm: false });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function pushHistory() {
    setHistory((current) => [...current.slice(-29), { tables, elements }]);
    setFuture([]);
  }

  function switchArea(areaId: string) {
    if (areaId === activeAreaId) return;
    setActiveAreaId(areaId);
    clearSelection();
    setRenamingAreaId(null);
    setLabel(nextLabel(tables, areaId));
    setFormError(null);
  }

  function addArea() {
    const name = nextAreaName(areas, copy.defaultAreaName);
    const area: LocalArea = {
      id: newId(),
      businessId,
      name,
      sortOrder: areas.length,
      isNew: true,
    };
    setAreas((current) => [...current, area]);
    setActiveAreaId(area.id);
    clearSelection();
    setLabel(nextLabel(tables, area.id));
    setDirty(true);
    setSaveMessage(null);
    setRenamingAreaId(area.id);
    setAreaNameDraft(name);
  }

  function beginRenameArea(area: LocalArea) {
    setRenamingAreaId(area.id);
    setAreaNameDraft(area.name);
  }

  function commitRenameArea() {
    if (!renamingAreaId) return;
    const name = normalizeAreaName(areaNameDraft);
    if (name.length < 1) {
      setFormError(copy.messages.area_name_invalid);
      return;
    }
    if (
      areas.some(
        (area) => area.id !== renamingAreaId && area.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setFormError(copy.messages.area_name_taken);
      return;
    }
    setAreas((current) =>
      current.map((area) => (area.id === renamingAreaId ? { ...area, name } : area)),
    );
    setTables((current) =>
      current.map((table) =>
        table.areaId === renamingAreaId ? { ...table, areaName: name } : table,
      ),
    );
    setRenamingAreaId(null);
    setAreaNameDraft("");
    setDirty(true);
    setSaveMessage(null);
    setFormError(null);
  }

  function openDeleteAreaDialog() {
    if (!activeArea) return;
    if (areas.length <= 1) {
      setFormError(copy.messages.last_area);
      return;
    }
    setAreaDeleteConfirm("");
    setAreaDeleteError(null);
    setAreaDeleteOpen(true);
    setFormError(null);
  }

  function closeDeleteAreaDialog() {
    setAreaDeleteOpen(false);
    setAreaDeleteConfirm("");
    setAreaDeleteError(null);
    const dialog = areaDeleteDialogRef.current;
    if (dialog?.open) dialog.close();
  }

  function confirmDeleteArea() {
    if (!activeArea) return;
    if (areas.length <= 1) {
      setAreaDeleteError(copy.messages.last_area);
      return;
    }
    if (areaDeleteConfirm.trim() !== activeArea.name) {
      setAreaDeleteError(copy.deleteAreaNameMismatch);
      return;
    }

    const areaId = activeArea.id;
    const areaTablesToRemove = tables.filter((table) => table.areaId === areaId);
    if (
      areaTablesToRemove.some(
        (table) => table.occupied || table.reservedNow || table.hasReservations,
      )
    ) {
      setAreaDeleteError(copy.messages.area_in_use);
      return;
    }

    const areaElementsToRemove = elements.filter((element) => element.areaId === areaId);
    const nextTables = tables.filter((table) => table.areaId !== areaId);
    const nextElements = elements.filter((element) => element.areaId !== areaId);
    const remaining = areas.filter((area) => area.id !== areaId);
    const nextDeletedTableIds = [
      ...new Set([
        ...deletedTableIds,
        ...areaTablesToRemove.filter((table) => !table.isNew).map((table) => table.id),
      ]),
    ];
    const nextDeletedElementIds = [
      ...new Set([
        ...deletedElementIds,
        ...areaElementsToRemove.filter((element) => !element.isNew).map((element) => element.id),
      ]),
    ];
    const nextDeletedAreaIds = activeArea.isNew
      ? deletedAreaIds
      : [...new Set([...deletedAreaIds, areaId])];
    const nextId = remaining[0]?.id ?? "";

    setAreas(remaining);
    setTables(nextTables);
    setElements(nextElements);
    setDeletedTableIds(nextDeletedTableIds);
    setDeletedElementIds(nextDeletedElementIds);
    setDeletedAreaIds(nextDeletedAreaIds);
    setActiveAreaId(nextId);
    clearSelection();
    setLabel(nextLabel(nextTables, nextId));
    setHistory([]);
    setFuture([]);
    setFormError(null);
    closeDeleteAreaDialog();

    setSaveMessage(null);
    startTransition(async () => {
      const result = await saveFloorPlanAction({
        businessId,
        areas: remaining.map((area, index) => ({
          id: area.id,
          name: area.name,
          sortOrder: index,
          isNew: Boolean(area.isNew),
        })),
        tables: nextTables.map((table) => ({
          id: table.id,
          isNew: Boolean(table.isNew),
          areaId: table.areaId,
          label: table.label,
          seats: table.seats,
          shape: table.shape,
          posX: table.posX,
          posY: table.posY,
          width: table.width,
          height: table.height,
          rotationDeg: table.rotationDeg,
          isActive: table.isActive,
          reservationEnabled: table.reservationEnabled,
          notes: table.notes,
          groupId: table.groupId ?? null,
        })),
        elements: nextElements.map((element) => ({
          id: element.id,
          isNew: Boolean(element.isNew),
          areaId: element.areaId,
          elementType: element.elementType,
          label: element.label,
          posX: element.posX,
          posY: element.posY,
          width: element.width,
          height: element.height,
          rotationDeg: element.rotationDeg,
          groupId: element.groupId ?? null,
        })),
        deletedTableIds: nextDeletedTableIds,
        deletedElementIds: nextDeletedElementIds,
        deletedAreaIds: nextDeletedAreaIds,
      });

      if (!result.ok) {
        setDirty(true);
        setSaveMessage(copy.messages[result.message]);
        return;
      }

      setAreas(result.areas.map((area) => ({ ...area })));
      setTables(result.tables.map((table) => ({ ...table })));
      setElements(result.elements.map((element) => ({ ...element })));
      setDeletedTableIds([]);
      setDeletedElementIds([]);
      setDeletedAreaIds([]);
      if (!result.areas.some((area) => area.id === nextId) && result.areas[0]) {
        setActiveAreaId(result.areas[0].id);
      }
      setDirty(false);
      setSaveMessage(copy.saved);
      setLabel(
        nextLabel(
          result.tables,
          result.areas.some((area) => area.id === nextId) ? nextId : result.areas[0]?.id,
        ),
      );
    });
  }

  function addTable() {
    if (!canCreate) {
      setFormError(copy.messages.forbidden);
      return;
    }
    if (!activeAreaId) {
      setFormError(copy.messages.layout_invalid);
      return;
    }
    const parsed = validateTableDraft({
      label,
      seats,
      shape,
      posX: 80 + (areaTables.length % 5) * 36,
      posY: 80 + Math.floor(areaTables.length / 5) * 36,
      isActive: true,
    });
    if (!parsed.ok) {
      setFormError(copy.messages[parsed.message]);
      return;
    }
    if (
      tables.some(
        (table) =>
          table.areaId === activeAreaId
          && table.label.toLowerCase() === parsed.data.label.toLowerCase(),
      )
    ) {
      setFormError(copy.messages.label_taken);
      return;
    }

    const size = defaultSizeForShape(parsed.data.shape);
    const layout = clampLayout(parsed.data.posX, parsed.data.posY, size.width, size.height);
    const table: LocalTable = {
      id: newId(),
      businessId,
      areaId: activeAreaId,
      areaName: activeArea?.name ?? copy.defaultAreaName,
      label: parsed.data.label,
      seats: parsed.data.seats,
      shape: parsed.data.shape,
      posX: layout.posX,
      posY: layout.posY,
      width: layout.width,
      height: layout.height,
      rotationDeg: 0,
      isActive: true,
      reservationEnabled: true,
      notes: null,
      sortOrder: tables.length,
      groupId: null,
      occupied: false,
      reservedNow: false,
      hasReservations: false,
      isNew: true,
    };
    commit([...tables, table], elements);
    selectTable(table);
    setLabel(nextLabel([...tables, table], activeAreaId));
    setSeats(4);
    setShape("round");
    setPanel("add");
  }

  function updateSelectedTable() {
    if (!selectedTable) return;
    const parsed = validateTableDraft({
      label,
      seats,
      shape,
      posX: selectedTable.posX,
      posY: selectedTable.posY,
      width: selectedTable.width,
      height: selectedTable.height,
      rotationDeg: selectedTable.rotationDeg,
      isActive: selectedTable.isActive,
      reservationEnabled: selectedTable.reservationEnabled,
      notes: selectedTable.notes,
    });
    if (!parsed.ok) {
      setFormError(copy.messages[parsed.message]);
      return;
    }
    if (
      tables.some(
        (table) =>
          table.id !== selectedTable.id
          && table.areaId === selectedTable.areaId
          && table.label.toLowerCase() === parsed.data.label.toLowerCase(),
      )
    ) {
      setFormError(copy.messages.label_taken);
      return;
    }

    const size = defaultSizeForShape(parsed.data.shape);
    const layout = clampLayout(
      selectedTable.posX,
      selectedTable.posY,
      selectedTable.shape === parsed.data.shape ? selectedTable.width : size.width,
      selectedTable.shape === parsed.data.shape ? selectedTable.height : size.height,
    );

    commit(
      tables.map((table) =>
        table.id === selectedTable.id
          ? {
              ...table,
              label: parsed.data.label,
              seats: parsed.data.seats,
              shape: parsed.data.shape,
              width: layout.width,
              height: layout.height,
              posX: layout.posX,
              posY: layout.posY,
            }
          : table,
      ),
      elements,
    );
  }

  function addElement(type: FloorElementType) {
    if (!activeAreaId) {
      setFormError(copy.messages.layout_invalid);
      return;
    }
    const size = defaultElementSize(type);
    const layout = clampElementLayout(
      60 + Math.random() * 180,
      60 + Math.random() * 120,
      size.width,
      size.height,
    );
    const element: LocalElement = {
      id: newId(),
      businessId,
      areaId: activeAreaId,
      elementType: type,
      label: type === "text" ? "Text" : null,
      posX: layout.posX,
      posY: layout.posY,
      width: layout.width,
      height: layout.height,
      rotationDeg: 0,
      sortOrder: elements.length,
      groupId: null,
      isNew: true,
    };
    commit(tables, [...elements, element]);
    selectElement(element);
    if (type === "text") {
      setEditingTextId(element.id);
      requestAnimationFrame(() => textInputRef.current?.focus());
    }
  }

  function duplicateTable(table: LocalTable) {
    let next = `${table.label}-2`;
    const used = new Set(
      tables
        .filter((item) => item.areaId === table.areaId)
        .map((item) => item.label.toLowerCase()),
    );
    let attempt = 2;
    while (used.has(next.toLowerCase()) && attempt < 99) {
      next = `${table.label}-${attempt}`;
      attempt += 1;
    }
    if (next.length > 20) next = nextLabel(tables, table.areaId);
    const layout = clampLayout(table.posX + 24, table.posY + 24, table.width, table.height);
    const copyTable: LocalTable = {
      ...table,
      id: newId(),
      label: normalizeTableLabel(next),
      posX: layout.posX,
      posY: layout.posY,
      occupied: false,
      reservedNow: false,
      hasReservations: false,
      groupId: null,
      isNew: true,
    };
    commit([...tables, copyTable], elements);
    selectTable(copyTable);
  }

  function removeTable(table: LocalTable) {
    setSelection([{ id: table.id, kind: "table" }]);
    latestRef.current = {
      ...latestRef.current,
      selection: [{ id: table.id, kind: "table" }],
    };
    deleteSelection({ confirm: true });
  }

  function removeElement(elementId: string) {
    setSelection([{ id: elementId, kind: "element" }]);
    latestRef.current = {
      ...latestRef.current,
      selection: [{ id: elementId, kind: "element" }],
    };
    deleteSelection({ confirm: false });
  }

  function toggleActive(table: LocalTable) {
    commit(
      tables.map((item) =>
        item.id === table.id ? { ...item, isActive: !item.isActive } : item,
      ),
      elements,
    );
  }

  function toggleReservationEnabled(table: LocalTable) {
    commit(
      tables.map((item) =>
        item.id === table.id
          ? { ...item, reservationEnabled: !item.reservationEnabled }
          : item,
      ),
      elements,
    );
  }

  function rotateSelected(delta: number) {
    if (selectedTable) {
      commit(
        tables.map((table) =>
          table.id === selectedTable.id
            ? { ...table, rotationDeg: normalizeRotation(table.rotationDeg + delta) }
            : table,
        ),
        elements,
      );
      return;
    }
    if (selectedElement) {
      commit(
        tables,
        elements.map((element) =>
          element.id === selectedElement.id
            ? { ...element, rotationDeg: normalizeRotation(element.rotationDeg + delta) }
            : element,
        ),
      );
    }
  }

  function updateSelectedSize(nextWidth: number, nextHeight: number) {
    if (selectedTable) {
      const lock = selectedTable.shape === "round" || selectedTable.shape === "square";
      const size = lock ? Math.max(nextWidth, nextHeight) : nextWidth;
      const height = lock ? size : nextHeight;
      const layout = clampLayout(selectedTable.posX, selectedTable.posY, size, height);
      commit(
        tables.map((table) =>
          table.id === selectedTable.id
            ? { ...table, ...layout }
            : table,
        ),
        elements,
      );
      return;
    }
    if (selectedElement) {
      const layout = clampElementLayout(
        selectedElement.posX,
        selectedElement.posY,
        nextWidth,
        nextHeight,
      );
      commit(
        tables,
        elements.map((element) =>
          element.id === selectedElement.id ? { ...element, ...layout } : element,
        ),
      );
    }
  }

  function updateSelectedRotation(value: number) {
    const rotationDeg = normalizeRotation(value);
    if (selectedTable) {
      commit(
        tables.map((table) =>
          table.id === selectedTable.id ? { ...table, rotationDeg } : table,
        ),
        elements,
      );
      return;
    }
    if (selectedElement) {
      commit(
        tables,
        elements.map((element) =>
          element.id === selectedElement.id ? { ...element, rotationDeg } : element,
        ),
      );
    }
  }

  function updateElementText(elementId: string, value: string) {
    const nextLabel = value.slice(0, 40);
    setElements((current) =>
      current.map((element) =>
        element.id === elementId ? { ...element, label: nextLabel } : element,
      ),
    );
    setDirty(true);
    setSaveMessage(null);
  }

  function finalizeElementText(elementId: string) {
    const current = elements.find((element) => element.id === elementId);
    if (!current || current.elementType !== "text") return;
    const nextLabel = (current.label ?? "").trim().slice(0, 40) || "Text";
    setEditingTextId(null);
    if (current.label === nextLabel) return;
    commit(
      tables,
      elements.map((element) =>
        element.id === elementId ? { ...element, label: nextLabel } : element,
      ),
    );
  }

  function beginEditText(elementId: string) {
    if (preview) return;
    setEditingTextId(elementId);
    setPanel("edit");
    setSelection([{ id: elementId, kind: "element" }]);
    requestAnimationFrame(() => textInputRef.current?.focus());
  }

  useEffect(() => {
    if (editingTextId && selectedElement?.id !== editingTextId) {
      setEditingTextId(null);
    }
  }, [selectedElement?.id, editingTextId]);

  function onPointerDownPan(event: ReactPointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-floor-item], input, textarea, button, [contenteditable='true']")) {
      return;
    }
    if (!canPan && event.button !== 1) return;

    event.preventDefault();
    event.stopPropagation();
    panMovedRef.current = false;
    dragRef.current = {
      mode: "pan",
      startX: event.clientX,
      startY: event.clientY,
      originPanX: panRef.current.x,
      originPanY: panRef.current.y,
    };
    setIsPanning(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerDownMove(
    event: ReactPointerEvent,
    id: string,
    kind: "table" | "element",
    _posX: number,
    _posY: number,
  ) {
    if (preview) return;
    event.stopPropagation();
    const additive = isAdditiveClick(event);

    if (additive) {
      if (kind === "table") {
        const table = tables.find((entry) => entry.id === id);
        if (table) selectTable(table, true);
      } else {
        const element = elements.find((entry) => entry.id === id);
        if (element) selectElement(element, true);
      }
      event.preventDefault();
      return;
    }

    const alreadySelected = isSelected(id, kind);
    let moveSelection: SelectionItem[] = selection;

    if (!alreadySelected) {
      if (kind === "table") {
        const table = tables.find((entry) => entry.id === id);
        if (!table) return;
        moveSelection = selectionForGroup(table.groupId, { id: table.id, kind: "table" });
        selectTable(table, false);
      } else {
        const element = elements.find((entry) => entry.id === id);
        if (!element) return;
        moveSelection = selectionForGroup(element.groupId, { id: element.id, kind: "element" });
        selectElement(element, false);
      }
    }

    const starts: MoveStart[] = [];
    for (const item of moveSelection) {
      if (item.kind === "table") {
        const table = tables.find((entry) => entry.id === item.id);
        if (table) starts.push({ id: table.id, kind: "table", posX: table.posX, posY: table.posY });
      } else {
        const element = elements.find((entry) => entry.id === item.id);
        if (element) {
          starts.push({
            id: element.id,
            kind: "element",
            posX: element.posX,
            posY: element.posY,
          });
        }
      }
    }
    if (starts.length === 0) return;

    pushHistory();
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    const point = pointerOnCanvas(event, canvas, latestRef.current.scale);
    dragRef.current = {
      mode: "move",
      originX: point.x,
      originY: point.y,
      starts,
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerDownGroupResize(event: ReactPointerEvent, corner: ResizeCorner) {
    if (preview || selection.length < 2) return;
    event.stopPropagation();
    event.preventDefault();
    const bounds = computeSelectionBounds(selection, tables, elements);
    if (!bounds) return;

    const starts: ResizeStart[] = [];
    for (const item of selection) {
      if (item.kind === "table") {
        const table = tables.find((entry) => entry.id === item.id);
        if (table) {
          starts.push({
            id: table.id,
            kind: "table",
            posX: table.posX,
            posY: table.posY,
            width: table.width,
            height: table.height,
          });
        }
      } else {
        const element = elements.find((entry) => entry.id === item.id);
        if (element) {
          starts.push({
            id: element.id,
            kind: "element",
            posX: element.posX,
            posY: element.posY,
            width: element.width,
            height: element.height,
          });
        }
      }
    }
    if (starts.length === 0) return;

    pushHistory();
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    const point = pointerOnCanvas(event, canvas, latestRef.current.scale);
    dragRef.current = {
      mode: "resize-group",
      corner,
      originX: point.x,
      originY: point.y,
      bounds,
      starts,
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerDownResize(
    event: ReactPointerEvent,
    id: string,
    kind: "table" | "element",
    corner: ResizeCorner,
    item: { posX: number; posY: number; width: number; height: number; shape?: TableShape },
  ) {
    if (preview) return;
    event.stopPropagation();
    event.preventDefault();
    pushHistory();
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    const point = pointerOnCanvas(event, canvas, latestRef.current.scale);
    dragRef.current = {
      mode: "resize",
      id,
      kind,
      corner,
      startX: item.posX,
      startY: item.posY,
      startW: item.width,
      startH: item.height,
      originX: point.x,
      originY: point.y,
      lockRatio: kind === "table" && (item.shape === "round" || item.shape === "square"),
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerDownRotate(
    event: ReactPointerEvent,
    id: string,
    kind: "table" | "element",
    item: { posX: number; posY: number; width: number; height: number; rotationDeg: number },
  ) {
    if (preview) return;
    event.stopPropagation();
    event.preventDefault();
    pushHistory();
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    const point = pointerOnCanvas(event, canvas, latestRef.current.scale);
    const centerX = item.posX + item.width / 2;
    const centerY = item.posY + item.height / 2;
    dragRef.current = {
      mode: "rotate",
      id,
      kind,
      centerX,
      centerY,
      startPointerAngle: (Math.atan2(point.y - centerY, point.x - centerX) * 180) / Math.PI,
      startRotation: item.rotationDeg,
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  function onPointerMoveCanvas(event: ReactPointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === "pan") {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) panMovedRef.current = true;
      setPan(clampPan(drag.originPanX + dx, drag.originPanY + dy, latestRef.current.scale, viewport));
      return;
    }

    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    const point = pointerOnCanvas(event, canvas, latestRef.current.scale);
    const snap = (value: number) => (grid ? Math.round(value / 10) * 10 : value);

    if (drag.mode === "move") {
      const dx = point.x - drag.originX;
      const dy = point.y - drag.originY;
      const tableStarts = new Map(
        drag.starts.filter((item) => item.kind === "table").map((item) => [item.id, item]),
      );
      const elementStarts = new Map(
        drag.starts.filter((item) => item.kind === "element").map((item) => [item.id, item]),
      );

      if (tableStarts.size > 0) {
        setTables((current) =>
          current.map((table) => {
            const start = tableStarts.get(table.id);
            if (!start) return table;
            const layout = clampLayout(
              snap(start.posX + dx),
              snap(start.posY + dy),
              table.width,
              table.height,
            );
            return { ...table, posX: layout.posX, posY: layout.posY };
          }),
        );
      }
      if (elementStarts.size > 0) {
        setElements((current) =>
          current.map((element) => {
            const start = elementStarts.get(element.id);
            if (!start) return element;
            const layout = clampElementLayout(
              snap(start.posX + dx),
              snap(start.posY + dy),
              element.width,
              element.height,
            );
            return { ...element, posX: layout.posX, posY: layout.posY };
          }),
        );
      }
      markDirty();
      return;
    }

    if (drag.mode === "resize-group") {
      const dx = point.x - drag.originX;
      const dy = point.y - drag.originY;
      let nextX = drag.bounds.posX;
      let nextY = drag.bounds.posY;
      let nextW = drag.bounds.width;
      let nextH = drag.bounds.height;

      if (drag.corner.includes("e")) nextW = drag.bounds.width + dx;
      if (drag.corner.includes("s")) nextH = drag.bounds.height + dy;
      if (drag.corner.includes("w")) {
        nextW = drag.bounds.width - dx;
        nextX = drag.bounds.posX + dx;
      }
      if (drag.corner.includes("n")) {
        nextH = drag.bounds.height - dy;
        nextY = drag.bounds.posY + dy;
      }

      nextW = Math.max(32, nextW);
      nextH = Math.max(32, nextH);
      if (drag.corner.includes("w")) nextX = drag.bounds.posX + drag.bounds.width - nextW;
      if (drag.corner.includes("n")) nextY = drag.bounds.posY + drag.bounds.height - nextH;

      const scaleX = nextW / drag.bounds.width;
      const scaleY = nextH / drag.bounds.height;
      const tableStarts = new Map(
        drag.starts.filter((item) => item.kind === "table").map((item) => [item.id, item]),
      );
      const elementStarts = new Map(
        drag.starts.filter((item) => item.kind === "element").map((item) => [item.id, item]),
      );

      if (tableStarts.size > 0) {
        setTables((current) =>
          current.map((table) => {
            const start = tableStarts.get(table.id);
            if (!start) return table;
            const relX = (start.posX - drag.bounds.posX) / drag.bounds.width;
            const relY = (start.posY - drag.bounds.posY) / drag.bounds.height;
            const layout = clampLayout(
              snap(nextX + relX * nextW),
              snap(nextY + relY * nextH),
              snap(start.width * scaleX),
              snap(start.height * scaleY),
            );
            return { ...table, ...layout };
          }),
        );
      }
      if (elementStarts.size > 0) {
        setElements((current) =>
          current.map((element) => {
            const start = elementStarts.get(element.id);
            if (!start) return element;
            const relX = (start.posX - drag.bounds.posX) / drag.bounds.width;
            const relY = (start.posY - drag.bounds.posY) / drag.bounds.height;
            const layout = clampElementLayout(
              snap(nextX + relX * nextW),
              snap(nextY + relY * nextH),
              snap(start.width * scaleX),
              snap(start.height * scaleY),
            );
            return { ...element, ...layout };
          }),
        );
      }
      markDirty();
      return;
    }

    if (drag.mode === "resize") {
      const dx = point.x - drag.originX;
      const dy = point.y - drag.originY;
      let nextX = drag.startX;
      let nextY = drag.startY;
      let nextW = drag.startW;
      let nextH = drag.startH;

      if (drag.corner.includes("e")) nextW = drag.startW + dx;
      if (drag.corner.includes("s")) nextH = drag.startH + dy;
      if (drag.corner.includes("w")) {
        nextW = drag.startW - dx;
        nextX = drag.startX + dx;
      }
      if (drag.corner.includes("n")) {
        nextH = drag.startH - dy;
        nextY = drag.startY + dy;
      }

      if (drag.lockRatio) {
        const size = Math.max(nextW, nextH);
        if (drag.corner.includes("w")) nextX = drag.startX + drag.startW - size;
        if (drag.corner.includes("n")) nextY = drag.startY + drag.startH - size;
        nextW = size;
        nextH = size;
      }

      if (drag.kind === "table") {
        const layout = clampLayout(snap(nextX), snap(nextY), snap(nextW), snap(nextH));
        setTables((current) =>
          current.map((table) => (table.id === drag.id ? { ...table, ...layout } : table)),
        );
      } else {
        const layout = clampElementLayout(snap(nextX), snap(nextY), snap(nextW), snap(nextH));
        setElements((current) =>
          current.map((element) => (element.id === drag.id ? { ...element, ...layout } : element)),
        );
      }
      markDirty();
      return;
    }

    if (drag.mode === "rotate") {
      const angle = (Math.atan2(point.y - drag.centerY, point.x - drag.centerX) * 180) / Math.PI;
      let rotation = normalizeRotation(drag.startRotation + (angle - drag.startPointerAngle));
      if (grid) rotation = normalizeRotation(Math.round(rotation / 15) * 15);
      if (drag.kind === "table") {
        setTables((current) =>
          current.map((table) =>
            table.id === drag.id ? { ...table, rotationDeg: rotation } : table,
          ),
        );
      } else {
        setElements((current) =>
          current.map((element) =>
            element.id === drag.id ? { ...element, rotationDeg: rotation } : element,
          ),
        );
      }
      markDirty();
    }
  }

  function onPointerUpCanvas() {
    if (dragRef.current?.mode === "pan") setIsPanning(false);
    dragRef.current = null;
  }

  function isCompactScreen() {
    return typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;
  }

  function zoomBy(direction: 1 | -1) {
    changeZoom(zoom + direction * (isCompactScreen() ? 0.5 : 0.1));
  }

  function changeZoom(next: number) {
    const clamped = Math.min(
      isCompactScreen() ? 3 : 1.6,
      Math.max(0.8, Number(next.toFixed(1))),
    );
    setZoom(clamped);
    if (clamped <= 1) setPan({ x: 0, y: 0 });
  }

  function saveLayout() {
    if (!canMutate) {
      setFormError(copy.messages.forbidden);
      return;
    }
    setSaveMessage(null);
    setFormError(null);
    startTransition(async () => {
      const result = await saveFloorPlanAction({
        businessId,
        areas: areas.map((area, index) => ({
          id: area.id,
          name: area.name,
          sortOrder: index,
          isNew: Boolean(area.isNew),
        })),
        tables: tables.map((table) => ({
          id: table.id,
          isNew: Boolean(table.isNew),
          areaId: table.areaId,
          label: table.label,
          seats: table.seats,
          shape: table.shape,
          posX: table.posX,
          posY: table.posY,
          width: table.width,
          height: table.height,
          rotationDeg: table.rotationDeg,
          isActive: table.isActive,
          reservationEnabled: table.reservationEnabled,
          notes: table.notes,
          groupId: table.groupId ?? null,
        })),
        elements: elements.map((element) => ({
          id: element.id,
          isNew: Boolean(element.isNew),
          areaId: element.areaId,
          elementType: element.elementType,
          label: element.label,
          posX: element.posX,
          posY: element.posY,
          width: element.width,
          height: element.height,
          rotationDeg: element.rotationDeg,
          groupId: element.groupId ?? null,
        })),
        deletedTableIds,
        deletedElementIds,
        deletedAreaIds,
      });

      if (!result.ok) {
        setSaveMessage(copy.messages[result.message]);
        return;
      }

      setAreas(result.areas.map((area) => ({ ...area })));
      setTables(result.tables.map((table) => ({ ...table })));
      setElements(result.elements.map((element) => ({ ...element })));
      setDeletedTableIds([]);
      setDeletedElementIds([]);
      setDeletedAreaIds([]);
      if (!result.areas.some((area) => area.id === activeAreaId) && result.areas[0]) {
        setActiveAreaId(result.areas[0].id);
      }
      setHistory([]);
      setFuture([]);
      setDirty(false);
      setSaveMessage(copy.saved);
      setLabel(
        nextLabel(
          result.tables,
          result.areas.some((area) => area.id === activeAreaId)
            ? activeAreaId
            : result.areas[0]?.id,
        ),
      );
    });
  }

  const noticeText = notice && notice in copy.messages ? copy.messages[notice as keyof typeof copy.messages] : null;
  const selectedTransform = selectedTable ?? selectedElement;
  const selectedBounds =
    selection.length > 1 ? computeSelectionBounds(selection, areaTables, areaElements) : null;
  const selectionGrouped = selectionIsGrouped();

  const shapeButtons: Array<{ value: TableShape; label: string }> = [
    { value: "round", label: copy.shapeRound },
    { value: "square", label: copy.shapeSquare },
    { value: "rectangle", label: copy.shapeRectangle },
  ];

  const elementLabel = (type: FloorElementType) => {
    const labels: Record<FloorElementType, string> = {
      area: copy.elementArea,
      wall: copy.elementWall,
      plant: copy.elementPlant,
      divider: copy.elementDivider,
      entrance: copy.elementEntrance,
      counter: copy.elementCounter,
      text: copy.elementText,
      floor_wood: copy.elementFloorWood,
      floor_tile: copy.elementFloorTile,
      floor_carpet: copy.elementFloorCarpet,
      floor_marble: copy.elementFloorMarble,
      light_pendant: copy.elementLightPendant,
      light_wall: copy.elementLightWall,
      light_spot: copy.elementLightSpot,
      light_strip: copy.elementLightStrip,
    };
    return labels[type];
  };

  const elementGroupLabel = (id: (typeof floorElementGroups)[number]["id"]) => {
    if (id === "structure") return copy.elementGroupStructure;
    if (id === "floors") return copy.elementGroupFloors;
    if (id === "lights") return copy.elementGroupLights;
    return copy.elementGroupDecor;
  };

  const sortedElements = [...areaElements].sort((a, b) => {
    const aFloor = a.elementType.startsWith("floor_") || a.elementType === "area" ? 0 : 1;
    const bFloor = b.elementType.startsWith("floor_") || b.elementType === "area" ? 0 : 1;
    if (aFloor !== bFloor) return aFloor - bFloor;
    return a.sortOrder - b.sortOrder;
  });

  return (
    <div
      ref={shellRef}
      className={`flex h-full min-h-0 flex-col gap-2 overflow-hidden border border-line bg-background p-2 shadow-[var(--shadow-card)] sm:gap-3 sm:p-3 ${
        fullscreen ? "rounded-none" : "rounded-[1.5rem]"
      }`}
    >
      <header className="flex shrink-0 flex-col gap-2 rounded-2xl border border-line bg-surface px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight">{copy.title}</h1>
          </div>
          <div className="mx-auto flex p-1">
            
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreview((value) => !value)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold"
            >
              <Eye className="size-4" />
              {copy.preview}
            </button>
            {canMutate ? (
              <button
                type="button"
                disabled={pending || !dirty}
                onClick={saveLayout}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Save className="size-4" />
                {pending ? copy.saving : copy.saveLayout}
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {copy.areasLabel}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {areas.map((area) => {
              const active = area.id === activeAreaId;
              if (renamingAreaId === area.id) {
                return (
                  <form
                    key={area.id}
                    className="inline-flex items-center gap-1"
                    onSubmit={(event) => {
                      event.preventDefault();
                      commitRenameArea();
                    }}
                  >
                    <input
                      autoFocus
                      value={areaNameDraft}
                      onChange={(event) => setAreaNameDraft(event.target.value)}
                      onBlur={() => commitRenameArea()}
                      placeholder={copy.areaNamePlaceholder}
                      className="h-10 w-36 rounded-full border border-brand sm:h-8 bg-surface px-3 text-sm font-semibold outline-none"
                      aria-label={copy.renameArea}
                    />
                  </form>
                );
              }
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => switchArea(area.id)}
                  onDoubleClick={() => beginRenameArea(area)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 sm:h-8 text-sm font-semibold ${
                    active
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-line bg-surface text-muted hover:bg-surface-muted"
                  }`}
                >
                  {area.name}
                </button>
              );
            })}
            {canCreate ? (
              <button
                type="button"
                onClick={addArea}
                className="inline-flex h-10 items-center gap-1 rounded-full border border-dashed sm:h-8 border-line px-2.5 text-sm font-semibold text-muted hover:border-brand hover:text-brand"
                aria-label={copy.addArea}
                title={copy.addArea}
              >
                <Plus className="size-3.5" />
                {copy.addArea}
              </button>
            ) : null}
          </div>
          {activeArea ? (
            <div className="flex items-center gap-1">
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => beginRenameArea(activeArea)}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-line text-muted hover:bg-surface-muted sm:size-8"
                  aria-label={copy.renameArea}
                  title={copy.renameArea}
                >
                  <Pencil className="size-3.5" />
                </button>
              ) : null}
              {canDelete ? (
                <button
                  type="button"
                  onClick={openDeleteAreaDialog}
                  disabled={areas.length <= 1}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-line text-muted sm:size-8 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  aria-label={copy.deleteArea}
                  title={copy.deleteArea}
                >
                  <Trash2 className="size-3.5" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      {(noticeText || saveMessage || formError || dirty) && (
        <p
          className={`shrink-0 truncate px-1 text-sm font-medium ${
            formError || (saveMessage && saveMessage !== copy.saved)
              ? "text-red-600"
              : dirty && !saveMessage
                ? "text-amber-700"
                : "text-emerald-700"
          }`}
        >
          {formError || saveMessage || noticeText || (dirty ? copy.unsaved : null)}
        </p>
      )}

      <div
        className={`scrollbar-brand flex min-h-0 flex-1 flex-col gap-3 overflow-hidden max-lg:overflow-y-auto lg:grid ${
          tablesListOpen
            ? "lg:grid-cols-[240px_minmax(0,1fr)_220px]"
            : "lg:grid-cols-[240px_minmax(0,1fr)_3rem]"
        }`}
      >
        <aside className="scrollbar-brand flex min-h-0 flex-col gap-3 overflow-y-auto rounded-2xl border border-line bg-surface p-3 max-lg:shrink-0 max-lg:overflow-visible">
          <div className="flex rounded-xl bg-surface-muted p-1 text-sm font-semibold">
            <button
              type="button"
              onClick={() => {
                setPanel("add");
                clearSelection();
                setLabel(nextLabel(tables, activeAreaId));
                setFormError(null);
              }}
              className={`flex-1 rounded-lg px-2 py-2.5 lg:py-2 ${panel === "add" ? "bg-surface text-brand shadow-sm" : "text-muted"}`}
            >
              {copy.addTableTab}
            </button>
            <button
              type="button"
              onClick={() => setPanel("edit")}
              className={`flex-1 rounded-lg px-2 py-2.5 lg:py-2 ${panel === "edit" ? "bg-surface text-brand shadow-sm" : "text-muted"}`}
            >
              {copy.editDesignTab}
            </button>
          </div>

          <div className="space-y-3">
            <label className="grid gap-1.5 text-sm">
              <span className="font-semibold">{copy.tableNumber}</span>
              <input
                value={label}
                onChange={(event) => setLabel(event.target.value.toUpperCase())}
                className="h-11 w-full rounded-xl border border-line px-3 uppercase"
              />
            </label>

            <div className="grid gap-1.5 text-sm">
              <span className="font-semibold">{copy.seats}</span>
              <div className="inline-flex h-11 items-center justify-between rounded-xl border border-line px-2">
                <button type="button" onClick={() => setSeats((value) => Math.max(1, value - 1))} className="grid size-9 place-items-center rounded-lg hover:bg-surface-muted lg:size-8">
                  <Minus className="size-4" />
                </button>
                <span className="font-bold tabular-nums">{seats}</span>
                <button type="button" onClick={() => setSeats((value) => Math.min(50, value + 1))} className="grid size-9 place-items-center rounded-lg hover:bg-surface-muted lg:size-8">
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-1.5 text-sm">
              <span className="font-semibold">{copy.shape}</span>
              <div className="grid grid-cols-3 gap-2">
                {shapeButtons.map((button) => (
                  <button
                    key={button.value}
                    type="button"
                    onClick={() => setShape(button.value)}
                    className={`flex flex-col items-stretch overflow-hidden rounded-xl border text-[11px] font-semibold ${
                      shape === button.value ? "border-brand bg-brand/5 text-brand" : "border-line text-muted"
                    }`}
                  >
                    <span className="h-14 w-full bg-surface-muted p-1">
                      <TableVisual
                        shape={button.value}
                        label=""
                        seatsLabel=""
                        compact
                      />
                    </span>
                    <span className="px-1 py-1.5 text-center">{button.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {(selectedTable && panel === "edit" ? canEdit : canCreate) ? (
              <button
                type="button"
                onClick={() => {
                  if (selectedTable && panel === "edit") updateSelectedTable();
                  else addTable();
                }}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
              >
                {selectedTable && panel === "edit" ? copy.updateTable : copy.addTable}
              </button>
            ) : null}
          </div>

          {selectedTransform ? (
            <div className="space-y-3 border-t border-line pt-3">
              <p className="text-sm font-semibold">{copy.transform}</p>
              {selectedElement?.elementType === "text" ? (
                <label className="grid gap-1.5 text-xs font-semibold text-muted">
                  {copy.elementTextContent}
                  <input
                    ref={textInputRef}
                    type="text"
                    maxLength={40}
                    value={selectedElement.label ?? ""}
                    placeholder={copy.elementTextPlaceholder}
                    onChange={(event) => updateElementText(selectedElement.id, event.target.value)}
                    onBlur={() => finalizeElementText(selectedElement.id)}
                    onKeyDown={(event) => {
                      event.stopPropagation();
                      if (event.key === "Enter" || event.key === "Escape") {
                        event.currentTarget.blur();
                      }
                    }}
                    className="h-10 w-full rounded-xl border border-brand/40 bg-brand/5 px-3 text-sm font-medium text-foreground outline-none ring-2 ring-brand/20"
                  />
                </label>
              ) : null}
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs font-semibold text-muted">
                  {copy.width}
                  <input
                    type="number"
                    min={selectedTable ? 48 : 16}
                    max={selectedElement ? 800 : 320}
                    value={Math.round(selectedTransform.width)}
                    onChange={(event) =>
                      updateSelectedSize(Number(event.target.value) || selectedTransform.width, selectedTransform.height)
                    }
                    className="h-10 w-full rounded-xl border border-line px-2 text-sm"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-muted">
                  {copy.height}
                  <input
                    type="number"
                    min={selectedTable ? 48 : 16}
                    max={selectedElement ? 800 : 320}
                    value={Math.round(selectedTransform.height)}
                    disabled={Boolean(selectedTable && (selectedTable.shape === "round" || selectedTable.shape === "square"))}
                    onChange={(event) =>
                      updateSelectedSize(selectedTransform.width, Number(event.target.value) || selectedTransform.height)
                    }
                    className="h-10 w-full rounded-xl border border-line px-2 text-sm disabled:bg-surface-muted"
                  />
                </label>
              </div>
              <div className="grid gap-1.5 text-xs font-semibold text-muted">
                <span>{copy.rotation}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => rotateSelected(-15)}
                    className="grid size-10 place-items-center rounded-xl border border-line hover:bg-surface-muted"
                    aria-label={copy.rotateLeft}
                  >
                    <RotateCcw className="size-4" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={359}
                    value={selectedTransform.rotationDeg}
                    onChange={(event) => updateSelectedRotation(Number(event.target.value) || 0)}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-line px-2 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => rotateSelected(15)}
                    className="grid size-10 place-items-center rounded-xl border border-line hover:bg-surface-muted"
                    aria-label={copy.rotateRight}
                  >
                    <RotateCw className="size-4" />
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={selectedTransform.rotationDeg}
                  onChange={(event) => updateSelectedRotation(Number(event.target.value))}
                  className="w-full accent-[var(--brand,#e11d48)]"
                  aria-label={copy.rotation}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-3 border-t border-line pt-3">
            <p className="text-sm font-semibold">{copy.layoutElements}</p>
            {floorElementGroups.map((group) => (
              <div key={group.id} className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                  {elementGroupLabel(group.id)}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {group.types.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => addElement(type)}
                      className="flex flex-col items-stretch overflow-hidden rounded-xl border border-dashed border-line text-start hover:border-brand"
                    >
                      <span className="h-12 w-full">
                        <FloorElementVisual type={type} />
                      </span>
                      <span className="px-2 py-1.5 text-[11px] font-semibold text-foreground">
                        {elementLabel(type)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="flex min-h-0 min-w-0 flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-surface p-2 max-lg:order-first max-lg:shrink-0">
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 px-1">
            <ToolButton label={copy.undo} onClick={undo} disabled={history.length === 0}><Undo2 className="size-4" /></ToolButton>
            <ToolButton label={copy.redo} onClick={redo} disabled={future.length === 0}><Redo2 className="size-4" /></ToolButton>
            <span className="mx-1 h-5 w-px bg-line" />
            <ToolButton label={copy.grid} onClick={() => setGrid((value) => !value)} pressed={grid}><Grid3x3 className="size-4" /></ToolButton>
            <ToolButton label={copy.zoomOut} onClick={() => zoomBy(-1)}><Minus className="size-4" /></ToolButton>
            <span className="min-w-12 text-center text-xs font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
            <ToolButton label={copy.zoomIn} onClick={() => zoomBy(1)}><Plus className="size-4" /></ToolButton>
            <ToolButton label={copy.zoomReset} onClick={() => changeZoom(1)}><MousePointer className="size-4" /></ToolButton>
            <span className="mx-1 h-5 w-px bg-line" />
            <ToolButton label={copy.rotateLeft} onClick={() => rotateSelected(-15)} disabled={!selectedTransform}><RotateCcw className="size-4" /></ToolButton>
            <ToolButton label={copy.rotateRight} onClick={() => rotateSelected(15)} disabled={!selectedTransform}><RotateCw className="size-4" /></ToolButton>
            <span className="mx-1 h-5 w-px bg-line" />
            <ToolButton label={copy.selectAll} onClick={selectAllItems}><MousePointer className="size-4" /></ToolButton>
            <ToolButton
              label={copy.copy}
              onClick={copySelection}
              disabled={selection.length === 0}
            >
              <Copy className="size-4" />
            </ToolButton>
            <ToolButton
              label={copy.paste}
              onClick={pasteClipboard}
              disabled={!hasClipboard}
            >
              <RectangleHorizontal className="size-4" />
            </ToolButton>
            <ToolButton
              label={copy.group}
              onClick={groupSelection}
              disabled={selection.length < 2}
              pressed={selectionGrouped}
            >
              <Group className="size-4" />
            </ToolButton>
            <ToolButton
              label={copy.ungroup}
              onClick={ungroupSelection}
              disabled={!selectionGrouped}
            >
              <Ungroup className="size-4" />
            </ToolButton>
            <span className="mx-1 h-5 w-px bg-line" />
            <ToolButton
              label={fullscreen ? copy.exitFullscreen : copy.fullscreen}
              onClick={() => {
                void toggleFullscreen();
              }}
              pressed={fullscreen}
            >
              {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </ToolButton>
          </div>

          <div
            ref={viewportRef}
            dir="ltr"
            className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-line bg-[#efe6d8] dark:bg-[#1a2838] select-none ${
              fullscreen ? "" : "max-lg:h-[min(60dvh,26rem)] max-lg:flex-none"
            } ${canPan ? "touch-none" : "touch-pan-y"} ${
              isPanning ? "cursor-grabbing" : canPan ? "cursor-grab" : ""
            }`}
            onPointerDown={onPointerDownPan}
            onPointerMove={onPointerMoveCanvas}
            onPointerUp={onPointerUpCanvas}
            onPointerCancel={onPointerUpCanvas}
          >
            <div
              className="relative shrink-0 will-change-transform"
              style={{
                width: floorCanvas.width * renderScale,
                height: floorCanvas.height * renderScale,
                transform: `translate(${pan.x}px, ${pan.y}px)`,
              }}
            >
            <div
              ref={canvasRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: floorCanvas.width,
                height: floorCanvas.height,
                transform: `scale(${renderScale})`,
                backgroundImage: grid
                  ? "linear-gradient(to right, color-mix(in oklab, var(--foreground) 10%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 10%, transparent) 1px, transparent 1px)"
                  : undefined,
                backgroundSize: grid ? "20px 20px" : undefined,
              }}
              onClick={() => {
                if (panMovedRef.current) {
                  panMovedRef.current = false;
                  return;
                }
                clearSelection();
              }}
            >
              {sortedElements.map((element) => {
                const selected = isSelected(element.id, "element");
                const isFloor = element.elementType.startsWith("floor_") || element.elementType === "area";
                const isEditingText =
                  element.elementType === "text" && editingTextId === element.id && !preview;
                return (
                  <div
                    key={element.id}
                    data-floor-item=""
                    className="absolute cursor-default touch-none"
                    style={{
                      left: element.posX,
                      top: element.posY,
                      width: element.width,
                      height: element.height,
                      zIndex: isFloor ? 1 : 2,
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      event.preventDefault();
                    }}
                    onDoubleClick={(event) => {
                      if (element.elementType !== "text" || preview) return;
                      event.stopPropagation();
                      beginEditText(element.id);
                    }}
                  >
                    {isEditingText ? (
                      <input
                        autoFocus
                        type="text"
                        maxLength={40}
                        value={element.label ?? ""}
                        placeholder={copy.elementTextPlaceholder}
                        onChange={(event) => updateElementText(element.id, event.target.value)}
                        onBlur={() => finalizeElementText(element.id)}
                        onClick={(event) => event.stopPropagation()}
                        onPointerDown={(event) => event.stopPropagation()}
                        onKeyDown={(event) => {
                          event.stopPropagation();
                          if (event.key === "Enter" || event.key === "Escape") {
                            event.currentTarget.blur();
                          }
                        }}
                        className="size-full rounded-md border-2 border-brand bg-surface px-2 text-center text-sm font-bold text-foreground outline-none"
                        style={{ transform: `rotate(${element.rotationDeg}deg)` }}
                      />
                    ) : (
                      <button
                        type="button"
                        onPointerDown={(event) =>
                          onPointerDownMove(event, element.id, "element", element.posX, element.posY)
                        }
                        className="size-full overflow-hidden bg-transparent p-0"
                        style={{ transform: `rotate(${element.rotationDeg}deg)` }}
                        aria-label={elementLabel(element.elementType)}
                      >
                        <FloorElementVisual
                          type={element.elementType}
                          label={element.label}
                          selected={selected}
                        />
                      </button>
                    )}
                    {selected && selection.length === 1 && !preview && !isEditingText ? (
                      <TransformHandles
                        copy={copy}
                        onResize={(event, corner) =>
                          onPointerDownResize(event, element.id, "element", corner, element)
                        }
                        onRotate={(event) => onPointerDownRotate(event, element.id, "element", element)}
                        onDuplicate={null}
                        onDelete={() => removeElement(element.id)}
                      />
                    ) : null}
                  </div>
                );
              })}

              {areaTables.map((table) => {
                const selected = isSelected(table.id, "table");
                return (
                  <div
                    key={table.id}
                    data-floor-item=""
                    className="absolute z-[3] touch-none"
                    style={{ left: table.posX, top: table.posY, width: table.width, height: table.height }}
                    onClick={(event) => {
                      event.stopPropagation();
                      event.preventDefault();
                    }}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onPointerDown={(event) =>
                        onPointerDownMove(event, table.id, "table", table.posX, table.posY)
                      }
                      className="size-full cursor-grab bg-transparent p-0 active:cursor-grabbing"
                      style={{ transform: `rotate(${table.rotationDeg}deg)` }}
                    >
                      <TableVisual
                        shape={table.shape}
                        label={table.label}
                        seatsLabel={copy.seatsLabel.replace("{count}", String(table.seats))}
                        occupiedLabel={
                          table.occupied
                            ? copy.occupied
                            : table.reservedNow
                              ? copy.reserved
                              : null
                        }
                        selected={selected}
                        inactive={!table.isActive}
                      />
                    </div>
                    {selected && selection.length === 1 && !preview ? (
                      <TransformHandles
                        copy={copy}
                        onResize={(event, corner) =>
                          onPointerDownResize(event, table.id, "table", corner, table)
                        }
                        onRotate={(event) => onPointerDownRotate(event, table.id, "table", table)}
                        onDuplicate={() => duplicateTable(table)}
                        onDelete={() => removeTable(table)}
                      />
                    ) : null}
                  </div>
                );
              })}

              {selectedBounds && !preview ? (
                <div
                  data-floor-item=""
                  className="pointer-events-none absolute z-[4]"
                  style={{
                    left: selectedBounds.posX,
                    top: selectedBounds.posY,
                    width: selectedBounds.width,
                    height: selectedBounds.height,
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 rounded-md border-2 border-dashed border-brand" />
                  <GroupResizeHandles
                    copy={copy}
                    onResize={onPointerDownGroupResize}
                  />
                </div>
              ) : null}
            </div>
            </div>
          </div>
        </section>

        <aside
          className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[padding] max-lg:shrink-0 ${
            tablesListOpen ? "p-3" : "items-center p-1.5"
          }`}
        >
          {tablesListOpen ? (
            <>
              <button
                type="button"
                onClick={() => setTablesListOpen(false)}
                className="mb-2 flex shrink-0 items-center gap-2 rounded-xl px-1 py-1 text-start hover:bg-surface-muted"
                aria-expanded
              >
                <ChevronDown className="size-4 shrink-0 text-muted" />
                <h2 className="min-w-0 flex-1 text-sm font-bold">
                  {copy.tablesList.replace("{count}", String(areaTables.length))}
                </h2>
              </button>

              {areaTables.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line px-3 py-8 text-center">
                  <p className="text-sm font-semibold">{copy.emptyTitle}</p>
                  <p className="mt-1 text-xs text-muted">{copy.emptyBody}</p>
                </div>
              ) : (
                <ul className="scrollbar-brand min-h-0 flex-1 space-y-1 overflow-y-auto max-lg:max-h-80">
                  {areaTables.map((table) => {
                    const selected = isSelected(table.id, "table");
                    return (
                      <li key={table.id}>
                        <div
                          className={`flex items-center gap-1 rounded-xl px-2 py-2 ${
                            selected ? "bg-brand/10 text-brand" : "hover:bg-surface-muted"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(event) => selectTable(table, isAdditiveClick(event))}
                            className="flex min-w-0 flex-1 items-center gap-2 text-start"
                          >
                            <span
                              className={`grid size-8 place-items-center overflow-hidden border ${
                                table.shape === "round" ? "rounded-full" : "rounded-lg"
                              } ${selected ? "border-brand bg-surface" : "border-line bg-surface-muted"}`}
                            >
                              <TableVisual
                                shape={table.shape}
                                label={table.label}
                                seatsLabel=""
                                compact
                                selected={selected}
                                inactive={!table.isActive}
                              />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold">{table.label}</span>
                              <span className="block text-[11px] opacity-70">
                                {copy.seatsLabel.replace("{count}", String(table.seats))}
                                {table.occupied
                                  ? ` · ${copy.occupied}`
                                  : table.reservedNow
                                    ? ` · ${copy.reserved}`
                                    : ""}
                                {!table.reservationEnabled ? ` · ${copy.reservationOff}` : ""}
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => selectTable(table)}
                            className="grid size-10 place-items-center rounded-lg hover:bg-surface lg:size-8"
                            aria-label={copy.editTable}
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleReservationEnabled(table)}
                            className={`grid size-10 place-items-center rounded-lg hover:bg-surface lg:size-8 ${
                              table.reservationEnabled ? "text-brand" : "text-muted"
                            }`}
                            aria-label={
                              table.reservationEnabled
                                ? copy.disableTableReservation
                                : copy.enableTableReservation
                            }
                            title={
                              table.reservationEnabled
                                ? copy.disableTableReservation
                                : copy.enableTableReservation
                            }
                          >
                            {table.reservationEnabled ? (
                              <Armchair className="size-3.5" />
                            ) : (
                              <CalendarOff className="size-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(table)}
                            className={`grid size-10 place-items-center rounded-lg hover:bg-surface lg:size-8 ${
                              table.isActive ? "text-muted" : "text-muted"
                            }`}
                            aria-label={table.isActive ? copy.deactivate : copy.activate}
                            title={table.isActive ? copy.deactivate : copy.activate}
                          >
                            {table.isActive ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeTable(table)}
                            disabled={table.occupied || table.reservedNow || table.hasReservations}
                            className="grid size-10 place-items-center rounded-lg text-red-600 hover:bg-red-50 lg:size-8 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={copy.deleteTable}
                            title={
                              table.occupied || table.reservedNow || table.hasReservations
                                ? copy.messages.table_in_use
                                : copy.deleteTable
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {selection.some((item) => item.kind === "element") ||
              selection.some((item) => item.kind === "table") ? (
                <button
                  type="button"
                  onClick={() => deleteSelection({ confirm: true })}
                  className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-red-600"
                >
                  <Trash2 className="size-4" />
                  {copy.delete}
                </button>
              ) : null}
            </>
          ) : (
            <button
              type="button"
              onClick={() => setTablesListOpen(true)}
              className="flex w-full flex-col items-center gap-1.5 rounded-xl py-2 text-muted hover:bg-surface-muted hover:text-brand"
              aria-expanded={false}
              aria-label={copy.tablesList.replace("{count}", String(tables.length))}
              title={copy.tablesList.replace("{count}", String(tables.length))}
            >
              <Armchair className="size-4" />
              <span className="text-[11px] font-bold tabular-nums">{tables.length}</span>
              <ChevronDown className="size-3.5 rotate-90 opacity-60" />
            </button>
          )}
        </aside>
      </div>

      <dialog
        ref={areaDeleteDialogRef}
        aria-labelledby="delete-area-title"
        className="fixed inset-0 z-50 m-auto h-fit max-h-[min(94dvh,90%)] w-[min(calc(100%-2rem),28rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-foreground shadow-[var(--shadow-card)] open:flex open:flex-col backdrop:bg-slate-950/45"
        onClose={closeDeleteAreaDialog}
        onCancel={(event) => {
          event.preventDefault();
          closeDeleteAreaDialog();
        }}
      >
        <form
          className="flex flex-col gap-4 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            confirmDeleteArea();
          }}
        >
          <div className="space-y-1.5">
            <h2 id="delete-area-title" className="text-lg font-semibold">
              {copy.deleteAreaTitle}
            </h2>
            <p className="text-sm leading-6 text-muted">
              {copy.deleteAreaDescription.replace("{name}", activeArea?.name ?? "")}
            </p>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold">
              {copy.deleteAreaTypeHint.replace("{name}", activeArea?.name ?? "")}
            </span>
            <input
              autoFocus
              value={areaDeleteConfirm}
              onChange={(event) => {
                setAreaDeleteConfirm(event.target.value);
                setAreaDeleteError(null);
              }}
              placeholder={copy.deleteAreaTypePlaceholder}
              className="h-11 rounded-xl border border-line bg-background px-3"
              aria-invalid={Boolean(areaDeleteError)}
            />
          </label>

          {areaDeleteError ? (
            <p role="alert" className="text-sm font-medium text-red-600">
              {areaDeleteError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!activeArea || areaDeleteConfirm.trim() !== (activeArea?.name ?? "")}
              className="inline-flex h-10 min-w-24 items-center justify-center rounded-full bg-red-700 px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copy.deleteAreaConfirm}
            </button>
            <button
              type="button"
              onClick={closeDeleteAreaDialog}
              className="inline-flex h-10 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-foreground transition hover:bg-surface-muted"
            >
              {copy.cancel}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

const resizeCorners: Array<{ corner: ResizeCorner; className: string; cursor: string }> = [
  { corner: "nw", className: "-left-1.5 -top-1.5", cursor: "nwse-resize" },
  { corner: "ne", className: "-right-1.5 -top-1.5", cursor: "nesw-resize" },
  { corner: "sw", className: "-bottom-1.5 -left-1.5", cursor: "nesw-resize" },
  { corner: "se", className: "-bottom-1.5 -right-1.5", cursor: "nwse-resize" },
];

function GroupResizeHandles({
  copy,
  onResize,
}: {
  copy: TablesCopy;
  onResize: (event: ReactPointerEvent, corner: ResizeCorner) => void;
}) {
  return (
    <>
      {resizeCorners.map((item) => (
        <button
          key={item.corner}
          type="button"
          aria-label={copy.resize}
          title={copy.resize}
          onPointerDown={(event) => onResize(event, item.corner)}
          className={`pointer-events-auto absolute z-10 size-3.5 rounded-full border-2 border-white bg-brand shadow max-lg:before:absolute max-lg:before:-inset-3 max-lg:before:content-[''] ${item.className}`}
          style={{ cursor: item.cursor }}
        />
      ))}
    </>
  );
}

function TransformHandles({
  copy,
  onResize,
  onRotate,
  onDuplicate,
  onDelete,
}: {
  copy: TablesCopy;
  onResize: (event: ReactPointerEvent, corner: ResizeCorner) => void;
  onRotate: (event: ReactPointerEvent) => void;
  onDuplicate: (() => void) | null;
  onDelete: () => void;
}) {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 rounded-md border border-dashed border-brand" />
      <div className="absolute -top-14 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 lg:-top-12 rounded-full border border-line bg-surface p-1 shadow-sm">
        <span className="grid size-9 place-items-center rounded-full lg:size-7 text-muted" title={copy.move}>
          <Move className="size-3.5" />
        </span>
        <button
          type="button"
          onPointerDown={onRotate}
          className="grid size-9 place-items-center rounded-full lg:size-7 hover:bg-surface-muted"
          aria-label={copy.rotation}
          title={copy.rotation}
        >
          <RotateCw className="size-3.5" />
        </button>
        {onDuplicate ? (
          <button
            type="button"
            onClick={onDuplicate}
            className="grid size-9 place-items-center rounded-full lg:size-7 hover:bg-surface-muted"
            aria-label={copy.duplicate}
          >
            <Copy className="size-3.5" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDelete}
          className="grid size-9 place-items-center rounded-full lg:size-7 text-red-600 hover:bg-red-50"
          aria-label={copy.delete}
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      <button
        type="button"
        onPointerDown={onRotate}
        className="absolute -top-6 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full border-2 border-white bg-brand shadow max-lg:before:absolute max-lg:before:-inset-3 max-lg:before:content-['']"
        aria-label={copy.rotation}
        title={copy.rotation}
        style={{ cursor: "grab" }}
      />
      {resizeCorners.map((item) => (
        <button
          key={item.corner}
          type="button"
          aria-label={copy.resize}
          title={copy.resize}
          onPointerDown={(event) => onResize(event, item.corner)}
          className={`absolute z-10 size-3 rounded-full border-2 border-white bg-brand shadow max-lg:before:absolute max-lg:before:-inset-3 max-lg:before:content-[''] ${item.className}`}
          style={{ cursor: item.cursor }}
        />
      ))}
    </>
  );
}

function ToolButton({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-10 place-items-center rounded-lg border lg:size-8 ${
        pressed ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface text-foreground"
      } disabled:opacity-40`}
    >
      {children}
    </button>
  );
}
