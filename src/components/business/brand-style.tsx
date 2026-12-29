"use client";

import { useLayoutEffect } from "react";

import {
  applyBrandColor,
  defaultBrandColor,
  parseBrandColor,
  readStoredAccountColor,
  readStoredBrandColor,
} from "@/lib/businesses/brand-color";
import {
  applyDashboardAppearance,
  defaultDashboardAppearance,
  readStoredAppearance,
  type DashboardFont,
  type DashboardFontSize,
} from "@/lib/dashboard/appearance";

export function BrandStyle({
  businessId,
  accountId,
  color,
  background = null,
  font = defaultDashboardAppearance.font,
  fontSize = defaultDashboardAppearance.fontSize,
  fallback,
}: {
  businessId?: string;
  accountId?: string;
  color: string;
  background?: string | null;
  font?: DashboardFont;
  fontSize?: DashboardFontSize;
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
    if (accountId) {
      const storedAppearance = readStoredAppearance(accountId);
      applyDashboardAppearance({
        background: storedAppearance.background ?? background,
        font: storedAppearance.font ?? font,
        fontSize: storedAppearance.fontSize ?? fontSize,
      });
    }
    return () => {
      applyBrandColor(restore);
    };
  }, [accountId, background, brand, businessId, font, fontSize, restore]);

  return null;
}
