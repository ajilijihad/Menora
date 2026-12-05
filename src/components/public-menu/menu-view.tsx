"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { filterPublicMenu, phoneHref, type PublicMenu } from "@/lib/menus/public-menu";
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
type GateIntent = "order" | "reserve";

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

export function MenuView(props: MenuViewProps) {
  return (
    <Suspense fallback={themeLoading}>
      <MenuViewInner {...props} />
    </Suspense>
  );
}

function MenuViewInner({
  menu,
  locale,
  copy,
  ordersCopy,
  customerSignedIn = false,
  addresses = [],
}: MenuViewProps) {
  const orderingEnabled = menu.ordering.enabled;
  const reservationEnabled = menu.ordering.reservationEnabled;
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<MenuMode | null>(null);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => filterPublicMenu(menu, query), [menu, query]);
  const other = locale === "ar" ? "en" : "ar";

  function customerLoginHref(intent: GateIntent) {
    const nextPath = `/${locale}/menu/${menu.slug}?intent=${intent}`;
    return `/${locale}/account/login?next=${encodeURIComponent(nextPath)}`;
  }

  function startOrder() {
    if (!orderingEnabled) return;
    if (!customerSignedIn) {
      window.location.href = customerLoginHref("order");
      return;
    }
    setMode("order");
  }

  function startReserve() {
    if (!reservationEnabled) return;
    const href = phoneHref(menu.phone);
    if (!href) return;
    if (!customerSignedIn) {
      window.location.href = customerLoginHref("reserve");
      return;
    }
    window.location.href = href;
  }

  // After customer login, continue the intended gate action automatically.
  useEffect(() => {
    const intent = searchParams.get("intent");
    if (!customerSignedIn || (intent !== "order" && intent !== "reserve")) {
      return;
    }

    if (intent === "order") {
      if (!orderingEnabled) return;
      setMode("order");
    } else {
      if (!reservationEnabled) return;
      const href = phoneHref(menu.phone);
      if (href) {
        window.location.href = href;
        return;
      }
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("intent");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [customerSignedIn, menu.phone, orderingEnabled, reservationEnabled, searchParams]);

  if (mode === null && ordersCopy) {
    return (
      <MenuOrderingGate
        menu={menu}
        copy={ordersCopy}
        orderingEnabled={orderingEnabled}
        reservationEnabled={reservationEnabled}
        onBrowse={() => setMode("browse")}
        onOrder={startOrder}
        onReserve={startReserve}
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
    onRequestOrder: startOrder,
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
