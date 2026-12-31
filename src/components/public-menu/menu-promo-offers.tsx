"use client";

import { Bike, ChevronRight, Tag } from "lucide-react";

import { formatMoney } from "@/lib/i18n/format";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu } from "@/lib/menus/public-menu";
import {
  discountedProducts,
  maxDiscountPercent,
  PROMO_CATEGORY_ID,
  showFreeDeliveryOffer,
} from "@/lib/menus/promo-offers";

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  onViewPromos?: () => void;
  className?: string;
};

const cardClass =
  "flex min-w-0 items-center gap-2.5 rounded-[var(--menu-radius)] border border-[var(--menu-primary)]/18 bg-[color-mix(in_srgb,var(--menu-primary)_10%,var(--menu-bg))] px-3 py-2.5 text-start text-[var(--menu-text)] shadow-[0_8px_20px_color-mix(in_srgb,var(--menu-text)_6%,transparent)] backdrop-blur-md";
const iconClass =
  "grid size-9 shrink-0 place-items-center rounded-full bg-[var(--menu-primary)] text-[var(--menu-on-primary)]";

export function MenuPromoOffers({ menu, locale, copy, onViewPromos, className = "mt-3" }: Props) {
  const promoProducts = discountedProducts(menu);
  const showDelivery = showFreeDeliveryOffer(menu);
  const showPromo = promoProducts.length > 0;
  if (!showDelivery && !showPromo) return null;

  const maxOff = maxDiscountPercent(promoProducts);
  const minLabel = showDelivery
    ? formatMoney(menu.ordering.freeDeliveryMinCents!, menu.currency, locale)
    : "";

  return (
    <div
      className={`${className} grid gap-2 ${showDelivery && showPromo ? "grid-cols-1 @xl:grid-cols-2" : "grid-cols-1"}`}
    >
      {showDelivery ? (
        <div className={cardClass}>
          <span className={iconClass}>
            <Bike className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold leading-tight text-[var(--menu-primary)]">
              {copy.freeDeliveryTitle}
            </span>
            <span className="mt-0.5 block truncate text-xs font-medium text-[var(--menu-text)]/70">
              {copy.freeDeliveryMin.replace("{amount}", minLabel)}
            </span>
          </span>
          <ChevronRight
            className="size-4 shrink-0 text-[var(--menu-primary)] rtl:rotate-180"
            aria-hidden="true"
          />
        </div>
      ) : null}

      {showPromo ? (
        <button
          type="button"
          onClick={() => {
            onViewPromos?.();
            const node = document.getElementById(`category-${PROMO_CATEGORY_ID}`);
            node?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className={`${cardClass} transition hover:border-[var(--menu-primary)]/35`}
        >
          <span className={iconClass}>
            <Tag className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold leading-tight text-[var(--menu-primary)]">
              {copy.promoUpTo.replace("{percent}", String(maxOff))}
            </span>
            <span className="mt-0.5 block truncate text-xs font-medium text-[var(--menu-text)]/70">
              {copy.promoOnSelectItems}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-[var(--menu-primary)] px-2.5 py-1 text-[11px] font-bold text-[var(--menu-on-primary)]">
            {copy.promoView}
          </span>
        </button>
      ) : null}
    </div>
  );
}
