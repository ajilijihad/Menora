"use client";

import { useState } from "react";

import { productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuBookButton, MenuShareButton, MenuTrackingChip } from "./menu-header-actions";
import { MenuMobileBurger } from "./menu-mobile-tools";
import { MenuSearchButton, MenuThemeSearchOverlay } from "./menu-search-overlay";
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
  menuDesktopSideShell,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { useMenuOrdering } from "./use-menu-ordering";

const paper = {
  backgroundImage:
    "radial-gradient(circle at 12% 8%, rgba(140,90,40,0.08), transparent 28%), repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(90,50,20,0.035) 4px)",
};

export function TraditionalBeigeMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy, onRequestReserve } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <div
        data-public-menu=""
        className="@container min-h-dvh px-2 py-3 @3xl:px-0 @3xl:py-0"
        style={{ backgroundColor: "#e6d0ae", colorScheme: "light" }}
      >
        <div
          className="w-full border-8 border-[#6b3e26] shadow-[0_0_0_6px_#e6d0ae,0_0_0_8px_#a56b45] @3xl:border-0 @3xl:shadow-none"
          style={{ ...themeStyle(menu.appearance, "light"), ...paper }}
        >
          <a
            href="#menu-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-[#f4e7d2] focus:px-4 focus:py-2"
          >
            {copy.skipToMenu}
          </a>
          <div className="sticky top-0 z-20 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-3 py-2.5 @xl:hidden">
              <BrandMark
                menu={menu}
                className="flex min-w-0 flex-1 items-center gap-2.5"
                imageClassName="size-11 shrink-0 rounded-full object-cover"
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
                  className="inline-flex h-10 items-center rounded-full border border-[#6b3e26]/30 px-3 text-xs font-semibold"
                />
                <MenuShareButton
                  menu={menu}
                  locale={locale}
                  className="grid size-10 place-items-center rounded-full border border-[#6b3e26]/30"
                />
                <MenuMobileBurger
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  language={language}
                  onSearch={() => setSearchOpen(true)}
                  buttonClassName="grid size-10 place-items-center rounded-full border border-[#6b3e26]/30"
                  menuClassName="absolute end-0 top-[calc(100%+0.4rem)] z-40 min-w-44 overflow-hidden rounded-2xl border border-[#6b3e26]/25 bg-[#f4e7d2] py-1 shadow-[0_12px_40px_rgba(80,40,10,0.18)]"
                  itemClassName="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm text-[#3b2415]"
                />
              </div>
            </div>
            <div className={`hidden items-center justify-between gap-3 py-3 @xl:flex ${menuDesktopSideShell}`}>
              <MenuSearchButton
                label={copy.searchLabel}
                onClick={() => setSearchOpen(true)}
                className="grid size-10 place-items-center rounded-full border border-[#6b3e26]/30"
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
                <MenuBookButton
                  menu={menu}
                  ordersCopy={ordersCopy}
                  onRequestReserve={onRequestReserve}
                  className="inline-flex h-10 items-center rounded-full border border-[#6b3e26]/30 px-3 text-xs font-semibold"
                />
                <MenuShareButton
                  menu={menu}
                  locale={locale}
                  className="grid size-10 place-items-center rounded-full border border-[#6b3e26]/30"
                />
                <MenuChromeTools
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  language={language}
                  languageClassName="rounded-full border border-[#6b3e26]/30 px-3 py-1 text-xs"
                  infoButtonClassName="grid size-10 place-items-center rounded-full border border-[#6b3e26]/30"
                />
              </div>
            </div>
          </div>
          <header className={menuDesktopSideShell}>
            <div
              className="relative mx-3 overflow-hidden border border-[#8a5a32]/40 @xl:mx-0"
              style={{ borderRadius: "var(--menu-radius)" }}
            >
              <ProductPhoto src={hero} alt="" priority className="aspect-[16/10] max-h-56 w-full @xl:max-h-72 @5xl:max-h-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3b2415]/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#f4e7d2]">
                <h1 dir="auto" className="font-serif" style={{ fontSize: "var(--menu-title)" }}>
                  {menu.name}
                </h1>
                {menu.description ? (
                  <p dir="auto" className="mt-1 max-w-md text-sm">
                    {menu.description}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mx-3 mt-3 @xl:mx-0">
              <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
            </div>
            {menu.ads.length > 0 ? (
              <div className="mx-3 mt-3 @xl:mx-0">
                <MenuAdsBanner ads={menu.ads} label={copy.ads} />
              </div>
            ) : null}
            <div className="mx-3 mt-3 @xl:mx-0">
              <MenuPromoOffers menu={menu} locale={locale} copy={copy} />
            </div>
          </header>
          <CategoryScroller
            categories={ordering.navCategories}
            locale={locale}
            copy={copy}
            navStyle={menu.appearance.navStyle}
            className={`sticky top-[calc(4.15rem+env(safe-area-inset-top))] z-10 bg-[var(--menu-bg)]/95 @xl:top-[calc(4.25rem+env(safe-area-inset-top))] ${menuDesktopSideShell}`}
            listClassName="@xl:px-0"
            itemClassName={(active) => (active ? "text-[#f4e7d2]" : "bg-[var(--menu-card)] text-[#3b2415]")}
          />
          <main id="menu-content" className={`${menuDesktopSideShell} ${ordering.bottomPad}`}>
            <MenuStatus menu={menu} copy={copy} query="" />
            <FeaturedDishes
              menu={menu}
              locale={locale}
              copy={copy}
              cardClassName="border-b border-[#6b3e26]/20 bg-[var(--menu-card)]"
              priceClassName="mt-1 text-sm font-semibold text-[#6b3e26]"
              ordering={ordering.productOrdering}
              sectionClassName="px-3 @xl:px-0"
            />
            {ordering.navCategories.map((category) => (
              <section
                key={category.id}
                id={`category-${category.id}`}
                className="scroll-mt-20 px-3 @xl:px-0"
                style={{ paddingBlock: "var(--menu-space)" }}
              >
                <h2 dir="auto" className="mb-2 flex items-center gap-3 font-serif text-lg">
                  <span className="h-px flex-1 bg-[#6b3e26]/30" />
                  <CategoryMark category={category} />
                  {productName(locale, category)}
                  <span className="h-px flex-1 bg-[#6b3e26]/30" />
                </h2>
                <MenuProducts
                  products={category.products}
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  cardClassName="border-b border-[#6b3e26]/20 bg-[var(--menu-card)]"
                  priceClassName="mt-1 text-sm font-semibold text-[#6b3e26]"
                  ordering={ordering.productOrdering}
                />
              </section>
            ))}
          </main>
        </div>
      </div>
      <MenuOrderingChrome props={props} ordering={ordering} scheme="light" />
      <MenuThemeSearchOverlay
        open={searchOpen}
        onCloseSearch={() => setSearchOpen(false)}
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
