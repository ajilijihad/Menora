"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

import type { NotificationsCopy } from "@/lib/i18n/notifications-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  formatNotificationWhen,
  notificationBody,
  notificationHref,
} from "@/lib/notifications/format";
import type { BusinessNotificationRecord } from "@/lib/notifications/schema";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  loadBusinessNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/modules/notifications/actions";

type Props = {
  locale: Locale;
  businessId: string;
  copy: NotificationsCopy;
  initialNotifications: BusinessNotificationRecord[];
};

export function NotificationsPageList({
  locale,
  businessId,
  copy,
  initialNotifications,
}: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialNotifications);
  const [pending, startTransition] = useTransition();
  const unreadCount = items.filter((item) => !item.read).length;

  useEffect(() => {
    setItems(initialNotifications);
  }, [initialNotifications]);

  const reload = useCallback(async () => {
    const result = await loadBusinessNotificationsAction(businessId, 200);
    if (!result.ok) return;
    setItems(result.notifications);
  }, [businessId]);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<ReturnType<typeof createBrowserSupabaseClient>["channel"]> | null =
      null;

    try {
      const supabase = createBrowserSupabaseClient();
      channel = supabase
        .channel(`business-notifications-page-${businessId}`)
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
              void reload();
            }
          },
        )
        .subscribe();
    } catch {
      // Env may be unavailable in some preview contexts; polling still helps.
    }

    const poll = window.setInterval(() => {
      if (active) {
        void reload();
      }
    }, 20_000);

    return () => {
      active = false;
      window.clearInterval(poll);
      if (channel) {
        void createBrowserSupabaseClient().removeChannel(channel);
      }
    };
  }, [businessId, reload]);

  function markOne(notificationId: string) {
    startTransition(async () => {
      const result = await markNotificationReadAction({ businessId, notificationId });
      if (!result.ok) return;
      setItems(result.notifications);
      router.refresh();
    });
  }

  function markAll() {
    startTransition(async () => {
      const result = await markAllNotificationsReadAction(businessId);
      if (!result.ok) return;
      setItems(result.notifications);
      router.refresh();
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
        <p className="font-semibold">{copy.empty}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={markAll}
            className="min-h-10 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-brand disabled:opacity-50"
          >
            {copy.markAllRead}
          </button>
        </div>
      ) : null}

      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
        {items.map((item) => (
          <li key={item.id} className={item.read ? "bg-surface" : "bg-brand/5"}>
            <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand">
                    {copy.kinds[item.kind]}
                  </p>
                  <time className="text-xs text-muted">
                    {formatNotificationWhen(item.createdAt, locale)}
                  </time>
                  {!item.read ? (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                      •
                    </span>
                  ) : null}
                </div>
                <p className="break-words text-sm font-medium leading-6 text-foreground">
                  {notificationBody(item, copy)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={notificationHref(locale, businessId, item.kind)}
                  onClick={() => {
                    if (!item.read) markOne(item.id);
                  }}
                  className="inline-flex min-h-10 items-center rounded-xl border border-brand bg-brand/5 px-3 py-2 text-sm font-semibold text-brand"
                >
                  {copy.open}
                </Link>
                {!item.read ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => markOne(item.id)}
                    className="min-h-10 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted disabled:opacity-50"
                  >
                    {copy.markRead}
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
