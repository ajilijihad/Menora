"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { formatMoney } from "@/lib/i18n/format";
import {
  discountedProducts,
  promoCategory,
} from "@/lib/menus/promo-offers";
import type { PublicProduct } from "@/lib/menus/public-menu";
import { normalizeCouponCode } from "@/lib/orders/coupons";
import { writePersistedCart } from "@/lib/orders/menu-cart";
import { discardConsumedReorderMemory } from "@/lib/orders/reorder-cart";
import { previewCouponAction } from "@/modules/orders/coupons";

import { productName, productSecondary } from "./menu-details";
import {
  cartTaxBreakdown,
  linePriceMinor,
  loadInitialCart,
  toPersistedLines,
  type AppliedCoupon,
  type CartLine,
  type PendingAdd,
} from "./menu-ordering-utils";
import type { MenuProductsOrdering, ThemeProps } from "./theme-parts";

function pendingCouponStorageKey(businessId: string) {
  return `menora_pending_coupon:${businessId}`;
}

function readPendingCoupon(businessId: string, initialCouponCode: string | null): string | null {
  const fromProp = normalizeCouponCode(initialCouponCode);
  if (fromProp) {
    return fromProp;
  }
  if (typeof window === "undefined") {
    return null;
  }
  const fromUrl = normalizeCouponCode(new URLSearchParams(window.location.search).get("coupon"));
  if (fromUrl) {
    return fromUrl;
  }
  try {
    return normalizeCouponCode(window.sessionStorage.getItem(pendingCouponStorageKey(businessId)));
  } catch {
    return null;
  }
}

function writePendingCoupon(businessId: string, code: string | null) {
  try {
    if (code) {
      window.sessionStorage.setItem(pendingCouponStorageKey(businessId), code);
      return;
    }
    window.sessionStorage.removeItem(pendingCouponStorageKey(businessId));
  } catch {
    // Private mode can block sessionStorage; the in-memory pending code still applies.
  }
}

export function menuOrderingUi(locale: ThemeProps["locale"]) {
  if (locale === "ar") {
    return {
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
    };
  }

  if (locale === "fr") {
    return {
      add: "Ajouter",
      cart: "Panier",
      items: "articles",
      decrease: "Diminuer",
      increase: "Augmenter",
      share: "Partager",
      shared: "Lien copié",
      shareFailed: "Impossible de partager",
      search: "Rechercher",
      closeSearch: "Fermer la recherche",
      confirm: "Ajouter au panier",
      chooseOptions: "Personnaliser la commande",
      chooseSize: "Choisir une taille",
      addMore: "Vous pouvez en ajouter d'autres",
      off: "de réduction",
    };
  }

  return {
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
}

export function useMenuOrdering({
  menu,
  locale,
  copy,
  ordersCopy,
  customerSignedIn = false,
  businessPreview = false,
  customerUserId = null,
  activeOrders = [],
  menuMode = "browse",
  initialCartLines = [],
  initialCouponCode = null,
}: ThemeProps) {
  const orderingEnabled = menu.ordering.enabled;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedCoupon, setAppliedCouponState] = useState<AppliedCoupon | null>(
    null,
  );
  const [pendingCouponCode, setPendingCouponCode] = useState<string | null>(
    () => normalizeCouponCode(initialCouponCode),
  );
  const skipCouponRef = useRef<string | null>(null);

  function setAppliedCoupon(coupon: AppliedCoupon | null) {
    setAppliedCouponState(coupon);
    if (!coupon) {
      skipCouponRef.current = appliedCoupon?.code ?? pendingCouponCode;
      writePendingCoupon(menu.businessId, null);
      setPendingCouponCode(null);
    }
  }
  const [placedCode, setPlacedCode] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAdd | null>(null);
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
    if (!customerSignedIn || !orderingEnabled) {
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
  }, [customerSignedIn, initialCartLines, menu.businessId, orderingEnabled]);

  useEffect(() => {
    if (!cartReady || !customerSignedIn || !orderingEnabled) {
      return;
    }
    writePersistedCart(menu.businessId, toPersistedLines(lines));
  }, [cartReady, customerSignedIn, lines, menu.businessId, orderingEnabled]);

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
  const canOrder = customerSignedIn && orderingEnabled;

  const ui = useMemo(() => menuOrderingUi(locale), [locale]);

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const grossSubtotalMinor = lines.reduce(
    (sum, line) => sum + line.priceMinor * line.quantity,
    0,
  );
  const {
    netSubtotalMinor,
    tvaMinor,
    taxMinor,
    taxes: cartTaxes,
    pricesIncludeTva,
    tvaEnabled,
  } = useMemo(() => cartTaxBreakdown(menu, lines), [lines, menu]);
  const discountMinor = Math.min(
    appliedCoupon?.discountCents ?? 0,
    netSubtotalMinor,
  );
  // Inclusive prices already contain TVA; exclusive prices need TVA added.
  const productsPayable = pricesIncludeTva && tvaEnabled
    ? grossSubtotalMinor
    : netSubtotalMinor + tvaMinor;
  const totalMinor = Math.max(0, productsPayable - discountMinor) + taxMinor;
  const totalLabel = formatMoney(totalMinor, menu.currency, locale);
  const subtotalMinor = netSubtotalMinor;

  useEffect(() => {
    if (!cartReady) {
      return;
    }
    if (lines.length === 0) {
      setAppliedCouponState(null);
      setCartOpen(false);
      discardConsumedReorderMemory(menu.businessId);
    }
  }, [cartReady, lines.length, menu.businessId]);

  useEffect(() => {
    const incoming = readPendingCoupon(menu.businessId, initialCouponCode);
    if (!incoming || incoming === skipCouponRef.current) {
      return;
    }
    skipCouponRef.current = null;
    writePendingCoupon(menu.businessId, incoming);
    setPendingCouponCode((current) => current ?? incoming);
  }, [initialCouponCode, menu.businessId]);

  useEffect(() => {
    if (!pendingCouponCode) {
      return;
    }
    writePendingCoupon(menu.businessId, pendingCouponCode);
  }, [menu.businessId, pendingCouponCode]);

  useEffect(() => {
    if (!cartReady || !pendingCouponCode || subtotalMinor <= 0 || !customerSignedIn) {
      return;
    }
    let cancelled = false;
    void previewCouponAction({
      businessId: menu.businessId,
      code: pendingCouponCode,
      subtotalCents: Math.round(subtotalMinor),
    }).then((result) => {
      if (cancelled) {
        return;
      }
      if (result.ok) {
        setAppliedCoupon({
          code: result.code,
          discountCents: result.discountCents,
        });
        setCartOpen(true);
        writePendingCoupon(menu.businessId, null);
        setPendingCouponCode(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cartReady, customerSignedIn, menu.businessId, pendingCouponCode, subtotalMinor]);

  useEffect(() => {
    if (!appliedCoupon || subtotalMinor <= 0) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void previewCouponAction({
        businessId: menu.businessId,
        code: appliedCoupon.code,
        subtotalCents: Math.round(subtotalMinor),
      }).then((result) => {
        if (cancelled) {
          return;
        }
        if (!result.ok) {
          setAppliedCouponState(null);
          return;
        }
        setAppliedCouponState({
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

  const bottomNotice = menu.address ?? menu.phone ?? null;
  const showCustomerNav = Boolean(customerSignedIn && ordersCopy);
  const showBrowseBar =
    menuMode === "browse" && orderingEnabled && Boolean(ordersCopy) && !showCustomerNav && !businessPreview;
  const showPreviewBar =
    businessPreview && menuMode === "browse" && Boolean(ordersCopy);
  const showLoginBar =
    menuMode === "order" && !customerSignedIn && orderingEnabled && Boolean(ordersCopy);
  const showAddressBar =
    Boolean(bottomNotice) &&
    !showCustomerNav &&
    !showBrowseBar &&
    !showPreviewBar &&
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
    : cartRaised || showBrowseBar || showPreviewBar || showLoginBar || showAddressBar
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

  function openDetails(product: PublicProduct) {
    if (product.unavailable) {
      return;
    }
    const customisable =
      product.variants.length > 0 || product.addons.length > 0;
    if (!canOrder && !customisable) {
      return;
    }
    setPending({
      product,
      variantId: product.variants[0]?.id ?? null,
      addonIds: [],
      quantity: 1,
    });
  }

  function commitAdd(
    product: PublicProduct,
    variantId: string | null,
    addonIds: string[],
    quantity: number,
  ) {
    if (!canOrder) {
      return;
    }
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

  function quickAdd(product: PublicProduct) {
    if (product.unavailable) {
      return;
    }
    const customisable =
      product.variants.length > 0 || product.addons.length > 0;
    if (!canOrder) {
      if (customisable) {
        openDetails(product);
      }
      return;
    }
    if (customisable) {
      openDetails(product);
      return;
    }
    commitAdd(product, null, [], 1);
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

  const productOrdering: MenuProductsOrdering = {
    canOrder,
    quantityByProduct,
    onOpen: openDetails,
    onQuickAdd: quickAdd,
    addLabel: ui.add,
  };

  return {
    productOrdering,
    ui,
    lines,
    setLines,
    pending,
    setPending,
    cartOpen,
    setCartOpen,
    checkoutOpen,
    setCheckoutOpen,
    placedCode,
    setPlacedCode,
    appliedCoupon,
    setAppliedCoupon,
    trackingActive,
    setTrackingActive,
    trackingCollapsed,
    setTrackingCollapsed,
    trackingCount,
    setTrackingCount,
    canOrder,
    quantityByProduct,
    count,
    subtotalMinor,
    discountMinor,
    tvaMinor,
    taxMinor,
    cartTaxes,
    tvaEnabled,
    totalMinor,
    totalLabel,
    promoSection,
    navCategories,
    showCustomerNav,
    showBrowseBar,
    showPreviewBar,
    showLoginBar,
    showAddressBar,
    showTrackingBar,
    showTrackingChip,
    cartRaised,
    bottomPad,
    cartBottomClass,
    trackingBottomClass,
    customerUserId,
    openDetails,
    quickAdd,
    commitAdd,
    changeQuantity,
  };
}

export type MenuOrdering = ReturnType<typeof useMenuOrdering>;
