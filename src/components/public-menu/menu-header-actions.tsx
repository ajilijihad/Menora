"use client";

import { ClipboardList, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu } from "@/lib/menus/public-menu";

import { menuOrderingUi } from "./use-menu-ordering";

type BookProps = {
  menu: PublicMenu;
  ordersCopy?: OrdersCopy;
  onRequestReserve?: () => void;
  className?: string;
};

type ChipProps = {
  ordersCopy?: OrdersCopy;
  show: boolean;
  count: number;
  onShow: () => void;
  className?: string;
};

export function MenuBookButton({
  menu,
  ordersCopy,
  onRequestReserve,
  className,
}: BookProps) {
  if (!menu.ordering.reservationEnabled || !ordersCopy) return null;

  return (
    <button
      type="button"
      onClick={() => onRequestReserve?.()}
      className={
        className ??
        "inline-flex h-10 items-center rounded-full border border-[var(--menu-primary)]/25 px-3 text-xs font-semibold text-[var(--menu-primary)]"
      }
    >
      {ordersCopy.bookTable}
    </button>
  );
}

export function MenuTrackingChip({
  ordersCopy,
  show,
  count,
  onShow,
  className,
}: ChipProps) {
  if (!show || !ordersCopy) return null;

  return (
    <button
      type="button"
      aria-label={ordersCopy.trackShowBar}
      onClick={onShow}
      className={
        className ??
        "relative grid size-10 place-items-center rounded-full text-[var(--menu-primary)] transition hover:bg-[var(--menu-primary)]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
      }
    >
      <ClipboardList className="size-4" aria-hidden="true" />
      <span className="absolute -end-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[var(--menu-primary)] px-1 text-[10px] font-bold leading-4 text-[var(--menu-on-primary)] tabular-nums">
        {count}
      </span>
    </button>
  );
}

export function MenuShareButton({
  menu,
  locale,
  className,
}: {
  menu: PublicMenu;
  locale: Locale;
  className?: string;
}) {
  const ui = menuOrderingUi(locale);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    if (!shareNote) {
      return;
    }
    const timer = window.setTimeout(() => setShareNote(null), 1800);
    return () => window.clearTimeout(timer);
  }, [shareNote]);

  async function shareMenu() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: menu.name,
          text: menu.description ?? menu.name,
          url,
        });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareNote(ui.shared);
        return;
      }
      setShareNote(ui.shareFailed);
    } catch {
      setShareNote(ui.shareFailed);
    }
  }

  return (
    <span className="contents">
      <button
        type="button"
        aria-label={ui.share}
        onClick={() => {
          void shareMenu();
        }}
        className={
          className ??
          "grid size-10 place-items-center rounded-full text-[var(--menu-primary)] transition hover:bg-[var(--menu-primary)]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
        }
      >
        <Share2 className="size-4" aria-hidden="true" />
      </button>
      {shareNote ? (
        <p
          role="status"
          className="fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 mx-auto w-fit rounded-full bg-black/80 px-3 py-1.5 text-xs text-white"
        >
          {shareNote}
        </p>
      ) : null}
    </span>
  );
}
