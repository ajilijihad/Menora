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
  emphasis?: boolean;
};

export function TableVisual({
  shape,
  label,
  seatsLabel,
  occupiedLabel,
  selected,
  inactive,
  compact,
  emphasis,
}: Props) {
  const [failed, setFailed] = useState(false);
  const src = tableShapeImageSrc(shape);

  return (
    <div
      className={`relative size-full overflow-hidden ${
        shape === "round" ? "rounded-full" : "rounded-2xl"
      } ${selected && !emphasis ? "ring-2 ring-brand ring-offset-1 ring-offset-transparent" : ""} ${
        inactive ? "opacity-45 grayscale-[0.35]" : ""
      } ${selected && emphasis ? "brightness-110 drop-shadow-[0_0_18px_rgba(255,255,255,0.75)]" : ""}`}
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
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-1 text-center text-white ${
            emphasis
              ? "gap-1 bg-gradient-to-t from-black/75 via-black/35 to-transparent pb-2 pt-6"
              : "gap-0.5 bg-gradient-to-t from-black/55 via-black/25 to-transparent pb-1.5 pt-4"
          }`}
        >
          <span
            className={`font-extrabold leading-none drop-shadow ${
              emphasis ? "rounded-md bg-black/55 px-2 py-1 text-[clamp(11px,2.4vw,16px)]" : "text-sm"
            }`}
          >
            {label}
          </span>
          <span
            className={`font-medium drop-shadow ${
              emphasis ? "text-[clamp(10px,2vw,13px)]" : "text-[10px]"
            }`}
          >
            {seatsLabel}
          </span>
          {occupiedLabel ? (
            <span
              className={`rounded-full font-bold ${
                emphasis
                  ? "bg-amber-200 px-2 py-0.5 text-[clamp(9px,1.8vw,12px)] text-amber-950"
                  : "bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-800 dark:bg-amber-950/70 dark:text-amber-200"
              }`}
            >
              {occupiedLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
