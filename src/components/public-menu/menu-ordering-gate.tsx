"use client";

import { Armchair, Info, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { hasOpenHours, isRestaurantOpenNow, type PublicMenu } from "@/lib/menus/public-menu";

import { MenuInfoDialog, MenuInfoPanel } from "./menu-info-dialog";
import { MenuInstallButton } from "./menu-install-button";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";

import { ProductPhoto, heroSource, themeStyle } from "./menu-theme-basics";

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: OrdersCopy;
  menuCopy: PublicMenuCopy;
  language: ReactNode;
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
  language,
  orderingEnabled,
  reservationEnabled,
  onBrowse,
  onOrder,
  onReserve,
}: Props) {
  const gateImage = menu.logoUrl ?? heroSource(menu);
  const [notice, setNotice] = useState<string | null>(null);
  const closedTitleId = useId();
  const infoTitleId = useId();
  const infoRef = useRef<HTMLDialogElement>(null);
  const showHours = hasOpenHours(menu.hours);
  const openNow = showHours ? isRestaurantOpenNow(menu.hours, menu.timeZone) : null;
  const restaurantClosed = openNow === false;
  const dir = locale === "ar" ? "rtl" : "ltr";
  const premiumGold = menu.appearance.theme === "premium-gold";
  const signInCard =
    "border border-[var(--menu-primary)]/15 bg-[color-mix(in_srgb,var(--menu-bg)_88%,white)]";

  function showUnavailable() {
    setNotice(copy.gateServiceUnavailable);
  }

  if (restaurantClosed) {
    return (
      <div
        data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
        className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-3 py-6 text-[var(--menu-text)] sm:px-4"
        style={themeStyle(menu.appearance, "light")}
        dir={dir}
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
      className="flex min-h-dvh flex-col bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={themeStyle(menu.appearance, "light")}
      dir={dir}
    >
      <header
        className={
          premiumGold
            ? "mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]"
            : "mx-auto flex w-44 items-center justify-between gap-3 pt-5 sm:w-52"
        }
      >
        <button
          type="button"
          aria-label={menuCopy.openInfo}
          onClick={() => infoRef.current?.showModal()}
          className={
            premiumGold
              ? "inline-flex items-center rounded-full border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3 py-1.5 text-[var(--menu-primary)]"
              : "grid size-9 place-items-center text-[var(--menu-text)]"
          }
        >
          <Info className={premiumGold ? "size-4" : "size-5"} aria-hidden="true" />
        </button>
        {language ? (
          <div
            className={
              premiumGold
                ? "text-sm font-medium text-[var(--menu-primary)] [&_summary]:cursor-pointer [&_summary]:list-none [&_summary]:underline-offset-4 [&_summary]:hover:underline [&>details>div]:border-[var(--menu-primary)]/15"
                : "text-sm font-medium text-[var(--menu-text)] [&_summary]:no-underline"
            }
          >
            {language}
          </div>
        ) : (
          <span />
        )}
      </header>

      <MenuInfoDialog
        menu={menu}
        locale={locale}
        copy={menuCopy}
        dialogRef={infoRef}
        titleId={infoTitleId}
      />

      <div
        className={`mx-auto flex w-full flex-1 flex-col justify-center px-4 pb-6 ${
          premiumGold ? "max-w-md" : "max-w-sm"
        }`}
      >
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
          <h1
            dir="auto"
            className={`mt-5 text-2xl font-bold tracking-tight sm:text-3xl ${
              premiumGold ? "text-[var(--menu-primary)]" : ""
            }`}
          >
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
            className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 text-start shadow-sm ${
              premiumGold
                ? signInCard
                : "border border-[color-mix(in_srgb,var(--menu-text)_14%,transparent)] bg-[color-mix(in_srgb,var(--menu-text)_6%,var(--menu-bg))]"
            }`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--menu-text)_8%,transparent)] text-[var(--menu-text)]">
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
            className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 text-start shadow-sm transition ${
              premiumGold
                ? signInCard
                : "border border-[color-mix(in_srgb,var(--menu-text)_14%,transparent)]"
            } ${
              reservationEnabled
                ? premiumGold
                  ? ""
                  : "bg-[color-mix(in_srgb,var(--menu-text)_6%,var(--menu-bg))]"
                : "cursor-not-allowed opacity-70"
            }`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--menu-text)_8%,transparent)] text-[var(--menu-text)]">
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

      <MenuInstallButton copy={copy} />
    </div>
  );
}
