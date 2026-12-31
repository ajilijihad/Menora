"use client";

import { Armchair, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useId, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { hasOpenHours, isRestaurantOpenNow, type PublicMenu } from "@/lib/menus/public-menu";

import { MenuInfoPanel } from "./menu-info-dialog";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";

import { ProductPhoto, heroSource, themeStyle } from "./menu-theme-basics";

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: OrdersCopy;
  menuCopy: PublicMenuCopy;
  orderingEnabled: boolean;
  reservationEnabled: boolean;
  onBrowse: () => void;
  onOrder: () => void;
  onReserve: () => void;
};

export function MenuOrderingGate({
  menu,
  locale,
  copy,
  menuCopy,
  orderingEnabled,
  reservationEnabled,
  onBrowse,
  onOrder,
  onReserve,
}: Props) {
  const gateImage = menu.logoUrl ?? heroSource(menu);
  const [notice, setNotice] = useState<string | null>(null);
  const closedTitleId = useId();
  const showHours = hasOpenHours(menu.hours);
  const openNow = showHours ? isRestaurantOpenNow(menu.hours, menu.timeZone) : null;
  const restaurantClosed = openNow === false;

  function showUnavailable() {
    setNotice(copy.gateServiceUnavailable);
  }

  if (restaurantClosed) {
    return (
      <div
        data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
        className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-3 py-6 text-[var(--menu-text)] sm:px-4"
        style={themeStyle(menu.appearance, "light")}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <div className="w-full max-w-[26rem] overflow-hidden rounded-[1.75rem] bg-white text-zinc-900 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.35)]">
          <MenuInfoPanel
            menu={menu}
            locale={locale}
            copy={menuCopy}
            titleId={closedTitleId}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
      className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-4 text-[var(--menu-text)]"
      style={themeStyle(menu.appearance, "light")}
    >
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          {gateImage ? (
            <div className="relative size-28 overflow-hidden rounded-[1.75rem] bg-black/5 shadow-lg ring-1 ring-black/5 sm:size-32">
              <ProductPhoto src={gateImage} alt={menu.name} className="absolute inset-0 h-full w-full" />
            </div>
          ) : (
            <div className="grid size-28 place-items-center rounded-[1.75rem] bg-[var(--menu-primary)] text-3xl font-bold text-[var(--menu-on-primary)] shadow-lg sm:size-32">
              {menu.name.slice(0, 1)}
            </div>
          )}
          <h1 dir="auto" className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
            {menu.name}
          </h1>
          {menu.description ? (
            <p dir="auto" className="mt-2 max-w-[18rem] text-sm leading-5 text-[var(--menu-text)]/65">
              {menu.description}
            </p>
          ) : null}
          <p className="mt-3 text-sm font-medium text-[var(--menu-text)]/70">{copy.gateTitle}</p>
        </div>

        {notice ? (
          <p
            role="status"
            className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-center text-sm font-semibold text-amber-800 dark:text-amber-200"
          >
            {notice}
          </p>
        ) : null}

        <div className="mt-8 grid gap-3">
          <button
            type="button"
            onClick={onBrowse}
            className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white/80 px-4 py-3.5 text-start shadow-sm"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-black/5 text-[var(--menu-text)]">
              <UtensilsCrossed className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{copy.gateBrowse}</span>
              <span className="mt-1 block text-sm text-[var(--menu-text)]/65">{copy.gateBrowseHint}</span>
            </span>
          </button>

          <button
            type="button"
            aria-disabled={!orderingEnabled}
            onClick={() => {
              if (!orderingEnabled) {
                showUnavailable();
                return;
              }
              setNotice(null);
              onOrder();
            }}
            className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 text-start shadow-sm ${
              orderingEnabled
                ? "bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                : "cursor-not-allowed border border-black/10 bg-black/[0.04] opacity-70"
            }`}
          >
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                orderingEnabled ? "bg-white/20" : "bg-black/5 text-[var(--menu-text)]"
              }`}
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{copy.gateOrder}</span>
              <span
                className={`mt-1 block text-sm ${
                  orderingEnabled ? "opacity-90" : "text-[var(--menu-text)]/65"
                }`}
              >
                {orderingEnabled ? copy.gateOrderHint : copy.gateServiceUnavailable}
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-disabled={!reservationEnabled}
            onClick={() => {
              if (!reservationEnabled) {
                showUnavailable();
                return;
              }
              setNotice(null);
              onReserve();
            }}
            className={`flex items-start gap-3 rounded-2xl border border-black/10 px-4 py-3.5 text-start shadow-sm transition ${
              reservationEnabled ? "bg-white/80" : "cursor-not-allowed bg-black/[0.04] opacity-70"
            }`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-black/5 text-[var(--menu-text)]">
              <Armchair className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{copy.gateReserve}</span>
              <span className="mt-1 block text-sm text-[var(--menu-text)]/65">
                {reservationEnabled ? copy.gateReserveHint : copy.gateServiceUnavailable}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
