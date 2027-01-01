"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  ShoppingBag,
  Ticket,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { useState, useTransition } from "react";

import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { AppliedTax } from "@/lib/orders/tax";
import { previewCouponAction } from "@/modules/orders/coupons";

import { LabelList, productDescription, productName } from "./menu-details";
import {
  lineDisplayPriceMinor,
  type AppliedCoupon,
  type CartLine,
  type PendingAdd,
} from "./menu-ordering-utils";
import { ProductPhoto, ProductPointsTag, type ThemeProps } from "./theme-parts";

export function CartSheet({
  lines,
  locale,
  currency,
  businessId,
  copy,
  decreaseLabel,
  increaseLabel,
  subtotalMinor,
  discountMinor,
  tvaMinor,
  taxes,
  tvaEnabled,
  tvaRatePercent,
  totalMinor,
  pointsToEarn,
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
  tvaMinor: number;
  taxes: AppliedTax[];
  tvaEnabled: boolean;
  tvaRatePercent: number;
  totalMinor: number;
  pointsToEarn: number;
  appliedCoupon: AppliedCoupon | null;
  onClose: () => void;
  onClearCart: () => void;
  onChangeQuantity: (id: string, delta: number) => void;
  onCouponApplied: (coupon: AppliedCoupon | null) => void;
  onCheckout: () => void;
}) {
  const showTva = tvaEnabled && tvaMinor > 0;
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
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-white text-neutral-900 shadow-2xl">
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
              className="grid size-10 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </button>
            <button
              type="button"
              aria-label={copy.closeOrder}
              onClick={onClose}
              className="grid size-10 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex items-center gap-3 pe-28">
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

        <ul className="scrollbar-menu min-h-0 flex-1 overflow-y-auto px-4">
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
                  className="grid size-10 place-items-center rounded-full text-neutral-700"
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
                  className="grid size-10 place-items-center rounded-full text-neutral-700"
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

          <div className="mb-3 space-y-2 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_10%,white)] px-4 py-3">
            <div className="flex items-center justify-between gap-3 text-sm text-neutral-600">
              <span>{copy.subtotal}</span>
              <span className="font-medium tabular-nums text-neutral-800">
                {formatMoney(subtotalMinor, currency, locale)}
              </span>
            </div>
            {discountMinor > 0 ? (
              <div className="flex items-center justify-between gap-3 text-sm text-[var(--menu-primary)]">
                <span>{copy.discount}</span>
                <span className="font-semibold tabular-nums">
                  -{formatMoney(discountMinor, currency, locale)}
                </span>
              </div>
            ) : null}
            {showTva ? (
              <div className="flex items-center justify-between gap-3 text-sm text-neutral-600">
                <span>
                  {copy.tvaLineWithRate.replace("{rate}", String(tvaRatePercent))}
                </span>
                <span className="font-medium tabular-nums text-neutral-800">
                  +{formatMoney(tvaMinor, currency, locale)}
                </span>
              </div>
            ) : null}
            {taxes.map((tax) => (
              <div
                key={tax.id}
                className="flex items-center justify-between gap-3 text-sm text-neutral-600"
              >
                <span dir="auto">{tax.name}</span>
                <span className="font-medium tabular-nums text-neutral-800">
                  +{formatMoney(tax.amountCents, currency, locale)}
                </span>
              </div>
            ))}
            {pointsToEarn > 0 ? (
              <div className="flex items-center justify-between gap-3 text-sm text-emerald-700">
                <span>{copy.pointsYouWillEarn}</span>
                <span className="font-semibold tabular-nums">
                  {copy.pointsAmount.replace("{count}", String(pointsToEarn))}
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--menu-primary)_18%,transparent)] pt-2">
              <span className="text-sm font-bold text-neutral-900">{copy.total}</span>
              <span className="text-lg font-extrabold tabular-nums text-[var(--menu-primary)]">
                {formatMoney(totalMinor, currency, locale)}
              </span>
            </div>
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

export function OptionsSheet({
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
  canOrder = true,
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
  canOrder?: boolean;
}) {
  const { product } = pending;
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const unitMinor = lineDisplayPriceMinor(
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
      <div className="menu-options-sheet absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.5rem] bg-[var(--menu-bg)] text-[var(--menu-text)] shadow-2xl">
        <div className="relative shrink-0">
          <div className="relative aspect-[5/4] w-full overflow-hidden bg-[var(--menu-bg)]">
            <ProductPhoto
              src={photo}
              alt={name}
              className="size-full object-cover [mask-image:linear-gradient(to_bottom,#000_58%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,#000_58%,transparent)] [mask-size:100%_100%] [-webkit-mask-size:100%_100%] [mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat]"
            />
            <div className="absolute inset-x-0 bottom-0 z-[1] px-4 pb-3">
              <div className="flex items-start justify-between gap-3">
                <h2 dir="auto" className="min-w-0 flex-1 text-[1.35rem] font-extrabold leading-tight tracking-tight">
                  {name}
                </h2>
                <ProductPointsTag
                  points={points}
                  label={copy.productPointsTag}
                  className="relative mt-1 shrink-0"
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label={copy.closeMenu}
            onClick={onClose}
            className="absolute start-3 top-3 grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="scrollbar-menu min-h-0 flex-1 overflow-y-auto bg-[var(--menu-bg)] px-4 pb-4 pt-2">
          {description ? (
            <button
              type="button"
              onClick={() => setDescriptionOpen((open) => !open)}
              className="mt-2 flex w-full items-start gap-2 text-start"
            >
              <p
                dir="auto"
                className={`min-w-0 flex-1 text-sm leading-5 text-[var(--menu-text)]/65 ${
                  descriptionOpen ? "" : "line-clamp-2"
                }`}
              >
                {description}
              </p>
              <ChevronDown
                className={`mt-0.5 size-4 shrink-0 text-[var(--menu-text)]/45 transition ${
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
            itemClassName="inline-flex items-center rounded-full bg-[color-mix(in_srgb,var(--menu-text)_8%,transparent)] px-2.5 py-1 text-[11px] font-medium text-[var(--menu-text)]/75 ring-1 ring-[color-mix(in_srgb,var(--menu-text)_14%,transparent)]"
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
                          className={`flex w-full items-center gap-3 rounded-2xl border bg-transparent px-3.5 py-3.5 text-start text-[var(--menu-text)] transition ${
                            selected
                              ? "border-[var(--menu-text)]"
                              : "border-[color-mix(in_srgb,var(--menu-text)_18%,transparent)]"
                          }`}
                        >
                          <span
                            dir="auto"
                            className="min-w-0 flex-1 text-sm font-semibold text-[var(--menu-text)]"
                          >
                            {productName(locale, option)}
                          </span>
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--menu-text)]">
                            {formatMoney(option.displayPriceMinor, currency, locale) ||
                              option.priceLabel}
                          </span>
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                              selected
                                ? "border-[var(--menu-text)]"
                                : "border-[color-mix(in_srgb,var(--menu-text)_35%,transparent)]"
                            }`}
                            aria-hidden="true"
                          >
                            {selected ? (
                              <span className="size-2.5 rounded-full bg-[var(--menu-text)]" />
                            ) : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : (
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[var(--menu-text)] bg-transparent px-3.5 py-3.5 text-[var(--menu-text)]">
                <span dir="auto" className="min-w-0 flex-1 text-sm font-semibold">
                  {name}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatMoney(product.displayPriceMinor, currency, locale) ||
                    product.priceLabel}
                </span>
                <span
                  className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-[var(--menu-text)]"
                  aria-hidden="true"
                >
                  <span className="size-2.5 rounded-full bg-[var(--menu-text)]" />
                </span>
              </div>
            )}

            {product.addons.length > 0 ? (
              <fieldset className="pt-1">
                <legend className="mb-2 text-sm font-bold text-[var(--menu-text)]">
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
                          className={`flex w-full items-center gap-3 rounded-2xl border bg-transparent px-3.5 py-3.5 text-start text-[var(--menu-text)] transition ${
                            checked
                              ? "border-[var(--menu-text)]"
                              : "border-[color-mix(in_srgb,var(--menu-text)_18%,transparent)]"
                          }`}
                        >
                          <span
                            dir="auto"
                            className="min-w-0 flex-1 text-sm font-semibold text-[var(--menu-text)]"
                          >
                            {productName(locale, option)}
                          </span>
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--menu-text)]">
                            +
                            {formatMoney(option.displayPriceMinor, currency, locale) ||
                              option.priceLabel}
                          </span>
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-md border ${
                              checked
                                ? "border-[var(--menu-text)] bg-[var(--menu-text)] text-[var(--menu-bg)]"
                                : "border-[color-mix(in_srgb,var(--menu-text)_35%,transparent)] bg-transparent text-transparent"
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

        {canOrder ? (
        <div className="shrink-0 border-t border-[color-mix(in_srgb,var(--menu-text)_12%,transparent)] bg-[var(--menu-bg)] px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-12 shrink-0 items-center gap-1 rounded-2xl bg-[color-mix(in_srgb,var(--menu-text)_8%,transparent)] px-1.5">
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
                className="grid size-10 place-items-center rounded-xl text-[var(--menu-text)] disabled:opacity-35"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-6 text-center text-base font-bold tabular-nums text-[var(--menu-text)]">
                {pending.quantity}
              </span>
              <button
                type="button"
                aria-label={increaseLabel}
                onClick={() =>
                  onChange({ ...pending, quantity: pending.quantity + 1 })
                }
                className="grid size-10 place-items-center rounded-xl text-[var(--menu-text)]"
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
        ) : (
          <div className="shrink-0 pb-[max(0.85rem,env(safe-area-inset-bottom))]" />
        )}
      </div>
    </div>
  );
}
