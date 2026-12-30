"use client";

import { RotateCcw, ShoppingCart, TriangleAlert } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";

import type { CalendarLabels } from "@/components/ui/date-range-picker";
import { usePosOrders, type PosDraft } from "@/hooks/use-pos-orders";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicCategory, PublicTax } from "@/lib/menus/public-menu";
import type { PosTable } from "@/lib/orders/pos";

import { PosCashier, type PosCashierHandle } from "./pos-cashier";
import { PosHeader, type PosTab } from "./pos-header";
import { PosOnline } from "./pos-online";

type Props = {
  locale: Locale;
  businessId: string;
  businessName: string;
  restaurantWhatsApp: string | null;
  platformName: string;
  platformLogoUrl: string | null;
  slug: string;
  currency: string;
  ordering: {
    enabled: boolean;
    deliveryEnabled: boolean;
    dineInEnabled: boolean;
    deliveryFeeCents: number;
    freeDeliveryMinCents: number | null;
    tvaEnabled: boolean;
    tvaRatePercent: number;
    pricesIncludeTva: boolean;
    taxes: PublicTax[];
  };
  categories: PublicCategory[];
  tables: PosTable[];
  copy: PosCopy;
  ordersCopy: OrdersCopy;
  calendar: CalendarLabels;
};

export function PosApp({
  locale,
  businessId,
  businessName,
  restaurantWhatsApp,
  platformName,
  platformLogoUrl,
  slug,
  currency,
  ordering,
  categories,
  tables,
  copy,
  ordersCopy,
  calendar,
}: Props) {
  const [tab, setTab] = useState<PosTab>("cashier");
  const [productQuery, setProductQuery] = useState("");
  const cashierRef = useRef<PosCashierHandle>(null);
  const pos = usePosOrders({
    businessId,
    slug,
    currency,
    categories,
    ordering,
    tables,
    boardVisible: tab === "online",
  });
  const { orders, outbox, place, takeBack } = pos;

  const onlineBadge = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.orderSource !== "pos"
          && (order.status === "pending" || order.status === "accepted"),
      ).length,
    [orders],
  );

  const occupiedTableIds = useMemo(() => {
    const ids = new Set<string>();
    for (const order of orders) {
      if (order.tableId && order.status !== "completed" && order.status !== "cancelled") {
        ids.add(order.tableId);
      }
    }
    return ids;
  }, [orders]);

  const submit = useCallback(
    (draft: PosDraft) => {
      const error = place(draft);
      if (!error) setTab("online");
      return error;
    },
    [place],
  );

  const problems = outbox.filter((entry) => entry.state !== "sending");

  return (
    <div className="flex h-dvh flex-col bg-background" data-pos="" aria-label={`${copy.brand} · ${businessName}`}>
      <PosHeader
        locale={locale}
        businessId={businessId}
        platformName={platformName}
        platformLogoUrl={platformLogoUrl}
        copy={copy}
        tab={tab}
        onlineBadge={onlineBadge}
        onTabChange={setTab}
        productQuery={productQuery}
        onProductQueryChange={setProductQuery}
        hasUnsaved={pos.hasUnsaved}
      />

      {problems.length > 0 ? (
        <ul role="alert" className="max-h-40 shrink-0 space-y-2 overflow-y-auto px-3 pt-3 sm:px-4 lg:px-5">
          {problems.map((entry) => (
            <li
              key={entry.order.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            >
              <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
              <p className="min-w-0 flex-1 font-medium">
                <span className="font-bold">#{entry.order.publicCode}</span>{" "}
                {entry.message ? ordersCopy.messages[entry.message] : copy.orderNotSaved}
              </p>
              {entry.state === "failed" ? (
                <button
                  type="button"
                  onClick={() => void pos.retry(entry.order.id)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-3 font-bold text-white"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {copy.retry}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const draft = takeBack(entry.order.id);
                    if (!draft) return;
                    cashierRef.current?.restore(draft);
                    setTab("cashier");
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-3 font-bold text-white"
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  {copy.returnToCart}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {/* Stays mounted so an unfinished cart survives a look at the orders board. */}
      <div className={tab === "cashier" ? "contents" : "hidden"}>
        <PosCashier
          ref={cashierRef}
          locale={locale}
          currency={currency}
          categories={categories}
          ordering={ordering}
          tables={tables}
          occupiedTableIds={occupiedTableIds}
          copy={copy}
          ordersCopy={ordersCopy}
          productQuery={productQuery}
          onSubmit={submit}
        />
      </div>
      {tab === "online" ? (
        <PosOnline
          locale={locale}
          businessName={businessName}
          restaurantWhatsApp={restaurantWhatsApp}
          currency={currency}
          orders={orders}
          outbox={outbox}
          loading={pos.loading}
          loadFailed={pos.loadFailed}
          pendingStatus={pos.pendingStatus}
          statusError={pos.statusError}
          copy={copy}
          ordersCopy={ordersCopy}
          calendar={calendar}
          onReload={() => void pos.reload()}
          onAdvance={(orderId) => void pos.advance(orderId)}
        />
      ) : null}
    </div>
  );
}
