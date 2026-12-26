"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import type { NotificationsCopy } from "@/lib/i18n/notifications-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  formatNotificationWhen,
  notificationBody,
  notificationHref,
} from "@/lib/notifications/format";
import {
  forgetBrowserNotifications,
  loadBrowserNotifications,
  rememberBrowserNotifications,
} from "@/lib/notifications/browser-load";
import type { BusinessNotificationRecord } from "@/lib/notifications/schema";
import { playNotificationSound } from "@/lib/sound/play";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  loadBusinessNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/modules/notifications/actions";

type Props = {
  locale: Locale;
  businessId: string | null;
  copy: NotificationsCopy;
  emptyLabel: string;
};

const DROPDOWN_LIMIT = 8;

export function NotificationsMenu({ locale, businessId, copy, emptyLabel }: Props) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const knownIdsRef = useRef<Set<string> | null>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<BusinessNotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [pending, startTransition] = useTransition();

  const reload = useCallback(async (options?: { playSound?: boolean }) => {
    if (!businessId) {
      setItems([]);
      setUnreadCount(0);
      setLoaded(true);
      knownIdsRef.current = new Set();
      return;
    }
    let browserResult = await loadBrowserNotifications(businessId, DROPDOWN_LIMIT, {
      fresh: options?.playSound === true,
    });
    if (!browserResult.ok) {
      browserResult = await loadBrowserNotifications(businessId, DROPDOWN_LIMIT, { fresh: true });
    }
    const result = browserResult.ok
      ? browserResult
      : await loadBusinessNotificationsAction(businessId, DROPDOWN_LIMIT);
    if (!result.ok) return;

    const nextIds = new Set(result.notifications.map((item) => item.id));
    const known = knownIdsRef.current;
    if (options?.playSound && known) {
      const hasFresh = result.notifications.some((item) => !known.has(item.id));
      if (hasFresh) {
        playNotificationSound();
        // A new order or reservation makes the pages kept in the browser out of date.
        router.refresh();
      }
    }
    knownIdsRef.current = nextIds;
    setItems(result.notifications);
    setUnreadCount(result.unreadCount);
    setLoaded(true);
  }, [businessId, router]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (cancelled) return;
      await reload({ playSound: false });
    })();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  useEffect(() => {
    if (!businessId) return;

    let active = true;
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null =
      null;

    try {
      const supabase = createBrowserSupabaseClient();
      channel = supabase
        .channel(`business-notifications-${businessId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "business_notifications",
            filter: `business_id=eq.${businessId}`,
          },
          () => {
            if (active) {
              void reload({ playSound: true });
            }
          },
        )
        .subscribe();
    } catch {
      // Env may be unavailable in some preview contexts; polling still helps.
    }

    const poll = window.setInterval(() => {
      if (active) {
        void reload({ playSound: true });
      }
    }, 15_000);

    return () => {
      active = false;
      window.clearInterval(poll);
      if (channel) {
        void createBrowserSupabaseClient().removeChannel(channel);
      }
    };
  }, [businessId, reload]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function applyResult(result: {
    ok: true;
    notifications: BusinessNotificationRecord[];
    unreadCount: number;
  }) {
    const next = result.notifications.slice(0, DROPDOWN_LIMIT);
    if (businessId) rememberBrowserNotifications(businessId, next, DROPDOWN_LIMIT);
    setItems(next);
    setUnreadCount(result.unreadCount);
  }

  function markOne(notificationId: string) {
    if (!businessId) return;
    startTransition(async () => {
      const result = await markNotificationReadAction({ businessId, notificationId });
      if (result.ok) {
        forgetBrowserNotifications(businessId);
        applyResult(result);
      }
    });
  }

  function markAll() {
    if (!businessId) return;
    startTransition(async () => {
      const result = await markAllNotificationsReadAction(businessId);
      if (result.ok) {
        forgetBrowserNotifications(businessId);
        applyResult(result);
      }
    });
  }

  if (!businessId) {
    return (
      <button
        type="button"
        disabled
        aria-label={emptyLabel}
        title={emptyLabel}
        className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted"
      >
        <Bell className="size-4" />
      </button>
    );
  }

  const allHref = `/${locale}/dashboard/businesses/${businessId}/notifications`;

  return (
    <div ref={rootRef} className="shrink-0 lg:relative">
      <button
        type="button"
        aria-label={copy.title}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-foreground hover:bg-surface-muted"
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -end-0.5 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-4 text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={copy.title}
          className="absolute inset-x-3 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] sm:inset-x-auto sm:end-3 sm:w-[22rem] lg:end-0 lg:top-[calc(100%+0.5rem)] lg:mt-0 lg:w-[min(calc(100vw-2rem),22rem)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
            <p className="text-sm font-semibold">{copy.title}</p>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={pending}
                onClick={markAll}
                className="-me-2 inline-flex min-h-10 items-center px-2 text-xs font-semibold text-brand disabled:opacity-50 lg:-me-0 lg:min-h-0 lg:px-0"
              >
                {copy.markAllRead}
              </button>
            ) : null}
          </div>

          <div className="scrollbar-brand max-h-[min(20rem,calc(100dvh-14rem))] overflow-y-auto overscroll-contain">
            {!loaded && items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">{copy.loading}</p>
            ) : items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">{copy.empty}</p>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((item) => {
                  const href = notificationHref(locale, businessId, item.kind);
                  return (
                    <li key={item.id} className={item.read ? "bg-surface" : "bg-brand/5"}>
                      <div className="flex flex-col gap-2 px-3 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-wide text-brand">
                            {copy.kinds[item.kind]}
                          </p>
                          <time className="shrink-0 text-[11px] text-muted">
                            {formatNotificationWhen(item.createdAt, locale)}
                          </time>
                        </div>
                        <p className="break-words text-sm leading-5 text-foreground">
                          {notificationBody(item, copy)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={href}
                            onClick={() => {
                              if (!item.read) markOne(item.id);
                              setOpen(false);
                            }}
                            className="inline-flex min-h-10 items-center rounded-lg border border-line px-3 py-1 text-xs font-semibold hover:bg-surface-muted lg:min-h-0 lg:px-2.5"
                          >
                            {copy.open}
                          </Link>
                          {!item.read ? (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => markOne(item.id)}
                              className="inline-flex min-h-10 items-center rounded-lg px-3 py-1 text-xs font-semibold text-muted hover:bg-surface-muted disabled:opacity-50 lg:min-h-0 lg:px-2.5"
                            >
                              {copy.markRead}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="border-t border-line bg-surface-muted/40 px-3 py-2.5">
            <Link
              href={allHref}
              onClick={() => setOpen(false)}
              className="flex h-10 items-center justify-center rounded-xl border border-line bg-surface text-sm font-semibold text-brand hover:bg-surface-muted"
            >
              {copy.viewAll}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
