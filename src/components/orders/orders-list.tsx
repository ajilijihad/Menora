"use client";

import {
  Armchair,
  CalendarDays,
  Check,
  ChevronDown,
  Printer,
  ReceiptText,
  ShoppingBasket,
  Truck,
  UserRound,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import { printOrderReceipt, type ReceiptPrintLabels } from "@/lib/orders/print-receipt";
import type { OrderStatus } from "@/lib/orders/schema";
import type { MenuOrderItemRecord, MenuOrderRecord } from "@/modules/orders/queries";

type Props = {
  locale: Locale;
  currency: string;
  copy: OrdersCopy;
  orders: MenuOrderRecord[];
  businessName?: string | null;
  initialOrderId?: string | null;
  returnPage?: number;
};

export function OrdersList({
  locale,
  currency,
  copy,
  orders,
  businessName = null,
  initialOrderId = null,
  returnPage = 1,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeId, setActiveId] = useState<string | null>(initialOrderId);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const activeOrder = orders.find((order) => order.id === activeId) ?? null;

  async function copyOrderCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((current) => (current === code ? null : current));
      }, 1600);
    } catch {
      // Ignore clipboard failures (permissions / insecure context).
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeOrder && !dialog.open) {
      dialog.showModal();
    }
    if (!activeOrder && dialog.open) {
      dialog.close();
    }
  }, [activeOrder]);

  function openOrder(orderId: string) {
    setActiveId(orderId);
    const url = new URL(window.location.href);
    url.searchParams.set("order", orderId);
    if (returnPage > 1) url.searchParams.set("page", String(returnPage));
    else url.searchParams.delete("page");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  function closeOrder() {
    setActiveId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("order");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  return (
    <>
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"
          >
            <div className="min-w-0 basis-full text-start sm:basis-0 sm:flex-1">
              <p className="break-words font-semibold">
                <span className="text-foreground">{copy.orderCode} </span>
                <button
                  type="button"
                  onClick={() => void copyOrderCode(order.publicCode)}
                  title={copy.copyOrderCode}
                  aria-label={`${copy.copyOrderCode}: ${order.publicCode}`}
                  className="rounded-md px-1 py-0.5 font-semibold tracking-wide text-foreground underline-offset-2 transition hover:bg-surface-muted hover:underline"
                >
                  {order.publicCode}
                </button>
                {copiedCode === order.publicCode ? (
                  <span className="ms-2 text-xs font-semibold text-emerald-600">
                    {copy.orderCodeCopied}
                  </span>
                ) : (
                  <span className="ms-2 text-sm font-medium text-muted">
                    {copy.status[order.status]}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => openOrder(order.id)}
                className="mt-1 break-words text-start text-sm text-muted hover:text-foreground"
              >
                {order.fulfillment === "delivery"
                  ? copy.fulfillmentDelivery
                  : order.fulfillment === "takeaway"
                    ? copy.fulfillmentTakeaway
                    : copy.fulfillmentDineIn}
                {order.customerName ? ` · ${order.customerName}` : null}
                {" · "}
                {formatWhen(order.createdAt, locale)}
              </button>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:gap-3">
              <p className="me-auto text-sm font-semibold tabular-nums sm:me-0">
                {formatMoney(order.totalCents, currency, locale)}
              </p>
              <button
                type="button"
                onClick={() =>
                  printOrderReceipt({
                    order,
                    locale,
                    currency,
                    businessName: businessName ?? order.businessName,
                    labels: receiptLabelsFromCopy(copy),
                  })
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium hover:bg-surface-muted"
              >
                <Printer className="size-3.5" aria-hidden="true" />
                {copy.printOrder}
              </button>
              <button
                type="button"
                onClick={() => openOrder(order.id)}
                className="min-h-10 rounded-xl border border-line px-3 py-2 text-sm font-medium hover:bg-surface-muted"
              >
                {copy.openOrder}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={closeOrder}
        className="fixed left-1/2 top-1/2 z-50 m-0 max-h-[min(94dvh,48rem)] w-[min(calc(100%-1.5rem),40rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.75rem] border border-line bg-surface p-0 text-foreground shadow-[var(--shadow-card)] open:flex open:flex-col backdrop:bg-slate-950/55"
      >
        {activeOrder ? (
          <OrderDialogBody
            locale={locale}
            currency={currency}
            copy={copy}
            order={activeOrder}
            businessName={businessName}
            titleId={titleId}
            copied={copiedCode === activeOrder.publicCode}
            onCopyCode={() => void copyOrderCode(activeOrder.publicCode)}
            onClose={closeOrder}
          />
        ) : null}
      </dialog>
    </>
  );
}

function OrderDialogBody({
  locale,
  currency,
  copy,
  order,
  businessName,
  titleId,
  copied,
  onCopyCode,
  onClose,
}: {
  locale: Locale;
  currency: string;
  copy: OrdersCopy;
  order: MenuOrderRecord;
  businessName?: string | null;
  titleId: string;
  copied: boolean;
  onCopyCode: () => void;
  onClose: () => void;
}) {
  const [itemsOpen, setItemsOpen] = useState(false);
  const fulfillmentLabel =
    order.fulfillment === "delivery"
      ? copy.fulfillmentDelivery
      : order.fulfillment === "takeaway"
        ? copy.fulfillmentTakeaway
        : copy.fulfillmentDineIn;
  const itemCountLabel = copy.itemsCount.replace("{count}", String(order.items.length));
  const address =
    order.deliveryAddressSnapshot && typeof order.deliveryAddressSnapshot === "object"
      ? (order.deliveryAddressSnapshot as {
          label?: string;
          line1?: string;
          notes?: string | null;
        })
      : null;

  return (
    <>
      <header className="relative shrink-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand)_16%,var(--surface))_0%,var(--surface)_100%)] px-5 pb-4 pt-5 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-[0_8px_18px_-8px_color-mix(in_oklab,var(--brand)_80%,transparent)]">
              <ReceiptText className="size-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id={titleId} className="text-xl font-bold tracking-tight text-foreground">
                  {copy.orderCode}{" "}
                  <button
                    type="button"
                    onClick={onCopyCode}
                    title={copy.copyOrderCode}
                    aria-label={`${copy.copyOrderCode}: ${order.publicCode}`}
                    className="rounded-md px-1 py-0.5 tracking-wide underline-offset-2 transition hover:bg-surface-muted hover:underline"
                  >
                    #{order.publicCode}
                  </button>
                </h2>
                {copied ? (
                  <span className="text-xs font-semibold text-emerald-600">{copy.orderCodeCopied}</span>
                ) : (
                  <StatusBadge status={order.status} label={copy.status[order.status]} />
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  {formatWhen(order.createdAt, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="size-3.5" />
                  {copy.cash}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface/80 text-muted backdrop-blur hover:bg-surface-muted hover:text-foreground"
            aria-label={copy.closeOrder}
          >
            <X className="size-4" />
          </button>
        </div>
      </header>

      <div className="scrollbar-brand min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface px-5 py-4 sm:px-6">
        <section className="grid gap-3 rounded-2xl border border-line bg-surface-muted/40 p-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line rtl:sm:divide-x-reverse">
          <InfoColumn
            icon={<UserRound className="size-4" />}
            label={copy.customer}
            value={order.customerName ?? "—"}
            detail={order.customerEmail}
          />
          <InfoColumn
            icon={<UtensilsCrossed className="size-4" />}
            label={copy.chooseFulfillment}
            value={fulfillmentLabel}
            detail={
              address
                ? `${address.label ? `${address.label}: ` : ""}${address.line1 ?? ""}`
                : order.customerNote
                  ? `${copy.note}: ${order.customerNote}`
                  : null
            }
          />
          <InfoColumn
            icon={<Armchair className="size-4" />}
            label={copy.tableNumber}
            value={
              order.tableNumber ? (
                <span className="inline-flex rounded-lg bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] px-2.5 py-1 text-sm font-bold text-brand">
                  {order.tableNumber}
                </span>
              ) : (
                "—"
              )
            }
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <button
            type="button"
            onClick={() => setItemsOpen((open) => !open)}
            aria-expanded={itemsOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-surface-muted"
          >
            <span className="inline-flex min-w-0 items-center gap-2 text-sm font-bold text-foreground">
              <ShoppingBasket className="size-4 shrink-0 text-brand" />
              {copy.items}
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-muted">
                {itemCountLabel}
              </span>
            </span>
            <ChevronDown
              className={`size-4 shrink-0 text-muted transition-transform duration-200 ${itemsOpen ? "rotate-180" : ""}`}
            />
          </button>

          {itemsOpen ? (
            <ul className="space-y-2.5 border-t border-line px-4 py-3.5">
              {order.items.map((item) => (
                <OrderItemRow
                  key={item.id}
                  item={item}
                  locale={locale}
                  currency={currency}
                />
              ))}
            </ul>
          ) : null}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--brand)_18%,transparent)] bg-[color-mix(in_oklab,var(--brand)_8%,var(--surface))]">
          <div className="space-y-2.5 px-4 py-3.5">
            <SummaryRow
              icon={<ReceiptText className="size-4" />}
              label={copy.subtotal}
              value={formatMoney(order.subtotalCents, currency, locale)}
            />
            {order.discountCents > 0 ? (
              <SummaryRow
                icon={<ReceiptText className="size-4" />}
                label={`${copy.discount}${order.couponCode ? ` (${order.couponCode})` : ""}`}
                value={`-${formatMoney(order.discountCents, currency, locale)}`}
              />
            ) : null}
            <SummaryRow
              icon={<Truck className="size-4" />}
              label={copy.delivery}
              value={formatMoney(order.deliveryFeeCents, currency, locale)}
            />
            {order.tvaCents > 0 ? (
              <SummaryRow
                icon={<ReceiptText className="size-4" />}
                label={copy.tvaLine}
                value={formatMoney(order.tvaCents, currency, locale)}
              />
            ) : null}
            {order.taxes.length > 0
              ? order.taxes.map((tax) => (
                  <SummaryRow
                    key={tax.id || tax.name}
                    icon={<ReceiptText className="size-4" />}
                    label={tax.name}
                    value={formatMoney(tax.amountCents, currency, locale)}
                  />
                ))
              : order.taxCents > 0 ? (
                  <SummaryRow
                    icon={<ReceiptText className="size-4" />}
                    label={copy.taxesLine}
                    value={formatMoney(order.taxCents, currency, locale)}
                  />
                ) : null}
          </div>
          <div className="flex items-center justify-between gap-3 bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] px-4 py-3.5">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
              <Wallet className="size-4 text-brand" />
              {copy.total}
            </span>
            <span className="text-lg font-extrabold tabular-nums text-brand">
              {formatMoney(order.totalCents, currency, locale)}
            </span>
          </div>
        </section>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2 border-t sm:flex-row sm:flex-wrap sm:justify-end border-line bg-surface px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() =>
            printOrderReceipt({
              order,
              locale,
              currency,
              businessName: businessName ?? order.businessName,
              labels: receiptLabelsFromCopy(copy),
            })
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted"
        >
          <Printer className="size-4" aria-hidden="true" />
          {copy.printOrder}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,var(--brand)_0%,var(--brand-hover)_100%)] px-6 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_color-mix(in_oklab,var(--brand)_75%,transparent)]"
        >
          <Check className="size-4" strokeWidth={2.75} />
          {copy.closeOrder}
        </button>
      </footer>
    </>
  );
}

function InfoColumn({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  detail?: string | null;
}) {
  return (
    <div className="min-w-0 px-1 sm:px-4 first:sm:ps-1 last:sm:pe-1">
      <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
        <span className="text-brand">{icon}</span>
        {label}
      </p>
      <div className="text-sm font-bold text-foreground">{value}</div>
      {detail ? <p className="mt-1 truncate text-xs text-muted">{detail}</p> : null}
    </div>
  );
}

function OrderItemRow({
  item,
  locale,
  currency,
}: {
  item: MenuOrderItemRecord;
  locale: Locale;
  currency: string;
}) {
  const options = parseItemOptions(item.optionsSnapshot);

  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-surface-muted/50 p-3">
      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--brand)_10%,var(--surface))] text-brand">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <ShoppingBasket className="size-5" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-foreground">{item.name}</p>
        {options.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {options.map((option) => (
              <span
                key={option}
                className="inline-flex rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-muted"
              >
                {option}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <span className="grid h-8 min-w-10 shrink-0 place-items-center rounded-lg bg-surface-muted px-2 text-xs font-bold tabular-nums text-foreground">
        × {item.quantity}
      </span>
      <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
        {formatMoney(item.unitPriceCents * item.quantity, currency, locale)}
      </span>
    </li>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="inline-flex items-center gap-2 font-medium text-muted">
        <span className="text-brand">{icon}</span>
        {label}
      </span>
      <span className="font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

function StatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  const tone =
    status === "ready" || status === "completed"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
      : status === "cancelled"
        ? "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300"
        : status === "pending"
          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
          : "bg-[color-mix(in_oklab,var(--brand)_14%,var(--surface))] text-brand";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>
      {status === "ready" || status === "completed" ? <Check className="size-3.5" strokeWidth={2.75} /> : null}
      {label}
    </span>
  );
}

function parseItemOptions(snapshot: MenuOrderItemRecord["optionsSnapshot"]): string[] {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return [];
  const data = snapshot as {
    variantName?: string | null;
    addons?: Array<{ name?: string | null }>;
  };
  const labels: string[] = [];
  if (data.variantName) labels.push(data.variantName);
  for (const addon of data.addons ?? []) {
    if (addon?.name) labels.push(addon.name);
  }
  return labels;
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function receiptLabelsFromCopy(copy: OrdersCopy): ReceiptPrintLabels {
  return {
    orderCode: copy.orderCode,
    cash: copy.cash,
    customer: copy.customer,
    tableNumber: copy.tableNumber,
    note: copy.note,
    address: copy.address,
    items: copy.items,
    subtotal: copy.subtotal,
    discount: copy.discount,
    delivery: copy.delivery,
    tvaLine: copy.tvaLine,
    taxesLine: copy.taxesLine,
    total: copy.total,
    thankYou: copy.printThankYou,
    fulfillmentDelivery: copy.fulfillmentDelivery,
    fulfillmentDineIn: copy.fulfillmentDineIn,
    fulfillmentTakeaway: copy.fulfillmentTakeaway,
  };
}
