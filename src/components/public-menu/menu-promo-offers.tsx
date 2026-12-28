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
};

export function MenuPromoOffers({ menu, locale, copy, onViewPromos }: Props) {
  const promoProducts = discountedProducts(menu);
  const showDelivery = showFreeDeliveryOffer(menu);
  const showPromo = promoProducts.length > 0;
  if (!showDelivery && !showPromo) return null;

  const maxOff = maxDiscountPercent(promoProducts);
  const minLabel = showDelivery
    ? formatMoney(menu.ordering.freeDeliveryMinCents!, menu.currency, locale)
    : "";

  return (
    <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] snap-x snap-mandatory @md:-mx-5 @md:px-5 [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto flex w-max gap-2">
      {showDelivery ? (
        <div className="flex w-[min(16.5rem,78vw)] shrink-0 snap-start items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2.5 text-start shadow-sm">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-700 text-white">
            <Bike className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block whitespace-nowrap text-sm font-bold leading-tight text-emerald-800">
              {copy.freeDeliveryTitle}
            </span>
            <span className="mt-0.5 block whitespace-nowrap text-xs font-medium text-zinc-700">
              {copy.freeDeliveryMin.replace("{amount}", minLabel)}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-emerald-700 rtl:rotate-180" aria-hidden="true" />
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
          className="flex w-[min(16.5rem,78vw)] shrink-0 snap-start items-center gap-2.5 rounded-2xl border border-orange-200/80 bg-amber-50/95 px-3 py-2.5 text-start shadow-sm transition hover:border-orange-300"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-600 text-amber-200">
            <Tag className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block whitespace-nowrap text-sm font-bold leading-tight text-orange-700">
              {copy.promoUpTo.replace("{percent}", String(maxOff))}
            </span>
            <span className="mt-0.5 block whitespace-nowrap text-xs font-medium text-zinc-700">
              {copy.promoOnSelectItems}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-bold text-zinc-900">
            {copy.promoView}
          </span>
        </button>
      ) : null}
      </div>
    </div>
  );
}
