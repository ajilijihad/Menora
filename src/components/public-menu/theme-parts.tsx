"use client";

import { ChevronLeft, ChevronRight, Info, Plus, Tag } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

import {
  LabelList,
  PricePair,
  productDescription,
  productName,
} from "@/components/public-menu/menu-details";
import { MenuInfoDialog } from "@/components/public-menu/menu-info-dialog";
import { MenuImage } from "@/components/public-menu/menu-image";
import { CategoryGlyph } from "@/components/menu/category-glyph";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { ActiveCustomerOrder, CustomerAddressRecord } from "@/modules/orders/queries";
import {
  featuredItemClass,
  featuredListClass,
  navLinkClass,
  navLinkStyle,
  navListClass,
  type MenuAppearance,
} from "@/lib/menus/appearance";
import { PROMO_CATEGORY_ID } from "@/lib/menus/promo-offers";
import { MenuRatingSummary } from "@/components/reviews/menu-rating-summary";
import {
  hasOpenHours,
  menuHasContent,
  orderedSocials,
  type PublicCategory,
  type PublicMenu,
  type PublicProduct,
} from "@/lib/menus/public-menu";

import { ProductPhoto, heroSource, themeStyle } from "./menu-theme-basics";

export { ProductPhoto, heroSource, themeStyle };

export type ThemeProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  query: string;
  onQueryChange: (value: string) => void;
  language: ReactNode;
  ordersCopy?: OrdersCopy;
  customerSignedIn?: boolean;
  businessPreview?: boolean;
  customerUserId?: string | null;
  addresses?: CustomerAddressRecord[];
  activeOrders?: ActiveCustomerOrder[];
  menuMode?: "browse" | "order";
  onRequestOrder?: () => void;
  onRequestReserve?: () => void;
  initialCouponCode?: string | null;
  initialCartLines?: Array<{
    productId: string;
    variantId: string | null;
    addonIds: string[];
    name: string;
    nameSecondary: string | null;
    imageUrl: string | null;
    priceMinor: number;
    quantity: number;
  }>;
};

export function hasMenuInfo(menu: PublicMenu): boolean {
  return (
    hasOpenHours(menu.hours)
    || Boolean(menu.phone)
    || Boolean(menu.address)
    || Boolean(menu.mapUrl)
    || orderedSocials().some((network) => Boolean(menu.socialLinks[network]))
  );
}

export function MenuChromeTools({
  menu,
  locale,
  copy,
  language,
  languageClassName,
  infoButtonClassName,
}: {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  language: ReactNode;
  languageClassName: string;
  infoButtonClassName: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const showInfo = hasMenuInfo(menu);

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {showInfo ? (
        <>
          <button
            type="button"
            aria-label={copy.openInfo}
            className={infoButtonClassName}
            onClick={() => dialogRef.current?.showModal()}
          >
            <Info className="size-4" aria-hidden="true" />
          </button>
          <MenuInfoDialog
            menu={menu}
            locale={locale}
            copy={copy}
            dialogRef={dialogRef}
            titleId={titleId}
          />
        </>
      ) : null}
      {language ? <div className={languageClassName}>{language}</div> : null}
    </div>
  );
}

export function scrollToMenuCategory(categoryId: string) {
  const node = document.getElementById(`category-${categoryId}`);
  if (!node) {
    return;
  }

  node.scrollIntoView({ behavior: "smooth", block: "start" });
  const hash = `#category-${categoryId}`;
  if (window.location.hash !== hash) {
    window.history.replaceState(null, "", hash);
  }
}

export function CategoryScroller({
  categories,
  locale,
  copy,
  className,
  navStyle,
  itemClassName,
  listClassName,
  activeItemClassName,
  activeItemStyle,
}: {
  categories: PublicCategory[];
  locale: Locale;
  copy: PublicMenuCopy;
  className: string;
  navStyle: MenuAppearance["navStyle"];
  itemClassName: (active: boolean) => string;
  listClassName?: string;
  activeItemClassName?: string;
  activeItemStyle?: CSSProperties;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const activeId = categories.some((category) => category.id === picked) ? picked : categories[0]?.id ?? "";
  const horizontal = navStyle !== "list";
  const showArrows = horizontal && (canScrollLeft || canScrollRight);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !horizontal) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    function updateArrows() {
      const node = listRef.current;
      if (!node) {
        return;
      }
      const edges = categoryScrollEdges(node);
      setCanScrollLeft(edges.left);
      setCanScrollRight(edges.right);
    }

    updateArrows();
    list.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", updateArrows);
      observer.disconnect();
    };
  }, [categories, horizontal, locale]);

  if (categories.length === 0) {
    return null;
  }

  function scrollCategories(direction: "left" | "right") {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const amount = Math.max(180, Math.round(list.clientWidth * 0.7));
    list.scrollBy({ left: categoryScrollDelta(list, direction, amount), behavior: "smooth" });
  }

  return (
    <nav aria-label={copy.categories} className={`relative ${className}`}>
      {showArrows ? (
        <button
          type="button"
          aria-label={copy.categoriesScrollLeft}
          disabled={!canScrollLeft}
          onClick={() => scrollCategories("left")}
          className="absolute left-0 top-0 z-10 hidden h-full w-9 items-center justify-center text-[var(--menu-text)] disabled:opacity-30 md:flex"
        >
          <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden="true" />
        </button>
      ) : null}
      <ul
        ref={listRef}
        className={`${navListClass(navStyle)} ${navStyle === "list" ? "w-full" : "mx-auto w-max max-w-full"} py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${listClassName ?? ""} ${showArrows ? "px-4 md:px-10" : "px-4 @xl:px-6"}`}
      >
        {categories.map((category) => {
          const active = activeId === category.id;
          const chip = navStyle !== "underline";
          return (
            <li key={category.id} className={navStyle === "list" ? "min-w-0" : "shrink-0"}>
              <a
                href={`#category-${category.id}`}
                className={
                  chip
                    ? `relative flex h-11 items-center gap-2.5 whitespace-nowrap rounded-xl px-4 text-[length:var(--menu-dish)] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-secondary)] ${navStyle === "list" ? "w-full" : ""} ${active ? `ps-5 ${activeItemClassName ?? "text-[var(--menu-primary)]"}` : `bg-[var(--menu-card)] ${itemClassName(false)}`}`
                    : `${navLinkClass(navStyle)} gap-2.5 whitespace-nowrap text-[length:var(--menu-dish)] ${active ? "font-semibold" : "opacity-80"}`
                }
                style={active ? (chip && activeItemStyle ? activeItemStyle : navLinkStyle(chip ? "pills" : navStyle)) : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setPicked(category.id);
                  scrollToMenuCategory(category.id);
                }}
              >
                {chip && active ? <span aria-hidden="true" className="absolute start-1.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-[var(--menu-primary)]" /> : null}
                {category.id === PROMO_CATEGORY_ID ? (
                  <Tag className="size-4 shrink-0 text-orange-600" aria-hidden="true" />
                ) : (
                  <CategoryGlyph
                    icon={category.icon}
                    imageUrl={category.imageUrl}
                    className="size-5 shrink-0"
                    imageClassName="size-5 shrink-0 rounded-md object-cover"
                  />
                )}
                <span dir="auto">{productName(locale, category)}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {showArrows ? (
        <button
          type="button"
          aria-label={copy.categoriesScrollRight}
          disabled={!canScrollRight}
          onClick={() => scrollCategories("right")}
          className="absolute right-0 top-0 z-10 hidden h-full w-9 items-center justify-center text-[var(--menu-text)] disabled:opacity-30 md:flex"
        >
          <ChevronRight className="size-6" strokeWidth={2.4} aria-hidden="true" />
        </button>
      ) : null}
    </nav>
  );
}

function categoryScrollEdges(list: HTMLElement): { left: boolean; right: boolean } {
  if (list.scrollWidth <= list.clientWidth + 1) {
    return { left: false, right: false };
  }

  const rect = list.getBoundingClientRect();
  const items = [...list.children] as HTMLElement[];
  return {
    left: items.some((item) => item.getBoundingClientRect().left < rect.left - 1),
    right: items.some((item) => item.getBoundingClientRect().right > rect.right + 1),
  };
}

function categoryScrollDelta(list: HTMLElement, direction: "left" | "right", amount: number): number {
  const sample = list.children[0] as HTMLElement | undefined;
  if (!sample) {
    return direction === "right" ? amount : -amount;
  }

  const beforeScroll = list.scrollLeft;
  const beforeX = sample.getBoundingClientRect().left;
  list.scrollLeft = beforeScroll + amount;
  const plusX = sample.getBoundingClientRect().left;
  list.scrollLeft = beforeScroll - amount;
  const minusX = sample.getBoundingClientRect().left;
  list.scrollLeft = beforeScroll;

  const wantsItemsLeft = direction === "right";
  if (wantsItemsLeft) {
    if (plusX < beforeX - 0.5) return amount;
    if (minusX < beforeX - 0.5) return -amount;
    return amount;
  }
  if (plusX > beforeX + 0.5) return amount;
  if (minusX > beforeX + 0.5) return -amount;
  return -amount;
}

export function CategoryMark({ category }: { category: PublicCategory }) {
  if (!category.icon && !category.imageUrl) {
    return null;
  }

  return (
    <CategoryGlyph
      icon={category.icon}
      imageUrl={category.imageUrl}
      className="size-5 shrink-0"
      imageClassName="size-8 shrink-0 rounded-md object-cover"
    />
  );
}

function imageRatioClass(ratio: MenuAppearance["imageRatio"]) {
  if (ratio === "square") return "aspect-square";
  if (ratio === "portrait") return "aspect-[3/4]";
  return "aspect-[4/3]";
}

export const menuSideShell =
  "mx-auto w-full max-w-[72rem] px-5 @xl:px-10 @5xl:px-14";

export const menuDesktopSideShell =
  "@xl:mx-auto @xl:w-full @xl:max-w-[72rem] @xl:px-10 @5xl:px-14";

export type MenuProductsOrdering = {
  canOrder: boolean;
  quantityByProduct: Map<string, number>;
  onOpen: (product: PublicProduct) => void;
  onQuickAdd: (product: PublicProduct) => void;
  addLabel: string;
};

export function productIsCustomisable(product: PublicProduct) {
  return product.variants.length > 0 || product.addons.length > 0;
}

export function canOpenProductCard(
  ordering: MenuProductsOrdering | undefined,
  product: PublicProduct,
) {
  if (!ordering || product.unavailable) {
    return false;
  }
  return ordering.canOrder || productIsCustomisable(product);
}

/**
 * Wraps a product card's content so the whole card opens the product sheet
 * when ordering is wired in. Sold-out products stay inert.
 */
export function OrderableCard({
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
  if (!ordering || !canOpenProductCard(ordering, product)) {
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
      className={`${className} cursor-pointer text-start transition active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]`}
    >
      {children}
    </div>
  );
}

/** Round "+" quick-add button with quantity badge; hidden for sold-out items. */
export function ProductAddButton({
  product,
  locale,
  ordering,
  className = "absolute bottom-1.5 end-1.5",
}: {
  product: PublicProduct;
  locale: Locale;
  ordering?: MenuProductsOrdering;
  className?: string;
}) {
  if (!ordering || !ordering.canOrder || product.unavailable) {
    return null;
  }
  const count = ordering.quantityByProduct.get(product.id);
  return (
    <button
      type="button"
      aria-label={`${ordering.addLabel} ${productName(locale, product)}`}
      onClick={(event) => {
        event.stopPropagation();
        ordering.onQuickAdd(product);
      }}
      className={`${className} z-[2] grid size-7 place-items-center rounded-full before:absolute before:-inset-1.5 before:content-[''] border border-black/10 bg-white text-neutral-900 shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition active:scale-95`}
    >
      <Plus className="size-4" />
      {count ? (
        <span className="absolute -top-1.5 -end-1.5 grid min-w-4 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold text-[var(--menu-on-primary)]">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export function MenuProducts({
  products,
  menu,
  locale,
  copy,
  cardClassName,
  priceClassName,
  ordering,
}: {
  products: PublicProduct[];
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  cardClassName: string;
  priceClassName: string;
  ordering?: MenuProductsOrdering;
}) {
  const { cardLayout, imageRatio } = menu.appearance;
  const ratio = imageRatioClass(imageRatio);
  const frame = "overflow-hidden rounded-[var(--menu-radius)]";
  const gridClass =
    products.length === 1
      ? "grid grid-cols-1"
      : "grid grid-cols-2 gap-[var(--menu-space)] @2xl:grid-cols-3 @5xl:grid-cols-4 @7xl:grid-cols-5";

  if (cardLayout === "horizontal") {
    return (
      <ul className="flex flex-col gap-[var(--menu-space)] @3xl:grid @3xl:grid-cols-2 @7xl:grid-cols-3">
        {products.map((product) => {
          const customisable = product.variants.length > 0 || product.addons.length > 0;
          const points = productLoyaltyPoints(menu.ordering, product);
          return (
          <li key={product.id} data-analytics-product={product.id} className={`${frame} ${cardClassName}`}>
            <OrderableCard product={product} locale={locale} ordering={ordering} className="flex items-center gap-3">
              <div className="w-24 shrink-0 @xl:w-32">
                <div className="relative overflow-hidden rounded-[var(--menu-radius)]">
                  <ProductPhoto src={product.imageUrls[0] ?? null} alt="" className={`${ratio} w-full object-cover`} />
                  <ProductPointsTag points={points} label={copy.productPointsTag} />
                  <ProductAddButton product={product} locale={locale} ordering={ordering} />
                </div>
                {customisable ? (
                  <p className="mt-1 text-center text-[10px] font-semibold text-[var(--menu-primary)]">
                    {copy.customisable}
                  </p>
                ) : null}
              </div>
              <div className="min-w-0 p-3">
                <DishCopy product={product} locale={locale} copy={copy} currency={menu.currency} priceClassName={priceClassName} />
              </div>
            </OrderableCard>
          </li>
          );
        })}
      </ul>
    );
  }

  if (cardLayout === "overlay") {
    return (
      <ul className={gridClass}>
        {products.map((product) => {
          const customisable = product.variants.length > 0 || product.addons.length > 0;
          const points = productLoyaltyPoints(menu.ordering, product);
          return (
          <li key={product.id} data-analytics-product={product.id} className={`${frame} ${cardClassName}`}>
            <OrderableCard product={product} locale={locale} ordering={ordering} className="flex h-full flex-col">
              <div className="relative overflow-hidden">
                <ProductPhoto src={product.imageUrls[0] ?? null} alt="" className={`${ratio} w-full object-cover`} />
                <ProductPointsTag points={points} label={copy.productPointsTag} />
                <ProductAddButton product={product} locale={locale} ordering={ordering} className="absolute top-1.5 start-1.5" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-3 pt-10 text-white">
                  <h3 dir="auto" className="line-clamp-3 font-semibold leading-snug" style={{ fontSize: "var(--menu-dish)" }}>
                    {productName(locale, product)}
                  </h3>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3">
                {productDescription(locale, product) ? (
                  <p dir="auto" className="line-clamp-2 leading-5 opacity-70" style={{ fontSize: "var(--menu-meta)" }}>
                    {productDescription(locale, product)}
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
          </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className={gridClass}>
      {products.map((product) => {
        const customisable = product.variants.length > 0 || product.addons.length > 0;
        const points = productLoyaltyPoints(menu.ordering, product);
        return (
        <li key={product.id} data-analytics-product={product.id} className={`${frame} flex h-full flex-col ${cardClassName}`}>
          <OrderableCard product={product} locale={locale} ordering={ordering} className="flex flex-1 flex-col">
            <div className="relative overflow-hidden">
              <ProductPhoto src={product.imageUrls[0] ?? null} alt="" className={`${ratio} w-full object-cover`} />
              <ProductPointsTag points={points} label={copy.productPointsTag} />
              <ProductAddButton product={product} locale={locale} ordering={ordering} />
            </div>
            {customisable ? (
              <p className="px-3 pt-1.5 text-center text-[10px] font-semibold text-[var(--menu-primary)]">
                {copy.customisable}
              </p>
            ) : null}
            <div className="p-3">
              <DishCopy product={product} locale={locale} copy={copy} currency={menu.currency} priceClassName={priceClassName} />
            </div>
          </OrderableCard>
        </li>
        );
      })}
    </ul>
  );
}

export function FeaturedDishes({
  menu,
  locale,
  copy,
  cardClassName,
  priceClassName,
  ordering,
  sectionClassName = "px-4 @xl:px-6",
}: {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  cardClassName: string;
  priceClassName: string;
  ordering?: MenuProductsOrdering;
  sectionClassName?: string;
}) {
  if (menu.featured.length === 0) {
    return null;
  }

  const style = menu.appearance.featuredStyle;
  return (
    <section className={sectionClassName} style={{ paddingBlock: "var(--menu-space)" }}>
      <h2 className="font-semibold" style={{ fontSize: "var(--menu-heading)" }}>{copy.featured}</h2>
      <ul className={featuredListClass(style, menu.appearance.cardLayout)}>
        {menu.featured.map((product) => (
          <li key={product.id} data-analytics-product={product.id} className={featuredItemClass(style)}>
            <MenuProducts products={[product]} menu={menu} locale={locale} copy={copy} cardClassName={cardClassName} priceClassName={priceClassName} ordering={ordering} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function productLoyaltyPoints(
  ordering: PublicMenu["ordering"] | undefined,
  product: PublicProduct,
): number {
  if (!ordering?.pointsEnabled || ordering.pointsEarnMode !== "product") {
    return 0;
  }
  return Math.max(0, product.pointsEarn ?? 0);
}

export function ProductPointsTag({
  points,
  label,
  className = "absolute top-1 end-1 z-[1]",
}: {
  points: number;
  label: string;
  className?: string;
}) {
  if (points <= 0) return null;
  return (
    <span
      className={`${className} inline-flex max-w-[4.75rem] items-center truncate rounded-md bg-[color-mix(in_srgb,var(--menu-primary)_92%,black)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[var(--menu-on-primary)] shadow-[0_1px_4px_rgba(0,0,0,0.28)]`}
    >
      {label.replace("{count}", String(points))}
    </span>
  );
}

export function DishCopy({
  product,
  locale,
  copy,
  currency,
  priceClassName,
}: {
  product: PublicProduct;
  locale: Locale;
  copy: PublicMenuCopy;
  currency: string;
  priceClassName: string;
}) {
  const description = productDescription(locale, product);

  return (
    <div className="min-w-0 flex-1">
      <h3 dir="auto" className="font-semibold leading-snug" style={{ fontSize: "var(--menu-dish)" }}>{productName(locale, product)}</h3>
      {product.bestSellerRank ? (
        <span className="mt-1 inline-flex items-center text-[10px] font-bold tracking-wide text-amber-700">
          {copy.bestSeller.replace("{rank}", String(product.bestSellerRank))}
        </span>
      ) : null}
      {description ? <p dir="auto" className="mt-1 line-clamp-2 leading-5 opacity-70" style={{ fontSize: "var(--menu-meta)" }}>{description}</p> : null}
      <LabelList labels={product.labels} copy={copy} className="mt-1 flex flex-wrap gap-1 text-[10px] tracking-wide opacity-70" />
      {product.unavailable ? <p className="mt-1 text-xs font-medium">{copy.soldOut}</p> : null}
      <PricePair product={product} copy={copy} locale={locale} currency={currency} className={priceClassName} compareClassName="me-2 text-xs line-through opacity-50" />
      {product.freeDelivery ? (
        <span className="mt-2 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
          {copy.productFreeDelivery}
        </span>
      ) : null}
    </div>
  );
}

export function MenuStatus({ menu, copy, query }: { menu: PublicMenu; copy: PublicMenuCopy; query: string }) {
  if (query && menu.categories.length === 0) {
    return <p className="px-4 py-8 text-center text-sm opacity-75 @xl:px-6">{copy.noMatches}</p>;
  }

  if (!menuHasContent(menu)) {
    return (
      <div className="px-4 py-10 text-center @xl:px-6">
        <h2 className="text-lg font-semibold">{copy.emptyTitle}</h2>
        <p className="mt-2 text-sm opacity-75">{copy.emptyDescription}</p>
      </div>
    );
  }

  return null;
}

export function businessTypeLabel(type: PublicMenu["businessType"], locale: Locale) {
  if (locale === "ar") {
    if (type === "restaurant") return "مطعم";
    if (type === "cafe") return "مقهى";
    if (type === "bakery") return "مخبز";
    return null;
  }
  if (locale === "fr") {
    if (type === "restaurant") return "Restaurant";
    if (type === "cafe") return "Café";
    if (type === "bakery") return "Boulangerie";
    return null;
  }
  if (type === "restaurant") return "Restaurant";
  if (type === "cafe") return "Cafe";
  if (type === "bakery") return "Bakery";
  return null;
}

/** Rating subtitle for `BrandMark` (same as Modern App); null when unrated. */
export function brandRatingSubtitle(menu: PublicMenu, locale: Locale, className = "mt-0.5") {
  if (!menu.rating) {
    return null;
  }
  return (
    <MenuRatingSummary
      locale={locale}
      slug={menu.slug}
      typeLabel={businessTypeLabel(menu.businessType, locale)}
      rating={menu.rating}
      className={className}
    />
  );
}

export function BrandMark({
  menu,
  className,
  imageClassName,
  subtitle,
}: {
  menu: PublicMenu;
  className: string;
  imageClassName: string;
  subtitle?: ReactNode;
}) {
  return (
    <div className={className}>
      {menu.logoUrl ? (
        <MenuImage src={menu.logoUrl} alt="" width={64} height={64} className={imageClassName} priority />
      ) : (
        <span className={`${imageClassName} grid place-items-center text-sm font-semibold`}>{menu.name.slice(0, 1)}</span>
      )}
      <div className="min-w-0">
        <p dir="auto" className="truncate text-sm font-semibold tracking-wide">{menu.name}</p>
        {subtitle}
      </div>
    </div>
  );
}
