"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import { PROMO_CATEGORY_ID } from "@/lib/menus/promo-offers";
import type { PublicCategory } from "@/lib/menus/public-menu";

import { PricePair, productDescription, productName, productSecondary } from "./menu-details";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuOrderingChrome } from "./menu-ordering-chrome";
import { MenuPromoOffers } from "./menu-promo-offers";
import { MenuSearchButton, MenuSearchOverlay } from "./menu-search-overlay";
import {
  BrandMark,
  MenuChromeTools,
  MenuStatus,
  ProductAddButton,
  ProductPhoto,
  brandRatingSubtitle,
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
  angle: number;
  animate: boolean;
};

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  axis: "x" | "y" | null;
};

const TURN_MS = 520;

export function FreshGreenMenu(props: ThemeProps) {
  const { menu, locale, copy, query, onQueryChange, language } = props;
  const ordering = useMenuOrdering(props);
  const hero = heroSource(menu);
  const [searchOpen, setSearchOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const draggedRef = useRef(false);
  const flipRef = useRef<Flip | null>(null);
  flipRef.current = flip;
  const rtl = locale === "ar";
  const closedAngle = rtl ? 180 : -180;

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

  function pageWidth() {
    return stageRef.current?.clientWidth || 320;
  }

  function finishFlip(nextIndex: number) {
    setIndex(nextIndex);
    setFlip(null);
  }

  function startTurn(target: number) {
    if (flip || target === safeIndex || target < 0 || target >= pages.length) {
      return;
    }
    const dir = target > safeIndex ? "next" : "prev";
    setFlip({
      dir,
      from: safeIndex,
      to: target,
      angle: dir === "next" ? 0 : closedAngle,
      animate: false,
    });
    requestAnimationFrame(() => {
      setFlip((current) =>
        current
          ? { ...current, angle: dir === "next" ? closedAngle : 0, animate: true }
          : current,
      );
    });
  }

  function goTo(target: number) {
    startTurn(target);
  }

  function goBy(step: number) {
    startTurn(safeIndex + step);
  }

  useEffect(() => {
    if (!flip?.animate) return;
    const done = flip.dir === "next" ? flip.angle === closedAngle : flip.angle === 0;
    if (!done) return;
    const timer = window.setTimeout(() => {
      finishFlip(flip.to);
    }, TURN_MS);
    return () => window.clearTimeout(timer);
  }, [closedAngle, flip]);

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

  function dragAngle(dx: number, dir: "next" | "prev") {
    const progress = Math.max(0, Math.min(1, Math.abs(dx) / (pageWidth() * 0.55)));
    if (dir === "next") {
      return closedAngle * progress;
    }
    return closedAngle * (1 - progress);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (flipRef.current?.animate || event.button !== 0) return;
    if (flipRef.current && !dragRef.current) {
      flipRef.current = null;
      setFlip(null);
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    };
    draggedRef.current = false;
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || flipRef.current?.animate) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.axis === "x") {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Synthetic or already-released pointers cannot be captured.
        }
      }
    }
    if (drag.axis !== "x") return;
    event.preventDefault();
    draggedRef.current = true;
    const forward = rtl ? dx > 0 : dx < 0;
    if (forward && safeIndex < pages.length - 1) {
      const nextFlip = {
        dir: "next" as const,
        from: safeIndex,
        to: safeIndex + 1,
        angle: dragAngle(dx, "next"),
        animate: false,
      };
      flipRef.current = nextFlip;
      setFlip(nextFlip);
      return;
    }
    if (!forward && safeIndex > 0) {
      const nextFlip = {
        dir: "prev" as const,
        from: safeIndex,
        to: safeIndex - 1,
        angle: dragAngle(dx, "prev"),
        animate: false,
      };
      flipRef.current = nextFlip;
      setFlip(nextFlip);
      return;
    }
    flipRef.current = null;
    setFlip(null);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const currentFlip = flipRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.axis !== "x" || !currentFlip || currentFlip.animate) {
      if (!currentFlip?.animate) {
        flipRef.current = null;
        setFlip(null);
      }
      return;
    }
    const dx = event.clientX - drag.startX;
    const progress = Math.min(1, Math.abs(dx) / (pageWidth() * 0.55));
    const commit = progress >= 0.22 || Math.abs(dx) >= 64;
    if (!commit) {
      const nextFlip = {
        ...currentFlip,
        angle: currentFlip.dir === "next" ? 0 : closedAngle,
        animate: true,
      };
      flipRef.current = nextFlip;
      setFlip(nextFlip);
      window.setTimeout(() => {
        flipRef.current = null;
        setFlip(null);
      }, TURN_MS);
      return;
    }
    const nextFlip = {
      ...currentFlip,
      angle: currentFlip.dir === "next" ? closedAngle : 0,
      animate: true,
    };
    flipRef.current = nextFlip;
    setFlip(nextFlip);
  }

  const pageLabel = copy.bookPage
    .replace("{current}", String(safeIndex + 1))
    .replace("{total}", String(pages.length));

  return (
    <>
      <div
        data-public-menu=""
        className="@container flex min-h-dvh flex-col"
        style={themeStyle(menu.appearance, "light")}
      >
        <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-[#f6f3ea] focus:px-4 focus:py-2">
          {copy.skipToMenu}
        </a>
        <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 px-4 py-3 @xl:px-6">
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
        </header>

        <main
          id="menu-content"
          className={`menu-book-stage mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 @xl:px-6 ${ordering.bottomPad}`}
        >
          <MenuStatus menu={menu} copy={copy} query="" />
          <div
            ref={stageRef}
            className="relative min-h-0 flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={(event) => {
              if (!draggedRef.current) return;
              event.preventDefault();
              event.stopPropagation();
              draggedRef.current = false;
            }}
          >
            <div className="absolute inset-y-3 start-0 w-3 rounded-s-md bg-[var(--menu-primary)] shadow-inner" aria-hidden="true" />
            <BookSheet
              page={pages[underIndex]}
              pageLabel={pageLabel}
              menuProps={props}
              ordering={ordering}
              hero={hero}
              pages={pages}
              onOpenCategory={openCategory}
            />
            {flip && topIndex != null && pages[topIndex] ? (
              <div
                className="menu-book-sheet absolute inset-0 z-10"
                style={{
                  transform: `rotateY(${flip.angle}deg)`,
                  transition: flip.animate ? `transform ${TURN_MS}ms ease-in-out` : "none",
                }}
              >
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
            ) : null}
          </div>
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
    <article className="menu-sheet absolute inset-0 ms-3 overflow-hidden rounded-e-[0.4rem]">
      <div className="pointer-events-none absolute inset-y-0 start-0 w-7 bg-gradient-to-r from-black/10 to-transparent rtl:bg-gradient-to-l" />
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 @xl:px-10 @xl:py-8">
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
        <p className="shrink-0 px-5 pb-4 text-center text-xs font-medium tracking-[0.18em] text-[var(--menu-primary)]/70">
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
        const secondary = productSecondary(locale, product);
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
                {secondary ? <p dir="auto" className="mt-0.5 opacity-60" style={{ fontSize: "var(--menu-meta)" }}>{secondary}</p> : null}
                {description ? <p dir="auto" className="mt-1 line-clamp-2 leading-5 opacity-70" style={{ fontSize: "var(--menu-meta)" }}>{description}</p> : null}
                {product.unavailable ? <p className="mt-1 text-xs font-medium">{copy.soldOut}</p> : null}
              </div>
              <div className="relative size-8 shrink-0">
                <ProductAddButton product={product} locale={locale} ordering={ordering} className="absolute inset-0" />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
