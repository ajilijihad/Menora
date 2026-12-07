"use client";

import {
  ClipboardList,
  Plus,
  Search,
  Share2,
  Tag,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { MenuRatingSummary } from "@/components/reviews/menu-rating-summary";
import { formatMoney } from "@/lib/i18n/format";
import type { PublicCategory, PublicProduct } from "@/lib/menus/public-menu";
import { PROMO_CATEGORY_ID } from "@/lib/menus/promo-offers";

import {
  productDescription,
  productName,
} from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import {
  BrandMark,
  CategoryMark,
  MenuChromeTools,
  MenuStatus,
  ProductPhoto,
  ProductPointsTag,
  businessTypeLabel,
  heroSource,
  productLoyaltyPoints,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { useMenuOrdering } from "./use-menu-ordering";

export function ModernDarkMenu(props: ThemeProps) {
  const { menu, locale, copy, query, search, language, ordersCopy } = props;
  const ordering = useMenuOrdering(props);
  const {
    ui,
    canOrder,
    quantityByProduct,
    promoSection,
    navCategories,
    showCustomerNav,
    showTrackingChip,
    trackingCount,
    setTrackingCollapsed,
    bottomPad,
    openDetails,
    quickAdd,
  } = ordering;
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);

  const activeCategory = navCategories.some(
    (category) => category.id === pickedCategory,
  )
    ? pickedCategory!
    : (navCategories[0]?.id ?? "");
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
      className="min-h-dvh bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={themeStyle(menu.appearance, "light")}
    >
      <a
        href="#menu-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:bg-[var(--menu-bg)] focus:px-4 focus:py-2"
      >
        {copy.skipToMenu}
      </a>

      <div className="mx-auto min-h-dvh w-full max-w-lg">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
            <p
              dir="auto"
              className="min-w-0 flex-1 truncate text-[15px] font-bold tracking-tight"
            >
              {menu.name}
            </p>
            <div className="flex shrink-0 items-center gap-0.5">
              {showTrackingChip && ordersCopy ? (
                <button
                  type="button"
                  aria-label={ordersCopy.trackShowBar}
                  onClick={() => setTrackingCollapsed(false)}
                  className="relative grid size-9 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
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
              <IconButton label={ui.search} onClick={() => setSearchOpen(true)}>
                <Search className="size-4" />
              </IconButton>
            </div>
          </div>
        </header>

        {hero ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5 sm:aspect-[2/1]">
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
          className={`relative z-10 bg-[var(--menu-bg)] px-4 ${hero ? "-mt-5 rounded-t-3xl pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]" : "pt-3"} sm:px-5`}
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
              infoButtonClassName="grid size-8 place-items-center rounded-full border border-black/10"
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
            onViewPromos={() => setPickedCategory(PROMO_CATEGORY_ID)}
          />
        </section>

        <nav
          aria-label={copy.categories}
          className="sticky top-[calc(2.75rem+env(safe-area-inset-top))] z-20 border-b border-black/5 bg-[var(--menu-bg)]/95 backdrop-blur-md"
        >
          <div className="flex items-stretch gap-1 px-2 sm:px-3">
            <ul className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {navCategories.map((category) => {
                const active = category.id === activeCategory;
                const isPromo = category.id === PROMO_CATEGORY_ID;
                return (
                  <li key={category.id} className="shrink-0">
                    <a
                      href={`#category-${category.id}`}
                      onClick={() => setPickedCategory(category.id)}
                      className={`relative flex h-11 items-center gap-1.5 px-2.5 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)] ${
                        active
                          ? "font-bold text-[var(--menu-text)]"
                          : "font-medium text-[var(--menu-text)]/55"
                      }`}
                    >
                      {isPromo ? (
                        <Tag
                          className="size-3.5 shrink-0 text-orange-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <CategoryMark category={category} />
                      )}
                      <span dir="auto">{productName(locale, category)}</span>
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[var(--menu-text)]"
                        />
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <main id="menu-content" className={bottomPad}>
          <MenuStatus menu={menu} copy={copy} query={query} />

          {menu.featured.length > 0 ? (
            <section
              className="border-b border-black/5 px-4 py-4 sm:px-5"
              aria-label={copy.featured}
            >
              <h2 className="text-lg font-bold tracking-tight">
                {copy.featured}
              </h2>
              <ul className="mt-1 divide-y divide-black/5">
                {menu.featured.map((product) => (
                  <ProductRow
                    key={`featured-${product.id}`}
                    product={product}
                    menuCurrency={menu.currency}
                    locale={locale}
                    copy={copy}
                    ui={ui}
                    points={productLoyaltyPoints(menu.ordering, product)}
                    count={quantityByProduct.get(product.id)}
                    canOrder={canOrder}
                    onOpen={() => openDetails(product)}
                    onQuickAdd={() => quickAdd(product)}
                  />
                ))}
              </ul>
            </section>
          ) : null}

          {promoSection ? (
            <CategorySection
              key={promoSection.id}
              category={promoSection}
              menuCurrency={menu.currency}
              locale={locale}
              copy={copy}
              ui={ui}
              ordering={menu.ordering}
              quantityByProduct={quantityByProduct}
              canOrder={canOrder}
              onOpen={openDetails}
              onQuickAdd={quickAdd}
              headingIcon={
                <Tag className="size-4 text-orange-600" aria-hidden="true" />
              }
            />
          ) : null}

          {menu.categories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              menuCurrency={menu.currency}
              locale={locale}
              copy={copy}
              ui={ui}
              ordering={menu.ordering}
              quantityByProduct={quantityByProduct}
              canOrder={canOrder}
              onOpen={openDetails}
              onQuickAdd={quickAdd}
            />
          ))}
        </main>
      </div>

      <MenuOrderingChrome props={props} ordering={ordering} />

      {searchOpen ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label={ui.closeSearch}
            onClick={() => setSearchOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 bg-[var(--menu-bg)] px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] shadow-lg">
            <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
              <p className="text-sm font-semibold">{ui.search}</p>
              <button
                type="button"
                aria-label={ui.closeSearch}
                onClick={() => setSearchOpen(false)}
                className="grid size-9 place-items-center rounded-full border border-black/10"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mx-auto mt-3 max-w-lg [&_input]:rounded-xl [&_input]:border-black/10 [&_input]:bg-black/[0.03]">
              {search}
            </div>
          </div>
        </div>
      ) : null}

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

function CategorySection({
  category,
  menuCurrency,
  locale,
  copy,
  ui,
  ordering,
  quantityByProduct,
  canOrder,
  onOpen,
  onQuickAdd,
  headingIcon,
}: {
  category: PublicCategory;
  menuCurrency: string;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  ui: { add: string; off: string };
  ordering: ThemeProps["menu"]["ordering"];
  quantityByProduct: Map<string, number>;
  canOrder: boolean;
  onOpen: (product: PublicProduct) => void;
  onQuickAdd: (product: PublicProduct) => void;
  headingIcon?: ReactNode;
}) {
  return (
    <section
      id={`category-${category.id}`}
      className="scroll-mt-28 px-4 sm:px-5"
      style={{ paddingBlock: "var(--menu-space)" }}
    >
      <h2
        dir="auto"
        className="mb-1 flex items-center gap-2 text-lg font-bold tracking-tight"
      >
        {headingIcon ?? <CategoryMark category={category} />}
        {productName(locale, category)}
      </h2>
      <ul className="divide-y divide-black/5">
        {category.products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            menuCurrency={menuCurrency}
            locale={locale}
            copy={copy}
            ui={ui}
            points={productLoyaltyPoints(ordering, product)}
            count={quantityByProduct.get(product.id)}
            canOrder={canOrder}
            onOpen={() => onOpen(product)}
            onQuickAdd={() => onQuickAdd(product)}
          />
        ))}
      </ul>
    </section>
  );
}

function ProductRow({
  product,
  menuCurrency,
  locale,
  copy,
  ui,
  points,
  count,
  canOrder,
  onOpen,
  onQuickAdd,
}: {
  product: PublicProduct;
  menuCurrency: string;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  ui: { add: string; off: string };
  points: number;
  count?: number;
  canOrder: boolean;
  onOpen: () => void;
  onQuickAdd: () => void;
}) {
  const description = productDescription(locale, product);
  const discount = product.discountPercent;
  const photo = product.imageUrls[0] ?? null;
  const customisable = product.variants.length > 0 || product.addons.length > 0;
  const clickable = !product.unavailable;

  return (
    <li data-analytics-product={product.id} className="py-3.5">
      <div
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        aria-label={clickable ? productName(locale, product) : undefined}
        onClick={clickable ? onOpen : undefined}
        onKeyDown={
          clickable
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onOpen();
                }
              }
            : undefined
        }
        className={`flex w-full items-start gap-3 rounded-2xl text-start transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)] ${
          clickable ? "cursor-pointer active:scale-[0.99]" : "opacity-70"
        }`}
      >
        <div className="min-w-0 flex-1">
          <h3 dir="auto" className="text-[12px] font-bold leading-5">
            {productName(locale, product)}
          </h3>
          {product.bestSellerRank ? (
            <span className="mt-1 inline-flex items-center text-[10px] font-bold tracking-wide text-amber-700">
              {copy.bestSeller.replace(
                "{rank}",
                String(product.bestSellerRank),
              )}
            </span>
          ) : null}
          {description ? (
            <p
              dir="auto"
              className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--menu-text)]/50"
            >
              {description}
            </p>
          ) : null}
          {product.unavailable ? (
            <p className="mt-1 text-xs font-medium">{copy.soldOut}</p>
          ) : null}
          {product.freeDelivery ? (
            <span className="mt-2 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
              {copy.productFreeDelivery}
            </span>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-bold text-[var(--menu-primary)]">
              <span className="tabular-nums">
                {formatMoney(product.priceMinor, menuCurrency, locale) ||
                  product.priceLabel}
              </span>
              {product.compareMinor !== null ? (
                <span className="ms-1.5 text-xs font-medium text-[var(--menu-text)]/40 line-through">
                  <span className="sr-only">{copy.was} </span>
                  <span className="tabular-nums">
                    {formatMoney(product.compareMinor, menuCurrency, locale) ||
                      product.compareAtLabel}
                  </span>
                </span>
              ) : null}
            </p>
            {discount ? (
              <span className="rounded-md bg-[var(--menu-secondary)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--menu-text)]">
                {discount}% {ui.off}
              </span>
            ) : null}
          </div>
        </div>

        <div className="w-[4.75rem] shrink-0 sm:w-28">
          <div className="relative aspect-square overflow-hidden rounded-[var(--menu-radius)] ring-1 ring-black/5">
            <ProductPhoto
              src={photo}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
            <ProductPointsTag points={points} label={copy.productPointsTag} />
            {!product.unavailable ? (
              <button
                type="button"
                aria-label={`${ui.add} ${productName(locale, product)}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onQuickAdd();
                }}
                className="absolute bottom-1.5 end-1.5 grid size-7 place-items-center rounded-full border border-black/10 bg-white text-[var(--menu-text)] shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition active:scale-95"
              >
                <Plus className="size-4" />
                {canOrder && count ? (
                  <span className="absolute -top-1.5 -end-1.5 grid min-w-4 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold text-[var(--menu-on-primary)]">
                    {count}
                  </span>
                ) : null}
              </button>
            ) : null}
          </div>
          {customisable ? (
            <p className="mt-1.5 text-center text-[10px] font-semibold leading-tight text-[var(--menu-primary)]">
              {copy.customisable}
            </p>
          ) : null}
        </div>
      </div>
    </li>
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
      className="grid size-9 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
    >
      {children}
    </button>
  );
}
