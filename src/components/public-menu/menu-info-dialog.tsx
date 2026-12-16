"use client";

import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  MapPin,
  Phone,
  Share2,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

import { MenuImage } from "@/components/public-menu/menu-image";
import { formatClock } from "@/lib/i18n/format";
import type { PublicMenuCopy } from "@/lib/i18n/public-menu-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { SocialNetwork } from "@/lib/businesses/schema";
import {
  hasOpenHours,
  isRestaurantOpenNow,
  mapsDestinationUrl,
  orderedDays,
  orderedSocials,
  phoneHref,
  restaurantLocalDay,
  type PublicMenu,
} from "@/lib/menus/public-menu";

type MenuInfoDialogProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  dialogRef: RefObject<HTMLDialogElement | null>;
  titleId: string;
};

type MenuInfoPanelProps = {
  menu: PublicMenu;
  locale: Locale;
  copy: PublicMenuCopy;
  titleId: string;
  onClose?: () => void;
  className?: string;
};

/** Shared restaurant info card (hours / visit / socials) used by the dialog and closed gate. */
export function MenuInfoPanel({
  menu,
  locale,
  copy,
  titleId,
  onClose,
  className = "",
}: MenuInfoPanelProps) {
  const primary = "var(--menu-primary, #b91c1c)";
  const subtitle = copy.businessTypes[menu.businessType] ?? menu.description;
  const showHours = hasOpenHours(menu.hours);
  const openNow = showHours ? isRestaurantOpenNow(menu.hours, menu.timeZone) : null;
  const today = restaurantLocalDay(menu.timeZone);
  const mapHref = mapsDestinationUrl(menu.mapUrl, menu.address);
  const phone = phoneHref(menu.phone);
  const socials = orderedSocials().filter((network) => Boolean(menu.socialLinks[network]));
  const showVisit = Boolean(mapHref || (menu.phone && phone));

  return (
    <div className={`flex max-h-[min(92dvh,44rem)] min-h-0 w-full flex-col overflow-hidden ${className}`}>
      <header
        className="relative shrink-0 overflow-hidden px-4 pb-8 pt-3.5 sm:px-5 sm:pb-9 sm:pt-4"
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 92%, #000) 0%, ${primary} 48%, color-mix(in srgb, ${primary} 78%, #fff) 100%)`,
        }}
      >
        <HeaderDecoration />
        <div className="relative z-[1] flex items-start gap-3">
          <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-md shadow-black/15 sm:size-16">
            {menu.logoUrl ? (
              <MenuImage
                src={menu.logoUrl}
                alt=""
                width={64}
                height={64}
                className="size-full object-cover"
              />
            ) : (
              <span className="px-1 text-center text-[0.65rem] font-bold leading-tight text-zinc-700">
                {menu.name.slice(0, 18)}
              </span>
            )}
          </div>
          <div className={`min-w-0 flex-1 pt-0.5 ${onClose ? "pe-14" : ""}`}>
            <h2 id={titleId} className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
              {menu.name}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 line-clamp-2 text-sm font-medium text-white/85">{subtitle}</p>
            ) : null}
          </div>
          {onClose ? (
            <button
              type="button"
              aria-label={copy.closeInfo}
              className="absolute end-3 top-3 grid size-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={onClose}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      <div className="scrollbar-menu relative z-[1] -mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-t-[1.5rem] bg-white px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-5">
        {showHours ? (
          <section className="pb-5">
            <SectionHeading
              icon={<Clock3 className="size-4" aria-hidden="true" />}
              title={copy.hoursHeading}
              alt={copy.hoursHeadingAlt}
              primary={primary}
              trailing={
                openNow === null ? null : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${
                      openNow ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${openNow ? "bg-emerald-500" : "bg-zinc-400"}`}
                      aria-hidden="true"
                    />
                    {openNow ? copy.openNow : copy.closedNow}
                  </span>
                )
              }
            />
            <ul className="mt-3 space-y-1">
              {orderedDays().map((day) => {
                const hours = menu.hours[day];
                const isToday = day === today;
                return (
                  <li
                    key={day}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm"
                    style={
                      isToday
                        ? { background: `color-mix(in srgb, ${primary} 8%, white)` }
                        : undefined
                    }
                  >
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-lg"
                      style={{ background: `color-mix(in srgb, ${primary} 12%, white)`, color: primary }}
                      aria-hidden="true"
                    >
                      <CalendarDays className="size-3.5" />
                    </span>
                    <span className={`min-w-0 flex-1 font-medium ${isToday ? "text-zinc-900" : "text-zinc-700"}`}>
                      {copy.days[day]}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 tabular-nums ${
                        hours.closed ? "font-semibold" : "text-zinc-600"
                      }`}
                      style={hours.closed ? { color: primary } : undefined}
                    >
                      <Clock3 className="size-3.5 shrink-0 opacity-70" style={{ color: primary }} aria-hidden="true" />
                      {hours.closed
                        ? copy.closed
                        : hours.open24
                          ? copy.open24
                          : `${formatClock(hours.opens, locale)} – ${formatClock(hours.closes, locale)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {showVisit ? (
          <section className={`pb-5 ${showHours ? "border-t border-zinc-100 pt-5" : ""}`}>
            <SectionHeading
              icon={<MapPin className="size-4" aria-hidden="true" />}
              title={copy.visitHeading}
              alt={copy.visitHeadingAlt}
              primary={primary}
            />
            <div
              className={`mt-3 grid gap-2.5 ${mapHref && menu.phone && phone ? "grid-cols-2" : "grid-cols-1"}`}
            >
              {mapHref ? (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-2 rounded-2xl border border-zinc-100 bg-zinc-50/80 px-3 py-3 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
                >
                  <MapPin className="size-4 shrink-0" style={{ color: primary }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{menu.address?.trim() || copy.map}</span>
                  <ChevronRight className="size-4 shrink-0 text-zinc-400 rtl:rotate-180" aria-hidden="true" />
                </a>
              ) : null}
              {menu.phone && phone ? (
                <div className="flex min-w-0 items-center gap-1.5 rounded-2xl border border-zinc-100 bg-zinc-50/80 px-2.5 py-2.5 shadow-sm">
                  <a
                    href={phone}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1 py-0.5 text-sm font-medium text-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
                  >
                    <Phone className="size-4 shrink-0" style={{ color: primary }} aria-hidden="true" />
                    <span className="min-w-0 truncate tabular-nums dir-ltr" dir="ltr">
                      {menu.phone}
                    </span>
                  </a>
                  <CopyPhoneButton phone={menu.phone} copyLabel={copy.copyPhone} copiedLabel={copy.phoneCopied} />
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {socials.length > 0 ? (
          <section
            className={`${showHours || showVisit ? "border-t border-zinc-100 pt-5" : ""} pb-1`}
          >
            <SectionHeading
              icon={<Share2 className="size-4" aria-hidden="true" />}
              title={copy.followHeading}
              alt={copy.followHeadingAlt}
              primary={primary}
            />
            <ul
              className="mt-3 grid gap-2"
              style={{ gridTemplateColumns: `repeat(${Math.min(socials.length, 5)}, minmax(0, 1fr))` }}
            >
              {socials.map((network) => {
                const href = menu.socialLinks[network];
                if (!href) return null;
                return (
                  <li key={network}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-100 bg-white px-1.5 py-2.5 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.18)] transition hover:border-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
                    >
                      <SocialGlyph network={network} />
                      <span className="w-full truncate text-center text-[0.62rem] font-medium text-zinc-600">
                        {copy.socials[network]}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export function MenuInfoDialog({ menu, locale, copy, dialogRef, titleId }: MenuInfoDialogProps) {
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      dir={dir}
      className="scrollbar-menu fixed left-1/2 top-1/2 z-50 m-0 max-h-[min(92dvh,44rem)] w-[min(calc(100%-1.5rem),26rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.75rem] border-0 bg-white p-0 text-zinc-900 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)] open:flex open:flex-col backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
    >
      <MenuInfoPanel
        menu={menu}
        locale={locale}
        copy={copy}
        titleId={titleId}
        onClose={() => dialogRef.current?.close()}
      />
    </dialog>
  );
}

function SectionHeading({
  icon,
  title,
  alt,
  primary,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  alt: string;
  primary: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-full text-white shadow-sm"
          style={{ background: primary }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight text-zinc-900">{title}</p> 
        </div>
      </div>
      {trailing}
    </div>
  );
}

function CopyPhoneButton({
  phone,
  copyLabel,
  copiedLabel,
}: {
  phone: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveId = useId();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label={copied ? copiedLabel : copyLabel}
        aria-describedby={liveId}
        className="relative grid size-8 shrink-0 place-items-center rounded-xl text-zinc-500 before:absolute before:-inset-1 before:content-[''] transition hover:bg-white hover:text-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--menu-primary)]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(phone);
            setCopied(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopied(false), 1800);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      </button>
      <span id={liveId} className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}

function HeaderDecoration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 120"
      className="pointer-events-none absolute end-0 top-0 h-[7.5rem] w-[10rem] opacity-[0.18] sm:h-36 sm:w-44"
    >
      <g fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38 78c8-22 28-34 48-34s40 12 48 34" />
        <path d="M46 78h80" />
        <path d="M52 78c2 14 14 24 32 24s30-10 32-24" />
        <path d="M62 52c6-10 18-16 30-16" />
        <circle cx="78" cy="44" r="3.5" fill="white" stroke="none" />
        <circle cx="96" cy="40" r="2.5" fill="white" stroke="none" />
        <path d="M58 66h56" opacity="0.7" />
      </g>
    </svg>
  );
}

function SocialGlyph({ network }: { network: SocialNetwork }) {
  const gradientId = useId().replace(/:/g, "");
  const className = "size-6";
  if (network === "instagram") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f58529" />
            <stop offset="50%" stopColor="#dd2a7b" />
            <stop offset="100%" stopColor="#515bd4" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="18" height="18" rx="5" fill={`url(#${gradientId})`} />
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="white" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="white" />
      </svg>
    );
  }

  if (network === "facebook") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#1877F2" />
        <path
          fill="white"
          d="M13.4 18.2v-5.4h1.8l.3-2.1h-2.1V9.4c0-.6.2-1.1 1.1-1.1h1.1V6.3c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.4H9.1v2.1h1.7v5.4h2.6z"
        />
      </svg>
    );
  }

  if (network === "tiktok") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#111"
          d="M16.6 4.2c.7 1.5 2 2.6 3.6 3v2.3c-1.3-.05-2.5-.45-3.6-1.1v5.5c0 3.1-2.5 5.6-5.6 5.6S5.4 16.9 5.4 13.8 7.9 8.2 11 8.2c.3 0 .6 0 .9.1v2.4c-.3-.1-.6-.1-.9-.1-1.8 0-3.2 1.4-3.2 3.2s1.4 3.2 3.2 3.2 3.2-1.4 3.2-3.2V4.2h2.4z"
        />
        <path
          fill="#25F4EE"
          d="M15.5 3.1c.7 1.5 2 2.6 3.6 3v1.5c-1.3-.05-2.5-.45-3.6-1.1V3.1z"
          opacity="0.85"
        />
        <path
          fill="#FE2C55"
          d="M11.9 9.5v1.6c-.3-.1-.6-.1-.9-.1-1.8 0-3.2 1.4-3.2 3.2 0 1 .5 1.9 1.2 2.5-.9-.5-1.5-1.5-1.5-2.6 0-1.8 1.4-3.2 3.2-3.2.3 0 .6 0 .9.1-.1-.5-.1-1-.1-1.5z"
          opacity="0.9"
        />
      </svg>
    );
  }

  if (network === "x") {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#111" />
        <path
          fill="white"
          d="M7.4 7h2.3l2.3 3.1L14.8 7H17l-3.5 4.1L17.2 17h-2.3l-2.6-3.4L9.2 17H7l3.8-4.4L7.4 7z"
        />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#0EA5E9" />
      <ellipse cx="12" cy="12" rx="4.2" ry="10" fill="none" stroke="white" strokeWidth="1.6" />
      <path d="M3.5 9.5h17M3.5 14.5h17" fill="none" stroke="white" strokeWidth="1.6" />
    </svg>
  );
}
