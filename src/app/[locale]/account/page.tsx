import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  Globe2,
  LogOut,
  MapPin,
  ReceiptText,
} from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { getAuthenticatedUser, getOwnProfile } from "@/modules/auth";
import { signOutAction } from "@/modules/auth/actions";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.accountTitle, robots: { index: false, follow: false } };
}

export default function CustomerAccountPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingState fullscreen />}>
      <AccountContent params={params} />
    </Suspense>
  );
}

async function AccountContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account`)}`);
  }

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const profile = await getOwnProfile();
  const displayId =
    profile?.full_name?.trim()
    || profile?.email?.split("@")[0]
    || user.email?.split("@")[0]
    || copy.accountTitle;
  const otherLocale = locale === "ar" ? "en" : "ar";
  const languageValue = locale === "ar" ? "العربية" : "English";

  const rows = [
    {
      href: `/${locale}/account/orders`,
      label: copy.myOrders,
      icon: ReceiptText,
      trailing: null as string | null,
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
    {
      href: `/${otherLocale}/account`,
      label: copy.languageLabel,
      icon: Globe2,
      trailing: languageValue,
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

      <ul className="mt-8 divide-y divide-black/5">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.href}>
              <Link
                href={row.href}
                className="flex items-center gap-3 py-4 text-[15px]"
              >
                <Icon className="size-5 shrink-0 text-[#222]" strokeWidth={1.7} />
                <span className="min-w-0 flex-1 font-medium">{row.label}</span>
                {row.trailing ? (
                  <span className="text-sm text-[#8a8a8a]">{row.trailing}</span>
                ) : null}
                <ChevronRight className="size-4 shrink-0 text-[#c4c4c4] rtl:rotate-180" />
              </Link>
            </li>
          );
        })}
      </ul>

      <form action={signOutAction} className="mt-8">
        <input type="hidden" name="locale" value={locale} />
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-2xl bg-[#f5f5f5] px-4 py-3.5 text-start text-[15px] font-medium"
        >
          <LogOut className="size-5" strokeWidth={1.7} />
          {copy.signOut}
        </button>
      </form>
    </CustomerAppShell>
  );
}
