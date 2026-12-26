"use client";

import { useEffect, useRef } from "react";

import { applyBrandColor, brandColorPresets, parseBrandColor, readStoredBrandColor, storeBrandColor } from "@/lib/businesses/brand-color";

export function BrandColorField({
  businessId,
  value,
  onChange,
  onSelect,
  customLabel,
}: {
  businessId: string;
  value: string;
  onChange: (color: string) => void;
  onSelect: (color: string) => void;
  customLabel: string;
}) {
  const current = parseBrandColor(value) ?? brandColorPresets[0];
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const stored = readStoredBrandColor(businessId);
    if (stored) onChangeRef.current(stored);
  }, [businessId]);

  function choose(next: string) {
    const color = parseBrandColor(next);
    if (!color) return;
    applyBrandColor(color);
    storeBrandColor(businessId, color);
    onSelect(color);
  }

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="dashboardColor" value={current} />
      <div className="flex flex-wrap gap-2">
        {brandColorPresets.map((color) => {
          const selected = current === color;
          return (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={selected}
              onClick={() => choose(color)}
              className={`size-10 rounded-full border-2 transition ${selected ? "scale-105 border-foreground" : "border-transparent"}`}
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
      <label className="flex max-w-xs items-center gap-3 text-sm font-medium text-foreground">
        <input
          type="color"
          value={current}
          aria-label={customLabel}
          onChange={(event) => choose(event.target.value)}
          className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-surface p-1"
        />
        <span>{customLabel}</span>
        <span className="font-mono text-xs text-muted" dir="ltr">{current}</span>
      </label>
    </div>
  );
}
