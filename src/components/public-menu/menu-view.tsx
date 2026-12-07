"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useDeferredValue, useEffect, useMemo, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { ReservationsCopy } from "@/lib/i18n/reservations-copy";
import type { Locale } from "@/lib/i18n/locales";
import { filterPublicMenu, type PublicMenu } from "@/lib/menus/public-menu";
import type {
  PublicReservationFloorElement,
  PublicReservationTable,
} from "@/lib/reservations/schema";
import type { ReorderCartLine } from "@/lib/orders/reorder-cart";
import type { ActiveCustomerOrder, CustomerAddressRecord } from "@/modules/orders/queries";

import { MenuIntroAd } from "./menu-intro-ad";

type MenuViewProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordersCopy?: OrdersCopy;
  reservationsCopy?: ReservationsCopy;
  reservationTables?: PublicReservationTable[];
  reservationFloorElements?: PublicReservationFloorElement[];
  customerSignedIn?: boolean;
  customerUserId?: string | null;
  customerName?: string | null;
  addresses?: CustomerAddressRecord[];
  activeOrders?: ActiveCustomerOrder[];
  initialCartLines?: ReorderCartLine[];
};

type MenuMode = "browse" | "order" | "reserve";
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
const MenuOrderingGate = dynamic(
  () => import("./menu-ordering-gate").then((module) => ({ default: module.MenuOrderingGate })),
  { loading: () => themeLoading },
);
const MenuReservationForm = dynamic(
  () =>
    import("@/components/reservations/menu-reservation-form").then((module) => ({
      default: module.MenuReservationForm,
    })),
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
  reservationsCopy,
  reservationTables = [],
  reservationFloorElements = [],
  customerSignedIn = false,
  customerUserId = null,
  customerName = null,
  addresses = [],
  activeOrders = [],
  initialCartLines = [],
}: MenuViewProps) {
  const orderingEnabled = menu.ordering.enabled;
  const reservationEnabled = menu.ordering.reservationEnabled;
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<MenuMode | null>(() => {
    const intent = searchParams.get("intent");
    if (!customerSignedIn) {
      return null;
    }
    if ((intent === "order" || initialCartLines.length > 0) && orderingEnabled) {
      return "order";
    }
    if (intent === "reserve" && reservationEnabled) {
      return "reserve";
    }
    return null;
  });
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const visible = useMemo(() => filterPublicMenu(menu, deferredQuery), [menu, deferredQuery]);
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
    if (!customerSignedIn) {
      window.location.href = customerLoginHref("reserve");
      return;
    }
    setMode("reserve");
  }

  useEffect(() => {
    const intent = searchParams.get("intent");
    const hasReorder = Boolean(searchParams.get("reorder"));

    if (customerSignedIn && intent === "order" && orderingEnabled) {
      setMode("order");
    } else if (customerSignedIn && intent === "reserve" && reservationEnabled) {
      setMode("reserve");
    } else if (customerSignedIn && hasReorder && orderingEnabled) {
      setMode("order");
    }

    if (!intent && !hasReorder) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("intent");
    url.searchParams.delete("reorder");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [customerSignedIn, orderingEnabled, reservationEnabled, searchParams]);

  if (mode === null && ordersCopy) {
    return (
      <MenuOrderingGate
        menu={menu}
        locale={locale}
        copy={ordersCopy}
        menuCopy={copy}
        orderingEnabled={orderingEnabled}
        reservationEnabled={reservationEnabled}
        onBrowse={() => setMode("browse")}
        onOrder={startOrder}
        onReserve={startReserve}
      />
    );
  }

  if (mode === "reserve" && reservationsCopy) {
    return (
      <MenuReservationForm
        menu={menu}
        locale={locale}
        copy={reservationsCopy}
        tables={reservationTables}
        floorElements={reservationFloorElements}
        defaultName={customerName}
        onBack={() => setMode(null)}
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
    query: deferredQuery.trim(),
    search,
    language,
    ordersCopy,
    customerSignedIn,
    customerUserId,
    addresses,
    activeOrders,
    menuMode: (mode === "order" ? "order" : "browse") as "browse" | "order",
    onRequestOrder: startOrder,
    initialCartLines,
  };

  const theme =
    menu.theme === "clean-light" ? (
      <CleanLightMenu {...props} />
    ) : menu.theme === "premium-gold" ? (
      <PremiumGoldMenu {...props} />
    ) : menu.theme === "fresh-green" ? (
      <FreshGreenMenu {...props} />
    ) : menu.theme === "traditional-beige" ? (
      <TraditionalBeigeMenu {...props} />
    ) : (
      <ModernDarkMenu {...props} />
    );

  return (
    <>
      {theme}
      <MenuIntroAd
        businessId={menu.businessId}
        ads={menu.introAds ?? []}
        closeLabel={copy.closeIntroAd}
      />
    </>
  );
}
