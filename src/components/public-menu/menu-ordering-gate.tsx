"use client";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenu } from "@/lib/menus/public-menu";

import { ProductPhoto, heroSource, themeStyle } from "./theme-parts";

type Props = {
  menu: PublicMenu;
  copy: OrdersCopy;
  onBrowse: () => void;
  onOrder: () => void;
};

export function MenuOrderingGate({ menu, copy, onBrowse, onOrder }: Props) {
  const gateImage = menu.logoUrl ?? heroSource(menu);

  return (
    <div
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
        </div>

        <div className="mt-8 grid gap-3">
          <button
            type="button"
            onClick={onBrowse}
            className="rounded-2xl border border-black/10 bg-white/80 px-4 py-3.5 text-start shadow-sm"
          >
            <span className="block font-semibold">{copy.gateBrowse}</span>
            <span className="mt-1 block text-sm text-[var(--menu-text)]/65">{copy.gateBrowseHint}</span>
          </button>
          <button
            type="button"
            onClick={onOrder}
            className="rounded-2xl bg-[var(--menu-primary)] px-4 py-3.5 text-start text-[var(--menu-on-primary)] shadow-sm"
          >
            <span className="block font-semibold">{copy.gateOrder}</span>
            <span className="mt-1 block text-sm opacity-90">{copy.gateOrderHint}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
