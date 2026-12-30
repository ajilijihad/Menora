"use client";

import {
  ArrowRight,
  Bike,
  CalendarDays,
  Check,
  ChefHat,
  ClipboardList,
  Clock3,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  Search,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { DateRangePicker, type CalendarLabels } from "@/components/ui/date-range-picker";
import type { PosOutboxEntry, PosStatusError } from "@/hooks/use-pos-orders";
import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  boardColumnForStatus,
  isNewOnlineOrder,
  nextStatusForWorkflow,
  posBoardColumns,
  relativeTimeLabel,
  type PosBoardColumn,
} from "@/lib/orders/pos";
import { printOrderReceipt } from "@/lib/orders/print-receipt";
import { deliveryAddressLine, deliveryMapsQuery } from "@/lib/orders/whatsapp-location";
import type { OrderFulfillment, OrderStatus } from "@/lib/orders/schema";
import type { MenuOrderRecord } from "@/modules/orders/queries";

import { PosWhatsAppLocationDialog } from "./pos-whatsapp-location-dialog";

type Props = {
  locale: Locale;
  businessName: string;
  restaurantWhatsApp: string | null;
  currency: string;
  orders: MenuOrderRecord[];
  outbox: PosOutboxEntry[];
  loading: boolean;
  loadFailed: boolean;
  pendingStatus: Record<string, OrderStatus>;
  statusError: PosStatusError | null;
  copy: PosCopy;
  ordersCopy: OrdersCopy;
  calendar: CalendarLabels;
  onReload: () => void;
  onAdvance: (orderId: string) => void;
};

type DayFilter = "all" | "today" | "yesterday" | "period";

const columnTone: Record<PosBoardColumn, string> = {
  received: "bg-sky-500",
  preparing: "bg-amber-600",
  ready: "bg-violet-500",
  completed: "bg-emerald-500",
};

function localDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dayBounds(dayKey: string): { start: number; end: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return {
    start: new Date(year, month - 1, day, 0, 0, 0, 0).getTime(),
    end: new Date(year, month - 1, day, 23, 59, 59, 999).getTime(),
  };
}

function defaultPeriodRange(): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 6);
  return { from: localDayKey(from), to: localDayKey(to) };
}

function deliveryAddressText(snapshot: MenuOrderRecord["deliveryAddressSnapshot"]): string | null {
  return deliveryAddressLine(snapshot);
}

export function PosOnline({
  locale,
  businessName,
  restaurantWhatsApp,
  currency,
  orders,
  outbox,
  loading,
  loadFailed,
  pendingStatus,
  statusError,
  copy,
  ordersCopy,
  calendar,
  onReload,
  onAdvance,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | OrderFulfillment>("all");
  const [dayFilter, setDayFilter] = useState<DayFilter>("all");
  const [periodFrom, setPeriodFrom] = useState(() => defaultPeriodRange().from);
  const [periodTo, setPeriodTo] = useState(() => defaultPeriodRange().to);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const todayKey = localDayKey(new Date());

  useEffect(() => {
    if (!summaryOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!summaryRef.current?.contains(event.target as Node)) {
        setSummaryOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSummaryOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [summaryOpen]);

  const filtered = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
    const periodStart = dayBounds(periodFrom)?.start ?? null;
    const periodEnd = dayBounds(periodTo)?.end ?? null;
    const term = query.trim().toLowerCase().replace(/^#/, "");

    return orders.filter((order) => {
      if (order.status === "cancelled") return false;

      const createdAt = Date.parse(order.createdAt);
      if (dayFilter === "today") {
        if (createdAt < todayStart) return false;
      } else if (dayFilter === "yesterday") {
        if (createdAt < yesterdayStart || createdAt >= todayStart) return false;
      } else if (dayFilter === "period") {
        if (periodStart !== null && createdAt < periodStart) return false;
        if (periodEnd !== null && createdAt > periodEnd) return false;
      }

      if (typeFilter !== "all" && order.fulfillment !== typeFilter) return false;
      if (!term) return true;
      return (
        order.publicCode.toLowerCase().includes(term)
        || (order.customerName?.toLowerCase().includes(term) ?? false)
        || (order.tableNumber?.toLowerCase().includes(term) ?? false)
        || (deliveryAddressText(order.deliveryAddressSnapshot)?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [dayFilter, orders, periodFrom, periodTo, query, typeFilter]);

  function selectDayFilter(next: DayFilter) {
    if (next === "period" && (!periodFrom || !periodTo)) {
      const range = defaultPeriodRange();
      setPeriodFrom(range.from);
      setPeriodTo(range.to);
    }
    setDayFilter(next);
  }

  const grouped = useMemo(() => {
    const map: Record<PosBoardColumn, MenuOrderRecord[]> = {
      received: [],
      preparing: [],
      ready: [],
      completed: [],
    };
    for (const order of filtered) {
      const column = boardColumnForStatus(order.status);
      if (column) map[column].push(order);
    }
    return map;
  }, [filtered]);

  const selected = orders.find((order) => order.id === selectedId) ?? null;
  const selectedAddress = selected ? deliveryAddressText(selected.deliveryAddressSnapshot) : null;
  const selectedMapsQuery = selected ? deliveryMapsQuery(selected.deliveryAddressSnapshot) : null;
  const outboxState = new Map(outbox.map((entry) => [entry.order.id, entry.state]));
  const selectedUnsaved = selected ? outboxState.has(selected.id) : false;
  const counts = {
    total: filtered.length,
    received: grouped.received.length,
    preparing: grouped.preparing.length,
    ready: grouped.ready.length,
    completed: grouped.completed.length,
  };

  function fulfillmentLabel(value: OrderFulfillment) {
    if (value === "delivery") return ordersCopy.fulfillmentDelivery;
    if (value === "takeaway") return ordersCopy.fulfillmentTakeaway;
    return ordersCopy.fulfillmentDineIn;
  }

  function columnLabel(column: PosBoardColumn) {
    if (column === "received") return copy.received;
    if (column === "preparing") return copy.preparing;
    if (column === "ready") return copy.ready;
    return copy.completed;
  }

  function primaryActionLabel(status: OrderStatus) {
    const next = nextStatusForWorkflow(status);
    if (next === "preparing") return copy.startPreparing;
    if (next === "ready") return copy.markReady;
    if (next === "completed") return copy.markCompleted;
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4 lg:flex-row lg:p-5">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto sm:gap-4 lg:overflow-visible">
        <div className="flex shrink-0 flex-col gap-3 rounded-3xl border border-line bg-surface p-3 shadow-sm lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchOrders}
              className="h-11 w-full rounded-2xl border border-line bg-surface-muted pe-3 ps-10 text-sm outline-none focus:border-brand"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
            className="h-11 rounded-2xl border border-line bg-surface px-3 text-sm"
          >
            <option value="all">{copy.allTypes}</option>
            <option value="dine_in">{ordersCopy.fulfillmentDineIn}</option>
            <option value="takeaway">{ordersCopy.fulfillmentTakeaway}</option>
            <option value="delivery">{ordersCopy.fulfillmentDelivery}</option>
          </select>
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface-muted p-1">
              {(
                [
                  { id: "all", label: copy.allDays },
                  { id: "today", label: copy.today },
                  { id: "yesterday", label: copy.yesterday },
                  { id: "period", label: copy.period },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => selectDayFilter(option.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition ${
                    dayFilter === option.id
                      ? "bg-brand text-white shadow-sm"
                      : "text-foreground hover:bg-surface"
                  }`}
                >
                  {option.id === "period" ? <CalendarDays className="size-3.5" aria-hidden="true" /> : null}
                  {option.label}
                </button>
              ))}
            </div>
            {dayFilter === "period" ? (
              <div className="min-w-0 flex-1">
                <DateRangePicker
                  key={`${periodFrom}:${periodTo}`}
                  locale={locale}
                  fromLabel={copy.periodFrom}
                  toLabel={copy.periodTo}
                  from={periodFrom}
                  to={periodTo}
                  today={todayKey}
                  max={todayKey}
                  applyLabel={copy.periodApply}
                  labels={calendar}
                  includeFormFields={false}
                  onApply={({ from, to }) => {
                    setPeriodFrom(from);
                    setPeriodTo(to);
                  }}
                />
              </div>
            ) : null}
          </div>
          <div ref={summaryRef} className="relative shrink-0">
            <button
              type="button"
              aria-label={copy.orderSummary}
              aria-expanded={summaryOpen}
              aria-haspopup="dialog"
              onClick={() => setSummaryOpen((open) => !open)}
              className={`relative inline-flex size-11 items-center justify-center rounded-2xl border transition ${
                summaryOpen
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-line bg-surface text-foreground hover:bg-surface-muted"
              }`}
            >
              <ClipboardList className="size-5" aria-hidden="true" />
              {counts.total > 0 ? (
                <span className="absolute -end-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-5 text-white">
                  {counts.total > 99 ? "99+" : counts.total}
                </span>
              ) : null}
            </button>

            {summaryOpen ? (
              <div
                role="dialog"
                aria-label={copy.orderSummary}
                className="absolute end-0 top-[calc(100%+0.5rem)] z-50 w-[min(calc(100vw-2rem),18rem)] overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                  <p className="text-sm font-semibold">{copy.orderSummary}</p>
                  <button
                    type="button"
                    onClick={() => setSummaryOpen(false)}
                    aria-label={calendar.clear}
                    className="inline-flex size-8 items-center justify-center rounded-xl text-muted hover:bg-surface-muted hover:text-foreground"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <ul className="divide-y divide-line p-1.5">
                  {(
                    [
                      { label: copy.total, value: counts.total, tone: "text-brand", dot: "bg-brand" },
                      {
                        label: copy.received,
                        value: counts.received,
                        tone: "text-sky-600 dark:text-sky-300",
                        dot: "bg-sky-500",
                      },
                      {
                        label: copy.preparing,
                        value: counts.preparing,
                        tone: "text-amber-700 dark:text-amber-300",
                        dot: "bg-amber-600",
                      },
                      {
                        label: copy.ready,
                        value: counts.ready,
                        tone: "text-violet-600 dark:text-violet-300",
                        dot: "bg-violet-500",
                      },
                      {
                        label: copy.completed,
                        value: counts.completed,
                        tone: "text-emerald-600 dark:text-emerald-300",
                        dot: "bg-emerald-500",
                      },
                    ] as const
                  ).map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                        <span className={`size-2.5 rounded-full ${row.dot}`} aria-hidden="true" />
                        {row.label}
                      </span>
                      <span className={`text-sm font-bold tabular-nums ${row.tone}`}>{row.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        {loading ? (
          <p role="status" className="flex shrink-0 items-center gap-2 px-1 text-sm font-medium text-muted">
            <LoaderCircle className="size-4 animate-spin text-brand" aria-hidden="true" />
            {copy.loadingOrders}
          </p>
        ) : loadFailed ? (
          <p role="alert" className="flex shrink-0 flex-wrap items-center gap-2 px-1 text-sm font-medium text-red-600">
            {copy.ordersLoadFailed}
            <button type="button" onClick={onReload} className="font-bold underline underline-offset-4">
              {copy.retry}
            </button>
          </p>
        ) : null}

        <div className="grid min-h-0 flex-none gap-3 overflow-x-auto pb-1 md:grid-cols-2 lg:flex-1 xl:grid-cols-4">
          {posBoardColumns.map((column) => (
            <section key={column} className="flex min-h-[12rem] min-w-0 flex-col lg:min-h-[18rem] lg:min-w-[16rem] rounded-3xl border border-line bg-surface-muted/80">
              <div className={`flex items-center justify-between rounded-t-3xl px-3 py-2.5 text-white ${columnTone[column]}`}>
                <h3 className="text-sm font-bold">{columnLabel(column)}</h3>
                <span className="rounded-full bg-surface/20 px-2 py-0.5 text-xs font-bold tabular-nums">
                  {grouped[column].length}
                </span>
              </div>
              <ul className="max-h-[26rem] min-h-0 flex-1 space-y-2 overflow-y-auto p-2 lg:max-h-none">
                {grouped[column].length === 0 ? (
                  <li className="px-2 py-8 text-center text-xs text-muted">{loading ? "…" : copy.emptyColumn}</li>
                ) : (
                  grouped[column].map((order) => {
                    const isNew = isNewOnlineOrder(order.status, order.createdAt);
                    const selectedCard = selectedId === order.id;
                    const unsaved = outboxState.get(order.id);
                    return (
                      <li key={order.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setWhatsappOpen(false);
                            setSelectedId(order.id);
                          }}
                          className={`w-full rounded-2xl border bg-surface p-3 text-start shadow-sm transition ${
                            selectedCard
                              ? "border-brand ring-1 ring-brand"
                              : isNew
                                ? "border-brand/40"
                                : "border-line hover:border-brand/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold">#{order.publicCode}</p>
                            {unsaved ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  unsaved === "sending" ? "bg-surface-muted text-muted" : "bg-red-600 text-white"
                                }`}
                              >
                                {unsaved === "sending" ? (
                                  <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
                                ) : null}
                                {unsaved === "sending" ? copy.placing : copy.notSaved}
                              </span>
                            ) : null}
                            {isNew ? (
                              <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                                {copy.newBadge}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] text-muted">
                            {relativeTimeLabel(order.createdAt, locale)}
                          </p>
                          <p className="mt-1 text-xs font-medium text-foreground">
                            {fulfillmentLabel(order.fulfillment)}
                            {order.tableNumber ? ` · ${copy.tableLabel} ${order.tableNumber}` : ""}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="flex -space-x-2 rtl:space-x-reverse">
                              {order.items.slice(0, 3).map((item) => (
                                <span
                                  key={item.id}
                                  className="grid size-7 place-items-center rounded-full border-2 border-white bg-surface-muted text-[9px] font-bold text-muted"
                                  title={item.name}
                                >
                                  {item.name.slice(0, 1)}
                                </span>
                              ))}
                            </div>
                            <span className="text-sm font-bold tabular-nums text-brand">
                              {formatMoney(order.totalCents, order.currency || currency, locale)}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {selected ? (
        <div
          className="fixed inset-0 z-[84] bg-black/40 lg:hidden"
          aria-hidden="true"
          onClick={() => {
            setWhatsappOpen(false);
            setSelectedId(null);
          }}
        />
      ) : null}

      <aside
        className={`${selected ? "flex" : "hidden"} fixed inset-x-0 bottom-0 z-[85] max-h-[92dvh] w-full flex-col overflow-y-auto rounded-t-[1.75rem] border border-line bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.08)] lg:static lg:z-auto lg:flex lg:max-h-none lg:w-[24rem] lg:shrink-0 lg:overflow-visible lg:rounded-[1.75rem]`}
      >
        {!selected ? (
          <div className="grid flex-1 place-items-center px-6 text-center text-sm text-muted">
            {copy.selectOrder}
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-4">
              <div className="min-w-0">
                <h2 className="text-xl font-extrabold">#{selected.publicCode}</h2>
                <p className="mt-1 break-words text-xs text-muted">
                  {selected.customerName || copy.walkIn}
                </p>
                {selectedAddress ? (
                  <p className="mt-1 flex items-start gap-1 break-words text-xs font-medium text-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden="true" />
                    <span>{selectedAddress}</span>
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">
                  {ordersCopy.status[selected.status]}
                </span>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setWhatsappOpen(false);
                    setSelectedId(null);
                  }}
                  className="grid size-10 place-items-center rounded-full border border-line text-muted lg:hidden"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1">
                {selected.fulfillment === "delivery" ? <Bike className="size-3.5" /> : selected.fulfillment === "takeaway" ? <Package className="size-3.5" /> : <Store className="size-3.5" />}
                {fulfillmentLabel(selected.fulfillment)}
              </span>
              {selected.tableNumber ? (
                <span className="rounded-full bg-surface-muted px-2.5 py-1">
                  {copy.tableLabel} {selected.tableNumber}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1">
                <Clock3 className="size-3.5" />
                {relativeTimeLabel(selected.createdAt, locale)}
              </span>
            </div>

            <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {selected.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p dir="auto" className="truncate text-sm font-bold">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted">×{item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold tabular-nums text-brand">
                    {formatMoney(item.unitPriceCents * item.quantity, selected.currency || currency, locale)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-line px-4 py-3 text-sm">
              <div className="flex justify-between text-muted">
                <span>{copy.subtotal}</span>
                <span className="tabular-nums">{formatMoney(selected.subtotalCents, selected.currency || currency, locale)}</span>
              </div>
              {selected.discountCents > 0 ? (
                <div className="flex justify-between text-brand">
                  <span>
                    {copy.discount}
                    {selected.couponCode ? ` (${selected.couponCode})` : ""}
                  </span>
                  <span className="tabular-nums">-{formatMoney(selected.discountCents, selected.currency || currency, locale)}</span>
                </div>
              ) : null}
              {selected.deliveryFeeCents > 0 ? (
                <div className="flex justify-between text-muted">
                  <span>{ordersCopy.delivery}</span>
                  <span className="tabular-nums">{formatMoney(selected.deliveryFeeCents, selected.currency || currency, locale)}</span>
                </div>
              ) : null}
              {selected.tvaCents > 0 ? (
                <div className="flex justify-between text-muted">
                  <span>{ordersCopy.tvaLine}</span>
                  <span className="tabular-nums">{formatMoney(selected.tvaCents, selected.currency || currency, locale)}</span>
                </div>
              ) : null}
              {selected.taxes.length > 0
                ? selected.taxes.map((tax) => (
                    <div key={tax.id || tax.name} className="flex justify-between text-muted">
                      <span dir="auto">{tax.name}</span>
                      <span className="tabular-nums">{formatMoney(tax.amountCents, selected.currency || currency, locale)}</span>
                    </div>
                  ))
                : selected.taxCents > 0 ? (
                    <div className="flex justify-between text-muted">
                      <span>{ordersCopy.taxesLine}</span>
                      <span className="tabular-nums">{formatMoney(selected.taxCents, selected.currency || currency, locale)}</span>
                    </div>
                  ) : null}
              <div className="flex items-end justify-between pt-1">
                <span className="font-bold">{copy.total}</span>
                <span className="text-2xl font-extrabold tabular-nums text-brand">
                  {formatMoney(selected.totalCents, selected.currency || currency, locale)}
                </span>
              </div>
            </div>

            <StatusTracker status={selected.status} copy={copy} />

            {statusError?.orderId === selected.id ? (
              <p role="alert" className="px-4 text-sm font-medium text-red-600">
                {statusError.message ? ordersCopy.messages[statusError.message] : copy.statusNotSaved}
              </p>
            ) : null}

            <div className="space-y-2 px-4 pb-4">
              <button
                type="button"
                disabled={selectedUnsaved}
                onClick={() =>
                  printOrderReceipt({
                    order: selected,
                    locale,
                    currency: selected.currency || currency,
                    businessName,
                    labels: {
                      orderCode: ordersCopy.orderCode,
                      cash: ordersCopy.cash,
                      customer: ordersCopy.customer,
                      tableNumber: ordersCopy.tableNumber,
                      note: ordersCopy.note,
                      address: ordersCopy.address,
                      items: ordersCopy.items,
                      subtotal: ordersCopy.subtotal,
                      discount: ordersCopy.discount,
                      delivery: ordersCopy.delivery,
                      tvaLine: ordersCopy.tvaLine,
                      taxesLine: ordersCopy.taxesLine,
                      total: ordersCopy.total,
                      thankYou: ordersCopy.printThankYou,
                      fulfillmentDelivery: ordersCopy.fulfillmentDelivery,
                      fulfillmentDineIn: ordersCopy.fulfillmentDineIn,
                      fulfillmentTakeaway: ordersCopy.fulfillmentTakeaway,
                    },
                  })
                }
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-sm font-bold text-foreground hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-60"
              >
                <Printer className="size-4" aria-hidden="true" />
                {copy.printOrder}
              </button>
              {selected.fulfillment === "delivery" ? (
                <button
                  type="button"
                  onClick={() => setWhatsappOpen(true)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#128C7E]/30 bg-[#128C7E]/10 text-sm font-bold text-[#0f7a6e] hover:bg-[#128C7E]/15"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {copy.whatsappSendLocation}
                </button>
              ) : null}
              {primaryActionLabel(selected.status) ? (
                <button
                  type="button"
                  disabled={selectedUnsaved || Boolean(pendingStatus[selected.id])}
                  onClick={() => onAdvance(selected.id)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-bold text-white shadow-md disabled:opacity-60"
                >
                  <ChefHat className="size-4" aria-hidden="true" />
                  {primaryActionLabel(selected.status)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <p className="rounded-2xl bg-emerald-50 px-3 py-3 text-center text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {copy.completed}
                </p>
              )}
            </div>
          </>
        )}
      </aside>
      {selected?.fulfillment === "delivery" ? (
        <PosWhatsAppLocationDialog
          open={whatsappOpen}
          locale={locale}
          copy={copy}
          restaurantWhatsApp={restaurantWhatsApp}
          orderCode={selected.publicCode}
          address={selectedAddress}
          mapsQuery={selectedMapsQuery}
          onClose={() => setWhatsappOpen(false)}
        />
      ) : null}
    </div>
  );
}

function StatusTracker({ status, copy }: { status: OrderStatus; copy: PosCopy }) {
  const steps: Array<{ key: PosBoardColumn; label: string; icon: ReactNode }> = [
    { key: "received", label: copy.received, icon: <Check className="size-3.5" /> },
    { key: "preparing", label: copy.preparing, icon: <ChefHat className="size-3.5" /> },
    { key: "ready", label: copy.ready, icon: <ShoppingBag className="size-3.5" /> },
    { key: "completed", label: copy.completed, icon: <Check className="size-3.5" /> },
  ];
  const current = boardColumnForStatus(status);
  const currentIndex = current ? posBoardColumns.indexOf(current) : -1;

  return (
    <div className="px-4 py-3">
      <ol className="flex items-center justify-between gap-1">
        {steps.map((step, index) => {
          const active = index <= currentIndex;
          return (
            <li key={step.key} className="flex flex-1 flex-col items-center gap-1">
              <span
                className={`grid size-8 place-items-center rounded-full ${
                  active ? "bg-brand text-white" : "bg-surface-muted text-muted"
                }`}
              >
                {step.icon}
              </span>
              <span className={`text-[10px] font-semibold ${active ? "text-brand" : "text-muted"}`}>
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
