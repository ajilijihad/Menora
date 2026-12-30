"use client";

import { Car, ChevronDown, ClipboardList, CookingPot, House, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { OrderFulfillment, OrderStatus } from "@/lib/orders/schema";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ActiveCustomerOrder } from "@/modules/orders/queries";

type Props = {
  businessId: string;
  userId: string;
  locale: Locale;
  copy: OrdersCopy;
  initial: ActiveCustomerOrder[];
  bottomOffsetClassName: string;
  collapsed?: boolean;
  onCollapse?: () => void;
  onActiveChange?: (active: boolean) => void;
  onCountChange?: (count: number) => void;
};

const activeStatuses: OrderStatus[] = ["pending", "accepted", "preparing", "ready"];

const steps = [
  { icon: ClipboardList },
  { icon: CookingPot },
  { icon: Car },
  { icon: House },
] as const;

function stepIndex(status: OrderStatus): number {
  if (status === "preparing") return 1;
  if (status === "ready") return 2;
  return 0;
}

function statusMessage(order: ActiveCustomerOrder, copy: OrdersCopy): string {
  if (order.status === "pending") return copy.trackOrderReceived;
  if (order.status === "accepted") return copy.trackOrderConfirmed;
  if (order.status === "preparing") return copy.trackOrderPreparing;
  if (order.fulfillment === "delivery") return copy.trackCourierToStore;
  return copy.trackReadyPickup;
}

function toActiveOrder(row: {
  id: string;
  public_code: string;
  status: string;
  fulfillment: string;
}): ActiveCustomerOrder | null {
  if (!activeStatuses.includes(row.status as OrderStatus)) {
    return null;
  }
  return {
    id: row.id,
    publicCode: row.public_code,
    status: row.status as OrderStatus,
    fulfillment: row.fulfillment as OrderFulfillment,
  };
}

function ProgressConnector({
  filled,
  pulsing,
}: {
  filled: boolean;
  pulsing: boolean;
}) {
  if (pulsing) {
    return (
      <span
        className="relative mx-1.5 h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--menu-primary)]/15"
        aria-hidden="true"
      >
        <span className="absolute inset-y-0 start-0 w-full origin-left rounded-full bg-[var(--menu-primary)] animate-[order-track-pulse_1.4s_ease-in-out_infinite]" />
      </span>
    );
  }

  return (
    <span
      className={`mx-1.5 h-1 min-w-0 flex-1 rounded-full ${
        filled ? "bg-[var(--menu-primary)]" : "bg-[var(--menu-primary)]/15"
      }`}
      aria-hidden="true"
    />
  );
}

function OrderTrackerCard({
  order,
  copy,
  locale,
  compact = false,
}: {
  order: ActiveCustomerOrder;
  copy: OrdersCopy;
  locale: Locale;
  compact?: boolean;
}) {
  const active = stepIndex(order.status);

  return (
    <Link
      href={`/${locale}/account/orders`}
      aria-label={`${copy.trackViewOrder} ${order.publicCode}`}
      className={`block w-full text-start ${compact ? "rounded-xl bg-[var(--menu-primary)]/8 px-3 py-2.5" : ""}`}
    >
      <div className="flex items-center px-0.5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const done = index <= active;
          const lineFilled = index < active;
          const linePulsing = index === Math.max(active - 1, 0);
          return (
            <div key={index} className="flex min-w-0 flex-1 items-center last:flex-none">
              <span
                className={`grid shrink-0 place-items-center rounded-lg ${
                  compact ? "size-7" : "size-9"
                } ${
                  done
                    ? "bg-[var(--menu-primary)] text-[var(--menu-on-primary)]"
                    : "bg-[var(--menu-primary)]/10 text-[var(--menu-text)]/40"
                }`}
                aria-hidden="true"
              >
                <Icon className={compact ? "size-3.5" : "size-4"} strokeWidth={2.25} />
              </span>
              {index < steps.length - 1 ? (
                <ProgressConnector filled={lineFilled} pulsing={linePulsing} />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className={`mt-2 flex items-center justify-between gap-2 ${compact ? "mt-1.5" : "mt-2.5"}`}>
        <p className={`font-semibold text-[var(--menu-text)] ${compact ? "text-xs" : "text-sm"}`}>
          {statusMessage(order, copy)}
        </p>
        <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--menu-text)]/55">
          #{order.publicCode}
        </span>
      </div>
    </Link>
  );
}

export function MenuActiveOrderBar({
  businessId,
  userId,
  locale,
  copy,
  initial,
  bottomOffsetClassName,
  collapsed = false,
  onCollapse,
  onActiveChange,
  onCountChange,
}: Props) {
  const [orders, setOrders] = useState<ActiveCustomerOrder[]>(initial);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setOrders(initial);
  }, [initial]);

  useEffect(() => {
    onActiveChange?.(orders.length > 0);
    onCountChange?.(orders.length);
  }, [onActiveChange, onCountChange, orders.length]);

  useEffect(() => {
    if (orders.length <= 1) {
      setExpanded(false);
    }
  }, [orders.length]);

  useEffect(() => {
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null =
      null;
    let supabase: ReturnType<typeof createBrowserSupabaseClient> | null = null;

    async function refresh() {
      if (!supabase) return;
      const { data } = await supabase
        .from("menu_orders")
        .select("id, public_code, status, fulfillment")
        .eq("customer_user_id", userId)
        .eq("business_id", businessId)
        .in("status", activeStatuses)
        .order("created_at", { ascending: false })
        .limit(10);
      setOrders(
        (data ?? [])
          .map((row) => toActiveOrder(row))
          .filter((row): row is ActiveCustomerOrder => row !== null),
      );
    }

    try {
      supabase = createBrowserSupabaseClient();
      channel = supabase
        .channel(`menu-active-order-${businessId}-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "menu_orders",
            filter: `customer_user_id=eq.${userId}`,
          },
          () => {
            void refresh();
          },
        )
        .subscribe();
    } catch {
      // Ignore missing browser env in non-interactive contexts.
    }

    return () => {
      if (channel && supabase) {
        try {
          void supabase.removeChannel(channel);
        } catch {
          // no-op
        }
      }
    };
  }, [businessId, userId]);

  const latest = orders[0] ?? null;
  if (!latest || collapsed) {
    return null;
  }

  const extras = orders.slice(1);
  const hasExtras = extras.length > 0;

  return (
    <div className={`pointer-events-none fixed inset-x-0 z-40 px-3 ${bottomOffsetClassName}`}>
      <style>{`
        @keyframes order-track-pulse {
          0% { transform: scaleX(0.12); }
          50% { transform: scaleX(1); }
          100% { transform: scaleX(0.12); }
        }
      `}</style>
      <div className="pointer-events-auto relative mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--menu-primary)]/15 bg-[var(--menu-bg)] text-[var(--menu-text)] shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
        {onCollapse ? (
          <button
            type="button"
            aria-label={copy.trackCloseBar}
            onClick={onCollapse}
            className="absolute end-1 top-1 z-10 grid size-10 place-items-center rounded-full text-[var(--menu-text)]/55 transition hover:bg-[var(--menu-primary)]/10 hover:text-[var(--menu-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
          >
            <X className="size-4" strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : null}

        <div className={`px-4 pb-2 pt-3.5 ${onCollapse ? "pe-12" : ""}`}>
          <OrderTrackerCard order={latest} copy={copy} locale={locale} />
        </div>

        {hasExtras ? (
          <>
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={expanded ? copy.trackHideOrders : copy.trackMoreOrders}
              onClick={() => setExpanded((open) => !open)}
              className="flex w-full items-center justify-center gap-1 border-t border-[var(--menu-primary)]/10 py-2 text-xs font-semibold text-[var(--menu-text)]/70 transition hover:bg-[var(--menu-primary)]/8"
            >
              <span>
                {expanded
                  ? copy.trackHideOrders
                  : `${copy.trackMoreOrders} (${extras.length})`}
              </span>
              <ChevronDown
                className={`size-4 transition ${expanded ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="space-y-2 border-t border-[var(--menu-primary)]/10 px-3 pb-3 pt-2">
                  {extras.map((order) => (
                    <li key={order.id}>
                      <OrderTrackerCard
                        order={order}
                        copy={copy}
                        locale={locale}
                        compact
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
