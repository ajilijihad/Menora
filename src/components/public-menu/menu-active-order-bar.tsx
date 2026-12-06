"use client";

import { Car, ClipboardList, CookingPot, House } from "lucide-react";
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
  initial: ActiveCustomerOrder | null;
  bottomOffsetClassName: string;
  onActiveChange?: (active: boolean) => void;
};

const activeStatuses: OrderStatus[] = ["pending", "accepted", "preparing", "ready"];

function stepIndex(status: OrderStatus): number {
  if (status === "preparing") return 1;
  if (status === "ready") return 2;
  return 0;
}

function statusMessage(
  order: ActiveCustomerOrder,
  copy: OrdersCopy,
): string {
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
        className="relative mx-1.5 h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-200"
        aria-hidden="true"
      >
        <span className="absolute inset-y-0 start-0 w-full origin-left rounded-full bg-zinc-900 animate-[order-track-pulse_1.4s_ease-in-out_infinite]" />
      </span>
    );
  }

  return (
    <span
      className={`mx-1.5 h-1 min-w-0 flex-1 rounded-full ${
        filled ? "bg-zinc-900" : "bg-zinc-200"
      }`}
      aria-hidden="true"
    />
  );
}

export function MenuActiveOrderBar({
  businessId,
  userId,
  locale,
  copy,
  initial,
  bottomOffsetClassName,
  onActiveChange,
}: Props) {
  const [order, setOrder] = useState<ActiveCustomerOrder | null>(initial);

  useEffect(() => {
    setOrder(initial);
  }, [initial]);

  useEffect(() => {
    onActiveChange?.(Boolean(order));
  }, [onActiveChange, order]);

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
        .limit(1)
        .maybeSingle();
      setOrder(data ? toActiveOrder(data) : null);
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

  if (!order) {
    return null;
  }

  const active = stepIndex(order.status);
  const steps = [
    { icon: ClipboardList, label: copy.trackOrderReceived },
    { icon: CookingPot, label: copy.trackOrderPreparing },
    { icon: Car, label: copy.trackCourierToStore },
    { icon: House, label: copy.trackReadyPickup },
  ] as const;

  return (
    <div className={`pointer-events-none fixed inset-x-0 z-40 px-3 ${bottomOffsetClassName}`}>
      <style>{`
        @keyframes order-track-pulse {
          0% { transform: scaleX(0.12); }
          50% { transform: scaleX(1); }
          100% { transform: scaleX(0.12); }
        }
      `}</style>
      <Link
        href={`/${locale}/account/orders`}
        aria-label={copy.trackViewOrder}
        className="pointer-events-auto mx-auto block w-full max-w-lg rounded-2xl border border-black/5 bg-white px-4 pb-3 pt-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.12)]"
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
                  className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                    done ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-400"
                  }`}
                  aria-hidden="true"
                >
                  <Icon className="size-4" strokeWidth={2.25} />
                </span>
                {index < steps.length - 1 ? (
                  <ProgressConnector filled={lineFilled} pulsing={linePulsing} />
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="mt-2.5 text-sm font-semibold text-zinc-900">
          {statusMessage(order, copy)}
        </p>
      </Link>
    </div>
  );
}
