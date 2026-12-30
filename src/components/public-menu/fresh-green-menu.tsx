"use client";

import { ChevronLeft, ChevronRight, Info, Menu, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { PROMO_CATEGORY_ID } from "@/lib/menus/promo-offers";
import type { PublicCategory } from "@/lib/menus/public-menu";
import { playPageTurnSound, preloadPageTurnSound } from "@/lib/sound/play";

import { PricePair, productDescription, productName } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuBookButton, MenuTrackingChip } from "./menu-header-actions";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuInfoDialog } from "./menu-info-dialog";
import { MenuSearchButton, MenuSearchOverlay } from "./menu-search-overlay";
import {
  BrandMark,
  MenuChromeTools,
  MenuStatus,
  ProductAddButton,
  ProductPhoto,
  brandRatingSubtitle,
  hasMenuInfo,
  heroSource,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import { useMenuOrdering } from "./use-menu-ordering";

type BookPage =
  | { id: "cover"; kind: "cover" }
  | { id: "featured"; kind: "featured" }
  | { id: string; kind: "category"; category: PublicCategory };

type Flip = {
  dir: "next" | "prev";
  from: number;
  to: number;
};

const TURN_MS = 920;

export function FreshGreenMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language, ordersCopy, onRequestOrder, onRequestReserve } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const rootRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [narrow, setNarrow] = useState(true);
  const rtl = locale === "ar";
  const showHeaderOrder = Boolean(ordering.showBrowseBar && ordersCopy);
  const hideBrowseBar = narrow && showHeaderOrder;
  const bookPad = hideBrowseBar
    ? "pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    : ordering.bottomPad;

  const pages = useMemo<BookPage[]>(() => {
    const next: BookPage[] = [{ id: "cover", kind: "cover" }];
    if (menu.featured.length > 0) {
      next.push({ id: "featured", kind: "featured" });
    }
    for (const category of ordering.navCategories) {
      next.push({ id: category.id, kind: "category", category });
    }
    return next;
  }, [menu.featured.length, ordering.navCategories]);

  const safeIndex = Math.min(index, Math.max(pages.length - 1, 0));
  const underIndex = flip ? (flip.dir === "next" ? flip.to : flip.from) : safeIndex;
  const topIndex = flip ? (flip.dir === "next" ? flip.from : flip.to) : null;

  function finishFlip(nextIndex: number) {
    setIndex(nextIndex);
    setFlip(null);
  }

  function startTurn(target: number) {
    if (flip || target === safeIndex || target < 0 || target >= pages.length) {
      return;
    }
    playPageTurnSound();
    setFlip({
      dir: target > safeIndex ? "next" : "prev",
      from: safeIndex,
      to: target,
    });
  }

  function goTo(target: number) {
    startTurn(target);
  }

  function goBy(step: number) {
    startTurn(safeIndex + step);
  }

  useEffect(() => {
    preloadPageTurnSound();
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const update = () => setNarrow(node.clientWidth < 576);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!flip) return;
    const timer = window.setTimeout(() => {
      finishFlip(flip.to);
    }, TURN_MS + 80);
    return () => window.clearTimeout(timer);
  }, [flip]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const forward = rtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
      goBy(forward ? 1 : -1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rtl, safeIndex, flip, pages.length]);

  function openCategory(categoryId: string) {
    const target = pages.findIndex((page) => page.id === categoryId);
    if (target >= 0) goTo(target);
  }

  const pageLabel = copy.bookPage
    .replace("{current}", String(safeIndex + 1))
    .replace("{total}", String(pages.length));

  return (
    <>
      <div
        ref={rootRef}
        data-public-menu=""
        className="@container flex min-h-dvh flex-col"
        style={themeStyle(menu.appearance, "light")}
      >
        <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-[#f6f3ea] focus:px-4 focus:py-2">
          {copy.skipToMenu}
        </a>
        <header className="relative z-20 shrink-0">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-3 py-3 @xl:hidden">
            <BrandMark
              menu={menu}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-[var(--menu-primary)]"
              imageClassName="size-11 shrink-0 rounded-full object-cover"
              subtitle={brandRatingSubtitle(menu, locale)}
            />
            <div className="flex shrink-0 items-center gap-1.5">
              {showHeaderOrder && ordersCopy ? (
                <button
                  type="button"
                  onClick={() => onRequestOrder?.()}
                  className="inline-flex h-10 max-w-[7.5rem] items-center rounded-full bg-[var(--menu-primary)] px-3 text-xs font-semibold text-[var(--menu-on-primary)]"
                >
                  <span className="truncate">{ordersCopy.gateOrder}</span>
                </button>
              ) : null}
              <MenuTrackingChip
                ordersCopy={ordersCopy}
                show={ordering.showTrackingChip}
                count={ordering.trackingCount}
                onShow={() => ordering.setTrackingCollapsed(false)}
              />
              <MenuBookButton menu={menu} ordersCopy={ordersCopy} onRequestReserve={onRequestReserve} />
              <NotebookMobileTools
                menu={menu}
                locale={locale}
                copy={copy}
                language={language}
                onSearch={() => setSearchOpen(true)}
              />
            </div>
          </div>
          <div className="mx-auto hidden w-full max-w-5xl items-center justify-between gap-3 px-3 py-3 @xl:flex @xl:px-6">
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
                languageClassName="rounded-full bg-[var(--menu-primary)]/10 px-3 py-1 text-xs text-[var(--menu-primary)]"
                infoButtonClassName="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/20 text-[var(--menu-primary)]"
              />
            </div>
          </div>
        </header>

        <main
          id="menu-content"
          className={`menu-book-stage mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 @xl:px-6 ${bookPad}`}
        >
          <MenuStatus menu={menu} copy={copy} query="" />
          <div className="menu-book-view relative min-h-0 flex-1">
            <BookBinding />
            <BookSheet
              page={pages[underIndex]}
              pageLabel={pageLabel}
              menuProps={props}
              ordering={ordering}
              hero={hero}
              pages={pages}
              onOpenCategory={openCategory}
            />
            {flip ? <div className="menu-book-under-shade is-turning" aria-hidden="true" /> : null}
            {flip && topIndex != null && pages[topIndex] ? (
              <div
                className={`menu-book-sheet absolute inset-0 z-10 is-turning ${flip.dir === "next" ? "menu-book-flip-next" : "menu-book-flip-prev"}`}
                onAnimationEnd={(event) => {
                  if (event.target !== event.currentTarget) return;
                  finishFlip(flip.to);
                }}
              >
                <div className="menu-book-face menu-book-front">
                  <BookSheet
                    page={pages[topIndex]}
                    pageLabel={pageLabel}
                    menuProps={props}
                    ordering={ordering}
                    hero={hero}
                    pages={pages}
                    onOpenCategory={openCategory}
                  />
                </div>
                <div className="menu-book-face menu-book-back" aria-hidden="true">
                  <div className="menu-book-holes" />
                </div>
                <div className="menu-book-shade" aria-hidden="true" />
              </div>
            ) : null}
            <button
              type="button"
              aria-label={rtl ? copy.bookNext : copy.bookPrev}
              disabled={rtl ? safeIndex >= pages.length - 1 : safeIndex <= 0}
              onClick={() => goBy(rtl ? 1 : -1)}
              className="menu-book-arrow absolute bottom-3 left-10 z-30"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={rtl ? copy.bookPrev : copy.bookNext}
              disabled={rtl ? safeIndex <= 0 : safeIndex >= pages.length - 1}
              onClick={() => goBy(rtl ? -1 : 1)}
              className="menu-book-arrow absolute bottom-3 right-10 z-30"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </main>
      </div>
      <MenuOrderingChrome
        props={props}
        ordering={ordering}
        scheme="light"
        hideBrowseBar={hideBrowseBar}
      />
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

function NotebookMobileTools({
  menu,
  locale,
  copy,
  language,
  onSearch,
}: {
  menu: ThemeProps["menu"];
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  language: ThemeProps["language"];
  onSearch: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const showInfo = hasMenuInfo(menu);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={open ? copy.closeMenu : copy.openMenu}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="grid size-10 place-items-center rounded-full border border-[var(--menu-primary)]/20 text-[var(--menu-primary)]"
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute end-0 top-[calc(100%+0.4rem)] z-40 min-w-44 overflow-hidden rounded-2xl border border-[var(--menu-primary)]/15 bg-[#f8f3e8] py-1 shadow-[0_12px_28px_rgba(40,70,40,0.16)]"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm text-[var(--menu-primary)]"
            onClick={() => {
              setOpen(false);
              onSearch();
            }}
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            {copy.searchLabel}
          </button>
          {showInfo ? (
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm text-[var(--menu-primary)]"
              onClick={() => {
                setOpen(false);
                dialogRef.current?.showModal();
              }}
            >
              <Info className="size-4 shrink-0" aria-hidden="true" />
              {copy.openInfo}
            </button>
          ) : null}
          {language ? (
            <div
              role="menuitem"
              className="px-3 py-2.5 text-sm text-[var(--menu-primary)]"
              onClick={() => setOpen(false)}
            >
              {language}
            </div>
          ) : null}
        </div>
      ) : null}
      {showInfo ? (
        <MenuInfoDialog
          menu={menu}
          locale={locale}
          copy={copy}
          dialogRef={dialogRef}
          titleId={titleId}
        />
      ) : null}
    </div>
  );
}

function BookBinding() {
  const patternId = `menu-book-wire-${useId().replace(/:/g, "")}`;
  return (
    <svg className="menu-book-binding" aria-hidden="true" style={{ height: "calc(100% - 1.4rem)" }}>
      <defs>
        <pattern id={patternId} width="34" height="27.2" patternUnits="userSpaceOnUse">
          <ellipse cx="28.2" cy="16.4" rx="3.6" ry="3.2" fill="rgba(40, 30, 16, 0.2)" />
          <rect x="2.4" y="10.6" width="27.2" height="8.4" rx="4.2" fill="color-mix(in srgb, var(--menu-primary) 72%, black)" opacity="0.28" />
          <rect x="1.6" y="8.5" width="27.4" height="8.6" rx="4.3" fill="var(--menu-primary)" />
          <rect x="6" y="10" width="16.8" height="2.2" rx="1.1" fill="color-mix(in srgb, var(--menu-primary) 42%, white)" opacity="0.7" />
          <circle cx="5.8" cy="12.8" r="4.25" fill="color-mix(in srgb, var(--menu-primary) 62%, black)" />
          <circle cx="26.4" cy="12.8" r="3.85" fill="color-mix(in srgb, var(--menu-primary) 48%, black)" />
          <circle cx="5.1" cy="11.6" r="1.2" fill="color-mix(in srgb, var(--menu-primary) 30%, white)" opacity="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

function BookSheet({
  page,
  pageLabel,
  menuProps,
  ordering,
  hero,
  pages,
  onOpenCategory,
}: {
  page: BookPage | undefined;
  pageLabel: string;
  menuProps: ThemeProps;
  ordering: ReturnType<typeof useMenuOrdering>;
  hero: string | null;
  pages: BookPage[];
  onOpenCategory: (categoryId: string) => void;
}) {
  const { menu, locale, copy } = menuProps;

  if (!page) return null;

  return (
    <article className="menu-sheet absolute inset-0 ms-1.5 overflow-hidden rounded-e-[0.4rem]">
      <div className="menu-book-holes" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 start-0 w-8 bg-gradient-to-r from-black/10 to-transparent rtl:bg-gradient-to-l" />
      <div className="flex h-full flex-col">
        <div className="scrollbar-menu min-h-0 flex-1 overflow-y-auto py-6 ps-8 pe-5 @xl:py-8 @xl:ps-12 @xl:pe-10">
          {page.kind === "cover" ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center text-center">
              <p className="text-[11px] font-semibold tracking-[0.32em] text-[var(--menu-secondary)] uppercase">Menu</p>
              <h1 dir="auto" className="mt-3 font-semibold leading-tight text-[var(--menu-primary)]" style={{ fontSize: "var(--menu-title)" }}>
                {menu.name}
              </h1>
              <div className="menu-sheet-rule mt-4 w-40" />
              {menu.description ? (
                <p dir="auto" className="mt-4 max-w-md text-sm leading-6 text-[var(--menu-text)]/75">
                  {menu.description}
                </p>
              ) : null}
              {hero ? (
                <ProductPhoto src={hero} alt="" priority className="mt-5 aspect-[16/8] max-h-40 w-full max-w-md object-cover" />
              ) : null}
              <div className="mt-2 w-full text-start">
                <MenuDeliveryInfoBar menu={menu} locale={locale} copy={copy} />
                {menu.ads.length > 0 ? <MenuAdsBanner ads={menu.ads} label={copy.ads} /> : null}
                <MenuPromoOffers
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  onViewPromos={() => onOpenCategory(PROMO_CATEGORY_ID)}
                />
              </div>
              <p className="mt-6 text-[11px] font-semibold tracking-[0.28em] text-[var(--menu-secondary)] uppercase">{copy.bookContents}</p>
              <ol className="mt-3 w-full space-y-2">
                {pages
                  .filter((item) => item.kind !== "cover")
                  .map((item, itemIndex) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpenCategory(item.id)}
                        className="flex w-full items-baseline gap-2 text-start text-[var(--menu-primary)]"
                      >
                        <span dir="auto" className="shrink-0 font-medium">
                          {item.kind === "featured" ? copy.featured : productName(locale, item.category)}
                        </span>
                        <span className="mb-1 min-w-4 flex-1 border-b border-dotted border-[var(--menu-primary)]/35" />
                        <span className="tabular-nums text-sm">{String(itemIndex + 2).padStart(2, "0")}</span>
                      </button>
                    </li>
                  ))}
              </ol>
            </div>
          ) : null}

          {page.kind === "featured" ? (
            <section className="mx-auto max-w-2xl">
              <MenuSheetHeading title={copy.featured} />
              <MenuSheetItems
                products={menu.featured}
                menu={menu}
                locale={locale}
                copy={copy}
                ordering={ordering.productOrdering}
              />
            </section>
          ) : null}

          {page.kind === "category" ? (
            <section className="mx-auto max-w-2xl">
              <MenuSheetHeading title={productName(locale, page.category)} />
              <MenuSheetItems
                products={page.category.products}
                menu={menu}
                locale={locale}
                copy={copy}
                ordering={ordering.productOrdering}
              />
            </section>
          ) : null}
        </div>
        <p className="shrink-0 px-5 pb-4 ps-8 text-center text-xs font-medium tracking-[0.18em] text-[var(--menu-primary)]/70">
          {pageLabel}
        </p>
      </div>
    </article>
  );
}

function MenuSheetHeading({ title }: { title: string }) {
  return (
    <header className="mb-6 text-center">
      <h2 dir="auto" className="font-semibold tracking-wide text-[var(--menu-primary)]" style={{ fontSize: "var(--menu-heading)" }}>
        {title}
      </h2>
      <div className="menu-sheet-rule mx-auto mt-3 w-28" />
    </header>
  );
}

function MenuSheetItems({
  products,
  menu,
  locale,
  copy,
  ordering,
}: {
  products: ThemeProps["menu"]["featured"];
  menu: ThemeProps["menu"];
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  ordering: ReturnType<typeof useMenuOrdering>["productOrdering"];
}) {
  return (
    <ul className="space-y-5 pb-2">
      {products.map((product) => {
        const description = productDescription(locale, product);
        const open = ordering && !product.unavailable ? () => ordering.onOpen(product) : undefined;
        return (
          <li key={product.id} data-analytics-product={product.id} className={product.unavailable ? "opacity-60" : ""}>
            <div className="flex items-start gap-3">
              {product.imageUrls[0] ? (
                <ProductPhoto src={product.imageUrls[0]} alt="" className="size-14 shrink-0 object-cover" />
              ) : null}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  {open ? (
                    <button type="button" onClick={open} className="min-w-0 shrink truncate text-start font-semibold text-[var(--menu-text)]" style={{ fontSize: "var(--menu-dish)" }}>
                      <span dir="auto">{productName(locale, product)}</span>
                    </button>
                  ) : (
                    <h3 dir="auto" className="min-w-0 shrink truncate font-semibold text-[var(--menu-text)]" style={{ fontSize: "var(--menu-dish)" }}>
                      {productName(locale, product)}
                    </h3>
                  )}
                  <span className="mb-1 min-w-3 flex-1 border-b border-dotted border-[var(--menu-primary)]/30" />
                  <PricePair
                    product={product}
                    copy={copy}
                    locale={locale}
                    currency={menu.currency}
                    className="max-w-[46%] shrink-0 justify-end font-semibold text-[var(--menu-primary)]"
                    compareClassName="me-1 text-xs line-through opacity-50"
                  />
                </div>
                {description ? <p dir="auto" className="mt-1 line-clamp-2 leading-5 opacity-70" style={{ fontSize: "var(--menu-meta)" }}>{description}</p> : null}
                {product.unavailable ? <p className="mt-1 text-xs font-medium">{copy.soldOut}</p> : null}
              </div>
              {ordering.canOrder ? (
                <div className="relative size-8 shrink-0">
                  <ProductAddButton product={product} locale={locale} ordering={ordering} className="absolute inset-0" />
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
