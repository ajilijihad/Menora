"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Minus,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Tag,
  Ticket,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { CustomerBottomNav } from "@/components/customer/customer-bottom-nav";
import { MenuRatingSummary } from "@/components/reviews/menu-rating-summary";
import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type {
  PublicCategory,
  PublicProduct,
} from "@/lib/menus/public-menu";
import {
  clearPersistedCart,
  readPersistedCart,
  writePersistedCart,
} from "@/lib/orders/menu-cart";
import {
  cartLineId,
  discardConsumedReorderMemory,
  isReorderSeedConsumed,
  markReorderSeedConsumed,
  peekConsumedReorderSeed,
  readReorderCart,
  type ReorderCartLine,
} from "@/lib/orders/reorder-cart";
import {
  discountedProducts,
  promoCategory,
  PROMO_CATEGORY_ID,
} from "@/lib/menus/promo-offers";
import { previewCouponAction } from "@/modules/orders/coupons";

import {
  LabelList,
  productDescription,
  productName,
  productSecondary,
} from "./menu-details";
import { MenuActiveOrderBar } from "./menu-active-order-bar";
import { MenuAdsBanner } from "./menu-ads-banner";
import { MenuDeliveryInfoBar } from "./menu-delivery-info-bar";
import { MenuPromoOffers } from "./menu-promo-offers";
import {
  BrandMark,
  CategoryMark,
  MenuChromeTools,
  MenuStatus,
  ProductPhoto,
  ProductPointsTag,
  heroSource,
  productLoyaltyPoints,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";

const MenuCheckoutSheet = dynamic(
  () => import("./menu-checkout-sheet").then((module) => ({ default: module.MenuCheckoutSheet })),
);

type CartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  nameSecondary: string | null;
  imageUrl: string | null;
  priceMinor: number;
  quantity: number;
};

function mergeCartLines(
  source: Array<{
    productId: string;
    variantId: string | null;
    addonIds: string[];
    name: string;
    nameSecondary: string | null;
    imageUrl: string | null;
    priceMinor: number;
    quantity: number;
  }>,
): CartLine[] {
  const merged = new Map<string, CartLine>();
  for (const line of source) {
    const id = cartLineId(line.productId, line.variantId, line.addonIds);
    const existing = merged.get(id);
    if (existing) {
      existing.quantity += line.quantity;
      continue;
    }
    merged.set(id, {
      id,
      productId: line.productId,
      variantId: line.variantId,
      addonIds: line.addonIds,
      name: line.name,
      nameSecondary: line.nameSecondary,
      imageUrl: line.imageUrl,
      priceMinor: line.priceMinor,
      quantity: line.quantity,
    });
  }
  return [...merged.values()];
}

function cartLinesFromReorder(businessId: string): CartLine[] {
  const payload = readReorderCart(businessId);
  if (!payload) {
    return [];
  }
  return mergeCartLines(payload.lines);
}

function toPersistedLines(lines: CartLine[]) {
  return lines.map((line) => ({
    productId: line.productId,
    variantId: line.variantId,
    addonIds: line.addonIds,
    name: line.name,
    nameSecondary: line.nameSecondary,
    imageUrl: line.imageUrl,
    priceMinor: line.priceMinor,
    quantity: line.quantity,
  }));
}

function loadInitialCart(
  businessId: string,
  initialCartLines: ReorderCartLine[],
): CartLine[] {
  if (typeof window === "undefined") {
    return initialCartLines.length > 0 ? mergeCartLines(initialCartLines) : [];
  }

  if (!isReorderSeedConsumed(businessId)) {
    const seeded =
      initialCartLines.length > 0
        ? mergeCartLines(initialCartLines)
        : cartLinesFromReorder(businessId);
    if (seeded.length > 0) {
      markReorderSeedConsumed(businessId, toPersistedLines(seeded));
      writePersistedCart(businessId, toPersistedLines(seeded));
      return seeded;
    }
  } else {
    const kept = peekConsumedReorderSeed(businessId);
    if (kept && kept.length > 0) {
      return mergeCartLines(kept);
    }
  }

  return mergeCartLines(readPersistedCart(businessId));
}

type AppliedCoupon = {
  code: string;
  discountCents: number;
};

type PendingAdd = {
  product: PublicProduct;
  variantId: string | null;
  addonIds: string[];
  quantity: number;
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
  customerUserId = null,
  addresses = [],
  activeOrders = [],
  menuMode = "browse",
  onRequestOrder,
  initialCartLines = [],
}: ThemeProps) {
  const hero = heroSource(menu);
  const orderingEnabled = menu.ordering.enabled;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null,
  );
  const [placedCode, setPlacedCode] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAdd | null>(null);
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);
  const [trackingActive, setTrackingActive] = useState(activeOrders.length > 0);
  const [trackingCount, setTrackingCount] = useState(activeOrders.length);
  const [trackingCollapsed, setTrackingCollapsed] = useState(false);
  useEffect(() => {
    setTrackingActive(activeOrders.length > 0);
    setTrackingCount(activeOrders.length);
    if (activeOrders.length === 0) {
      setTrackingCollapsed(false);
    }
  }, [activeOrders]);

  const cartLoadedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (menuMode !== "order" || !customerSignedIn || !orderingEnabled) {
      setCartReady(true);
      return;
    }
    const loadKey = `${menu.businessId}:${initialCartLines.length > 0 ? "reorder" : "cart"}`;
    if (cartLoadedKeyRef.current === loadKey) {
      setCartReady(true);
      return;
    }
    cartLoadedKeyRef.current = loadKey;
    setLines(loadInitialCart(menu.businessId, initialCartLines));
    setCartReady(true);
  }, [customerSignedIn, initialCartLines, menu.businessId, menuMode, orderingEnabled]);

  useEffect(() => {
    if (!cartReady || menuMode !== "order" || !customerSignedIn || !orderingEnabled) {
      return;
    }
    writePersistedCart(menu.businessId, toPersistedLines(lines));
  }, [cartReady, customerSignedIn, lines, menu.businessId, menuMode, orderingEnabled]);

  const promoProducts = useMemo(() => discountedProducts(menu), [menu]);
  const promoSection = useMemo(
    () =>
      promoProducts.length > 0
        ? promoCategory(promoProducts, copy.promoCategory, copy.promoCategory)
        : null,
    [copy.promoCategory, promoProducts],
  );
  const navCategories = useMemo(
    () => (promoSection ? [promoSection, ...menu.categories] : menu.categories),
    [menu.categories, promoSection],
  );
  const activeCategory = navCategories.some(
    (category) => category.id === pickedCategory,
  )
    ? pickedCategory!
    : (navCategories[0]?.id ?? "");
  const canOrder = menuMode === "order" && customerSignedIn && orderingEnabled;

  const ui =
    locale === "ar"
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
          confirm: "أضف إلى السلة",
          chooseOptions: "تخصيص الطلب",
          chooseSize: "اختر الحجم المناسب",
          addMore: "يمكنك إضافة المزيد",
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
          chooseOptions: "Customize order",
          chooseSize: "Choose a size",
          addMore: "You can add more",
          off: "off",
        };

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotalMinor = lines.reduce(
    (sum, line) => sum + line.priceMinor * line.quantity,
    0,
  );
  const discountMinor = Math.min(
    appliedCoupon?.discountCents ?? 0,
    subtotalMinor,
  );
  const totalMinor = Math.max(0, subtotalMinor - discountMinor);
  const totalLabel = formatMoney(totalMinor, menu.currency, locale);

  useEffect(() => {
    if (lines.length === 0) {
      setAppliedCoupon(null);
      setCartOpen(false);
      discardConsumedReorderMemory(menu.businessId);
    }
  }, [lines.length, menu.businessId]);

  useEffect(() => {
    if (!appliedCoupon) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void previewCouponAction({
        businessId: menu.businessId,
        code: appliedCoupon.code,
        subtotalCents: subtotalMinor,
      }).then((result) => {
        if (cancelled) {
          return;
        }
        if (!result.ok) {
          setAppliedCoupon(null);
          return;
        }
        setAppliedCoupon({
          code: result.code,
          discountCents: result.discountCents,
        });
      });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [appliedCoupon?.code, menu.businessId, subtotalMinor]);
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
  const showBrowseBar =
    menuMode === "browse" && orderingEnabled && ordersCopy && !showCustomerNav;
  const showLoginBar =
    menuMode === "order" && !customerSignedIn && orderingEnabled && ordersCopy;
  const showAddressBar =
    Boolean(bottomNotice) &&
    !showCustomerNav &&
    !showBrowseBar &&
    !showLoginBar &&
    !(canOrder && count > 0);
  const showTrackingBar =
    trackingActive && !trackingCollapsed && showCustomerNav && Boolean(customerUserId);
  const showTrackingChip =
    trackingActive && trackingCollapsed && showCustomerNav && Boolean(customerUserId);
  const cartRaised = canOrder && count > 0;
  const bottomPad = showCustomerNav
    ? cartRaised && showTrackingBar
      ? "pb-[calc(16.5rem+env(safe-area-inset-bottom))]"
      : cartRaised
        ? "pb-[calc(10.5rem+env(safe-area-inset-bottom))]"
        : showTrackingBar
          ? "pb-[calc(11.5rem+env(safe-area-inset-bottom))]"
          : "pb-[calc(5.75rem+env(safe-area-inset-bottom))]"
    : cartRaised || showBrowseBar || showLoginBar || showAddressBar
      ? "pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
      : "pb-8";
  const trackingBottomClass = showCustomerNav
    ? "bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"
    : "bottom-[max(0.75rem,env(safe-area-inset-bottom))]";
  const cartBottomClass = showCustomerNav
    ? showTrackingBar
      ? "bottom-[calc(10.75rem+env(safe-area-inset-bottom))]"
      : "bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"
    : "bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]";

  useEffect(() => {
    if (!shareNote) {
      return;
    }
    const timer = window.setTimeout(() => setShareNote(null), 1800);
    return () => window.clearTimeout(timer);
  }, [shareNote]);

  function openDetails(product: PublicProduct) {
    if (product.unavailable) {
      return;
    }
    if (!canOrder) {
      onRequestOrder?.();
      return;
    }
    setPending({
      product,
      variantId: product.variants[0]?.id ?? null,
      addonIds: [],
      quantity: 1,
    });
  }

  function quickAdd(product: PublicProduct) {
    if (product.unavailable) {
      return;
    }
    if (!canOrder) {
      onRequestOrder?.();
      return;
    }
    const customisable =
      product.variants.length > 0 || product.addons.length > 0;
    if (customisable) {
      openDetails(product);
      return;
    }
    commitAdd(product, null, [], 1);
  }

  function commitAdd(
    product: PublicProduct,
    variantId: string | null,
    addonIds: string[],
    quantity: number,
  ) {
    const variant =
      product.variants.find((option) => option.id === variantId) ?? null;
    const addons = product.addons.filter((option) =>
      addonIds.includes(option.id),
    );
    // Variants are full size prices (replace base). Add-ons stay additive.
    const priceMinor = linePriceMinor(product, variantId, addonIds);
    const suffix = [variant, ...addons]
      .filter(Boolean)
      .map((option) => productName(locale, option!))
      .join(", ");
    const baseName = productName(locale, product);
    const name = suffix ? `${baseName} (${suffix})` : baseName;
    const secondaryBase = productSecondary(locale, product);
    const nameSecondary = secondaryBase
      ? suffix
        ? `${secondaryBase} (${suffix})`
        : secondaryBase
      : null;
    const lineId = [
      product.id,
      variant?.id ?? "base",
      ...addons.map((option) => option.id).sort(),
    ].join(":");
    const addQty = Math.max(1, quantity);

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
            nameSecondary,
            imageUrl: product.imageUrls[0] ?? null,
            priceMinor,
            quantity: addQty,
          },
        ];
      }
      return current.map((line) =>
        line.id === lineId
          ? { ...line, quantity: line.quantity + addQty }
          : line,
      );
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

      {showCustomerNav && customerUserId && ordersCopy ? (
        <MenuActiveOrderBar
          businessId={menu.businessId}
          userId={customerUserId}
          locale={locale}
          copy={ordersCopy}
          initial={activeOrders}
          bottomOffsetClassName={trackingBottomClass}
          collapsed={trackingCollapsed}
          onCollapse={() => setTrackingCollapsed(true)}
          onActiveChange={(active) => {
            setTrackingActive(active);
            if (!active) {
              setTrackingCollapsed(false);
            }
          }}
          onCountChange={setTrackingCount}
        />
      ) : null}

      {canOrder && count > 0 && !cartOpen && !checkoutOpen && ordersCopy ? (
        <div
          className={`fixed inset-x-0 z-40 px-3 pt-2 ${cartBottomClass}`}
        >
          <div className="mx-auto mb-4 flex w-full max-w-lg items-center gap-2.5 rounded-full bg-[var(--menu-primary)] p-2 ps-2.5 pe-2 text-[var(--menu-on-primary)] shadow-[0_12px_28px_rgba(0,0,0,0.22)]">
            <button
              type="button"
              aria-expanded={false}
              onClick={() => setCartOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-[var(--menu-primary)] shadow-sm">
                <ShoppingBag className="size-5" aria-hidden="true" />
                <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold leading-5 text-white ring-2 ring-white tabular-nums">
                  {count}
                </span>
              </span>
              <span
                className="mx-0.5 hidden h-8 w-px shrink-0 bg-white/30 sm:block"
                aria-hidden="true"
              />
              <span className="shrink-0 pe-1 text-start">
                <span className="block text-[10px] font-medium text-white/85">
                  {ordersCopy.total}
                </span>
                <span className="block text-sm font-extrabold tabular-nums leading-tight">
                  {totalLabel}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-bold text-[var(--menu-primary)] shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{ordersCopy.completeOrder}</span>
              <ArrowRight
                className="size-4 rtl:rotate-180"
                aria-hidden="true"
              />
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

      {pending ? (
        <OptionsSheet
          pending={pending}
          locale={locale}
          copy={copy}
          currency={menu.currency}
          points={productLoyaltyPoints(menu.ordering, pending.product)}
          confirmLabel={ui.confirm}
          title={ui.chooseOptions}
          chooseSizeHint={ui.chooseSize}
          addMoreHint={ui.addMore}
          decreaseLabel={ui.decrease}
          increaseLabel={ui.increase}
          onClose={() => setPending(null)}
          onChange={setPending}
          onConfirm={() =>
            commitAdd(
              pending.product,
              pending.variantId,
              pending.addonIds,
              pending.quantity,
            )
          }
        />
      ) : null}

      {cartOpen && ordersCopy && count > 0 ? (
        <CartSheet
          lines={lines}
          locale={locale}
          currency={menu.currency}
          businessId={menu.businessId}
          copy={ordersCopy}
          decreaseLabel={ui.decrease}
          increaseLabel={ui.increase}
          subtotalMinor={subtotalMinor}
          discountMinor={discountMinor}
          totalMinor={totalMinor}
          appliedCoupon={appliedCoupon}
          onClose={() => setCartOpen(false)}
          onClearCart={() => {
            setLines([]);
            clearPersistedCart(menu.businessId);
            discardConsumedReorderMemory(menu.businessId);
            setCartOpen(false);
          }}
          onChangeQuantity={changeQuantity}
          onCouponApplied={setAppliedCoupon}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />
      ) : null}

      {checkoutOpen && ordersCopy ? (
        <MenuCheckoutSheet
          menu={menu}
          locale={locale}
          copy={ordersCopy}
          lines={lines}
          addresses={addresses}
          couponCode={appliedCoupon?.code ?? null}
          discountCents={discountMinor}
          onClose={() => setCheckoutOpen(false)}
          onPlaced={(code) => {
            setCheckoutOpen(false);
            setAppliedCoupon(null);
            setLines([]);
            clearPersistedCart(menu.businessId);
            discardConsumedReorderMemory(menu.businessId);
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

function CartSheet({
  lines,
  locale,
  currency,
  businessId,
  copy,
  decreaseLabel,
  increaseLabel,
  subtotalMinor,
  discountMinor,
  totalMinor,
  appliedCoupon,
  onClose,
  onClearCart,
  onChangeQuantity,
  onCouponApplied,
  onCheckout,
}: {
  lines: CartLine[];
  locale: ThemeProps["locale"];
  currency: string;
  businessId: string;
  copy: OrdersCopy;
  decreaseLabel: string;
  increaseLabel: string;
  subtotalMinor: number;
  discountMinor: number;
  totalMinor: number;
  appliedCoupon: AppliedCoupon | null;
  onClose: () => void;
  onClearCart: () => void;
  onChangeQuantity: (id: string, delta: number) => void;
  onCouponApplied: (coupon: AppliedCoupon | null) => void;
  onCheckout: () => void;
}) {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code ?? "");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/45"
        aria-label={copy.cartTitle}
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-white shadow-2xl">
        <div className="relative shrink-0 px-4 pb-3 pt-3">
          <div
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300/80"
            aria-hidden="true"
          />
          <div className="absolute end-3 top-3 flex items-center gap-1.5">
            <button
              type="button"
              aria-label={copy.clearCart}
              onClick={onClearCart}
              className="grid size-9 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </button>
            <button
              type="button"
              aria-label={copy.closeOrder}
              onClick={onClose}
              className="grid size-9 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex items-center gap-3 pe-24">
            <span className="grid size-11 place-items-center rounded-full bg-[var(--menu-primary)] text-[var(--menu-on-primary)] shadow-sm">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold tracking-tight text-neutral-900">
                {copy.cartTitle}
              </h2>
              <p className="mt-1 inline-flex rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_12%,white)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--menu-primary)]">
                {copy.cartItemsBadge.replace("{count}", String(itemCount))}
              </p>
            </div>
          </div>
        </div>

        <ul className="min-h-0 flex-1 overflow-y-auto px-4">
          {lines.map((line, index) => (
            <li
              key={line.id}
              className={`flex items-center gap-3 py-3.5 ${index > 0 ? "border-t border-neutral-100" : ""}`}
            >
              <div className="size-14 shrink-0 overflow-hidden rounded-2xl bg-neutral-100">
                <ProductPhoto
                  src={line.imageUrl}
                  alt={line.name}
                  className="size-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  dir="auto"
                  className="truncate text-xs font-bold text-neutral-900"
                >
                  {line.name}
                </p>
                <p className="mt-1 text-xs font-bold tabular-nums text-[var(--menu-primary)]">
                  {formatMoney(
                    line.priceMinor * line.quantity,
                    currency,
                    locale,
                  )}
                </p>
              </div>
              <div className="inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full border border-neutral-200 bg-white px-1 shadow-sm">
                <button
                  type="button"
                  aria-label={`${decreaseLabel} ${line.name}`}
                  onClick={() => onChangeQuantity(line.id, -1)}
                  className="grid size-8 place-items-center rounded-full text-neutral-700"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="min-w-5 text-center text-sm font-bold tabular-nums text-neutral-900">
                  {line.quantity}
                </span>
                <button
                  type="button"
                  aria-label={`${increaseLabel} ${line.name}`}
                  onClick={() => onChangeQuantity(line.id, 1)}
                  className="grid size-8 place-items-center rounded-full text-neutral-700"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="shrink-0 border-t border-neutral-100 bg-white px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
          <div className="mb-3 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_7%,white)] px-3 py-3">
            {appliedCoupon ? (
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-800">
                  <Ticket
                    className="size-4 text-[var(--menu-primary)]"
                    aria-hidden="true"
                  />
                  <span>
                    {copy.couponApplied}: {appliedCoupon.code}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onCouponApplied(null);
                    setCouponInput("");
                    setCouponError(null);
                    setCouponOpen(false);
                  }}
                  className="text-sm font-semibold text-[var(--menu-primary)]"
                >
                  {copy.couponRemove}
                </button>
              </div>
            ) : couponOpen ? (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value.toUpperCase());
                      setCouponError(null);
                    }}
                    placeholder={copy.couponPlaceholder}
                    className="h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-sm uppercase tracking-wide"
                  />
                  <button
                    type="button"
                    disabled={pending || couponInput.trim().length < 2}
                    onClick={() => {
                      setCouponError(null);
                      startTransition(async () => {
                        const result = await previewCouponAction({
                          businessId,
                          code: couponInput,
                          subtotalCents: subtotalMinor,
                        });
                        if (!result.ok) {
                          setCouponError(copy.messages[result.message]);
                          return;
                        }
                        onCouponApplied({
                          code: result.code,
                          discountCents: result.discountCents,
                        });
                        setCouponOpen(false);
                      });
                    }}
                    className="h-11 shrink-0 rounded-xl bg-[var(--menu-primary)] px-3 text-sm font-semibold text-[var(--menu-on-primary)] disabled:opacity-60"
                  >
                    {copy.couponApply}
                  </button>
                </div>
                {couponError ? (
                  <p className="text-xs font-medium text-red-600">
                    {couponError}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700">
                  <Ticket
                    className="size-4 text-[var(--menu-primary)]"
                    aria-hidden="true"
                  />
                  <span>{copy.couponPrompt}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setCouponOpen(true)}
                  className="text-sm font-bold text-[var(--menu-primary)]"
                >
                  {copy.couponAdd}
                </button>
              </div>
            )}
          </div>

          <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_10%,white)] px-4 py-3">
            <div>
              <p className="text-sm font-bold text-neutral-900">{copy.total}</p>
              {discountMinor > 0 ? (
                <p className="mt-0.5 text-[11px] font-medium text-neutral-500">
                  {copy.discount}: -
                  {formatMoney(discountMinor, currency, locale)}
                </p>
              ) : null}
            </div>
            <p className="text-lg font-extrabold tabular-nums text-[var(--menu-primary)]">
              {formatMoney(totalMinor, currency, locale)}
            </p>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)] shadow-md"
          >
            <Wallet className="size-4 shrink-0" aria-hidden="true" />
            <span>{copy.completeOrder}</span>
            <ArrowRight
              className="size-4 shrink-0 rtl:rotate-180"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}

function OptionsSheet({
  pending,
  locale,
  copy,
  currency,
  points,
  confirmLabel,
  chooseSizeHint,
  addMoreHint,
  decreaseLabel,
  increaseLabel,
  onClose,
  onChange,
  onConfirm,
}: {
  pending: PendingAdd;
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  currency: string;
  points: number;
  confirmLabel: string;
  title: string;
  chooseSizeHint: string;
  addMoreHint: string;
  decreaseLabel: string;
  increaseLabel: string;
  onClose: () => void;
  onChange: (next: PendingAdd) => void;
  onConfirm: () => void;
}) {
  const { product } = pending;
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const unitMinor = linePriceMinor(
    product,
    pending.variantId,
    pending.addonIds,
  );
  const totalMinor = unitMinor * pending.quantity;
  const description = productDescription(locale, product);
  const photo = product.imageUrls[0] ?? null;
  const hasVariants = product.variants.length > 0;
  const name = productName(locale, product);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/45"
        aria-label={copy.closeMenu}
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.5rem] bg-white text-neutral-900 shadow-2xl">
        <div className="relative shrink-0">
          <div className="relative aspect-[5/4] w-full overflow-hidden bg-neutral-100">
            <ProductPhoto
              src={photo}
              alt={name}
              className="size-full object-cover"
            />
            <ProductPointsTag
              points={points}
              label={copy.productPointsTag}
              className="absolute top-3 end-3 z-[1]"
            />
          </div>
          <button
            type="button"
            aria-label={copy.closeMenu}
            onClick={onClose}
            className="absolute start-3 top-3 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
          <h2 dir="auto" className="text-[1.35rem] font-extrabold leading-tight tracking-tight">
            {name}
          </h2>

          {description ? (
            <button
              type="button"
              onClick={() => setDescriptionOpen((open) => !open)}
              className="mt-2 flex w-full items-start gap-2 text-start"
            >
              <p
                dir="auto"
                className={`min-w-0 flex-1 text-sm leading-5 text-neutral-500 ${
                  descriptionOpen ? "" : "line-clamp-2"
                }`}
              >
                {description}
              </p>
              <ChevronDown
                className={`mt-0.5 size-4 shrink-0 text-neutral-400 transition ${
                  descriptionOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          ) : null}

          <LabelList
            labels={product.labels}
            copy={copy}
            className="mt-3 flex flex-wrap gap-1.5"
            itemClassName="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200/80"
          />

          {product.freeDelivery ? (
            <span className="mt-2 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
              {copy.productFreeDelivery}
            </span>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {hasVariants ? (
              <fieldset>
                <legend className="sr-only">{chooseSizeHint}</legend>
                <ul className="space-y-2.5">
                  {product.variants.map((option) => {
                    const selected = pending.variantId === option.id;
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            onChange({ ...pending, variantId: option.id })
                          }
                          className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-start transition ${
                            selected
                              ? "border-neutral-900 bg-white"
                              : "border-neutral-200 bg-white"
                          }`}
                        >
                          <span
                            dir="auto"
                            className="min-w-0 flex-1 text-sm font-semibold text-neutral-900"
                          >
                            {productName(locale, option)}
                          </span>
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-neutral-900">
                            {formatMoney(option.priceMinor, currency, locale) ||
                              option.priceLabel}
                          </span>
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                              selected
                                ? "border-neutral-900"
                                : "border-neutral-300"
                            }`}
                            aria-hidden="true"
                          >
                            {selected ? (
                              <span className="size-2.5 rounded-full bg-neutral-900" />
                            ) : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : (
              <div className="flex w-full items-center gap-3 rounded-2xl border border-neutral-900 px-3.5 py-3.5">
                <span dir="auto" className="min-w-0 flex-1 text-sm font-semibold">
                  {name}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatMoney(product.priceMinor, currency, locale) ||
                    product.priceLabel}
                </span>
                <span
                  className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-neutral-900"
                  aria-hidden="true"
                >
                  <span className="size-2.5 rounded-full bg-neutral-900" />
                </span>
              </div>
            )}

            {product.addons.length > 0 ? (
              <fieldset className="pt-1">
                <legend className="mb-2 text-sm font-bold text-neutral-900">
                  {addMoreHint}
                </legend>
                <ul className="space-y-2.5">
                  {product.addons.map((option) => {
                    const checked = pending.addonIds.includes(option.id);
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          aria-pressed={checked}
                          onClick={() =>
                            onChange({
                              ...pending,
                              addonIds: checked
                                ? pending.addonIds.filter((id) => id !== option.id)
                                : [...pending.addonIds, option.id],
                            })
                          }
                          className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-start transition ${
                            checked
                              ? "border-neutral-900 bg-white"
                              : "border-neutral-200 bg-white"
                          }`}
                        >
                          <span
                            dir="auto"
                            className="min-w-0 flex-1 text-sm font-semibold text-neutral-900"
                          >
                            {productName(locale, option)}
                          </span>
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-neutral-900">
                            +
                            {formatMoney(option.priceMinor, currency, locale) ||
                              option.priceLabel}
                          </span>
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-md border ${
                              checked
                                ? "border-neutral-900 bg-neutral-900 text-white"
                                : "border-neutral-300 bg-white text-transparent"
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : null}
          </div>
        </div>

        <div className="shrink-0 border-t border-neutral-100 bg-white px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-12 shrink-0 items-center gap-1 rounded-2xl bg-neutral-100 px-1.5">
              <button
                type="button"
                aria-label={decreaseLabel}
                disabled={pending.quantity <= 1}
                onClick={() =>
                  onChange({
                    ...pending,
                    quantity: Math.max(1, pending.quantity - 1),
                  })
                }
                className="grid size-9 place-items-center rounded-xl text-neutral-700 disabled:opacity-35"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-6 text-center text-base font-bold tabular-nums text-neutral-900">
                {pending.quantity}
              </span>
              <button
                type="button"
                aria-label={increaseLabel}
                onClick={() =>
                  onChange({ ...pending, quantity: pending.quantity + 1 })
                }
                className="grid size-9 place-items-center rounded-xl text-neutral-700"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={onConfirm}
              className="flex h-12 min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-[var(--menu-secondary)] px-4 text-sm font-bold text-neutral-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-text)]"
            >
              <span className="truncate">{confirmLabel}</span>
              <span className="shrink-0 tabular-nums">
                {formatMoney(totalMinor, currency, locale)}
              </span>
            </button>
          </div>
        </div>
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

function linePriceMinor(
  product: PublicProduct,
  variantId: string | null,
  addonIds: string[],
) {
  const variant =
    product.variants.find((option) => option.id === variantId) ?? null;
  const addonsTotal = product.addons
    .filter((option) => addonIds.includes(option.id))
    .reduce((sum, option) => sum + option.priceMinor, 0);
  const base = variant ? variant.priceMinor : product.priceMinor;
  return base + addonsTotal;
}

function lineListMinor(
  product: PublicProduct,
  variantId: string | null,
  addonIds: string[],
) {
  const variant =
    product.variants.find((option) => option.id === variantId) ?? null;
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

function businessTypeLabel(
  type: ThemeProps["menu"]["businessType"],
  locale: ThemeProps["locale"],
) {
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
