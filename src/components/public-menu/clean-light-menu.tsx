"use client";

import { useState } from "react";

import { productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuBookButton, MenuTrackingChip } from "./menu-header-actions";
import { MenuSearchButton, MenuSearchOverlay } from "./menu-search-overlay";
import {
  BrandMark,
  CategoryMark,
  CategoryScroller,
  FeaturedDishes,
  MenuChromeTools,
  MenuProducts,
  MenuStatus,
  ProductPhoto,
  scrollToMenuCategory,
  brandRatingSubtitle,
  heroSource,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { useMenuOrdering } from "./use-menu-ordering";

export function CleanLightMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy, onRequestReserve } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <div data-public-menu="" className="@container min-h-dvh" style={themeStyle(menu.appearance, "light")}>
        <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-white focus:px-4 focus:py-2">
          {copy.skipToMenu}
        </a>
        <header>
          <div className="flex items-center justify-between gap-3 px-4 py-3 @xl:px-6">
            <MenuSearchButton
              label={copy.searchLabel}
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full border border-black/10"
            />
            <BrandMark
              menu={menu}
              className="flex min-w-0 items-center gap-2"
              imageClassName="size-10 rounded-full object-cover"
              subtitle={brandRatingSubtitle(menu, locale)}
            />
            <div className="flex shrink-0 items-center gap-1.5">
              <MenuTrackingChip
                ordersCopy={ordersCopy}
                show={ordering.showTrackingChip}
                count={ordering.trackingCount}
                onShow={() => ordering.setTrackingCollapsed(false)}
              />
              <MenuBookButton menu={menu} ordersCopy={ordersCopy} onRequestReserve={onRequestReserve} />
              <MenuChromeTools
                menu={menu}
                locale={locale}
                copy={copy}
                language={language}
                languageClassName="rounded-full border border-black/10 px-3 py-1 text-xs"
                infoButtonClassName="grid size-10 place-items-center rounded-full border border-black/10"
              />
            </div>
          </div>
          <div
            className="relative mx-4 overflow-hidden bg-orange-50 @xl:mx-6"
            style={{ borderRadius: "var(--menu-radius)" }}
          >
            <div className="grid items-center gap-4 p-5 @xl:grid-cols-[minmax(0,1fr)_minmax(12rem,42%)] @xl:p-8">
              <div>
                <h1 dir="auto" className="font-semibold leading-tight" style={{ fontSize: "var(--menu-title)" }}>
                  {menu.name}
                </h1>
                {menu.description ? (
                  <p dir="auto" className="mt-3 max-w-md text-sm leading-6 opacity-70">
                    {menu.description}
                  </p>
                ) : null}
                <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
                {menu.ads.length > 0 ? <MenuAdsBanner ads={menu.ads} label={copy.ads} /> : null}
                <MenuPromoOffers menu={menu} locale={locale} copy={copy} />
              </div>
              <ProductPhoto src={hero} alt="" priority className="aspect-[4/3] max-h-64 w-full rounded-[1.4rem] @xl:max-h-80" />
            </div>
          </div>
        </header>
        <CategoryScroller
          categories={ordering.navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className="sticky top-0 z-10 bg-[var(--menu-bg)]/95 backdrop-blur"
          itemClassName={(active) => (active ? "text-white" : "bg-white text-[var(--menu-text)] shadow-sm")}
        />
        <main id="menu-content" className={`w-full ${ordering.bottomPad}`}>
          <MenuStatus menu={menu} copy={copy} query="" />
          <FeaturedDishes
            menu={menu}
            locale={locale}
            copy={copy}
            cardClassName="bg-white shadow-[0_10px_30px_rgba(80,40,10,0.08)]"
            priceClassName="mt-2 text-sm font-semibold text-[var(--menu-primary)]"
            ordering={ordering.productOrdering}
          />
          {ordering.navCategories.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-24 px-4 @xl:px-6"
              style={{ paddingBlock: "var(--menu-space)" }}
            >
              <div className="mb-4 flex items-end justify-between">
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
              <MenuProducts
                products={category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                cardClassName="bg-white shadow-[0_10px_30px_rgba(80,40,10,0.08)]"
                priceClassName="mt-2 text-sm font-semibold text-[var(--menu-primary)]"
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
