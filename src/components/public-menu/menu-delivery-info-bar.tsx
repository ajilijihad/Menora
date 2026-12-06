"use client";

import { Bike, ChevronRight, Zap } from "lucide-react";

import { formatMoney } from "@/lib/i18n/format";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu } from "@/lib/menus/public-menu";

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
};

export function MenuDeliveryInfoBar({ menu, locale, copy }: Props) {
  if (!menu.ordering.deliveryEnabled) return null;

  const eta = menu.ordering.deliveryEtaMinutes;
  const feeCents = menu.ordering.deliveryFeeCents;
  const hasFreeOffer = feeCents === 0 || menu.ordering.freeDeliveryMinCents != null;
  const feeLabel = formatMoney(feeCents, menu.currency, locale);

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
      <div className="flex divide-x divide-black/5 overflow-x-auto [scrollbar-width:none] rtl:divide-x-reverse [&::-webkit-scrollbar]:hidden">
        <div className="flex min-w-[7.5rem] flex-1 basis-0 items-center gap-1.5 px-2 py-2.5 sm:min-w-0 sm:gap-2 sm:px-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm sm:size-8">
            <Zap className="size-3.5 fill-current" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold leading-tight text-zinc-900 sm:text-sm">
              {eta != null
                ? copy.deliveryEtaMinutes.replace("{minutes}", String(eta))
                : "—"}
            </span>
            <span className="mt-0.5 flex items-center gap-0.5 
            text-[8px] font-medium leading-tight text-zinc-500 sm:text-[11px]">
              <span className="min-w-0">{copy.deliveryOnTimePromise}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>

        <div className="flex min-w-[7.5rem] flex-1 basis-0 items-center gap-1.5 px-2 py-2.5 sm:min-w-0 sm:gap-2 sm:px-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm sm:size-8">
            <Bike className="size-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            {hasFreeOffer ? (
              <>
                <span className="block text-[13px] font-bold leading-tight text-emerald-600 sm:text-sm">
                  {copy.deliveryFeeFree}
                </span>
                {feeCents > 0 && feeLabel ? (
                  <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-medium leading-tight text-zinc-500 sm:text-[11px]">
                    <span className="min-w-0 line-through tabular-nums">{feeLabel}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-medium leading-tight text-zinc-500 sm:text-[11px]">
                    <span className="min-w-0">{copy.deliveryByRestaurant}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="block text-[13px] font-bold leading-tight tabular-nums text-zinc-900 sm:text-sm">
                  {feeLabel || "—"}
                </span>
                <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-medium leading-tight text-zinc-500 sm:text-[11px]">
                  <span className="min-w-0">{copy.deliveryByRestaurant}</span>
                  <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex min-w-[7.5rem] flex-1 basis-0 items-center gap-1.5 px-2 py-2.5 sm:min-w-0 sm:gap-2 sm:px-3">
          {menu.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={menu.logoUrl}
              alt=""
              className="size-7 shrink-0 rounded-full object-cover ring-1 ring-black/5 sm:size-8"
            />
          ) : (
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-zinc-900 text-[10px] font-bold text-white sm:size-8">
              {menu.name.slice(0, 1)}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[13px] font-bold leading-tight text-zinc-900 sm:text-sm">
              {menu.name}
            </span>
            <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-medium leading-tight text-zinc-500 sm:text-[11px]">
              <span className="min-w-0">{copy.deliveryByRestaurant}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
