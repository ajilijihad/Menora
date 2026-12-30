import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { listCustomerOrders } from "@/modules/orders/queries";
import {
  listCustomerReservations,
  type MenuReservationRecord,
} from "@/modules/reservations/queries";

type PageProps = { params: Promise<{ locale: string }> };

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).reservations.myReservations, robots: { index: false, follow: false } };
}

export default function CustomerReservationsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <ReservationsContent params={params} />
    </Suspense>
  );
}

async function ReservationsContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireCustomerAccount(locale, `/${locale}/account/reservations`);

  const dict = getDictionary(locale);
  const copy = dict.reservations;
  const ordersCopy = dict.orders;
  const reservations = await listCustomerReservations();
  const bookHref = await resolveBookHref(locale, reservations);

  return (
    <CustomerAppShell locale={locale} copy={ordersCopy}>
      <h1 className="text-[1.75rem] font-bold tracking-tight">{copy.myReservations}</h1>

      {reservations.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-5 py-10 text-center">
          <p className="font-semibold">{copy.emptyTitle}</p>
          <p className="mt-2 text-sm text-[var(--menu-text)]/60">{copy.emptyDescription}</p>
          {bookHref ? (
            <Link
              href={bookHref}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)]"
            >
              {copy.emptyBookCta}
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[var(--menu-primary)]/10">
          {reservations.map((item) => (
            <ReservationCard key={item.id} item={item} locale={locale} copy={copy} />
          ))}
        </ul>
      )}
    </CustomerAppShell>
  );
}

function ReservationCard({
  item,
  locale,
  copy,
}: {
  item: MenuReservationRecord;
  locale: Locale;
  copy: ReturnType<typeof getDictionary>["reservations"];
}) {
  const name = item.businessName ?? copy.title;
  const menuHref = item.businessSlug
    ? `/${locale}/menu/${item.businessSlug}?intent=reserve`
    : null;

  return (
    <li className="py-5">
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          {menuHref ? (
            <Link href={menuHref} className="inline-flex min-w-0 items-center gap-0.5 font-semibold">
              <span className="truncate">{name}</span>
              <ChevronRight className="size-4 shrink-0 opacity-50 rtl:rotate-180" />
            </Link>
          ) : (
            <p className="truncate font-semibold">{name}</p>
          )}
          <p className="shrink-0 text-sm font-semibold">
            {copy.code} {item.publicCode}
          </p>
        </div>
        <p className="mt-1 text-sm text-[var(--menu-text)]/60">
          {copy.status[item.status]}
          {" · "}
          {formatWhen(item.reservedAt, locale)}
        </p>
        <p className="mt-2 text-sm leading-5 text-[var(--menu-text)]/55">
          {item.tableLabel ? `${copy.table} ${item.tableLabel} · ` : null}
          {copy.partySize} {item.partySize}
          {" · "}
          {formatDuration(item.durationMinutes, copy)}
        </p>
        {menuHref ? (
          <div className="mt-3">
            <Link
              href={menuHref}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)]"
            >
              {copy.bookAgain}
            </Link>
          </div>
        ) : null}
      </div>
    </li>
  );
}

async function resolveBookHref(
  locale: Locale,
  reservations: MenuReservationRecord[],
): Promise<string | null> {
  const fromReservation = reservations.find((item) => item.businessSlug)?.businessSlug;
  if (fromReservation) {
    return `/${locale}/menu/${fromReservation}?intent=reserve`;
  }

  const cookieStore = await cookies();
  const remembered = parseLastMenuSlug(cookieStore.get(LAST_MENU_COOKIE)?.value);
  if (remembered) {
    return `/${locale}/menu/${remembered}?intent=reserve`;
  }

  const orders = await listCustomerOrders(1);
  const fromOrder = orders.find((order) => order.businessSlug)?.businessSlug;
  if (fromOrder) {
    return `/${locale}/menu/${fromOrder}?intent=reserve`;
  }

  return `/${locale}/account/home`;
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function formatDuration(
  minutes: number,
  copy: ReturnType<typeof getDictionary>["reservations"],
): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", String(mins));
  }
  if (hours > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", "0");
  }
  return copy.durationShort.replace("{minutes}", String(minutes));
}
