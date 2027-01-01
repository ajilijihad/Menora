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
  MenuChromeTools,
  MenuStatus,
  ProductPhoto,
  brandRatingSubtitle,
  heroSource,
  menuDesktopSideShell,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { PremiumGoldProducts } from "./premium-gold-products";
import { useMenuOrdering } from "./use-menu-ordering";

export function PremiumGoldMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy, onRequestReserve } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <div data-public-menu="" className="@container min-h-dvh" style={themeStyle(menu.appearance, "dark")}>
        <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-black focus:px-4 focus:py-2">
          {copy.skipToMenu}
        </a>
        <div className="sticky top-0 z-20 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 @xl:hidden">
            <BrandMark
              menu={menu}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-[var(--menu-primary)]"
              imageClassName="size-11 shrink-0 rounded-full object-cover ring-1 ring-[var(--menu-primary)]"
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
                className="inline-flex h-10 items-center rounded-full border border-[var(--menu-primary)]/40 px-3 text-xs font-semibold text-[var(--menu-primary)]"
              />
              <MenuShareButton
                menu={menu}
                locale={locale}
                className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
              />
              <MenuMobileBurger
                menu={menu}
                locale={locale}
                copy={copy}
                language={language}
                onSearch={() => setSearchOpen(true)}
                buttonClassName="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
                menuClassName="absolute end-0 top-[calc(100%+0.4rem)] z-40 min-w-44 overflow-hidden rounded-2xl border border-[var(--menu-primary)]/40 bg-[var(--menu-card)] py-1 shadow-[0_12px_40px_color-mix(in_srgb,var(--menu-bg)_70%,black)]"
                itemClassName="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm text-[var(--menu-secondary)]"
              />
            </div>
          </div>
          <div className={`hidden items-center justify-between gap-3 py-3 @xl:flex ${menuDesktopSideShell}`}>
            <MenuSearchButton
              label={copy.searchLabel}
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
            />
            <BrandMark
              menu={menu}
              className="flex min-w-0 items-center gap-2 text-[var(--menu-primary)]"
              imageClassName="size-10 rounded-full object-cover ring-1 ring-[var(--menu-primary)]"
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
                className="inline-flex h-10 items-center rounded-full border border-[var(--menu-primary)]/40 px-3 text-xs font-semibold text-[var(--menu-primary)]"
              />
              <MenuShareButton
                menu={menu}
                locale={locale}
                className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
              />
              <MenuChromeTools
                menu={menu}
                locale={locale}
                copy={copy}
                language={language}
                languageClassName="rounded-full border border-[var(--menu-primary)]/40 px-3 py-1 text-xs text-[var(--menu-primary)]"
                infoButtonClassName="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
              />
            </div>
          </div>
        </div>
        <header className={menuDesktopSideShell}>
          <div
            className="relative mx-4 min-h-80 overflow-hidden border border-[var(--menu-primary)]/30 @xl:mx-0 @xl:min-h-[28rem]"
            style={{ borderRadius: "var(--menu-radius)" }}
          >
            <ProductPhoto src={hero} alt="" priority className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-center @xl:p-10">
              <p className="text-xs tracking-[0.35em] text-[var(--menu-primary)]">◆</p>
              <h1 dir="auto" className="mt-2 font-serif text-[var(--menu-secondary)]" style={{ fontSize: "var(--menu-title)" }}>
                {menu.name}
              </h1>
              {menu.description ? (
                <p dir="auto" className="mx-auto mt-3 max-w-lg text-sm text-[var(--menu-text)]/80">
                  {menu.description}
                </p>
              ) : null}
            </div>
          </div>
          <div className="mx-4 mt-3 @xl:mx-0">
            <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
          </div>
          {menu.ads.length > 0 ? (
            <div className="mx-4 mt-4 @xl:mx-0">
              <MenuAdsBanner ads={menu.ads} label={copy.ads} />
            </div>
          ) : null}
          <div className="mx-4 mt-3 @xl:mx-0">
            <MenuPromoOffers menu={menu} locale={locale} copy={copy} />
          </div>
        </header>
        <CategoryScroller
          categories={ordering.navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className={`sticky top-[calc(4.15rem+env(safe-area-inset-top))] z-10 bg-[var(--menu-bg)]/95 backdrop-blur @xl:top-[calc(4.25rem+env(safe-area-inset-top))] ${menuDesktopSideShell}`}
          listClassName="@xl:px-0"
          itemClassName={() =>
            "border border-[color-mix(in_srgb,var(--menu-primary)_22%,transparent)] bg-[var(--menu-card)] text-[var(--menu-secondary)]"
          }
          activeItemClassName="text-[var(--menu-secondary)]"
          activeItemStyle={{
            backgroundColor: "color-mix(in srgb, var(--menu-primary) 26%, var(--menu-card))",
            color: "var(--menu-secondary)",
          }}
        />
        <main id="menu-content" className={`w-full ${menuDesktopSideShell} ${ordering.bottomPad}`}>
          <MenuStatus menu={menu} copy={copy} query="" />
          {menu.featured.length > 0 ? (
            <section className="px-4 @xl:px-0" style={{ paddingBlock: "var(--menu-space)" }}>
              <h2 className="mb-4 text-center font-serif text-[var(--menu-secondary)]" style={{ fontSize: "var(--menu-heading)" }}>
                {copy.featured}
              </h2>
              <PremiumGoldProducts
                products={menu.featured}
                menu={menu}
                locale={locale}
                copy={copy}
                ordering={ordering.productOrdering}
                featured
              />
            </section>
          ) : null}
          {ordering.navCategories.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-24 px-4 @xl:px-0"
              style={{ paddingBlock: "var(--menu-space)" }}
            >
              <div className="mb-4 h-px bg-gradient-to-r from-transparent via-[var(--menu-primary)] to-transparent" />
              <h2
                dir="auto"
                className="mb-4 flex items-center justify-center gap-2 text-center font-serif text-xl text-[var(--menu-secondary)]"
              >
                <CategoryMark category={category} />
                {productName(locale, category)}
              </h2>
              <PremiumGoldProducts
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
      <MenuOrderingChrome props={props} ordering={ordering} scheme="dark" />
      <MenuThemeSearchOverlay
        open={searchOpen}
        onCloseSearch={() => setSearchOpen(false)}
        menu={menu}
        locale={locale}
        copy={copy}
        query={query}
        onQueryChange={onQueryChange}
        ordering={ordering.productOrdering}
        scheme="dark"
      />
    </>
  );
}
