"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { CalendarLabels } from "@/components/ui/date-range-picker";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicCategory, PublicTax } from "@/lib/menus/public-menu";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MenuOrderRecord } from "@/modules/orders/queries";
import { refreshPosOrdersAction } from "@/modules/orders/pos-actions";
import type { RestaurantTableRecord } from "@/modules/tables/queries";

import { PosCashier } from "./pos-cashier";
import { PosHeader, type PosTab } from "./pos-header";
import { PosOnline } from "./pos-online";

type Props = {
  locale: Locale;
  businessId: string;
  businessName: string;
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
  tables: RestaurantTableRecord[];
  initialOrders: MenuOrderRecord[];
  copy: PosCopy;
  ordersCopy: OrdersCopy;
  calendar: CalendarLabels;
};

export function PosApp({
  locale,
  businessId,
  businessName,
  slug,
  currency,
  ordering,
  categories,
  tables,
  initialOrders,
  copy,
  ordersCopy,
  calendar,
}: Props) {
  const [tab, setTab] = useState<PosTab>("cashier");
  const [productQuery, setProductQuery] = useState("");
  const [orders, setOrders] = useState(initialOrders);

  const refreshOrders = useCallback(async () => {
    const next = await refreshPosOrdersAction(businessId);
    setOrders(next);
  }, [businessId]);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null = null;
    try {
      const supabase = createBrowserSupabaseClient();
      channel = supabase
        .channel(`pos-orders-${businessId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "menu_orders",
            filter: `business_id=eq.${businessId}`,
          },
          () => {
            if (active) {
              void refreshOrders();
            }
          },
        )
        .subscribe();
    } catch {
      // Env may be unavailable in some preview contexts; polling still helps.
    }

    const poll = window.setInterval(() => {
      if (active && tab === "online") {
        void refreshOrders();
      }
    }, 20_000);

    return () => {
      active = false;
      window.clearInterval(poll);
      if (channel) {
        void createBrowserSupabaseClient().removeChannel(channel);
      }
    };
  }, [businessId, refreshOrders, tab]);

  const onlineBadge = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.orderSource !== "pos"
          && (order.status === "pending" || order.status === "accepted"),
      ).length,
    [orders],
  );

  return (
    <div className="flex h-dvh flex-col bg-background" data-pos="" aria-label={`${copy.brand} · ${businessName}`}>
      <PosHeader
        locale={locale}
        businessId={businessId}
        copy={copy}
        tab={tab}
        onlineBadge={onlineBadge}
        onTabChange={setTab}
        productQuery={productQuery}
        onProductQueryChange={setProductQuery}
      />
      {tab === "cashier" ? (
        <PosCashier
          locale={locale}
          businessId={businessId}
          slug={slug}
          currency={currency}
          categories={categories}
          ordering={ordering}
          tables={tables}
          copy={copy}
          ordersCopy={ordersCopy}
          productQuery={productQuery}
          onOrderPlaced={() => {
            void refreshOrders();
            setTab("online");
          }}
        />
      ) : (
        <PosOnline
          locale={locale}
          businessId={businessId}
          businessName={businessName}
          currency={currency}
          orders={orders}
          copy={copy}
          ordersCopy={ordersCopy}
          calendar={calendar}
          onOrdersChange={setOrders}
        />
      )}
    </div>
  );
}
