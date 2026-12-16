"use client";

import { useState } from "react";

import { productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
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
  brandRatingSubtitle,
  heroSource,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { useMenuOrdering } from "./use-menu-ordering";

export function FreshGreenMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <div data-public-menu="" className="@container min-h-dvh" style={themeStyle(menu.appearance, "light")}>
        <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-[#f6f3ea] focus:px-4 focus:py-2">
          {copy.skipToMenu}
        </a>
        <header className="relative overflow-hidden">
          <div className="pointer-events-none absolute -end-8 top-0 h-40 w-40 rounded-full bg-[var(--menu-secondary)]/20 blur-2xl" />
          <div className="pointer-events-none absolute start-0 top-24 h-24 w-24 rounded-full bg-[var(--menu-primary)]/10 blur-xl" />
          <div className="relative flex items-center justify-between gap-3 px-4 py-3 @xl:px-6">
            <MenuSearchButton
              label={copy.searchLabel}
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/20 text-[var(--menu-primary)]"
            />
            <BrandMark
              menu={menu}
              className="flex min-w-0 items-center gap-2 text-[var(--menu-primary)]"
              imageClassName="size-10 rounded-full object-cover"
              subtitle={brandRatingSubtitle(menu, locale)}
            />
            <MenuChromeTools
              menu={menu}
              locale={locale}
              copy={copy}
              language={language}
              languageClassName="rounded-full bg-[var(--menu-primary)]/10 px-3 py-1 text-xs text-[var(--menu-primary)]"
              infoButtonClassName="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/20 text-[var(--menu-primary)]"
            />
          </div>
          <div
            className="relative mx-4 grid items-center gap-4 overflow-hidden bg-[#e7f0e4] p-5 @xl:mx-6 @xl:grid-cols-[minmax(0,1fr)_minmax(14rem,46%)] @xl:p-8"
            style={{ borderRadius: "var(--menu-radius)" }}
          >
            <div>
              <h1
                dir="auto"
                className="font-semibold leading-tight text-[var(--menu-primary)]"
                style={{ fontSize: "var(--menu-title)" }}
              >
                {menu.name}
              </h1>
              {menu.description ? (
                <p dir="auto" className="mt-3 max-w-md text-sm leading-6 text-[var(--menu-text)]/75">
                  {menu.description}
                </p>
              ) : null}
              <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
              {menu.ads.length > 0 ? <MenuAdsBanner ads={menu.ads} label={copy.ads} /> : null}
              <MenuPromoOffers menu={menu} locale={locale} copy={copy} />
            </div>
            <ProductPhoto src={hero} alt="" priority className="aspect-square w-full rounded-[1.6rem]" />
          </div>
        </header>
        <CategoryScroller
          categories={ordering.navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className="sticky top-0 z-10 bg-[var(--menu-bg)]/95 backdrop-blur"
          itemClassName={(active) => (active ? "text-white" : "bg-white text-[var(--menu-primary)]")}
        />
        <main id="menu-content" className={`mx-auto w-full max-w-6xl ${ordering.bottomPad}`}>
          <MenuStatus menu={menu} copy={copy} query="" />
          <FeaturedDishes
            menu={menu}
            locale={locale}
            copy={copy}
            cardClassName="bg-white shadow-[0_8px_24px_rgba(40,70,40,0.06)]"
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
              <h2 dir="auto" className="mb-4 flex items-center gap-2 text-lg font-semibold text-[var(--menu-primary)]">
                <CategoryMark category={category} />
                {productName(locale, category)}
              </h2>
              <MenuProducts
                products={category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                cardClassName="bg-white shadow-[0_8px_24px_rgba(40,70,40,0.06)]"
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
