"use client";

import { useEffect } from "react";

import { appearanceStyle, type MenuAppearance } from "@/lib/menus/appearance";
import { isCustomerAppPath } from "@/lib/orders/customer-app-path";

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
    root.dataset.customerTheme = "";
    root.style.backgroundColor = appearance.background;
    document.body.style.backgroundColor = appearance.background;
    try {
      window.sessionStorage.setItem(
        "menor-customer-theme",
        JSON.stringify({
          bg: appearance.background,
          primary: appearance.primary,
          text: appearance.text,
        }),
      );
    } catch {
      // Ignore private-mode storage failures.
    }

    return () => {
      window.setTimeout(() => {
        if (isCustomerAppPath(window.location.pathname)) return;
        for (const key of applied) {
          root.style.removeProperty(key);
        }
        delete root.dataset.customerTheme;
        root.style.removeProperty("background-color");
        document.body.style.removeProperty("background-color");
      }, 0);
    };
  }, [appearance]);

  return null;
}
