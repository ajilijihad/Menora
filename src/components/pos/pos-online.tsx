"use client";

import {
  ArrowRight,
  Bike,
  CalendarDays,
  Check,
  ChefHat,
  Clock3,
  Package,
  Search,
  ShoppingBag,
  Store,
} from "lucide-react";
import { useMemo, useState, useTransition, type ReactNode } from "react";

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
import type { OrderFulfillment, OrderStatus } from "@/lib/orders/schema";
import type { MenuOrderRecord } from "@/modules/orders/queries";
import { advancePosOrderStatusAction } from "@/modules/orders/pos-actions";

type Props = {
  locale: Locale;
  businessId: string;
  currency: string;
  orders: MenuOrderRecord[];
  copy: PosCopy;
  ordersCopy: OrdersCopy;
  onOrdersChange: (orders: MenuOrderRecord[]) => void;
};

const columnTone: Record<PosBoardColumn, string> = {
  received: "bg-sky-500",
  preparing: "bg-amber-600",
  ready: "bg-violet-500",
  completed: "bg-emerald-500",
};

export function PosOnline({
  locale,
  businessId,
  currency,
  orders,
  copy,
  ordersCopy,
  onOrdersChange,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | OrderFulfillment>("all");
  const [todayOnly, setTodayOnly] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const term = query.trim().toLowerCase().replace(/^#/, "");
    return orders.filter((order) => {
      if (order.status === "cancelled") return false;
      if (todayOnly && Date.parse(order.createdAt) < startOfDay.getTime()) return false;
      if (typeFilter !== "all" && order.fulfillment !== typeFilter) return false;
      if (!term) return true;
      return (
        order.publicCode.toLowerCase().includes(term)
        || (order.customerName?.toLowerCase().includes(term) ?? false)
        || (order.tableNumber?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [orders, query, todayOnly, typeFilter]);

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
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:p-5">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-3 shadow-sm lg:flex-row lg:items-center">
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
          <button
            type="button"
            onClick={() => setTodayOnly((value) => !value)}
            className={`inline-flex h-11 items-center gap-2 rounded-2xl border px-3 text-sm font-semibold ${
              todayOnly ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface"
            }`}
          >
            <CalendarDays className="size-4" />
            {copy.today}
          </button>
          <div className="flex flex-wrap gap-2">
            <CountPill label={copy.total} value={counts.total} className="text-brand" />
            <CountPill label={copy.received} value={counts.received} className="text-sky-600 dark:text-sky-300" />
            <CountPill label={copy.preparing} value={counts.preparing} className="text-amber-700 dark:text-amber-300" />
            <CountPill label={copy.ready} value={counts.ready} className="text-violet-600 dark:text-violet-300" />
            <CountPill label={copy.completed} value={counts.completed} className="text-emerald-600 dark:text-emerald-300" />
          </div>
        </div>

        <div className="grid min-h-0 flex-1 gap-3 overflow-x-auto pb-1 md:grid-cols-2 xl:grid-cols-4">
          {posBoardColumns.map((column) => (
            <section key={column} className="flex min-h-[18rem] min-w-[16rem] flex-col rounded-3xl border border-line bg-surface-muted/80">
              <div className={`flex items-center justify-between rounded-t-3xl px-3 py-2.5 text-white ${columnTone[column]}`}>
                <h3 className="text-sm font-bold">{columnLabel(column)}</h3>
                <span className="rounded-full bg-surface/20 px-2 py-0.5 text-xs font-bold tabular-nums">
                  {grouped[column].length}
                </span>
              </div>
              <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
                {grouped[column].length === 0 ? (
                  <li className="px-2 py-8 text-center text-xs text-muted">{copy.emptyColumn}</li>
                ) : (
                  grouped[column].map((order) => {
                    const isNew = isNewOnlineOrder(order.status, order.createdAt);
                    const selectedCard = selectedId === order.id;
                    return (
                      <li key={order.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(order.id)}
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

      <aside className="flex w-full shrink-0 flex-col rounded-[1.75rem] border border-line bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.08)] lg:w-[24rem]">
        {!selected ? (
          <div className="grid flex-1 place-items-center px-6 text-center text-sm text-muted">
            {copy.selectOrder}
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-4">
              <div>
                <h2 className="text-xl font-extrabold">#{selected.publicCode}</h2>
                <p className="mt-1 text-xs text-muted">
                  {selected.customerName || copy.walkIn}
                </p>
              </div>
              <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">
                {ordersCopy.status[selected.status]}
              </span>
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
              <div className="flex items-end justify-between pt-1">
                <span className="font-bold">{copy.total}</span>
                <span className="text-2xl font-extrabold tabular-nums text-brand">
                  {formatMoney(selected.totalCents, selected.currency || currency, locale)}
                </span>
              </div>
            </div>

            <StatusTracker status={selected.status} copy={copy} />

            {error ? <p className="px-4 text-sm font-medium text-red-600">{error}</p> : null}

            {primaryActionLabel(selected.status) ? (
              <div className="px-4 pb-4">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setError(null);
                    startTransition(async () => {
                      const result = await advancePosOrderStatusAction({
                        businessId,
                        orderId: selected.id,
                      });
                      if (!result.ok) {
                        setError(ordersCopy.messages[result.message]);
                        return;
                      }
                      onOrdersChange(
                        orders.map((order) => (order.id === result.order.id ? result.order : order)),
                      );
                    });
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-bold text-white shadow-md disabled:opacity-60"
                >
                  <ChefHat className="size-4" aria-hidden="true" />
                  {primaryActionLabel(selected.status)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="px-4 pb-4">
                <p className="rounded-2xl bg-emerald-50 px-3 py-3 text-center text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {copy.completed}
                </p>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

function CountPill({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <span className={`rounded-xl bg-surface-muted px-2.5 py-1.5 text-xs font-bold ${className}`}>
      {label} {value}
    </span>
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
