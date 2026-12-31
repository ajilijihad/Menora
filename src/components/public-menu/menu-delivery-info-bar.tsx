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
  className?: string;
};

const itemClass =
  "flex min-w-0 items-center gap-1.5 px-2 py-2.5 @xl:gap-2.5 @xl:px-3";
const iconClass =
  "grid size-7 shrink-0 place-items-center rounded-full bg-[var(--menu-primary)] text-[var(--menu-on-primary)] shadow-sm @xl:size-8";
const titleClass =
  "block truncate text-sm font-bold leading-tight text-[var(--menu-text)]";
const metaClass =
  "mt-0.5 flex min-w-0 items-center gap-0.5 text-[11px] font-medium leading-tight text-[var(--menu-text)]/60";

export function MenuDeliveryInfoBar({ menu, locale, copy, className = "mt-3" }: Props) {
  if (!menu.ordering.deliveryEnabled) return null;

  const eta = menu.ordering.deliveryEtaMinutes;
  const feeCents = menu.ordering.deliveryFeeCents;
  const hasFreeOffer = feeCents === 0 || menu.ordering.freeDeliveryMinCents != null;
  const feeLabel = formatMoney(feeCents, menu.currency, locale);

  return (
    <div className={`${className} @container overflow-hidden rounded-[var(--menu-radius)] border border-[var(--menu-primary)]/18 bg-[color-mix(in_srgb,var(--menu-bg)_78%,white)] text-[var(--menu-text)] shadow-[0_8px_24px_color-mix(in_srgb,var(--menu-text)_8%,transparent)] backdrop-blur-md`}>
      <div className="grid grid-cols-1 divide-y divide-[var(--menu-primary)]/12 @lg:grid-cols-3 @lg:divide-x @lg:divide-y-0 @lg:rtl:divide-x-reverse">
        <div className={itemClass}>
          <span className={iconClass}>
            <Zap className="size-3.5 fill-current" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={titleClass}>
              {eta != null
                ? copy.deliveryEtaMinutes.replace("{minutes}", String(eta))
                : "—"}
            </span>
            <span className={metaClass}>
              <span className="truncate">{copy.deliveryOnTimePromise}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>

        <div className={itemClass}>
          <span className={iconClass}>
            <Bike className="size-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            {hasFreeOffer ? (
              <>
                <span className="block truncate text-sm font-bold leading-tight text-[var(--menu-primary)]">
                  {copy.deliveryFeeFree}
                </span>
                {feeCents > 0 && feeLabel ? (
                  <span className={metaClass}>
                    <span className="truncate line-through tabular-nums">{feeLabel}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                ) : (
                  <span className={metaClass}>
                    <span className="truncate">{copy.deliveryByRestaurant}</span>
                    <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </span>
                )}
              </>
            ) : (
              <>
                <span className={`${titleClass} tabular-nums`}>{feeLabel || "—"}</span>
                <span className={metaClass}>
                  <span className="truncate">{copy.deliveryByRestaurant}</span>
                  <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </span>
              </>
            )}
          </span>
        </div>

        <div className={itemClass}>
          {menu.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={menu.logoUrl}
              alt=""
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-[var(--menu-primary)]/20"
            />
          ) : (
            <span className={iconClass}>{menu.name.slice(0, 1)}</span>
          )}
          <span className="min-w-0 flex-1">
            <span dir="auto" className={titleClass}>
              {menu.name}
            </span>
            <span className={metaClass}>
              <span className="truncate">{copy.deliveryByRestaurant}</span>
              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
