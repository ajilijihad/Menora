"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import type {
  PublicReservationFloorElement,
  PublicReservationTable,
} from "@/lib/reservations/schema";
import {
  floorCanvas,
  floorElementTypes,
  tableShapes,
  type FloorElementType,
  type TableShape,
} from "@/lib/tables/schema";

import { FloorElementVisual } from "./floor-element-visual";
import { TableVisual } from "./table-visual";

type Props = {
  tables: PublicReservationTable[];
  elements: PublicReservationFloorElement[];
  partySize: number;
  reservedIds: Set<string>;
  selectedTableId: string;
  seatsLabel: string;
  occupiedLabel: string;
  tooSmallLabel: string;
  notBookableLabel: string;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  zoomResetLabel?: string;
  onSelect: (tableId: string) => void;
};

function isTableShape(value: string): value is TableShape {
  return (tableShapes as readonly string[]).includes(value);
}

function isFloorType(value: string): value is FloorElementType {
  return (floorElementTypes as readonly string[]).includes(value);
}

function contentBounds(
  tables: PublicReservationTable[],
  elements: PublicReservationFloorElement[],
) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const item of [...tables, ...elements]) {
    minX = Math.min(minX, item.posX);
    minY = Math.min(minY, item.posY);
    maxX = Math.max(maxX, item.posX + item.width);
    maxY = Math.max(maxY, item.posY + item.height);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return { x: 0, y: 0, width: floorCanvas.width, height: floorCanvas.height };
  }

  const pad = 48;
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  const right = Math.min(floorCanvas.width, maxX + pad);
  const bottom = Math.min(floorCanvas.height, maxY + pad);
  return {
    x,
    y,
    width: Math.max(120, right - x),
    height: Math.max(120, bottom - y),
  };
}

function clampPan(
  x: number,
  y: number,
  contentW: number,
  contentH: number,
  viewport: HTMLElement,
) {
  const maxX = Math.max(0, (contentW - viewport.clientWidth) / 2 + 40);
  const maxY = Math.max(0, (contentH - viewport.clientHeight) / 2 + 40);
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

export function ReservationFloorPlan({
  tables,
  elements,
  partySize,
  reservedIds,
  selectedTableId,
  seatsLabel,
  occupiedLabel,
  tooSmallLabel,
  notBookableLabel,
  zoomInLabel = "+",
  zoomOutLabel = "−",
  zoomResetLabel = "100%",
  onSelect,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const bounds = useMemo(() => contentBounds(tables, elements), [elements, tables]);
  const scale = fitScale * zoom;
  const worldW = bounds.width * scale;
  const worldH = bounds.height * scale;

  const sortedElements = useMemo(
    () =>
      [...elements].sort((a, b) => {
        const aFloor = a.elementType.startsWith("floor_") || a.elementType === "area";
        const bFloor = b.elementType.startsWith("floor_") || b.elementType === "area";
        if (aFloor !== bFloor) return aFloor ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      }),
    [elements],
  );

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    function measure() {
      if (!node) return;
      const width = Math.max(0, node.clientWidth - 16);
      const height = Math.max(0, node.clientHeight - 16);
      if (width < 40 || height < 40) return;
      const next = Math.min(width / bounds.width, height / bounds.height);
      setFitScale(Number.isFinite(next) && next > 0 ? next : 1);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [bounds.height, bounds.width]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    if (zoom <= 1) {
      setPan({ x: 0, y: 0 });
      return;
    }
    setPan((current) => clampPan(current.x, current.y, worldW, worldH, node));
  }, [zoom, worldH, worldW]);

  function changeZoom(next: number) {
    setZoom(Math.min(2.2, Math.max(1, Number(next.toFixed(2)))));
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#ebe4da] shadow-inner">
      <div className="flex items-center justify-between gap-2 border-b border-black/10 bg-white/70 px-3 py-2">
        <p className="text-xs font-medium text-black/55">
          {Math.round(zoom * 100)}%
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={zoomOutLabel}
            onClick={() => changeZoom(zoom - 0.2)}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-black/10 bg-white text-sm font-bold"
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            aria-label={zoomResetLabel}
            onClick={() => changeZoom(1)}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={zoomInLabel}
            onClick={() => changeZoom(zoom + 0.2)}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-black/10 bg-white text-sm font-bold"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        dir="ltr"
        className={`relative h-[min(72dvh,620px)] w-full overflow-hidden ${
          zoom > 1 ? `touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"}` : "touch-pan-y cursor-default"
        }`}
        onPointerDown={(event) => {
          if (zoom <= 1 || event.button !== 0) return;
          if ((event.target as HTMLElement).closest("[data-table-pick]")) return;
          dragRef.current = {
            x: event.clientX,
            y: event.clientY,
            panX: pan.x,
            panY: pan.y,
          };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          const node = viewportRef.current;
          if (!drag || !node) return;
          const next = clampPan(
            drag.panX + (event.clientX - drag.x),
            drag.panY + (event.clientY - drag.y),
            worldW,
            worldH,
            node,
          );
          setPan(next);
        }}
        onPointerUp={(event) => {
          dragRef.current = null;
          setDragging(false);
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragging(false);
        }}
      >
        <div
          className="absolute left-1/2 top-1/2 will-change-transform"
          style={{
            width: worldW,
            height: worldH,
            transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px))`,
          }}
        >
          <div className="relative size-full overflow-hidden rounded-xl bg-[#f3efe8]">
            {sortedElements.map((element) => {
              if (!isFloorType(element.elementType)) return null;
              const isFloor =
                element.elementType.startsWith("floor_") || element.elementType === "area";
              return (
                <div
                  key={element.id}
                  className="pointer-events-none absolute"
                  style={{
                    left: (element.posX - bounds.x) * scale,
                    top: (element.posY - bounds.y) * scale,
                    width: element.width * scale,
                    height: element.height * scale,
                    zIndex: isFloor ? 1 : 2,
                    transform: `rotate(${element.rotationDeg}deg)`,
                  }}
                >
                  <FloorElementVisual type={element.elementType} label={element.label} />
                </div>
              );
            })}

            {tables.map((table) => {
              if (!isTableShape(table.shape)) return null;
            const reserved = reservedIds.has(table.id);
            const tooSmall = table.seats < partySize;
            const notBookable = table.reservationEnabled === false;
            const disabled = reserved || tooSmall || notBookable;
            const selected = table.id === selectedTableId && !disabled;
            const statusLabel = reserved
              ? occupiedLabel
              : notBookable
                ? notBookableLabel
                : tooSmall
                  ? tooSmallLabel
                  : null;
            return (
              <div
                key={table.id}
                className="absolute z-[3]"
                style={{
                  left: (table.posX - bounds.x) * scale,
                  top: (table.posY - bounds.y) * scale,
                  width: table.width * scale,
                  height: table.height * scale,
                }}
              >
                <button
                  type="button"
                  data-table-pick=""
                  disabled={disabled}
                  onClick={() => onSelect(table.id)}
                  aria-pressed={selected}
                  aria-label={table.label}
                  className={`size-full bg-transparent p-0 ${
                    disabled ? "cursor-not-allowed" : "cursor-pointer"
                  } ${
                    selected
                      ? "rounded-2xl ring-4 ring-[var(--menu-primary)] ring-offset-2 ring-offset-[#f3efe8]"
                      : ""
                  }`}
                  style={{ transform: `rotate(${table.rotationDeg}deg)` }}
                >
                  <TableVisual
                    shape={table.shape}
                    label={table.label}
                    seatsLabel={seatsLabel.replace("{count}", String(table.seats))}
                    occupiedLabel={statusLabel}
                    selected={selected}
                    inactive={disabled}
                    emphasis
                  />
                </button>
              </div>
            );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
