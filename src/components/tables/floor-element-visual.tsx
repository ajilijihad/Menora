"use client";

import { useState } from "react";

import {
  floorElementImageMode,
  floorElementImageSrc,
} from "@/lib/tables/element-images";
import type { FloorElementType } from "@/lib/tables/schema";

type Props = {
  type: FloorElementType;
  label?: string | null;
  selected?: boolean;
};

export function FloorElementVisual({ type, label, selected }: Props) {
  const [failed, setFailed] = useState(false);
  const src = floorElementImageSrc(type);
  const mode = floorElementImageMode(type);

  return (
    <div
      className={`relative size-full overflow-hidden ${shellClass(type, selected)}`}
      aria-hidden={type !== "text"}
    >
      {/* Prefetch / error probe for background-image tiles */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="hidden" onError={() => setFailed(true)} onLoad={() => setFailed(false)} />

      {failed ? (
        <div className="grid size-full place-items-center bg-surface-muted px-1 text-center text-[9px] font-semibold text-muted">
          {type}.png
        </div>
      ) : mode === "tile" ? (
        <div
          className="size-full"
          style={{
            backgroundImage: `url(${src})`,
            backgroundRepeat: "repeat",
            backgroundSize: "64px 64px",
          }}
          role="img"
          aria-label={type}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          draggable={false}
          className={`size-full ${mode === "cover" ? "object-cover" : "object-contain"}`}
        />
      )}

      {type === "text" ? (
        <span className="pointer-events-none absolute inset-0 z-[1] grid place-items-center break-words px-2 text-center text-sm font-bold leading-tight text-foreground drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
          {label?.trim() || "Text"}
        </span>
      ) : null}
    </div>
  );
}

function shellClass(type: FloorElementType, selected?: boolean) {
  const ring = selected ? "ring-2 ring-brand ring-offset-1" : "";
  if (type === "plant" || type === "light_pendant" || type === "light_spot") {
    return `rounded-full bg-transparent ${ring}`;
  }
  if (type === "wall" || type === "divider" || type === "light_strip") {
    return `rounded-md bg-transparent ${ring}`;
  }
  if (type.startsWith("floor_") || type === "area") {
    return `rounded-xl border border-black/10 bg-transparent ${ring}`;
  }
  return `rounded-xl bg-transparent ${ring}`;
}
