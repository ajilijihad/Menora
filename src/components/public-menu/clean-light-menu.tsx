"use client";

import { useState, type ReactNode } from "react";

import { PricePair, productDescription, productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuBookButton, MenuShareButton, MenuTrackingChip } from "./menu-header-actions";
import { MenuMobileBurger } from "./menu-mobile-tools";
import { cleanLightGlass, cleanLightGlassSoft, cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { MenuSearchButton, MenuSearchOverlay } from "./menu-search-overlay";
import {
  BrandMark,
  CategoryMark,
  CategoryScroller,
  MenuChromeTools,
  MenuStatus,
  ProductAddButton,
  ProductPhoto,
  ProductPointsTag,
  brandRatingSubtitle,
  heroSource,
  productLoyaltyPoints,
  scrollToMenuCategory,
  themeStyle,
  type MenuProductsOrdering,
  type ThemeProps,
} from "./theme-parts";
import { featuredItemClass, featuredListClass } from "@/lib/menus/appearance";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu, PublicProduct } from "@/lib/menus/public-menu";
import { useMenuOrdering } from "./use-menu-ordering";

const glass = cleanLightGlass;
const glassSoft = cleanLightGlassSoft;
const sideShell = "mx-auto w-full max-w-[72rem] px-5 @xl:px-10 @5xl:px-14";

function imageShapeClass(ratio: PublicMenu["appearance"]["imageRatio"]) {
  if (ratio === "portrait") return "aspect-[3/4] rounded-[1.4rem]";
  if (ratio === "landscape") return "aspect-[4/3] rounded-[1.4rem]";
  return "aspect-square rounded-full";
}

export function CleanLightMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy, onRequestReserve } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);
  const canReserve = Boolean(menu.ordering.reservationEnabled && ordersCopy);

  function scrollToMenu() {
    document.getElementById("menu-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const heroActions = (
    <div className="flex flex-wrap items-center justify-center gap-2.5 @xl:justify-start">
      <button
        type="button"
        onClick={scrollToMenu}
        className="inline-flex h-11 items-center rounded-full bg-[var(--menu-primary)] px-5 text-sm font-semibold text-[var(--menu-on-primary)] shadow-[0_10px_24px_color-mix(in_srgb,var(--menu-primary)_35%,transparent)]"
      >
        {copy.foodMenu}
      </button>
      {canReserve ? (
        <button
          type="button"
          onClick={() => onRequestReserve?.()}
          className={`inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold ${glass}`}
        >
          {copy.bookATable}
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      <div
        data-public-menu=""
        data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
        className="@container relative min-h-dvh overflow-x-clip text-[var(--menu-text)]"
        style={themeStyle(menu.appearance, "light")}
      >
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          {hero ? (
            <ProductPhoto src={hero} alt="" priority className="size-full scale-110 object-cover blur-2xl" />
          ) : (
            <div className="size-full bg-[var(--menu-bg)]" />
          )}
          <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--menu-bg)_58%,transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_12%,color-mix(in_srgb,var(--menu-primary)_28%,transparent),transparent_42%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-[color-mix(in_srgb,var(--menu-bg)_70%,transparent)]" />
        </div>

        <a
          href="#menu-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-white/80 focus:px-4 focus:py-2"
        >
          {copy.skipToMenu}
        </a>

        <div className="sticky top-0 z-20 border-b border-white/60 bg-[color-mix(in_srgb,var(--menu-bg)_42%,white)]/95 shadow-[0_8px_24px_rgba(80,40,10,0.08)] backdrop-blur-xl">
            <div className={`${sideShell} flex items-center justify-between gap-3 py-2.5 @xl:hidden`}>
              <BrandMark
                menu={menu}
                className="flex min-w-0 flex-1 items-center gap-2.5"
                imageClassName="size-11 shrink-0 rounded-full object-cover ring-2 ring-white/70"
                subtitle={brandRatingSubtitle(menu, locale)}
              />
              <div className="flex shrink-0 items-center gap-1.5">
                <MenuTrackingChip
                  ordersCopy={ordersCopy}
                  show={ordering.showTrackingChip}
                  count={ordering.trackingCount}
                  onShow={() => ordering.setTrackingCollapsed(false)}
                />
                <MenuBookButton
                  menu={menu}
                  ordersCopy={ordersCopy}
                  onRequestReserve={onRequestReserve}
                  className={`inline-flex h-10 items-center rounded-full px-3 text-xs font-semibold ${glass}`}
                />
                <MenuShareButton
                  menu={menu}
                  locale={locale}
                  className={`grid size-10 place-items-center rounded-full ${glass}`}
                />
                <MenuMobileBurger
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  language={language}
                  onSearch={() => setSearchOpen(true)}
                  buttonClassName={`grid size-10 place-items-center rounded-full ${glass}`}
                  menuClassName="absolute end-0 top-[calc(100%+0.4rem)] z-40 min-w-44 overflow-hidden rounded-2xl border border-white/80 bg-white py-1 shadow-[0_12px_40px_rgba(80,40,10,0.16)]"
                  itemClassName="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm text-[var(--menu-text)]"
                />
              </div>
            </div>
            <div className={`${sideShell} hidden items-center justify-between gap-3 py-3 @xl:flex`}>
              <MenuSearchButton
                label={copy.searchLabel}
                onClick={() => setSearchOpen(true)}
                className={`grid size-10 place-items-center rounded-full ${glass}`}
              />
              <BrandMark
                menu={menu}
                className="flex min-w-0 items-center gap-2"
                imageClassName="size-10 rounded-full object-cover ring-2 ring-white/70"
                subtitle={brandRatingSubtitle(menu, locale)}
              />
              <div className="flex shrink-0 items-center gap-1.5">
                <MenuTrackingChip
                  ordersCopy={ordersCopy}
                  show={ordering.showTrackingChip}
                  count={ordering.trackingCount}
                  onShow={() => ordering.setTrackingCollapsed(false)}
                />
                <MenuShareButton
                  menu={menu}
                  locale={locale}
                  className={`grid size-10 place-items-center rounded-full ${glass}`}
                />
                <MenuChromeTools
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  language={language}
                  languageClassName={`rounded-full px-3 py-1 text-xs ${glass}`}
                  infoButtonClassName={`grid size-10 place-items-center rounded-full ${glass}`}
                />
              </div>
            </div>
        </div>

        <header className="relative z-10">
          <div className={`${sideShell} grid items-center gap-6 py-6 @xl:grid-cols-[minmax(0,1.05fr)_minmax(14rem,0.95fr)] @xl:gap-10 @xl:py-10`}>
            <div className="flex min-w-0 flex-col items-center text-center @xl:items-start @xl:text-start">
              <h1
                dir="auto"
                className="max-w-xl font-semibold leading-[1.1] tracking-tight"
                style={{ fontSize: "clamp(1.85rem, 4vw, var(--menu-title))" }}
              >
                {menu.name}
              </h1>
              {menu.description ? (
                <p dir="auto" className="mt-3 max-w-md text-sm leading-6 opacity-75 @xl:text-base">
                  {menu.description}
                </p>
              ) : null}
              <div className="mt-5 hidden @xl:block">{heroActions}</div>
            </div>
            <div className="mx-auto w-[min(18rem,78vw)] @xl:w-full @xl:max-w-[24rem]">
              <div className="aspect-square overflow-hidden rounded-full shadow-[0_24px_60px_rgba(80,40,10,0.28)] ring-[10px] ring-white/45">
                <ProductPhoto src={hero} alt="" priority className="size-full object-cover" />
              </div>
              <div className="mt-5 @xl:hidden">{heroActions}</div>
            </div>
          </div>
          <div className={`${sideShell} flex flex-col gap-3 pb-6`}>
            <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} className="" />
            {menu.ads.length > 0 ? (
              <div className={`overflow-hidden rounded-[var(--menu-radius)] p-2 ${glassSoft}`}>
                <MenuAdsBanner ads={menu.ads} label={copy.ads} />
              </div>
            ) : null}
            <MenuPromoOffers menu={menu} locale={locale} copy={copy} className="" />
          </div>
        </header>

        <CategoryScroller
          categories={ordering.navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className={`sticky top-[4.15rem] z-[15] @xl:top-[4.25rem] ${glassSoft} ${sideShell}`}
          itemClassName={(active) =>
            active ? "text-white" : `${glass} text-[var(--menu-text)]`
          }
        />

        <main id="menu-content" className={`relative z-10 w-full ${sideShell} ${ordering.bottomPad}`}>
          <MenuStatus menu={menu} copy={copy} query="" />
          <CleanLightFeatured
            menu={menu}
            locale={locale}
            copy={copy}
            ordering={ordering.productOrdering}
          />
          {ordering.navCategories.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-28"
              style={{ paddingBlock: "var(--menu-space)" }}
            >
              <div className="mb-4 flex items-end justify-between gap-3">
                <h2 dir="auto" className="flex items-center gap-2 text-xl font-semibold">
                  <CategoryMark category={category} />
                  {productName(locale, category)}
                </h2>
                <a
                  href={`#category-${category.id}`}
                  className="text-xs font-medium text-[var(--menu-primary)]"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToMenuCategory(category.id);
                  }}
                >
                  {copy.viewAll}
                </a>
              </div>
              <CleanLightProducts
                products={category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                ordering={ordering.productOrdering}
              />
            </section>
          ))}
        </main>
      </div>
      <MenuOrderingChrome props={props} ordering={ordering} scheme="light" />
      <MenuSearchOverlay
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          onQueryChange("");
        }}
        menu={menu}
        locale={locale}
        copy={copy}
        query={query}
        onQueryChange={onQueryChange}
        ordering={ordering.productOrdering}
      />
    </>
  );
}

function CleanLightFeatured({
  menu,
  locale,
  copy,
  ordering,
}: {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
}) {
  if (menu.featured.length === 0) {
    return null;
  }

  const style = menu.appearance.featuredStyle;
  return (
    <section style={{ paddingBlock: "var(--menu-space)" }}>
      <div className="text-center @xl:text-start">
        <h2 className="font-semibold" style={{ fontSize: "var(--menu-heading)" }}>
          {copy.featured}
        </h2>
      </div>
      <ul className={featuredListClass(style, "stacked")}>
        {menu.featured.map((product) => (
          <li key={product.id} data-analytics-product={product.id} className={featuredItemClass(style)}>
            <CleanLightDishCard
              product={product}
              menu={menu}
              locale={locale}
              copy={copy}
              ordering={ordering}
              featured
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CleanLightProducts({
  products,
  menu,
  locale,
  copy,
  ordering,
}: {
  products: PublicProduct[];
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
}) {
  const layout = menu.appearance.cardLayout;
  const gridClass =
    products.length === 1
      ? "grid grid-cols-1"
      : "grid grid-cols-2 gap-x-3 gap-y-8 @2xl:grid-cols-3 @5xl:grid-cols-4 @7xl:grid-cols-5";

  if (layout === "horizontal") {
    return (
      <ul className="flex flex-col gap-3 @3xl:grid @3xl:grid-cols-2 @7xl:grid-cols-3">
        {products.map((product) => (
          <li key={product.id} data-analytics-product={product.id}>
            <CleanLightDishCard
              product={product}
              menu={menu}
              locale={locale}
              copy={copy}
              ordering={ordering}
              layout="horizontal"
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={gridClass}>
      {products.map((product) => (
        <li key={product.id} data-analytics-product={product.id} className="min-w-0">
          <CleanLightDishCard
            product={product}
            menu={menu}
            locale={locale}
            copy={copy}
            ordering={ordering}
            layout={layout}
          />
        </li>
      ))}
    </ul>
  );
}

function CleanLightDishCard({
  product,
  menu,
  locale,
  copy,
  ordering,
  layout = "stacked",
  featured = false,
}: {
  product: PublicProduct;
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
  layout?: PublicMenu["appearance"]["cardLayout"];
  featured?: boolean;
}) {
  const photo = product.imageUrls[0] ?? null;
  const points = productLoyaltyPoints(menu.ordering, product);
  const description = productDescription(locale, product);
  const shape = featured || layout === "stacked" || menu.appearance.imageRatio === "square"
    ? "aspect-square rounded-full"
    : imageShapeClass(menu.appearance.imageRatio);
  const overlay = layout === "overlay" && !featured;

  if (layout === "horizontal" && !featured) {
    return (
      <OrderableGlass product={product} locale={locale} ordering={ordering} className={`flex items-center gap-3 rounded-[var(--menu-radius)] p-3 ${glass}`}>
        <div className="relative w-20 shrink-0 @xl:w-24">
          <div className={`relative overflow-hidden ${shape}`}>
            <ProductPhoto src={photo} alt="" className="size-full object-cover" />
            <ProductPointsTag points={points} label={copy.productPointsTag} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h3 dir="auto" className="font-semibold leading-snug" style={{ fontSize: "var(--menu-dish)" }}>
            {productName(locale, product)}
          </h3>
          {description ? (
            <p dir="auto" className="mt-1 line-clamp-2 text-xs leading-5 opacity-70">
              {description}
            </p>
          ) : null}
          <div className="mt-2 flex items-center justify-between gap-2">
            <PricePair
              product={product}
              copy={copy}
              locale={locale}
              currency={menu.currency}
              className="text-sm font-semibold text-[var(--menu-primary)]"
              compareClassName="me-2 text-xs line-through opacity-50"
            />
            <ProductAddButton
              product={product}
              locale={locale}
              ordering={ordering}
              className="relative bottom-auto end-auto"
            />
          </div>
        </div>
      </OrderableGlass>
    );
  }

  if (overlay) {
    return (
      <OrderableGlass product={product} locale={locale} ordering={ordering} className={`flex h-full flex-col overflow-hidden rounded-[var(--menu-radius)] ${glass}`}>
        <div className="relative">
          <ProductPhoto src={photo} alt="" className={`${imageShapeClass(menu.appearance.imageRatio)} w-full object-cover`} />
          <ProductPointsTag points={points} label={copy.productPointsTag} />
          <ProductAddButton product={product} locale={locale} ordering={ordering} className="absolute top-2 start-2" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3 pb-3 pt-10 text-white">
            <h3 dir="auto" className="line-clamp-2 font-semibold" style={{ fontSize: "var(--menu-dish)" }}>
              {productName(locale, product)}
            </h3>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          {description ? <p dir="auto" className="line-clamp-2 text-xs leading-5 opacity-70">{description}</p> : null}
          <PricePair
            product={product}
            copy={copy}
            locale={locale}
            currency={menu.currency}
            className="mt-auto text-sm font-semibold text-[var(--menu-primary)]"
            compareClassName="me-2 text-xs line-through opacity-50"
          />
        </div>
      </OrderableGlass>
    );
  }

  return (
    <div className="relative flex h-full flex-col pt-10">
      <div className={`relative z-[1] mx-auto w-[78%] max-w-[10.5rem] overflow-hidden shadow-[0_12px_28px_rgba(80,40,10,0.18)] ring-4 ring-white/55 ${shape}`}>
        <ProductPhoto src={photo} alt="" className="size-full object-cover" />
        <ProductPointsTag points={points} label={copy.productPointsTag} />
      </div>
      <OrderableGlass
        product={product}
        locale={locale}
        ordering={ordering}
        className={`-mt-8 flex flex-1 flex-col items-center rounded-[var(--menu-radius)] px-3 pb-3 pt-12 text-center ${glass}`}
      >
        {product.bestSellerRank ? (
          <p className="text-[10px] font-bold tracking-wide text-amber-700">
            {copy.bestSeller.replace("{rank}", String(product.bestSellerRank))}
          </p>
        ) : null}
        <h3 dir="auto" className="mt-1 line-clamp-2 font-semibold leading-snug" style={{ fontSize: "var(--menu-dish)" }}>
          {productName(locale, product)}
        </h3>
        {description ? (
          <p dir="auto" className="mt-1 line-clamp-2 text-[11px] leading-4 opacity-70">
            {description}
          </p>
        ) : null}
        {product.unavailable ? <p className="mt-1 text-xs font-medium">{copy.soldOut}</p> : null}
        <div className="relative mt-auto flex w-full items-center justify-center pt-3">
          <PricePair
            product={product}
            copy={copy}
            locale={locale}
            currency={menu.currency}
            stacked
            className="text-center text-sm font-semibold text-[var(--menu-primary)]"
            compareClassName="text-[11px] line-through opacity-50"
          />
          <ProductAddButton
            product={product}
            locale={locale}
            ordering={ordering}
            className="absolute end-0 bottom-0"
          />
        </div>
      </OrderableGlass>
    </div>
  );
}

function OrderableGlass({
  product,
  locale,
  ordering,
  className,
  children,
}: {
  product: PublicProduct;
  locale: Locale;
  ordering?: MenuProductsOrdering;
  className: string;
  children: ReactNode;
}) {
  if (!ordering || product.unavailable) {
    return <div className={`${className}${product.unavailable && ordering ? " opacity-70" : ""}`}>{children}</div>;
  }

  const open = () => ordering.onOpen(product);
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={productName(locale, product)}
      onClick={open}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      }}
      className={`${className} cursor-pointer transition active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]`}
    >
      {children}
    </div>
  );
}
