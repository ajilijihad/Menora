"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { ReservationsCopy } from "@/lib/i18n/reservations-copy";
import { localeNativeName, type Locale } from "@/lib/i18n/locales";
import { localizedPublicMenu, type PublicMenu } from "@/lib/menus/public-menu";
import { normalizeCouponCode } from "@/lib/orders/coupons";
import type {
  PublicReservationFloorElement,
  PublicReservationTable,
} from "@/lib/reservations/schema";
import type { ReorderCartLine } from "@/lib/orders/reorder-cart";
import type { ActiveCustomerOrder, CustomerAddressRecord } from "@/modules/orders/queries";

import { CustomerThemeVars } from "@/components/customer/customer-theme-vars";

import { MenuIntroAd } from "./menu-intro-ad";
import { MenuPreviewBanner } from "./menu-preview-banner";

type MenuViewProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordersCopy?: OrdersCopy;
  reservationsCopy?: ReservationsCopy;
  reservationTables?: PublicReservationTable[];
  reservationFloorElements?: PublicReservationFloorElement[];
  customerSignedIn?: boolean;
  businessPreview?: boolean;
  customerUserId?: string | null;
  customerName?: string | null;
  addresses?: CustomerAddressRecord[];
  activeOrders?: ActiveCustomerOrder[];
  initialCartLines?: ReorderCartLine[];
  initialCouponCode?: string | null;
  bilingual?: boolean;
  languages?: readonly Locale[];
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
  businessPreview = false,
  customerUserId = null,
  customerName = null,
  addresses = [],
  activeOrders = [],
  initialCartLines = [],
  initialCouponCode = null,
  bilingual = true,
  languages,
}: MenuViewProps) {
  const displayMenu = localizedPublicMenu(menu, locale);
  const orderingEnabled = menu.ordering.enabled;
  const reservationEnabled = menu.ordering.reservationEnabled;
  const searchParams = useSearchParams();
  const liveCouponCode =
    normalizeCouponCode(searchParams.get("coupon")) ?? initialCouponCode;
  const [mode, setMode] = useState<MenuMode | null>(() => {
    if (businessPreview) {
      return "browse";
    }
    const intent = searchParams.get("intent");
    if (!customerSignedIn) {
      return null;
    }
    if (intent === "reserve" && reservationEnabled) {
      return "reserve";
    }
    if (orderingEnabled) {
      return "order";
    }
    return "browse";
  });
  const [query, setQuery] = useState("");

  function customerLoginHref(intent: GateIntent) {
    const params = new URLSearchParams({ intent });
    if (liveCouponCode) {
      params.set("coupon", liveCouponCode);
    }
    const nextPath = `/${locale}/menu/${menu.slug}?${params.toString()}`;
    return `/${locale}/account/login?next=${encodeURIComponent(nextPath)}`;
  }

  function startOrder() {
    if (!orderingEnabled) return;
    if (businessPreview) {
      setMode("browse");
      return;
    }
    if (!customerSignedIn) {
      window.location.href = customerLoginHref("order");
      return;
    }
    setMode("order");
  }

  function startReserve() {
    if (!reservationEnabled) return;
    if (businessPreview) {
      setMode("browse");
      return;
    }
    if (!customerSignedIn) {
      window.location.href = customerLoginHref("reserve");
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("intent", "reserve");
    window.history.replaceState(null, "", url.pathname + url.search);
    setMode("reserve");
  }

  function leaveReserve() {
    const url = new URL(window.location.href);
    url.searchParams.delete("intent");
    window.history.replaceState(null, "", url.pathname + url.search);
    setMode(customerSignedIn && orderingEnabled ? "order" : null);
  }

  useEffect(() => {
    const intent = searchParams.get("intent");
    const hasReorder = Boolean(searchParams.get("reorder"));
    const couponFromUrl = normalizeCouponCode(searchParams.get("coupon"));
    const hasCoupon = Boolean(couponFromUrl);
    if (couponFromUrl) {
      try {
        window.sessionStorage.setItem(`menora_pending_coupon:${menu.businessId}`, couponFromUrl);
      } catch {
        // Theme still receives the live coupon code from this render.
      }
    }

    if (businessPreview) {
      setMode("browse");
    } else if (customerSignedIn && intent === "reserve" && reservationEnabled) {
      setMode("reserve");
    } else if (customerSignedIn && (intent === "order" || hasReorder || hasCoupon) && orderingEnabled) {
      setMode("order");
    }

    if (intent === "reserve") {
      if (!hasReorder) return;
      const url = new URL(window.location.href);
      url.searchParams.delete("reorder");
      window.history.replaceState(null, "", url.pathname + url.search);
      return;
    }

    if (!intent && !hasReorder && !hasCoupon) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("intent");
    url.searchParams.delete("reorder");
    url.searchParams.delete("coupon");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [businessPreview, customerSignedIn, menu.businessId, orderingEnabled, reservationEnabled, searchParams]);

  const menuLanguages = languages ?? (bilingual ? menu.enabledLanguages : [menu.defaultLanguage]);
  const language = menuLanguages.length > 1 ? (
    <details className="relative">
      <summary className="cursor-pointer list-none font-medium underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
        {localeNativeName(locale)}
      </summary>
      <div className="absolute end-0 z-30 mt-2 min-w-32 overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--menu-text)_14%,transparent)] bg-[var(--menu-bg)] py-1 text-[var(--menu-text)] shadow-md">
        {menuLanguages.map((item) => (
          <a
            key={item}
            href={`/menu/${menu.slug}?lang=${item}`}
            hrefLang={item}
            className={`block px-3 py-2 text-sm ${item === locale ? "font-semibold" : ""}`}
          >
            {localeNativeName(item)}
          </a>
        ))}
      </div>
    </details>
  ) : null;

  if (mode === null && ordersCopy) {
    return (
      <MenuOrderingGate
        menu={displayMenu}
        locale={locale}
        copy={ordersCopy}
        menuCopy={copy}
        language={language}
        orderingEnabled={orderingEnabled}
        reservationEnabled={reservationEnabled}
        onBrowse={() => setMode("browse")}
        onOrder={startOrder}
        onReserve={startReserve}
      />
    );
  }

  const reserveIntent = searchParams.get("intent") === "reserve";
  if (
    reservationsCopy &&
    reservationEnabled &&
    !businessPreview &&
    (mode === "reserve" || (customerSignedIn && reserveIntent))
  ) {
    return (
      <MenuReservationForm
        menu={displayMenu}
        locale={locale}
        copy={reservationsCopy}
        tables={reservationTables}
        floorElements={reservationFloorElements}
        defaultName={customerName}
        onBack={leaveReserve}
      />
    );
  }

  const props = {
    menu: displayMenu,
    locale,
    copy,
    query,
    onQueryChange: setQuery,
    language,
    ordersCopy,
    customerSignedIn,
    businessPreview,
    customerUserId,
    addresses,
    activeOrders,
    menuMode: (mode === "order" ? "order" : "browse") as "browse" | "order",
    onRequestOrder: startOrder,
    onRequestReserve: startReserve,
    initialCartLines,
    initialCouponCode: liveCouponCode,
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
      <CustomerThemeVars appearance={menu.appearance} />
      {businessPreview && ordersCopy ? (
        <div className="sticky top-0 z-40">
          <MenuPreviewBanner locale={locale} slug={menu.slug} copy={ordersCopy} />
        </div>
      ) : null}
      {theme}
      <MenuIntroAd
        businessId={menu.businessId}
        ads={menu.introAds ?? []}
        closeLabel={copy.closeIntroAd}
      />
    </>
  );
}
