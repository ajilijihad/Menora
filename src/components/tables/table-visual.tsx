"use client";

import { useState } from "react";

import { tableShapeImageSrc } from "@/lib/tables/element-images";
import type { TableShape } from "@/lib/tables/schema";

type Props = {
  shape: TableShape;
  label: string;
  seatsLabel: string;
  occupiedLabel?: string | null;
  selected?: boolean;
  inactive?: boolean;
  compact?: boolean;
};

export function TableVisual({
  shape,
  label,
  seatsLabel,
  occupiedLabel,
  selected,
  inactive,
  compact,
}: Props) {
  const [failed, setFailed] = useState(false);
  const src = tableShapeImageSrc(shape);

  return (
    <div
      className={`relative size-full overflow-hidden ${
        shape === "round" ? "rounded-full" : "rounded-2xl"
      } ${selected ? "ring-2 ring-brand ring-offset-1 ring-offset-transparent" : ""} ${inactive ? "opacity-50" : ""}`}
    >
      {failed ? (
        <div
          className={`grid size-full place-items-center border-2 bg-surface ${
            shape === "round" ? "rounded-full" : "rounded-2xl"
          } ${selected ? "border-brand border-dashed" : "border-line"}`}
        >
          <span className="px-1 text-center text-[9px] font-semibold text-muted">
            table_{shape}.png
          </span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="size-full object-contain"
        />
      )}

      {!compact ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-0.5 bg-gradient-to-t from-black/55 via-black/25 to-transparent px-1 pb-1.5 pt-4 text-center text-white">
          <span className="text-sm font-extrabold drop-shadow">{label}</span>
          <span className="text-[10px] font-medium drop-shadow">{seatsLabel}</span>
          {occupiedLabel ? (
            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-200">
              {occupiedLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
