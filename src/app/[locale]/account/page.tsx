import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  CalendarDays,
  ChevronRight,
  Gift,
  Globe2,
  LogOut,
  MapPin,
  ReceiptText,
  Ticket,
} from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { formatMoney } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, localeNativeName, locales } from "@/lib/i18n/locales";
import { currencyExponent } from "@/lib/menus/money";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { moneyValueFromPoints } from "@/lib/orders/loyalty";
import { getOwnProfile } from "@/modules/auth";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { signOutAction } from "@/modules/auth/actions";
import { listCustomerLoyaltyBalances } from "@/modules/orders/loyalty";
import { listCustomerOrders } from "@/modules/orders/queries";

type PageProps = { params: Promise<{ locale: string }> };

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.accountTitle, robots: { index: false, follow: false } };
}

export default function CustomerAccountPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <AccountContent params={params} />
    </Suspense>
  );
}

async function AccountContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { user } = await requireCustomerAccount(locale, `/${locale}/account`);

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const [profile, loyaltyBalances] = await Promise.all([
    getOwnProfile(),
    listCustomerLoyaltyBalances(user.id),
  ]);
  const displayId =
    profile?.full_name?.trim()
    || profile?.email?.split("@")[0]
    || user.email?.split("@")[0]
    || copy.accountTitle;
  const languageValue = localeNativeName(locale);
  const cookieStore = await cookies();
  const rememberedMenu = parseLastMenuSlug(cookieStore.get(LAST_MENU_COOKIE)?.value);
  const loyaltyMenu = loyaltyBalances.find((row) => row.businessSlug)?.businessSlug ?? null;
  const orderMenu = rememberedMenu || loyaltyMenu
    ? null
    : (await listCustomerOrders(1)).find((order) => order.businessSlug)?.businessSlug ?? null;
  const menuSlug = rememberedMenu || loyaltyMenu || orderMenu;
  const signOutNext = menuSlug ? `/${locale}/menu/${menuSlug}` : `/${locale}`;

  const rows = [
    {
      href: `/${locale}/account/orders`,
      label: copy.myOrders,
      icon: ReceiptText,
      trailing: null as string | null,
    },
    {
      href: `/${locale}/account/coupons`,
      label: copy.couponsAccountTitle,
      icon: Ticket,
      trailing: null,
    },
    {
      href: `/${locale}/account/reservations`,
      label: dict.reservations.myReservations,
      icon: CalendarDays,
      trailing: null,
    },
    {
      href: `/${locale}/account/addresses`,
      label: copy.myAddresses,
      icon: MapPin,
      trailing: null,
    },
  ];

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="inline-flex min-w-0 items-center gap-1 text-[1.65rem] font-bold tracking-tight">
          <span className="truncate">{displayId}</span>
          <ChevronRight className="size-5 shrink-0 opacity-40 rtl:rotate-180" />
        </h1>
      </div>

      <section className="mt-6 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 py-4">
        <div className="flex items-center gap-2">
          <Gift className="size-5 text-[var(--menu-primary)]" strokeWidth={1.7} aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-[var(--menu-primary)]">{copy.pointsProfileTitle}</h2>
        </div>
        {loyaltyBalances.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--menu-text)]/60">{copy.pointsProfileEmpty}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {loyaltyBalances.map((row) => {
              const exponent = currencyExponent(row.currency) ?? 2;
              const money = formatMoney(
                moneyValueFromPoints(row.balance, row.pointsPerCurrency, exponent),
                row.currency,
                locale,
              );
              return (
                <li key={row.businessId} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--menu-text)]">{row.businessName}</p>
                    <p className="mt-0.5 text-sm text-[var(--menu-text)]/60">
                      {copy.pointsProfileValue
                        .replace("{count}", String(row.balance))
                        .replace("{money}", money)}
                    </p>
                  </div>
                  <Link
                    href={`/${locale}/menu/${row.businessSlug}`}
                    className="shrink-0 text-sm font-medium text-[var(--menu-primary)] underline-offset-2 hover:underline"
                  >
                    {copy.openMenu}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ul className="mt-8 divide-y divide-[var(--menu-primary)]/10">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.href}>
              <Link
                href={row.href}
                className="flex items-center gap-3 py-4 text-[15px]"
              >
                <Icon className="size-5 shrink-0 text-[var(--menu-primary)]" strokeWidth={1.7} />
                <span className="min-w-0 flex-1 font-medium">{row.label}</span>
                {row.trailing ? (
                  <span className="text-sm text-[var(--menu-text)]/60">{row.trailing}</span>
                ) : null}
                <ChevronRight className="size-4 shrink-0 text-[var(--menu-primary)]/40 rtl:rotate-180" />
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="mt-6 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 py-4">
        <div className="flex items-center gap-2">
          <Globe2 className="size-5 text-[var(--menu-primary)]" strokeWidth={1.7} aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-[var(--menu-primary)]">{copy.languageLabel}</h2>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {locales.map((item) => (
            <Link
              key={item}
              href={`/${item}/account`}
              hrefLang={item}
              className={`rounded-full px-3 py-1.5 text-sm ${item === locale ? "bg-[var(--menu-primary)] font-semibold text-[var(--menu-on-primary)]" : "bg-[var(--menu-bg)] text-[var(--menu-text)]"}`}
            >
              {localeNativeName(item)}
            </Link>
          ))}
        </div>
        <p className="sr-only">{languageValue}</p>
      </section>

      <form action={signOutAction} className="mt-8">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={signOutNext} />
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-4 py-3.5 text-start text-[15px] font-medium text-[var(--menu-primary)]"
        >
          <LogOut className="size-5" strokeWidth={1.7} />
          {copy.signOut}
        </button>
      </form>
    </CustomerAppShell>
  );
}
