"use client";

import { ChevronLeft, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

import { formatMoney } from "@/lib/i18n/format";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import { filterPublicMenu, type PublicMenu, type PublicProduct } from "@/lib/menus/public-menu";

import { productDescription, productName } from "./menu-details";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";

import { themeStyle } from "./menu-theme-basics";
import {
  ProductAddButton,
  ProductPhoto,
  ProductPointsTag,
  canOpenProductCard,
  productLoyaltyPoints,
  type MenuProductsOrdering,
} from "./theme-parts";

type Props = {
  open: boolean;
  onClose: () => void;
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  query: string;
  onQueryChange: (value: string) => void;
  ordering?: MenuProductsOrdering;
  scheme?: "light" | "dark";
};

export function MenuSearchButton({
  label,
  onClick,
  className = "grid size-10 place-items-center rounded-full border border-black/10 text-[var(--menu-text)] transition hover:bg-black/5",
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      <Search className="size-4" aria-hidden="true" />
    </button>
  );
}

export function MenuThemeSearchOverlay({
  open,
  onCloseSearch,
  menu,
  locale,
  copy,
  query,
  onQueryChange,
  ordering,
  scheme = "light",
}: {
  open: boolean;
  onCloseSearch: () => void;
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  query: string;
  onQueryChange: (value: string) => void;
  ordering?: MenuProductsOrdering;
  scheme?: "light" | "dark";
}) {
  return (
    <MenuSearchOverlay
      open={open}
      onClose={() => {
        onCloseSearch();
        onQueryChange("");
      }}
      menu={menu}
      locale={locale}
      copy={copy}
      query={query}
      onQueryChange={onQueryChange}
      ordering={ordering}
      scheme={scheme}
    />
  );
}

export function MenuSearchOverlay({
  open,
  onClose,
  menu,
  locale,
  copy,
  query,
  onQueryChange,
  ordering,
  scheme = "light",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const trimmed = query.trim();
  const matches = useMemo(() => {
    if (!trimmed) return [] as PublicProduct[];
    const filtered = filterPublicMenu(menu, trimmed);
    return filtered.categories.flatMap((category) => category.products);
  }, [menu, trimmed]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)}
      className="fixed inset-0 z-[60] flex flex-col bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={themeStyle(menu.appearance, scheme)}
      role="dialog"
      aria-modal="true"
      aria-label={copy.searchLabel}
    >
      <div className="shrink-0 border-b border-[var(--menu-primary)]/15 bg-[var(--menu-bg)]/70 px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <button
            type="button"
            aria-label={copy.closeSearch}
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-[color-mix(in_srgb,var(--menu-primary)_12%,var(--menu-bg))]"
          >
            <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
          </button>
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{copy.searchLabel}</span>
            <Search
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[var(--menu-primary)]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              enterKeyHint="search"
              className="h-11 w-full rounded-2xl border border-[var(--menu-primary)]/20 bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] pe-10 ps-10 text-sm text-[var(--menu-text)] outline-none ring-[var(--menu-primary)]/30 placeholder:text-[var(--menu-text)]/45 focus:ring-2"
            />
            {query ? (
              <button
                type="button"
                aria-label={copy.closeSearch}
                onClick={() => onQueryChange("")}
                className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_16%,var(--menu-bg))] text-[var(--menu-text)]/70 before:absolute before:-inset-2 before:content-['']"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </label>
        </div>
      </div>

      <div className="scrollbar-menu min-h-0 flex-1 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto max-w-lg">
          {!trimmed ? (
            <p className="px-2 py-10 text-center text-sm text-[var(--menu-text)]/55">{copy.searchPlaceholder}</p>
          ) : matches.length === 0 ? (
            <EmptySearchState copy={copy} />
          ) : (
            <ul className="divide-y divide-[var(--menu-primary)]/12">
              {matches.map((product) => (
                <SearchResultRow
                  key={product.id}
                  product={product}
                  menu={menu}
                  locale={locale}
                  copy={copy}
                  ordering={ordering}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchResultRow({
  product,
  menu,
  locale,
  copy,
  ordering,
}: {
  product: PublicProduct;
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  ordering?: MenuProductsOrdering;
}) {
  const description = productDescription(locale, product);
  const points = productLoyaltyPoints(menu.ordering, product);
  const photo = product.imageUrls[0] ?? null;
  const customisable = product.variants.length > 0 || product.addons.length > 0;
  const clickable = canOpenProductCard(ordering, product);

  return (
    <li className="py-3.5">
      <div
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        aria-label={clickable ? productName(locale, product) : undefined}
        onClick={clickable ? () => ordering?.onOpen(product) : undefined}
        onKeyDown={
          clickable
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  ordering?.onOpen(product);
                }
              }
            : undefined
        }
        className={`flex w-full items-start gap-3 rounded-2xl px-2 py-1 text-start ${
          clickable ? "cursor-pointer active:scale-[0.99]" : product.unavailable ? "opacity-70" : ""
        }`}
      >
        <div className="min-w-0 flex-1">
          <h3 dir="auto" className="text-sm font-bold leading-5">
            {productName(locale, product)}
          </h3>
          {description ? (
            <p dir="auto" className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--menu-text)]/55">
              {description}
            </p>
          ) : null}
          {product.unavailable ? (
            <p className="mt-1 text-xs font-medium">{copy.soldOut}</p>
          ) : null}
          <p className="mt-2 text-sm font-bold text-[var(--menu-primary)] tabular-nums">
            {formatMoney(product.displayPriceMinor, menu.currency, locale) || product.priceLabel}
          </p>
        </div>
        <div className="w-[4.75rem] shrink-0 @xl:w-28">
          <div className="relative aspect-square overflow-hidden rounded-[var(--menu-radius)] ring-1 ring-[var(--menu-primary)]/15">
            <ProductPhoto src={photo} alt="" className="absolute inset-0 size-full object-cover" />
            <ProductPointsTag points={points} label={copy.productPointsTag} />
            <ProductAddButton product={product} locale={locale} ordering={ordering} />
          </div>
          {customisable ? (
            <p className="mt-1 text-center text-[10px] font-semibold text-[var(--menu-primary)]">
              {copy.customisable}
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function EmptySearchState({ copy }: { copy: PublicMenuCopy }) {
  return (
    <div className="flex flex-col items-center px-6 pb-16 pt-14 text-center">
      <div
        aria-hidden="true"
        className="relative mb-6 grid size-36 place-items-center rounded-full bg-[color-mix(in_oklab,var(--menu-primary)_12%,transparent)]"
      >
        <svg viewBox="0 0 120 120" className="size-28" fill="none">
          <ellipse cx="60" cy="88" rx="34" ry="8" fill="currentColor" opacity="0.12" />
          <path
            d="M28 70c0-18 14-32 32-32s32 14 32 32v4H28v-4Z"
            fill="currentColor"
            opacity="0.18"
          />
          <path
            d="M34 54c4-14 16-24 26-24 12 0 22 8 26 20"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <circle cx="78" cy="42" r="10" fill="var(--menu-primary)" opacity="0.9" />
          <path d="M74 42h8M78 38v8" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-lg font-bold tracking-tight">{copy.noMatches}</p>
      <p className="mt-2 text-sm text-[var(--menu-text)]/55">{copy.noMatchesHint}</p>
    </div>
  );
}
