"use client";

import { PricePair, productDescription, productName } from "@/components/public-menu/menu-details";
import {
  DishCopy,
  OrderableCard,
  ProductAddButton,
  ProductPointsTag,
  productLoyaltyPoints,
  type MenuProductsOrdering,
} from "@/components/public-menu/theme-parts";
import { featuredItemClass, featuredListClass } from "@/lib/menus/appearance";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu, PublicProduct } from "@/lib/menus/public-menu";

import { PremiumGoldPopPhoto } from "./premium-gold-pop-photo";

const cardClassName =
  "group overflow-visible rounded-[var(--menu-radius)] border border-[var(--menu-primary)]/20 bg-[var(--menu-card)] text-[var(--menu-text)]";

export function PremiumGoldProducts({
  products,
  menu,
  locale,
  copy,
  ordering,
  featured = false,
}: {
  products: PublicProduct[];
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
  featured?: boolean;
}) {
  const { cardLayout, featuredStyle } = menu.appearance;
  const listClassName = featured
    ? featuredListClass(featuredStyle, cardLayout)
    : cardLayout === "horizontal"
      ? "flex flex-col gap-[var(--menu-space)] @3xl:grid @3xl:grid-cols-2 @7xl:grid-cols-3"
      : "grid grid-cols-2 gap-3 @2xl:grid-cols-3 @5xl:grid-cols-4";

  return (
    <ul className={listClassName}>
      {products.map((product) => (
        <li
          key={product.id}
          data-analytics-product={product.id}
          className={`${featured ? featuredItemClass(featuredStyle) : "min-w-0"} ${cardClassName}`}
        >
          <PremiumGoldProductCard
            product={product}
            menu={menu}
            locale={locale}
            copy={copy}
            ordering={ordering}
            layout={cardLayout}
          />
        </li>
      ))}
    </ul>
  );
}

function PremiumGoldProductCard({
  product,
  menu,
  locale,
  copy,
  ordering,
  layout,
}: {
  product: PublicProduct;
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
  layout: PublicMenu["appearance"]["cardLayout"];
}) {
  const customisable = product.variants.length > 0 || product.addons.length > 0;
  const points = productLoyaltyPoints(menu.ordering, product);
  const description = productDescription(locale, product);

  if (layout === "horizontal") {
    return (
      <OrderableCard product={product} locale={locale} ordering={ordering} className="flex items-center gap-2.5 p-2">
        <div className="relative w-20 shrink-0 @xl:w-24">
          <PremiumGoldPopPhoto src={product.imageUrls[0] ?? null} alt="" compact />
          <ProductPointsTag points={points} label={copy.productPointsTag} />
          <ProductAddButton product={product} locale={locale} ordering={ordering} />
          {customisable ? (
            <p className="mt-1 text-center text-[10px] font-semibold text-[var(--menu-primary)]">{copy.customisable}</p>
          ) : null}
        </div>
        <div className="min-w-0 flex-1 pe-1">
          <DishCopy
            product={product}
            locale={locale}
            copy={copy}
            currency={menu.currency}
            priceClassName="mt-1.5 text-sm text-[var(--menu-primary)]"
          />
        </div>
      </OrderableCard>
    );
  }

  if (layout === "overlay") {
    return (
      <OrderableCard product={product} locale={locale} ordering={ordering} className="flex h-full flex-col">
        <div className="relative px-2 pt-2">
          <PremiumGoldPopPhoto src={product.imageUrls[0] ?? null} alt="" />
          <ProductPointsTag points={points} label={copy.productPointsTag} />
          <ProductAddButton product={product} locale={locale} ordering={ordering} className="absolute top-2 start-2" />
        </div>
        <div className="flex flex-1 flex-col gap-1 p-2.5">
          <h3 dir="auto" className="line-clamp-2 font-semibold leading-snug" style={{ fontSize: "var(--menu-dish)" }}>
            {productName(locale, product)}
          </h3>
          {description ? (
            <p dir="auto" className="line-clamp-2 leading-5 opacity-70" style={{ fontSize: "var(--menu-meta)" }}>
              {description}
            </p>
          ) : null}
          <PricePair
            product={product}
            copy={copy}
            locale={locale}
            currency={menu.currency}
            className="mt-auto flex flex-wrap items-baseline gap-x-2 font-semibold text-[var(--menu-primary)]"
            compareClassName="text-[length:var(--menu-meta)] line-through opacity-50"
          />
          {customisable ? (
            <p className="font-semibold text-[var(--menu-primary)]" style={{ fontSize: "var(--menu-meta)" }}>
              {copy.customisable}
            </p>
          ) : null}
        </div>
      </OrderableCard>
    );
  }

  return (
    <OrderableCard product={product} locale={locale} ordering={ordering} className="flex h-full flex-col">
      <div className="relative px-2 pt-2">
        <PremiumGoldPopPhoto src={product.imageUrls[0] ?? null} alt="" />
        <ProductPointsTag points={points} label={copy.productPointsTag} />
        <ProductAddButton product={product} locale={locale} ordering={ordering} />
      </div>
      {customisable ? (
        <p className="px-2.5 pt-1 text-center text-[10px] font-semibold text-[var(--menu-primary)]">{copy.customisable}</p>
      ) : null}
      <div className="p-2.5">
        <DishCopy
          product={product}
          locale={locale}
          copy={copy}
          currency={menu.currency}
          priceClassName="mt-1.5 text-sm text-[var(--menu-primary)]"
        />
      </div>
    </OrderableCard>
  );
}
