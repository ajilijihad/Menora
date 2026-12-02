"use client";

import {
  ChevronLeft,
  Heart,
  Minus,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { CustomerBottomNav } from "@/components/customer/customer-bottom-nav";
import { formatMoney } from "@/lib/i18n/format";
import type { PublicCategory, PublicProduct } from "@/lib/menus/public-menu";

import {
  LabelList,
  OptionList,
  productDescription,
  productName,
  productSecondary,
} from "./menu-details";
import { MenuCheckoutSheet } from "./menu-checkout-sheet";
import {
  BrandMark,
  CategoryMark,
  MenuChromeTools,
  MenuStatus,
  ProductPhoto,
  heroSource,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";

type CartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  priceMinor: number;
  quantity: number;
};

type PendingAdd = {
  product: PublicProduct;
  variantId: string | null;
  addonIds: string[];
};

export function ModernDarkMenu({
  menu,
  locale,
  copy,
  query,
  search,
  language,
  ordersCopy,
  customerSignedIn = false,
  addresses = [],
  menuMode = "browse",
  onRequestOrder,
}: ThemeProps) {
  const hero = heroSource(menu);
  const orderingEnabled = menu.ordering.enabled;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placedCode, setPlacedCode] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
   const [shareNote, setShareNote] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAdd | null>(null);
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);
  const activeCategory = menu.categories.some((category) => category.id === pickedCategory)
    ? pickedCategory!
    : menu.categories[0]?.id ?? "";
  const canOrder = menuMode === "order" && customerSignedIn && orderingEnabled;

  const ui = locale === "ar"
    ? {
        add: "أضف",
        cart: "السلة",
        items: "عناصر",
        decrease: "أنقص",
        increase: "زد",  
        share: "مشاركة",
        shared: "تم نسخ الرابط",
        shareFailed: "تعذرت المشاركة",
        search: "بحث",
        closeSearch: "إغلاق البحث",
        confirm: "إضافة إلى السلة",
        chooseOptions: "الخيارات",
        off: "خصم",
      }
    : {
        add: "Add",
        cart: "Cart",
        items: "items",
        decrease: "Decrease",
        increase: "Increase", 
        share: "Share",
        shared: "Link copied",
        shareFailed: "Could not share",
        search: "Search",
        closeSearch: "Close search",
        confirm: "Add to cart",
        chooseOptions: "Options",
        off: "off",
      };

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalMinor = lines.reduce((sum, line) => sum + line.priceMinor * line.quantity, 0);
  const totalLabel = formatMoney(totalMinor, menu.currency, locale);
  const quantityByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of lines) {
      const productId = line.id.split(":")[0] ?? line.id;
      map.set(productId, (map.get(productId) ?? 0) + line.quantity);
    }
    return map;
  }, [lines]);
  const typeLabel = businessTypeLabel(menu.businessType, locale);
  const bottomNotice = menu.address ?? menu.phone ?? null;
  const showCustomerNav = Boolean(customerSignedIn && ordersCopy);
  const showBrowseBar = menuMode === "browse" && orderingEnabled && ordersCopy && !showCustomerNav;
  const showLoginBar = menuMode === "order" && !customerSignedIn && orderingEnabled && ordersCopy;
  const showAddressBar = Boolean(bottomNotice) && !showCustomerNav && !showBrowseBar && !showLoginBar && !(canOrder && count > 0);
  const bottomPad =
    showCustomerNav
      ? canOrder && count > 0
        ? "pb-[calc(10.5rem+env(safe-area-inset-bottom))]"
        : "pb-[calc(5.75rem+env(safe-area-inset-bottom))]"
      : (canOrder && count > 0) || showBrowseBar || showLoginBar || showAddressBar
        ? "pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
        : "pb-8";

  useEffect(() => {
    if (!shareNote) {
      return;
    }
    const timer = window.setTimeout(() => setShareNote(null), 1800);
    return () => window.clearTimeout(timer);
  }, [shareNote]);

  function startAdd(product: PublicProduct) {
    if (!canOrder || product.unavailable) {
      return;
    }
    if (product.variants.length > 0 || product.addons.length > 0) {
      setPending({
        product,
        variantId: product.variants[0]?.id ?? null,
        addonIds: [],
      });
      return;
    }
    commitAdd(product, null, []);
  }

  function commitAdd(product: PublicProduct, variantId: string | null, addonIds: string[]) {
    const variant = product.variants.find((option) => option.id === variantId) ?? null;
    const addons = product.addons.filter((option) => addonIds.includes(option.id));
    // Variants are full size prices (replace base). Add-ons stay additive.
    const priceMinor = linePriceMinor(product, variantId, addonIds);
    const suffix = [variant, ...addons]
      .filter(Boolean)
      .map((option) => productName(locale, option!))
      .join(", ");
    const name = suffix ? `${productName(locale, product)} (${suffix})` : productName(locale, product);
    const lineId = [product.id, variant?.id ?? "base", ...addons.map((option) => option.id).sort()].join(":");

    setLines((current) => {
      const existing = current.find((line) => line.id === lineId);
      if (!existing) {
        return [
          ...current,
          {
            id: lineId,
            productId: product.id,
            variantId: variant?.id ?? null,
            addonIds: addons.map((option) => option.id),
            name,
            priceMinor,
            quantity: 1,
          },
        ];
      }
      return current.map((line) => (line.id === lineId ? { ...line, quantity: line.quantity + 1 } : line));
    });
    setPending(null);
    setCartOpen(false);
  }

  function changeQuantity(id: string, delta: number) {
    setLines((current) =>
      current.flatMap((line) => {
        if (line.id !== id) {
          return [line];
        }
        const quantity = line.quantity + delta;
        return quantity > 0 ? [{ ...line, quantity }] : [];
      }),
    );
  }

  async function shareMenu() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: menu.name, text: menu.description ?? menu.name, url });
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
    <div data-public-menu="" className="min-h-dvh bg-[var(--menu-bg)] text-[var(--menu-text)]" style={themeStyle(menu.appearance, "light")}>
      <a href="#menu-content" className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:bg-[var(--menu-bg)] focus:px-4 focus:py-2">
        {copy.skipToMenu}
      </a>

      <div className="mx-auto min-h-dvh w-full max-w-lg">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-[var(--menu-bg)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
            <p dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-bold tracking-tight">
              {menu.name}
            </p>
            <div className="flex shrink-0 items-center gap-0.5">
               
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
            <ProductPhoto src={hero} alt="" className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
          </div>
        ) : null}

        <section className={`relative z-10 bg-[var(--menu-bg)] px-4 ${hero ? "-mt-5 rounded-t-3xl pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]" : "pt-3"} sm:px-5`}>
          <div className="flex items-start gap-3">
            <BrandMark
              menu={menu}
              className="flex min-w-0 flex-1 items-center gap-3"
              imageClassName="size-12 shrink-0 rounded-xl object-cover ring-1 ring-black/5"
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
          {typeLabel || menu.description ? (
            <p dir="auto" className="mt-2 text-sm leading-5 text-[var(--menu-text)]/65">
              {[typeLabel, menu.description].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </section>

        <nav
          aria-label={copy.categories}
          className="sticky top-[calc(2.75rem+env(safe-area-inset-top))] z-20 border-b border-black/5 bg-[var(--menu-bg)]/95 backdrop-blur-md"
        >
          <div className="flex items-stretch gap-1 px-2 sm:px-3">
            <ul className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {menu.categories.map((category) => {
                const active = category.id === activeCategory;
                return (
                  <li key={category.id} className="shrink-0">
                    <a
                      href={`#category-${category.id}`}
                      onClick={() => setPickedCategory(category.id)}
                      className={`relative flex h-11 items-center gap-1.5 px-2.5 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)] ${
                        active ? "font-bold text-[var(--menu-text)]" : "font-medium text-[var(--menu-text)]/55"
                      }`}
                    >
                      <CategoryMark category={category} />
                      <span dir="auto">{productName(locale, category)}</span>
                      {active ? <span aria-hidden="true" className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[var(--menu-text)]" /> : null}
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
            <section className="border-b border-black/5 px-4 py-4 sm:px-5" aria-label={copy.featured}>
              <h2 className="text-lg font-bold tracking-tight">{copy.featured}</h2>
              <ul className="mt-1 divide-y divide-black/5">
                {menu.featured.map((product) => (
                  <ProductRow
                    key={`featured-${product.id}`}
                    product={product}
                    menuCurrency={menu.currency}
                    locale={locale}
                    copy={copy}
                    ui={ui}
                    count={quantityByProduct.get(product.id)}
                    canOrder={canOrder}
                    onAdd={() => startAdd(product)}
                  />
                ))}
              </ul>
            </section>
          ) : null}

          {menu.categories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              menuCurrency={menu.currency}
              locale={locale}
              copy={copy}
              ui={ui}
              quantityByProduct={quantityByProduct}
              canOrder={canOrder}
              onAdd={startAdd}
            />
          ))}
        </main>
      </div>

      {canOrder && count > 0 ? (
        <div
          className={`fixed inset-x-0 z-40 px-3 pt-2 ${
            showCustomerNav
              ? "bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"
              : "bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          }`}
        >
          <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-black/5 bg-[var(--menu-bg)] shadow-[0_10px_30px_rgba(0,0,0,0.14)]">
            {cartOpen ? (
              <ul className="max-h-52 space-y-2 overflow-y-auto px-4 py-3 text-sm">
                {lines.map((line) => (
                  <li key={line.id} className="flex items-center gap-3">
                    <span dir="auto" className="min-w-0 flex-1 truncate font-medium">
                      {line.name}
                    </span>
                    <span className="tabular-nums text-[var(--menu-primary)]">
                      {formatMoney(line.priceMinor * line.quantity, menu.currency, locale)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`${ui.decrease} ${line.name}`}
                        onClick={() => changeQuantity(line.id, -1)}
                        className="grid size-7 place-items-center rounded-md border border-black/10"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-5 text-center tabular-nums">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={`${ui.increase} ${line.name}`}
                        onClick={() => changeQuantity(line.id, 1)}
                        className="grid size-7 place-items-center rounded-md border border-black/10"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
                {ordersCopy ? (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        setCheckoutOpen(true);
                      }}
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 text-sm font-semibold"
                    >
                      {ordersCopy.checkout}
                    </button>
                  </li>
                ) : null}
              </ul>
            ) : null}
            <button
              type="button"
              aria-expanded={cartOpen}
              onClick={() => setCartOpen((open) => !open)}
              className="flex w-full items-center justify-between gap-3 bg-[var(--menu-primary)] px-4 py-3.5 text-sm font-semibold text-[var(--menu-on-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-text)]"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="size-4" aria-hidden="true" />
                <span>{ui.cart}</span>
                <span className="rounded-full bg-black/15 px-2 py-0.5 text-xs tabular-nums">
                  {count} {ui.items}
                </span>
              </span>
              <span className="tabular-nums">{totalLabel}</span>
            </button>
          </div>
        </div>
      ) : showBrowseBar ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
          <p className="text-sm font-medium">{ordersCopy!.browseOnly}</p>
          <button
            type="button"
            onClick={() => onRequestOrder?.()}
            className="mt-1 text-sm font-semibold text-[var(--menu-primary)] underline-offset-4 hover:underline"
          >
            {ordersCopy!.gateOrder}
          </button>
        </div>
      ) : showLoginBar ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
          <a
            href={`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/menu/${menu.slug}`)}`}
            className="text-sm font-semibold text-[var(--menu-primary)] underline-offset-4 hover:underline"
          >
            {ordersCopy!.loginToOrder}
          </a>
        </div>
      ) : showAddressBar ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[color-mix(in_srgb,var(--menu-secondary)_28%,white)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-sm font-medium text-[var(--menu-text)]">
          <p dir="auto" className="mx-auto max-w-lg truncate">
            {bottomNotice}
          </p>
        </div>
      ) : null}

      {showCustomerNav && ordersCopy ? (
        <CustomerBottomNav
          locale={locale}
          copy={ordersCopy}
          homeHref={`/${locale}/menu/${menu.slug}`}
        />
      ) : null}

      {searchOpen ? (
        <div className="fixed inset-0 z-50">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label={ui.closeSearch} onClick={() => setSearchOpen(false)} />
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
            <div className="mx-auto mt-3 max-w-lg [&_input]:rounded-xl [&_input]:border-black/10 [&_input]:bg-black/[0.03]">{search}</div>
          </div>
        </div>
      ) : null}

      {pending ? (
        <OptionsSheet
          pending={pending}
          locale={locale}
          copy={copy}
          currency={menu.currency}
          confirmLabel={ui.confirm}
          title={ui.chooseOptions}
          onClose={() => setPending(null)}
          onChange={setPending}
          onConfirm={() => commitAdd(pending.product, pending.variantId, pending.addonIds)}
        />
      ) : null}

      {checkoutOpen && ordersCopy ? (
        <MenuCheckoutSheet
          menu={menu}
          locale={locale}
          copy={ordersCopy}
          lines={lines}
          addresses={addresses}
          onClose={() => setCheckoutOpen(false)}
          onPlaced={(code) => {
            setCheckoutOpen(false);
            setLines([]);
            setPlacedCode(code);
          }}
        />
      ) : null}

      {placedCode && ordersCopy ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/45 px-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 text-center text-zinc-900 shadow-2xl">
            <p className="text-lg font-bold">{ordersCopy.orderPlaced}</p>
            <p className="mt-2 text-sm text-zinc-600">
              {ordersCopy.orderPlacedBody.replace("{code}", placedCode)}
            </p>
            <button
              type="button"
              className="mt-4 inline-flex h-11 items-center rounded-full bg-[var(--menu-primary)] px-5 text-sm font-semibold text-[var(--menu-on-primary)]"
              onClick={() => setPlacedCode(null)}
            >
              OK
            </button>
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
  quantityByProduct,
  canOrder,
  onAdd,
}: {
  category: PublicCategory;
  menuCurrency: string;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  ui: { add: string; off: string };
  quantityByProduct: Map<string, number>;
  canOrder: boolean;
  onAdd: (product: PublicProduct) => void;
}) {
  return (
    <section id={`category-${category.id}`} className="scroll-mt-28 px-4 sm:px-5" style={{ paddingBlock: "var(--menu-space)" }}>
      <h2 dir="auto" className="mb-1 flex items-center gap-2 text-lg font-bold tracking-tight">
        <CategoryMark category={category} />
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
            count={quantityByProduct.get(product.id)}
            canOrder={canOrder}
            onAdd={() => onAdd(product)}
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
  count,
  canOrder,
  onAdd,
}: {
  product: PublicProduct;
  menuCurrency: string;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  ui: { add: string; off: string };
  count?: number;
  canOrder: boolean;
  onAdd: () => void;
}) {
  const description = productDescription(locale, product);
  const discount = product.discountPercent;
  const photo = product.imageUrls[0] ?? null;

  return (
    <li data-analytics-product={product.id} className="flex items-start gap-3 py-3.5">
      <div className="min-w-0 flex-1">
        <h3 dir="auto" className="text-[12px] font-bold leading-5">
          {productName(locale, product)}
        </h3> 
        {description ? (
          <p dir="auto" className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--menu-text)]/50">
            {description}
          </p>
        ) : null}
        <LabelList labels={product.labels} copy={copy} className="mt-1 flex flex-wrap gap-1 text-[10px] tracking-wide text-[var(--menu-text)]/55" />
        <OptionList label={copy.variants} options={product.variants} locale={locale} currency={menuCurrency} className="mt-1 text-xs text-[var(--menu-text)]/70" />
        <OptionList label={copy.addons} options={product.addons} locale={locale} currency={menuCurrency} className="mt-1 text-xs text-[var(--menu-text)]/70" />
        {product.unavailable ? <p className="mt-1 text-xs font-medium">{copy.soldOut}</p> : null}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <p className="text-sm font-bold text-[var(--menu-primary)]">
            <span className="tabular-nums">
              {formatMoney(product.priceMinor, menuCurrency, locale) || product.priceLabel}
            </span>
            {product.compareMinor !== null ? (
              <span className="ms-1.5 text-xs font-medium text-[var(--menu-text)]/40 line-through">
                <span className="sr-only">{copy.was} </span>
                <span className="tabular-nums">
                  {formatMoney(product.compareMinor, menuCurrency, locale) || product.compareAtLabel}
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

      <div className="relative w-[4.75rem] shrink-0 sm:w-28">
        <ProductPhoto
          src={photo}
          alt=""
          className="aspect-square w-full rounded-[var(--menu-radius)] object-cover ring-1 ring-black/5"
        />
        {canOrder && !product.unavailable ? (
          <button
            type="button"
            aria-label={`${ui.add} ${productName(locale, product)}`}
            onClick={onAdd}
            className="absolute -bottom-1 -end-1 grid size-6 place-items-center rounded-lg border
             border-black/10 bg-white text-[var(--menu-text)] shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
          >
            <Plus className="size-4" aria-hidden="true" />
            {count ? (
              <span className="absolute -top-1.5 -end-1.5 grid min-w-4 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold text-[var(--menu-on-primary)]">
                {count}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>
    </li>
  );
}

function OptionsSheet({
  pending,
  locale,
  copy,
  currency,
  confirmLabel,
  title,
  onClose,
  onChange,
  onConfirm,
}: {
  pending: PendingAdd;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  currency: string;
  confirmLabel: string;
  title: string;
  onClose: () => void;
  onChange: (next: PendingAdd) => void;
  onConfirm: () => void;
}) {
  const { product } = pending;
  const totalMinor = linePriceMinor(product, pending.variantId, pending.addonIds);
  const totalCompare = lineListMinor(product, pending.variantId, pending.addonIds);

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-black/45" aria-label={copy.closeMenu} onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--menu-bg)] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--menu-text)]/55">{title}</p>
            <h2 dir="auto" className="truncate text-lg font-bold">
              {productName(locale, product)}
            </h2>
          </div>
          <button type="button" aria-label={copy.closeMenu} onClick={onClose} className="grid size-9 place-items-center rounded-full border border-black/10">
            <X className="size-4" />
          </button>
        </div>

        {product.variants.length > 0 ? (
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-semibold">{copy.variants}</legend>
            <ul className="space-y-2">
              {product.variants.map((option) => (
                  <li key={option.id}>
                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/8 px-3 py-2.5 text-sm">
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="radio"
                          name={`variant-${product.id}`}
                          checked={pending.variantId === option.id}
                          onChange={() => onChange({ ...pending, variantId: option.id })}
                        />
                        <span dir="auto">{productName(locale, option)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums text-[var(--menu-text)]/70">
                        <span className="font-medium text-[var(--menu-primary)]">
                          {formatMoney(option.priceMinor, currency, locale) || option.priceLabel}
                        </span>
                        {option.listMinor !== null && option.listMinor > option.priceMinor ? (
                          <span className="text-xs text-[var(--menu-text)]/40 line-through">
                            <span className="sr-only">{copy.was} </span>
                            {formatMoney(option.listMinor, currency, locale)}
                          </span>
                        ) : null}
                      </span>
                    </label>
                  </li>
              ))}
            </ul>
          </fieldset>
        ) : null}

        {product.addons.length > 0 ? (
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-semibold">{copy.addons}</legend>
            <ul className="space-y-2">
              {product.addons.map((option) => {
                const checked = pending.addonIds.includes(option.id);
                return (
                  <li key={option.id}>
                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/8 px-3 py-2.5 text-sm">
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            onChange({
                              ...pending,
                              addonIds: checked
                                ? pending.addonIds.filter((id) => id !== option.id)
                                : [...pending.addonIds, option.id],
                            })
                          }
                        />
                        <span dir="auto">{productName(locale, option)}</span>
                      </span>
                      <span className="tabular-nums text-[var(--menu-text)]/70">
                        +{formatMoney(option.priceMinor, currency, locale) || option.priceLabel}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ) : null}

        <button
          type="button"
          onClick={onConfirm}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--menu-primary)] px-4 py-3.5 text-sm font-semibold text-[var(--menu-on-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-text)]"
        >
          <span>{confirmLabel}</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span>{formatMoney(totalMinor, currency, locale)}</span>
            {totalCompare !== null ? (
              <span className="text-xs font-medium text-[var(--menu-on-primary)]/70 line-through">
                {formatMoney(totalCompare, currency, locale)}
              </span>
            ) : null}
          </span>
        </button>
      </div>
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
      className="grid size-9 place-items-center rounded-full text-[var(--menu-text)] transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
    >
      {children}
    </button>
  );
}

function linePriceMinor(product: PublicProduct, variantId: string | null, addonIds: string[]) {
  const variant = product.variants.find((option) => option.id === variantId) ?? null;
  const addonsTotal = product.addons
    .filter((option) => addonIds.includes(option.id))
    .reduce((sum, option) => sum + option.priceMinor, 0);
  const base = variant ? variant.priceMinor : product.priceMinor;
  return base + addonsTotal;
}

function lineListMinor(product: PublicProduct, variantId: string | null, addonIds: string[]) {
  const variant = product.variants.find((option) => option.id === variantId) ?? null;
  const addonsTotal = product.addons
    .filter((option) => addonIds.includes(option.id))
    .reduce((sum, option) => sum + option.priceMinor, 0);
  const baseList = variant
    ? (variant.listMinor ?? variant.priceMinor)
    : (product.compareMinor ?? product.priceMinor);
  const totalList = baseList + addonsTotal;
  const totalSale = linePriceMinor(product, variantId, addonIds);
  return totalList > totalSale ? totalList : null;
}

function businessTypeLabel(type: ThemeProps["menu"]["businessType"], locale: ThemeProps["locale"]) {
  if (locale === "ar") {
    if (type === "restaurant") return "مطعم";
    if (type === "cafe") return "مقهى";
    if (type === "bakery") return "مخبز";
    return null;
  }
  if (type === "restaurant") return "Restaurant";
  if (type === "cafe") return "Cafe";
  if (type === "bakery") return "Bakery";
  return null;
}
