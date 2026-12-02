"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { filterPublicMenu, type PublicMenu } from "@/lib/menus/public-menu";
import type { CustomerAddressRecord } from "@/modules/orders/queries";

import { MenuOrderingGate } from "./menu-ordering-gate";

type MenuViewProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordersCopy?: OrdersCopy;
  customerSignedIn?: boolean;
  addresses?: CustomerAddressRecord[];
};

type MenuMode = "browse" | "order";

const themeLoading = (
  <div className="min-h-dvh animate-pulse bg-[color-mix(in_oklab,currentColor_6%,transparent)]" aria-hidden="true" />
);

const CleanLightMenu = dynamic(
  () => import("./clean-light-menu").then((module) => ({ default: module.CleanLightMenu })),
  { loading: () => themeLoading },
);
const FreshGreenMenu = dynamic(
  () => import("./fresh-green-menu").then((module) => ({ default: module.FreshGreenMenu })),
  { loading: () => themeLoading },
);
const ModernDarkMenu = dynamic(
  () => import("./modern-dark-menu").then((module) => ({ default: module.ModernDarkMenu })),
  { loading: () => themeLoading },
);
const PremiumGoldMenu = dynamic(
  () => import("./premium-gold-menu").then((module) => ({ default: module.PremiumGoldMenu })),
  { loading: () => themeLoading },
);
const TraditionalBeigeMenu = dynamic(
  () => import("./traditional-beige-menu").then((module) => ({ default: module.TraditionalBeigeMenu })),
  { loading: () => themeLoading },
);

export function MenuView({
  menu,
  locale,
  copy,
  ordersCopy,
  customerSignedIn = false,
  addresses = [],
}: MenuViewProps) {
  const orderingEnabled = menu.ordering.enabled;
  const storageKey = `menora-menu-mode:${menu.slug}`;
  const [mode, setMode] = useState<MenuMode | null>(
    orderingEnabled ? (customerSignedIn ? "order" : null) : "browse",
  );
  const [query, setQuery] = useState("");
  const visible = useMemo(() => filterPublicMenu(menu, query), [menu, query]);
  const other = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    if (!orderingEnabled) {
      setMode("browse");
      return;
    }
    if (customerSignedIn) {
      setMode("order");
      try {
        sessionStorage.setItem(storageKey, "order");
      } catch {
        /* ignore */
      }
      return;
    }
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored === "browse" || stored === "order") {
        setMode(stored);
      }
    } catch {
      /* ignore */
    }
  }, [orderingEnabled, storageKey, customerSignedIn]);

  function chooseMode(next: MenuMode) {
    setMode(next);
    try {
      sessionStorage.setItem(storageKey, next);
    } catch {
      /* ignore */
    }
    if (next === "order" && !customerSignedIn) {
      const nextPath = `/${locale}/menu/${menu.slug}`;
      window.location.href = `/${locale}/account/login?next=${encodeURIComponent(nextPath)}`;
    }
  }

  if (orderingEnabled && mode === null && ordersCopy && !customerSignedIn) {
    return (
      <MenuOrderingGate
        menu={menu}
        copy={ordersCopy}
        onBrowse={() => chooseMode("browse")}
        onOrder={() => chooseMode("order")}
      />
    );
  }

  const search = (
    <div role="search">
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">{copy.searchLabel}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="h-11 w-full rounded-full border border-current/20 bg-transparent px-4 text-inherit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </label>
    </div>
  );
  const language = (
    <a href={`/menu/${menu.slug}?lang=${other}`} className="font-medium underline-offset-4 hover:underline">
      {copy.switchLanguage}
    </a>
  );
  const props = {
    menu: visible,
    locale,
    copy,
    query: query.trim(),
    search,
    language,
    ordersCopy,
    customerSignedIn,
    addresses,
    menuMode: (mode ?? "browse") as MenuMode,
    onRequestOrder: () => chooseMode("order"),
  };

  if (menu.theme === "clean-light") {
    return <CleanLightMenu {...props} />;
  }

  if (menu.theme === "premium-gold") {
    return <PremiumGoldMenu {...props} />;
  }

  if (menu.theme === "fresh-green") {
    return <FreshGreenMenu {...props} />;
  }

  if (menu.theme === "traditional-beige") {
    return <TraditionalBeigeMenu {...props} />;
  }

  return <ModernDarkMenu {...props} />;
}
