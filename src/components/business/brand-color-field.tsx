"use client";

import { useEffect, useRef } from "react";

import {
  applyBrandColor,
  brandColorPresets,
  parseBrandColor,
  readStoredAccountColor,
  readStoredBrandColor,
  storeAccountColor,
  storeBrandColor,
} from "@/lib/businesses/brand-color";

export function BrandColorField({
  businessId,
  accountId,
  value,
  onChange,
  onSelect,
  customLabel,
  compact = false,
}: {
  businessId?: string;
  accountId?: string;
  value: string;
  onChange: (color: string) => void;
  onSelect: (color: string) => void;
  customLabel: string;
  compact?: boolean;
}) {
  const current = parseBrandColor(value) ?? brandColorPresets[0];
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const stored = businessId
      ? readStoredBrandColor(businessId)
      : accountId
        ? readStoredAccountColor(accountId)
        : null;
    if (stored) onChangeRef.current(stored);
  }, [accountId, businessId]);

  function choose(next: string) {
    const color = parseBrandColor(next);
    if (!color) return;
    applyBrandColor(color);
    if (businessId) storeBrandColor(businessId, color);
    if (accountId) storeAccountColor(accountId, color);
    onSelect(color);
  }

  return (
    <div className={`flex flex-col ${compact ? "gap-2.5" : "gap-3"}`}>
      <input type="hidden" name="dashboardColor" value={current} />
      <div className={compact ? "flex flex-nowrap items-center justify-between gap-1" : "flex flex-wrap gap-2"}>
        {brandColorPresets.map((color) => {
          const selected = current === color;
          return (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={selected}
              onClick={() => choose(color)}
              className={`${compact ? "size-7 sm:size-8" : "size-10"} shrink-0 rounded-full border-2 transition ${selected ? "scale-105 border-foreground" : "border-transparent"}`}
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
      <label className={`flex max-w-full flex-wrap items-center text-sm font-medium text-foreground ${compact ? "gap-2" : "gap-3"}`}>
        <input
          type="color"
          value={current}
          aria-label={customLabel}
          onChange={(event) => choose(event.target.value)}
          className={`${compact ? "h-9 w-12" : "h-11 w-14"} cursor-pointer rounded-xl border border-line bg-surface p-1`}
        />
        <span>{customLabel}</span>
        <span className="font-mono text-xs text-muted" dir="ltr">{current}</span>
      </label>
    </div>
  );
}
