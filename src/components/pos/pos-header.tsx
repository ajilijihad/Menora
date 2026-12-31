"use client";

import { Box, Maximize2, Minimize2, Search, ShoppingCart, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { LocaleSwitcher } from "@/components/navigation/locale-switcher";
import { useSoundPreference } from "@/hooks/use-sound-preference";
import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";

export type PosTab = "cashier" | "online";

export function PosHeader({
  locale,
  businessId,
  platformName,
  platformLogoUrl,
  copy,
  tab,
  onlineBadge,
  onTabChange,
  productQuery,
  onProductQueryChange,
  hasUnsaved,
}: {
  locale: Locale;
  businessId: string;
  platformName: string;
  platformLogoUrl: string | null;
  copy: PosCopy;
  tab: PosTab;
  onlineBadge: number;
  onTabChange: (tab: PosTab) => void;
  productQuery: string;
  onProductQueryChange: (value: string) => void;
  /** Orders not confirmed by the server yet; leaving the page would drop them. */
  hasUnsaved: boolean;
}) {
  const [now, setNow] = useState<Date | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useSoundPreference("pos", true);

  useEffect(() => {
    function tick() {
      setNow(new Date());
    }
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function syncFullscreen() {
      const shell = document.querySelector<HTMLElement>("[data-pos]");
      setFullscreen(Boolean(shell && document.fullscreenElement === shell));
    }
    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    const shell = document.querySelector<HTMLElement>("[data-pos]");
    if (!shell) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await shell.requestFullscreen();
      }
    } catch {
      // Browser may block fullscreen without a gesture or permission.
    }
  }

  function guardLeave(event: { preventDefault: () => void }) {
    if (hasUnsaved && !window.confirm(copy.leaveUnsaved)) event.preventDefault();
  }

  const timeLabel = now
    ? new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute: "2-digit",
      }).format(now)
    : "\u00a0";

  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line/80 bg-surface px-3 py-2 shadow-sm sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
      <Link
        href={`/${locale}/dashboard/businesses/${businessId}`}
        onNavigate={guardLeave}
        title={platformName}
        className="inline-flex shrink-0 items-center gap-2 rounded-xl pe-2"
      >
        {platformLogoUrl ? (
          // The platform logo comes from the homepage editor and is already public.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={platformLogoUrl} alt="" className="size-9 shrink-0 rounded-xl object-contain" />
        ) : (
          <span className="grid size-9 place-items-center rounded-xl bg-brand text-sm font-bold text-white">
            {platformName.trim().slice(0, 1).toUpperCase() || "M"}
          </span>
        )}
        <span className="hidden text-base font-bold tracking-tight sm:inline">{platformName || copy.brand}</span>
      </Link>

      <div className="flex shrink-0 rounded-full border border-line bg-surface-muted p-1 shadow-inner">
        <button
          type="button"
          onClick={() => onTabChange("cashier")}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition sm:px-4 ${
            tab === "cashier" ? "bg-brand text-white shadow-sm" : "text-foreground hover:bg-surface"
          }`}
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.cashier}</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange("online")}
          className={`relative inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition sm:px-4 ${
            tab === "online" ? "bg-brand text-white shadow-sm" : "text-foreground hover:bg-surface"
          }`}
        >
          <Box className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.onlineOrders}</span>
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

      {tab === "cashier" ? (
        <div className="relative order-last min-w-0 basis-full sm:order-none sm:basis-0 sm:flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={productQuery}
            onChange={(event) => onProductQueryChange(event.target.value)}
            placeholder={copy.searchProducts}
            className="h-10 w-full rounded-2xl border border-line bg-surface-muted pe-3 ps-10 text-sm outline-none focus:border-brand focus:bg-surface"
          />
        </div>
      ) : (
        <div className="hidden min-w-0 flex-1 sm:block" />
      )}

      <div className="ms-auto flex shrink-0 items-center gap-2 sm:ms-0 sm:gap-3">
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
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          aria-pressed={fullscreen}
          aria-label={fullscreen ? copy.exitFullscreen : copy.fullscreen}
          title={fullscreen ? copy.exitFullscreen : copy.fullscreen}
          className={`hidden size-10 items-center justify-center rounded-full border transition sm:inline-flex ${
            fullscreen
              ? "border-brand/30 bg-brand/10 text-brand"
              : "border-line bg-surface text-muted hover:bg-surface-muted hover:text-foreground"
          }`}
        >
          {fullscreen ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
        </button>
        <div className="hidden sm:block">
          <LocaleSwitcher
            locale={locale}
            pathname={`/${locale}/dashboard/businesses/${businessId}/pos`}
            label={copy.language}
            className="inline-flex cursor-pointer list-none items-center rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted [&::-webkit-details-marker]:hidden"
          />
        </div>
        <time
          dateTime={now ? now.toISOString() : undefined}
          className="min-w-12 text-end sm:min-w-[4.5rem] text-sm font-semibold tabular-nums text-foreground"
        >
          {timeLabel}
        </time>
      </div>
    </header>
  );
}
