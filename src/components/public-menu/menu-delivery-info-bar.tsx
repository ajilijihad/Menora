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
    <div className="mt-3 overflow-hidden border border-black/5 bg-white shadow-sm">
      <div className="flex justify-start divide-x divide-black/5 overflow-x-auto [scrollbar-width:none] rtl:divide-x-reverse [&::-webkit-scrollbar]:hidden">
        <div className="flex w-[11.5rem] shrink-0 items-center gap-2 px-2.5 py-2.5 @xl:w-auto @xl:min-w-0 @xl:flex-1 @xl:px-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm">
            <Zap className="size-3.5 fill-current" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block whitespace-nowrap text-sm font-bold leading-tight text-zinc-900">
              {eta != null
                ? copy.deliveryEtaMinutes.replace("{minutes}", String(eta))
                : "—"}
            </span>
            <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-medium leading-tight text-zinc-500">
              <span className="whitespace-nowrap">{copy.deliveryOnTimePromise}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>

        <div className="flex w-[11.5rem] shrink-0 items-center gap-2 px-2.5 py-2.5 @xl:w-auto @xl:min-w-0 @xl:flex-1 @xl:px-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm">
            <Bike className="size-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            {hasFreeOffer ? (
              <>
                <span className="block whitespace-nowrap text-sm font-bold leading-tight text-emerald-600">
                  {copy.deliveryFeeFree}
                </span>
                {feeCents > 0 && feeLabel ? (
                  <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-medium leading-tight text-zinc-500">
                    <span className="whitespace-nowrap line-through tabular-nums">{feeLabel}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-medium leading-tight text-zinc-500">
                    <span className="whitespace-nowrap">{copy.deliveryByRestaurant}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="block whitespace-nowrap text-sm font-bold leading-tight tabular-nums text-zinc-900">
                  {feeLabel || "—"}
                </span>
                <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-medium leading-tight text-zinc-500">
                  <span className="whitespace-nowrap">{copy.deliveryByRestaurant}</span>
                  <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex w-[11.5rem] shrink-0 items-center gap-2 px-2.5 py-2.5 @xl:w-auto @xl:min-w-0 @xl:flex-1 @xl:px-3">
          {menu.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={menu.logoUrl}
              alt=""
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-black/5"
            />
          ) : (
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-zinc-900 text-[10px] font-bold text-white">
              {menu.name.slice(0, 1)}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate whitespace-nowrap text-sm font-bold leading-tight text-zinc-900">
              {menu.name}
            </span>
            <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-medium leading-tight text-zinc-500">
              <span className="whitespace-nowrap">{copy.deliveryByRestaurant}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
