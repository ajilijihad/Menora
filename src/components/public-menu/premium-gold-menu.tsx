"use client";

import { useState } from "react";

import { productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuBookButton, MenuShareButton, MenuTrackingChip } from "./menu-header-actions";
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
          <div className="flex items-center justify-between gap-3 px-4 py-3 @xl:px-6">
            <MenuSearchButton
              label={copy.searchLabel}
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/40 text-[var(--menu-primary)]"
            />
            <BrandMark
              menu={menu}
              className="flex min-w-0 items-center gap-2 text-[var(--menu-primary)]"
              imageClassName="size-9 rounded-full object-cover ring-1 ring-[var(--menu-primary)]"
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
        <header>
          <div
            className="relative mx-4 min-h-80 overflow-hidden border border-[var(--menu-primary)]/30 @xl:mx-6 @xl:min-h-[28rem]"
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
                <p dir="auto" className="mx-auto mt-3 max-w-lg text-sm text-white/80">
                  {menu.description}
                </p>
              ) : null}
            </div>
          </div>
          <div className="mx-4 mt-3 @xl:mx-6">
            <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
          </div>
          {menu.ads.length > 0 ? (
            <div className="mx-4 mt-4 @xl:mx-6">
              <MenuAdsBanner ads={menu.ads} label={copy.ads} />
            </div>
          ) : null}
          <div className="mx-4 mt-3 @xl:mx-6">
            <MenuPromoOffers menu={menu} locale={locale} copy={copy} />
          </div>
        </header>
        <CategoryScroller
          categories={ordering.navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-10 bg-[var(--menu-bg)]/95 backdrop-blur"
          itemClassName={(active) =>
            active ? "text-black" : "border border-white/15 text-[var(--menu-secondary)]"
          }
        />
        <main id="menu-content" className={`w-full ${ordering.bottomPad}`}>
          <MenuStatus menu={menu} copy={copy} query="" />
          <FeaturedDishes
            menu={menu}
            locale={locale}
            copy={copy}
            cardClassName="border border-[var(--menu-primary)]/25 bg-white/[0.03]"
            priceClassName="mt-2 text-sm text-[var(--menu-primary)]"
            ordering={ordering.productOrdering}
          />
          {ordering.navCategories.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-24 px-4 @xl:px-6"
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
              <MenuProducts
                products={category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                cardClassName="border border-[var(--menu-primary)]/20"
                priceClassName="mt-2 text-sm text-[var(--menu-primary)]"
                ordering={ordering.productOrdering}
              />
            </section>
          ))}
        </main>
      </div>
      <MenuOrderingChrome props={props} ordering={ordering} scheme="dark" />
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
        scheme="dark"
      />
    </>
  );
}
