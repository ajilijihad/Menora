"use client";

import { ChevronRight, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { buildReorderCartLines, writeReorderCart } from "@/lib/orders/reorder-cart";
import type { MenuOrderRecord } from "@/modules/orders/queries";

type Props = {
  order: MenuOrderRecord;
  locale: Locale;
  copy: OrdersCopy;
  logoUrl: string | null;
  canRate?: boolean;
  alreadyRated?: boolean;
  rateLabel?: string;
  ratedLabel?: string;
};

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function fulfillmentLabel(order: MenuOrderRecord, copy: OrdersCopy): string {
  if (order.fulfillment === "delivery") return copy.fulfillmentDelivery;
  if (order.fulfillment === "takeaway") return copy.fulfillmentTakeaway;
  return copy.fulfillmentDineIn;
}

function itemName(locale: Locale, name: string, nameAr: string | null, nameFr: string | null): string {
  if (locale === "ar" && nameAr) return nameAr;
  if (locale === "fr" && nameFr) return nameFr;
  return name;
}

export function CustomerOrderCard({
  order,
  locale,
  copy,
  logoUrl,
  canRate = false,
  alreadyRated = false,
  rateLabel,
  ratedLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const name = order.businessName ?? copy.orderCode;
  const menuHref = order.businessSlug
    ? `/${locale}/menu/${order.businessSlug}?intent=order&reorder=${order.id}`
    : null;
  const rateHref = canRate ? `/${locale}/account/orders/${order.id}/rate` : null;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const summary = order.items
    .slice(0, 3)
    .map((item) => `${item.quantity} × ${itemName(locale, item.name, item.nameAr, item.nameFr)}`)
    .join(", ");
  const more = order.items.length > 3 ? "…" : "";

  function orderAgain() {
    if (!menuHref) {
      return;
    }
    setOpen(false);
    const lines = buildReorderCartLines(order.items, locale);
    if (lines.length > 0) {
      writeReorderCart({ businessId: order.businessId, lines });
    }
    window.location.assign(menuHref);
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [open]);

  const detailsDialog =
    open && mounted
      ? createPortal(
          <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            className="fixed inset-0 z-[100] m-0 hidden h-dvh max-h-dvh w-full max-w-none flex-col border-0 bg-black/45 p-0 text-inherit open:flex"
            onClose={() => setOpen(false)}
            onClick={(event) => {
              if (event.target === dialogRef.current) setOpen(false);
            }}
          >
            <div
              className="mt-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-[var(--menu-bg)] pb-[env(safe-area-inset-bottom)] text-[var(--menu-text)] shadow-2xl sm:mx-auto sm:mb-6 sm:max-w-lg sm:rounded-[1.75rem]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--menu-primary)]/10 px-4 py-4">
                <div className="min-w-0">
                  <p id={titleId} className="text-lg font-bold tracking-tight">
                    {copy.orderDetails}
                  </p>
                  <p className="mt-0.5 text-sm text-[var(--menu-text)]/60">
                    {copy.orderCode} #{order.publicCode}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={copy.closeOrder}
                  onClick={() => setOpen(false)}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--menu-primary)]/10 text-[var(--menu-primary)]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))]">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoUrl} alt="" width={48} height={48} className="size-full object-cover" />
                    ) : (
                      <span className="grid size-full place-items-center text-sm font-bold text-[var(--menu-primary)]">
                        {name.slice(0, 1)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{name}</p>
                    <p className="mt-0.5 text-sm text-[var(--menu-text)]/60">
                      {copy.status[order.status]}
                      {" · "}
                      {formatWhen(order.createdAt, locale)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-3 py-1.5">{fulfillmentLabel(order, copy)}</span>
                  {order.tableNumber ? (
                    <span className="rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-3 py-1.5">
                      {copy.tableNumber} {order.tableNumber}
                    </span>
                  ) : null}
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-3 py-1.5">{copy.cash}</span>
                </div>

                <section>
                  <h3 className="mb-2 text-sm font-bold">{copy.items}</h3>
                  <ul className="space-y-3">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="break-words font-medium" dir="auto">
                            <span className="tabular-nums text-[var(--menu-text)]/60">{item.quantity}×</span>{" "}
                            {itemName(locale, item.name, item.nameAr, item.nameFr)}
                          </p>
                        </div>
                        <p className="shrink-0 font-semibold tabular-nums">
                          {formatMoney(item.unitPriceCents * item.quantity, order.currency, locale)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>

                {order.customerNote ? (
                  <section>
                    <h3 className="mb-1 text-sm font-bold">{copy.note}</h3>
                    <p className="break-words rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-3 py-2.5 text-sm text-[var(--menu-text)]/75" dir="auto">
                      {order.customerNote}
                    </p>
                  </section>
                ) : null}

                <section className="rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_6%,var(--menu-bg))] px-3 py-3">
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                      <dt>{copy.subtotal}</dt>
                      <dd className="tabular-nums">{formatMoney(order.subtotalCents, order.currency, locale)}</dd>
                    </div>
                    {order.discountCents > 0 ? (
                      <div className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                        <dt>
                          {copy.discount}
                          {order.couponCode ? ` (${order.couponCode})` : ""}
                        </dt>
                        <dd className="tabular-nums">
                          -{formatMoney(order.discountCents, order.currency, locale)}
                        </dd>
                      </div>
                    ) : null}
                    {order.fulfillment === "delivery" ? (
                      <div className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                        <dt>{copy.delivery}</dt>
                        <dd className="tabular-nums">
                          {formatMoney(order.deliveryFeeCents, order.currency, locale)}
                        </dd>
                      </div>
                    ) : null}
                    {order.tvaCents > 0 ? (
                      <div className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                        <dt>{copy.tvaLine}</dt>
                        <dd className="tabular-nums">
                          {formatMoney(order.tvaCents, order.currency, locale)}
                        </dd>
                      </div>
                    ) : null}
                    {order.taxes.length > 0
                      ? order.taxes.map((tax) => (
                          <div key={tax.id || tax.name} className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                            <dt dir="auto">{tax.name}</dt>
                            <dd className="tabular-nums">
                              {formatMoney(tax.amountCents, order.currency, locale)}
                            </dd>
                          </div>
                        ))
                      : order.taxCents > 0 ? (
                          <div className="flex justify-between gap-3 text-[var(--menu-text)]/65">
                            <dt>{copy.taxesLine}</dt>
                            <dd className="tabular-nums">
                              {formatMoney(order.taxCents, order.currency, locale)}
                            </dd>
                          </div>
                        ) : null}
                    <div className="flex items-end justify-between gap-3 border-t border-[var(--menu-primary)]/10 pt-2">
                      <dt className="font-bold">{copy.total}</dt>
                      <dd className="text-base font-extrabold tabular-nums">
                        {formatMoney(order.totalCents, order.currency, locale)}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>

              <div className="shrink-0 border-t border-[var(--menu-primary)]/10 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {menuHref ? (
                  <button
                    type="button"
                    onClick={orderAgain}
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)]"
                  >
                    {copy.orderAgain}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)]"
                  >
                    {copy.closeOrder}
                  </button>
                )}
              </div>
            </div>
          </dialog>,
          document.body,
        )
      : null;

  return (
    <li className="py-5">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-start gap-3 rounded-2xl text-start transition hover:bg-black/[0.02]"
      >
        <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))]">
          {logoUrl ? (
            // Storage host is project-specific; avoid next/image remotePatterns.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" width={44} height={44} className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-sm font-bold text-[var(--menu-primary)]">
              {name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex min-w-0 items-center gap-0.5 font-semibold">
              <span className="truncate">{name}</span>
              <ChevronRight className="size-4 shrink-0 opacity-50 rtl:rotate-180" />
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {formatMoney(order.totalCents, order.currency, locale)}
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--menu-text)]/60">
            {copy.status[order.status]}
            {" · "}
            {copy.completionTime}: {formatWhen(order.createdAt, locale)}
          </p>
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-[var(--menu-text)]/55">
            {copy.itemsCount.replace("{count}", String(itemCount))}
            {summary ? `: ${summary}${more}` : null}
          </p>
        </div>
      </button>

      {menuHref || rateHref ? (
        <div className="mt-3 flex flex-wrap gap-2 ps-14">
          {menuHref ? (
            <button
              type="button"
              onClick={orderAgain}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)]"
            >
              {copy.orderAgain}
            </button>
          ) : null}
          {rateHref && !alreadyRated && rateLabel ? (
            <a
              href={rateHref}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-4 text-sm font-bold text-[var(--menu-primary)]"
            >
              {rateLabel}
            </a>
          ) : null}
          {alreadyRated && ratedLabel ? (
            <span className="inline-flex h-10 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 text-sm font-semibold text-[var(--menu-text)]/55">
              {ratedLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      {detailsDialog}
    </li>
  );
}
