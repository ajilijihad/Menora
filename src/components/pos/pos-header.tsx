"use client";

import { Box, ShoppingCart, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useSoundPreference } from "@/hooks/use-sound-preference";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";

export type PosTab = "cashier" | "online";

export function PosHeader({
  locale,
  businessId,
  copy,
  tab,
  onlineBadge,
  onTabChange,
}: {
  locale: Locale;
  businessId: string;
  copy: PosCopy;
  tab: PosTab;
  onlineBadge: number;
  onTabChange: (tab: PosTab) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  const [soundEnabled, setSoundEnabled] = useSoundPreference("pos", true);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const timeLabel = new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line/80 bg-surface px-4 shadow-sm sm:px-6">
      <Link
        href={`/${locale}/dashboard/businesses/${businessId}`}
        className="inline-flex items-center gap-2 rounded-xl pe-2"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-brand text-sm font-bold text-white">M</span>
        <span className="hidden text-base font-bold tracking-tight sm:inline">{copy.brand}</span>
      </Link>

      <div className="mx-auto flex rounded-full border border-line bg-surface-muted p-1 shadow-inner">
        <button
          type="button"
          onClick={() => onTabChange("cashier")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            tab === "cashier" ? "bg-brand text-white shadow-sm" : "text-foreground hover:bg-surface"
          }`}
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          {copy.cashier}
        </button>
        <button
          type="button"
          onClick={() => onTabChange("online")}
          className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            tab === "online" ? "bg-brand text-white shadow-sm" : "text-foreground hover:bg-surface"
          }`}
        >
          <Box className="size-4" aria-hidden="true" />
          {copy.onlineOrders}
          {onlineBadge > 0 ? (
            <span
              className={`ms-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold leading-5 ${
                tab === "online" ? "bg-surface text-brand" : "bg-brand text-white"
              }`}
            >
              {onlineBadge > 99 ? "99+" : onlineBadge}
            </span>
          ) : null}
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setSoundEnabled(!soundEnabled)}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? copy.soundOn : copy.soundOff}
          title={soundEnabled ? copy.soundOn : copy.soundOff}
          className={`inline-flex size-10 items-center justify-center rounded-full border transition ${
            soundEnabled
              ? "border-brand/30 bg-brand/10 text-brand"
              : "border-line bg-surface text-muted"
          }`}
        >
          {soundEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        </button>
        <Link
          href={`/${locale === "ar" ? "en" : "ar"}/dashboard/businesses/${businessId}/pos`}
          className="hidden rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted sm:inline"
        >
          {copy.language}
        </Link>
        <time className="min-w-[4.5rem] text-end text-sm font-semibold tabular-nums text-foreground">
          {timeLabel}
        </time>
      </div>
    </header>
  );
}
