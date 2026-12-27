"use client";

import { useLayoutEffect } from "react";

import {
  applyBrandColor,
  defaultBrandColor,
  parseBrandColor,
  readStoredAccountColor,
  readStoredBrandColor,
} from "@/lib/businesses/brand-color";

export function BrandStyle({
  businessId,
  accountId,
  color,
  fallback,
}: {
  businessId?: string;
  accountId?: string;
  color: string;
  fallback?: string;
}) {
  const brand = parseBrandColor(color) ?? defaultBrandColor;
  const restore = parseBrandColor(fallback) ?? defaultBrandColor;

  useLayoutEffect(() => {
    const stored = businessId
      ? readStoredBrandColor(businessId)
      : accountId
        ? readStoredAccountColor(accountId)
        : null;
    applyBrandColor(stored ?? brand);
    return () => applyBrandColor(restore);
  }, [accountId, brand, businessId, restore]);

  return null;
}
