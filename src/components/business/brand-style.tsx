"use client";

import { useLayoutEffect } from "react";

import { applyBrandColor, defaultBrandColor, parseBrandColor, readStoredBrandColor } from "@/lib/businesses/brand-color";

export function BrandStyle({ businessId, color }: { businessId: string; color: string }) {
  const brand = parseBrandColor(color) ?? defaultBrandColor;

  useLayoutEffect(() => {
    applyBrandColor(readStoredBrandColor(businessId) ?? brand);
    return () => applyBrandColor(defaultBrandColor);
  }, [brand, businessId]);

  return null;
}
