"use client";

import {
  ClipboardList,
  Share2,
  Tag,
} from "lucide-react";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { MenuRatingSummary } from "@/components/reviews/menu-rating-summary";
import { PROMO_CATEGORY_ID } from "@/lib/menus/promo-offers";

import { productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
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
  businessTypeLabel,
  heroSource,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { MenuSearchButton, MenuSearchOverlay } from "./menu-search-overlay";
import { useMenuOrdering } from "./use-menu-ordering";

export function ModernDarkMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy } = props;
  const ordering = useMenuOrdering(props);
  const {
    ui,
    promoSection,
    navCategories,
    showCustomerNav,
    showTrackingChip,
    trackingCount,
    setTrackingCollapsed,
    bottomPad,
  } = ordering;
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const typeLabel = businessTypeLabel(menu.businessType, locale);

  useEffect(() => {
    if (!shareNote) {
      return;
    }
    const timer = window.setTimeout(() => setShareNote(null), 1800);
    return () => window.clearTimeout(timer);
  }, [shareNote]);

  async function shareMenu() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: menu.name,
          text: menu.description ?? menu.name,
          url,
        });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareNote(ui.shared);
        return;
      }
      setShareNote(ui.shareFailed);
    } catch {
      setShareNote(ui.shareFailed);
    }
  }

  return (
    <div
      data-public-menu=""
      className="@container min-h-dvh bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={themeStyle(menu.appearance, "light")}
    >
      <a
        href="#menu-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:bg-[var(--menu-bg)] focus:px-4 focus:py-2"
      >
        {copy.skipToMenu}
      </a>

      <div className="min-h-dvh w-full">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 py-2.5 @md:px-4 @3xl:px-8">
            <p
              dir="auto"
              className="min-w-0 flex-1 truncate font-bold tracking-tight"
              style={{ fontSize: "var(--menu-dish)" }}
            >
              {menu.name}
            </p>
            <div className="flex shrink-0 items-center gap-0.5">
              {showTrackingChip && ordersCopy ? (
                <button
                  type="button"
                  aria-label={ordersCopy.trackShowBar}
                  onClick={() => setTrackingCollapsed(false)}
                  className="relative grid size-10 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
                >
                  <ClipboardList className="size-4" aria-hidden="true" />
                  <span className="absolute -end-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold leading-4 text-[var(--menu-on-primary)] tabular-nums">
                    {trackingCount}
                  </span>
                </button>
              ) : null}
              <IconButton label={ui.share} onClick={shareMenu}>
                <Share2 className="size-4" />
              </IconButton>
              <MenuSearchButton
                label={copy.searchLabel}
                onClick={() => setSearchOpen(true)}
                className="grid size-10 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
              />
            </div>
          </div>
        </header>

        {hero ? (
          <div className="relative aspect-[16/10] max-h-56 w-full overflow-hidden bg-black/5 @xl:aspect-[21/8] @xl:max-h-72 @5xl:aspect-[21/6] @5xl:max-h-80">
            <ProductPhoto
              src={hero}
              alt=""
              priority
              className="absolute inset-0 h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
          </div>
        ) : null}

        <section
          className={`relative z-10 bg-[var(--menu-bg)] px-4 ${hero ? "-mt-5 rounded-t-3xl pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]" : "pt-3"} @md:px-5 @3xl:px-8`}
        >
          <div className="flex items-start gap-3">
            <BrandMark
              menu={menu}
              className="flex min-w-0 flex-1 items-center gap-3"
              imageClassName="size-12 shrink-0 rounded-xl object-cover ring-1 ring-black/5"
              subtitle={
                menu.rating ? (
                  <MenuRatingSummary
                    locale={locale}
                    slug={menu.slug}
                    typeLabel={typeLabel}
                    rating={menu.rating}
                    className="mt-0.5"
                  />
                ) : typeLabel ? (
                  <p className="mt-0.5 text-[12px] text-[#8a8a8a]">{typeLabel}</p>
                ) : null
              }
            />
            <MenuChromeTools
              menu={menu}
              locale={locale}
              copy={copy}
              language={language}
              languageClassName="rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-medium"
              infoButtonClassName="grid size-10 place-items-center rounded-full border border-black/10"
            />
          </div>
          <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />

          {menu.ads.length > 0 ? (
            <MenuAdsBanner ads={menu.ads} label={copy.ads} />
          ) : null}
          <MenuPromoOffers
            menu={menu}
            locale={locale}
            copy={copy}
            onViewPromos={() => {
              scrollToMenuCategory(PROMO_CATEGORY_ID);
            }}
          />
        </section>

        <CategoryScroller
          categories={navCategories}
          locale={locale}
          copy={copy}
          navStyle={menu.appearance.navStyle}
          className="sticky top-[calc(2.75rem+env(safe-area-inset-top))] z-20 border-b border-black/5 bg-[var(--menu-bg)]/95 backdrop-blur-md"
          itemClassName={(active) => (active ? "text-[var(--menu-primary)]" : "bg-black/[0.04] text-[var(--menu-text)]")}
        />

        <main id="menu-content" className={bottomPad}>
          <MenuStatus menu={menu} copy={copy} query="" />
          <FeaturedDishes
            menu={menu}
            locale={locale}
            copy={copy}
            cardClassName="bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
            priceClassName="mt-2 font-semibold text-[var(--menu-primary)]"
            ordering={ordering.productOrdering}
          />

          {promoSection ? (
            <section
              id={`category-${promoSection.id}`}
              className="scroll-mt-28 px-4 @md:px-5 @3xl:px-8"
              style={{ paddingBlock: "var(--menu-space)" }}
            >
              <h2 dir="auto" className="mb-3 flex items-center gap-2 font-bold tracking-tight" style={{ fontSize: "var(--menu-heading)" }}>
                <Tag className="size-4 text-orange-600" aria-hidden="true" />
                {productName(locale, promoSection)}
              </h2>
              <MenuProducts
                products={promoSection.products}
                menu={menu}
                locale={locale}
                copy={copy}
                cardClassName="bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
                priceClassName="mt-2 font-semibold text-[var(--menu-primary)]"
                ordering={ordering.productOrdering}
              />
            </section>
          ) : null}

          {menu.categories.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-28 px-4 @md:px-5 @3xl:px-8"
              style={{ paddingBlock: "var(--menu-space)" }}
            >
              <h2 dir="auto" className="mb-3 flex items-center gap-2 font-bold tracking-tight" style={{ fontSize: "var(--menu-heading)" }}>
                <CategoryMark category={category} />
                {productName(locale, category)}
              </h2>
              <MenuProducts
                products={category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                cardClassName="bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
                priceClassName="mt-2 font-semibold text-[var(--menu-primary)]"
                ordering={ordering.productOrdering}
              />
            </section>
          ))}
        </main>
      </div>

      <MenuOrderingChrome props={props} ordering={ordering} />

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

      {shareNote ? (
        <p
          role="status"
          className={`fixed inset-x-0 z-50 mx-auto w-fit rounded-full bg-black/80 px-3 py-1.5 text-xs text-white ${
            showCustomerNav
              ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))]"
              : "bottom-[calc(5rem+env(safe-area-inset-bottom))]"
          }`}
        >
          {shareNote}
        </p>
      ) : null}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
    >
      {children}
    </button>
  );
}
