"use client";

import { useEffect } from "react";

import { appearanceStyle, type MenuAppearance } from "@/lib/menus/appearance";

export function CustomerThemeVars({ appearance }: { appearance: MenuAppearance }) {
  useEffect(() => {
    const root = document.documentElement;
    const style = appearanceStyle(appearance);
    const applied: string[] = [];

    for (const [key, value] of Object.entries(style)) {
      if (!key.startsWith("--") || typeof value !== "string") continue;
      root.style.setProperty(key, value);
      applied.push(key);
    }

    return () => {
      for (const key of applied) {
        root.style.removeProperty(key);
      }
    };
  }, [appearance]);

  return null;
}
