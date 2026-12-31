"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { PublicCategory } from "@/lib/menus/public-menu";
import { nextStatusForWorkflow, type PosTable } from "@/lib/orders/pos";
import {
  fetchPosOrders,
  newOrderId,
  sendPosOrder,
  sendPosStatus,
  type PosOrderPayload,
} from "@/lib/orders/pos-client";
import { pricePosOrder, type PosPricingSettings } from "@/lib/orders/pos-pricing";
import {
  makeOrderPublicCode,
  type OrderFulfillment,
  type OrderMessageCode,
  type OrderStatus,
} from "@/lib/orders/schema";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MenuOrderRecord } from "@/modules/orders/queries";

export type PosCartLine = {
  id: string;
  productId: string;
  variantId: string | null;
  addonIds: string[];
  name: string;
  optionLabel: string | null;
  imageUrl: string | null;
  priceMinor: number;
  priceIncludesTva: boolean;
  quantity: number;
};

export type PosDraft = {
  fulfillment: OrderFulfillment;
  tableId: string | null;
  deliveryLine: string;
  note: string;
  lines: PosCartLine[];
};

/**
 * An order the cashier has placed that the server has not confirmed yet.
 * - `failed`: no clear answer, so it may already be saved. Only a retry with the same id is safe.
 * - `rejected`: the server refused it and it is not stored, so it can go back to the cart.
 */
export type PosOutboxEntry = {
  order: MenuOrderRecord;
  payload: PosOrderPayload;
  draft: PosDraft;
  state: "sending" | "failed" | "rejected";
  message: OrderMessageCode | null;
};

export type PosStatusError = { orderId: string; message: OrderMessageCode | null };

const POLL_MS = 20_000;
/** Safety net while live updates are connected. */
const CONNECTED_POLL_MS = 120_000;
/** Items are written just after the order row, so wait for them before reading a new order. */
const NEW_ORDER_DELAY_MS = 500;
const EMPTY_ITEMS_RETRY_MS = 1500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function newestFirst(orders: MenuOrderRecord[]): MenuOrderRecord[] {
  return [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function usePosOrders({
  businessId,
  slug,
  currency,
  categories,
  ordering,
  tables,
  boardVisible,
}: {
  businessId: string;
  slug: string;
  currency: string;
  categories: PublicCategory[];
  ordering: PosPricingSettings;
  tables: PosTable[];
  boardVisible: boolean;
}) {
  const [saved, setSaved] = useState<MenuOrderRecord[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [outbox, setOutbox] = useState<PosOutboxEntry[]>([]);
  const [pendingStatus, setPendingStatus] = useState<Record<string, OrderStatus>>({});
  const [statusError, setStatusError] = useState<PosStatusError | null>(null);

  // Refs mirror the state so that network callbacks always see the latest values.
  const savedRef = useRef<MenuOrderRecord[] | null>(null);
  const outboxRef = useRef<PosOutboxEntry[]>([]);
  const movingRef = useRef(new Set<string>());
  const changedAtRef = useRef(new Map<string, number>());
  const lastLoadRef = useRef(0);
  const connectedRef = useRef(false);

  // POS saves through an API route, which does not clear the pages kept in the browser.
  // Do it once when the cashier leaves, so the orders page and the home page are current.
  const router = useRouter();
  const openRef = useRef(false);
  const savedHereRef = useRef(false);
  const noteSaved = useCallback(() => {
    if (openRef.current) savedHereRef.current = true;
    else router.refresh();
  }, [router]);
  useEffect(() => {
    openRef.current = true;
    return () => {
      openRef.current = false;
      if (!savedHereRef.current) return;
      savedHereRef.current = false;
      router.refresh();
    };
  }, [router]);

  const commitSaved = useCallback((next: MenuOrderRecord[]) => {
    savedRef.current = next;
    setSaved(next);
  }, []);

  const commitOutbox = useCallback((next: PosOutboxEntry[]) => {
    outboxRef.current = next;
    setOutbox(next);
  }, []);

  const reload = useCallback(async () => {
    const startedAt = performance.now();
    try {
      const fetched = await fetchPosOrders(businessId);
      if (startedAt < lastLoadRef.current) return;
      lastLoadRef.current = startedAt;

      // Orders changed here after the request started are newer than its answer.
      const newer = (savedRef.current ?? []).filter(
        (order) => (changedAtRef.current.get(order.id) ?? 0) > startedAt,
      );
      const newerIds = new Set(newer.map((order) => order.id));
      commitSaved(newestFirst([...newer, ...fetched.filter((order) => !newerIds.has(order.id))]));
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }, [businessId, commitSaved]);

  const upsert = useCallback(
    (order: MenuOrderRecord) => {
      changedAtRef.current.set(order.id, performance.now());
      const others = (savedRef.current ?? []).filter((entry) => entry.id !== order.id);
      commitSaved(newestFirst([order, ...others]));
    },
    [commitSaved],
  );

  const patchStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      if (!savedRef.current) return;
      changedAtRef.current.set(orderId, performance.now());
      commitSaved(savedRef.current.map((order) => (order.id === orderId ? { ...order, status } : order)));
    },
    [commitSaved],
  );

  const loadOne = useCallback(
    async (orderId: string) => {
      if (!savedRef.current) return reload();
      try {
        let [order] = await fetchPosOrders(businessId, orderId);
        if (order && order.items.length === 0) {
          await wait(EMPTY_ITEMS_RETRY_MS);
          [order] = await fetchPosOrders(businessId, orderId);
        }
        if (order) upsert(order);
      } catch {
        // The next poll picks it up.
      }
    },
    [businessId, reload, upsert],
  );

  const deliver = useCallback(
    async (orderId: string) => {
      const update = (change: Partial<PosOutboxEntry>) =>
        commitOutbox(
          outboxRef.current.map((entry) => (entry.order.id === orderId ? { ...entry, ...change } : entry)),
        );
      const settle = async (order: MenuOrderRecord) => {
        noteSaved();
        if (savedRef.current) upsert(order);
        else await reload();
        commitOutbox(outboxRef.current.filter((entry) => entry.order.id !== orderId));
      };

      const entry = outboxRef.current.find((item) => item.order.id === orderId);
      if (!entry) return;
      update({ state: "sending", message: null });

      try {
        const result = await sendPosOrder(entry.payload);
        if (result.ok) {
          await settle(result.order);
          return;
        }
        if (result.message === "auth_required") {
          // Signing in again (for example in another tab) lets the same order through.
          update({ state: "failed", message: result.message });
          return;
        }
        // An earlier attempt may have been saved before its answer was lost.
        const [stored] = await fetchPosOrders(businessId, orderId);
        if (stored && stored.status !== "cancelled" && stored.items.length > 0) {
          await settle(stored);
          return;
        }
        update({ state: "rejected", message: result.message });
      } catch {
        update({ state: "failed", message: null });
      }
    },
    [businessId, commitOutbox, noteSaved, reload, upsert],
  );

  /** Shows the order at once and saves it in the background. Returns an error code if it cannot be sent. */
  const place = useCallback(
    (draft: PosDraft): OrderMessageCode | null => {
      const table = draft.tableId ? tables.find((entry) => entry.id === draft.tableId) ?? null : null;
      if (draft.lines.length === 0) return "cart_empty";
      if (draft.fulfillment === "dine_in" && !table) return "table_required";
      const deliveryLine = draft.deliveryLine.trim();
      if (draft.fulfillment === "delivery" && deliveryLine.length < 3) return "address_required";

      const payload: PosOrderPayload = {
        id: newOrderId(),
        publicCode: makeOrderPublicCode(),
        businessId,
        slug,
        fulfillment: draft.fulfillment,
        tableId: draft.fulfillment === "dine_in" ? draft.tableId : null,
        deliveryLine: draft.fulfillment === "delivery" ? deliveryLine : null,
        customerNote: draft.note.trim() || null,
        lines: draft.lines.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          addonIds: line.addonIds,
          quantity: line.quantity,
          name: line.optionLabel ? `${line.name} (${line.optionLabel})` : line.name,
          unitPriceCents: line.priceMinor,
        })),
      };
      const priced = pricePosOrder({
        categories,
        ordering,
        fulfillment: payload.fulfillment,
        lines: payload.lines,
      });
      if (!priced) return "cart_invalid";

      const order: MenuOrderRecord = {
        id: payload.id,
        businessId,
        customerUserId: "",
        publicCode: payload.publicCode,
        fulfillment: payload.fulfillment,
        status: "preparing",
        paymentMethod: "cash",
        orderSource: "pos",
        tableId: payload.tableId,
        tableNumber: payload.tableId ? table?.label ?? null : null,
        deliveryAddressSnapshot: payload.deliveryLine
          ? { label: "POS", line1: payload.deliveryLine, notes: null }
          : null,
        currency,
        subtotalCents: priced.subtotalCents,
        deliveryFeeCents: priced.deliveryFeeCents,
        discountCents: 0,
        tvaCents: priced.tvaCents,
        taxCents: priced.taxCents,
        taxes: priced.taxes,
        couponCode: null,
        totalCents: priced.totalCents,
        customerNote: payload.customerNote,
        createdAt: new Date().toISOString(),
        customerName: null,
        customerEmail: null,
        businessName: null,
        businessSlug: slug,
        businessLogoPath: null,
        items: priced.lines.map((line, index) => ({
          id: `${payload.id}:${index}`,
          productId: line.productId,
          name: line.name,
          nameAr: line.nameAr,
          nameFr: line.nameFr,
          unitPriceCents: line.unitPriceCents,
          quantity: line.quantity,
          optionsSnapshot: line.optionsSnapshot,
          sortOrder: index,
          imageUrl: null,
        })),
      };

      commitOutbox([{ order, payload, draft, state: "sending", message: null }, ...outboxRef.current]);
      void deliver(payload.id);
      return null;
    },
    [businessId, categories, commitOutbox, currency, deliver, ordering, slug, tables],
  );

  /** Removes a rejected order and hands its cart back. */
  const takeBack = useCallback(
    (orderId: string): PosDraft | null => {
      const entry = outboxRef.current.find((item) => item.order.id === orderId);
      if (!entry || entry.state !== "rejected") return null;
      commitOutbox(outboxRef.current.filter((item) => item.order.id !== orderId));
      return entry.draft;
    },
    [commitOutbox],
  );

  const advance = useCallback(
    async (orderId: string) => {
      const order = savedRef.current?.find((entry) => entry.id === orderId);
      const next = order ? nextStatusForWorkflow(order.status) : null;
      if (!order || !next || movingRef.current.has(orderId)) return;

      movingRef.current.add(orderId);
      setStatusError(null);
      setPendingStatus((current) => ({ ...current, [orderId]: next }));
      try {
        const result = await sendPosStatus({ businessId, orderId, from: order.status, to: next });
        if (result.ok) {
          noteSaved();
          patchStatus(orderId, result.status);
        } else {
          setStatusError({ orderId, message: result.message });
          if (result.message === "status_conflict") await loadOne(orderId);
        }
      } catch {
        setStatusError({ orderId, message: null });
        await loadOne(orderId);
      } finally {
        movingRef.current.delete(orderId);
        setPendingStatus((current) => {
          const rest = { ...current };
          delete rest[orderId];
          return rest;
        });
      }
    },
    [businessId, loadOne, noteSaved, patchStatus],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    let active = true;
    let wasConnected = false;
    const timers = new Set<number>();
    let supabase: ReturnType<typeof createBrowserSupabaseClient> | null = null;
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null = null;

    try {
      supabase = createBrowserSupabaseClient();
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
          (change) => {
            const row = change.new as { id?: string; status?: OrderStatus };
            if (!active || !row.id) return;
            const orderId = row.id;
            if (outboxRef.current.some((entry) => entry.order.id === orderId)) return;
            if (savedRef.current?.some((order) => order.id === orderId)) {
              if (change.eventType === "UPDATE" && row.status) patchStatus(orderId, row.status);
              return;
            }
            const timer = window.setTimeout(() => {
              timers.delete(timer);
              void loadOne(orderId);
            }, NEW_ORDER_DELAY_MS);
            timers.add(timer);
          },
        )
        .subscribe((status) => {
          if (!active) return;
          connectedRef.current = status === "SUBSCRIBED";
          if (status !== "SUBSCRIBED") return;
          // Changes made while disconnected are not replayed.
          if (wasConnected) void reload();
          wasConnected = true;
        });
    } catch {
      // Env may be unavailable in some preview contexts; polling still helps.
    }

    return () => {
      active = false;
      connectedRef.current = false;
      timers.forEach((timer) => window.clearTimeout(timer));
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [businessId, loadOne, patchStatus, reload]);

  useEffect(() => {
    if (!boardVisible) return;
    const poll = window.setInterval(() => {
      const age = performance.now() - lastLoadRef.current;
      if (!connectedRef.current || age > CONNECTED_POLL_MS) void reload();
    }, POLL_MS);
    return () => window.clearInterval(poll);
  }, [boardVisible, reload]);

  useEffect(() => {
    function onOnline() {
      for (const entry of outboxRef.current) {
        if (entry.state === "failed") void deliver(entry.order.id);
      }
      void reload();
    }
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [deliver, reload]);

  const hasUnsaved = outbox.length > 0;
  useEffect(() => {
    if (!hasUnsaved) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsaved]);

  const orders = useMemo(() => {
    const unsavedIds = new Set(outbox.map((entry) => entry.order.id));
    return [
      ...outbox.filter((entry) => entry.state !== "rejected").map((entry) => entry.order),
      ...(saved ?? [])
        .filter((order) => !unsavedIds.has(order.id))
        .map((order) => (pendingStatus[order.id] ? { ...order, status: pendingStatus[order.id] } : order)),
    ];
  }, [outbox, pendingStatus, saved]);

  return {
    orders,
    outbox,
    loading: saved === null && !loadFailed,
    loadFailed,
    pendingStatus,
    statusError,
    hasUnsaved,
    reload,
    place,
    retry: deliver,
    takeBack,
    advance,
  };
}
