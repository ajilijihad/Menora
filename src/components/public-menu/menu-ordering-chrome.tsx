"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import dynamic from "next/dynamic";

import { CustomerBottomNav } from "@/components/customer/customer-bottom-nav";
import { cleanLightThemeAttr } from "@/lib/menus/clean-light-glass";
import { currencyExponent } from "@/lib/menus/money";
import { clearPersistedCart } from "@/lib/orders/menu-cart";
import {
  earnPointsFromOrderTotal,
  earnPointsFromProducts,
} from "@/lib/orders/loyalty";
import { discardConsumedReorderMemory } from "@/lib/orders/reorder-cart";

import { MenuActiveOrderBar } from "./menu-active-order-bar";
import { CartSheet, OptionsSheet } from "./menu-ordering-sheets";
import {
  productLoyaltyPoints,
  themeStyle,
  type ThemeProps,
} from "./theme-parts";
import type { MenuOrdering } from "./use-menu-ordering";

const MenuCheckoutSheet = dynamic(
  () => import("./menu-checkout-sheet").then((module) => ({ default: module.MenuCheckoutSheet })),
);

/**
 * Shared ordering overlays for every public menu theme: tracking bar, floating
 * cart bar, browse/login bars, customer bottom nav, options/cart/checkout
 * sheets and the placed-order confirmation.
 */
export function MenuOrderingChrome({
  props,
  ordering,
  scheme = "light",
  hideBrowseBar = false,
}: {
  props: ThemeProps;
  ordering: MenuOrdering;
  scheme?: "light" | "dark";
  hideBrowseBar?: boolean;
}) {
  const { menu, locale, copy, ordersCopy, activeOrders = [], addresses = [], onRequestOrder } =
    props;
  const {
    ui,
    lines,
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
    trackingCollapsed,
    setTrackingCollapsed,
    setTrackingActive,
    setTrackingCount,
    setLines,
    canOrder,
    count,
    subtotalMinor,
    discountMinor,
    tvaMinor,
    cartTaxes,
    tvaEnabled,
    totalMinor,
    totalLabel,
    showCustomerNav,
    showBrowseBar,
    showPreviewBar,
    showLoginBar,
    cartBottomClass,
    trackingBottomClass,
    customerUserId,
    commitAdd,
    changeQuantity,
  } = ordering;

  const pointsToEarn = (() => {
    const settings = menu.ordering;
    if (!settings.pointsEnabled) return 0;
    if (settings.pointsEarnMode === "product") {
      const byId = new Map(
        menu.categories.flatMap((category) =>
          category.products.map((product) => [product.id, product.pointsEarn ?? 0] as const),
        ),
      );
      return earnPointsFromProducts(
        lines.map((line) => ({
          pointsEarn: byId.get(line.productId) ?? 0,
          quantity: line.quantity,
        })),
      );
    }
    return earnPointsFromOrderTotal(
      subtotalMinor,
      settings.pointsEarnPerCurrency ?? 1,
      currencyExponent(menu.currency) ?? 2,
    );
  })();

  return (
    // `contents` keeps the wrapper out of layout while exposing the theme CSS
    // variables to fixed overlays rendered outside the theme root.
    <div className="contents" data-menu-theme={cleanLightThemeAttr(menu.appearance.theme)} style={themeStyle(menu.appearance, scheme)}>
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
      ) : showBrowseBar && ordersCopy && !hideBrowseBar ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
          <p className="text-sm font-medium">{ordersCopy.browseOnly}</p>
          <button
            type="button"
            onClick={() => onRequestOrder?.()}
            className="mt-1 text-sm font-semibold text-[var(--menu-primary)] underline-offset-4 hover:underline"
          >
            {ordersCopy.gateOrder}
          </button>
        </div>
      ) : showPreviewBar && ordersCopy ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
          <p className="text-sm font-medium">{ordersCopy.previewBrowse}</p>
          <p className="mt-1 text-sm text-[var(--menu-text)]/70">{ordersCopy.previewOrderHint}</p>
        </div>
      ) : showLoginBar && ordersCopy ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-[var(--menu-bg)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
          <a
            href={`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/menu/${menu.slug}`)}`}
            className="text-sm font-semibold text-[var(--menu-primary)] underline-offset-4 hover:underline"
          >
            {ordersCopy.loginToOrder}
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
          canOrder={canOrder}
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
          tvaMinor={tvaMinor}
          taxes={cartTaxes}
          tvaEnabled={tvaEnabled}
          tvaRatePercent={menu.ordering.tvaRatePercent}
          totalMinor={totalMinor}
          pointsToEarn={pointsToEarn}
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
    </div>
  );
}
