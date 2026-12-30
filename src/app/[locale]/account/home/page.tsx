import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { listCustomerOrders } from "@/modules/orders/queries";

type PageProps = { params: Promise<{ locale: string }> };

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.navHome, robots: { index: false, follow: false } };
}

export default function CustomerHomePage({ params }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <HomeContent params={params} />
    </Suspense>
  );
}

async function HomeContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireCustomerAccount(locale, `/${locale}/account/home`);

  const cookieStore = await cookies();
  const remembered = parseLastMenuSlug(cookieStore.get(LAST_MENU_COOKIE)?.value);
  if (remembered) {
    redirect(`/${locale}/menu/${remembered}`);
  }

  const orders = await listCustomerOrders(1);
  const slug = orders.find((order) => order.businessSlug)?.businessSlug;
  if (slug) {
    redirect(`/${locale}/menu/${slug}`);
  }

  const copy = getDictionary(locale).orders;
  return (
    <CustomerAppShell locale={locale} copy={copy}>
      <h1 className="text-[1.75rem] font-bold tracking-tight">{copy.navHome}</h1>
      <div className="mt-10 rounded-3xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-5 py-10 text-center">
        <p className="font-semibold">{copy.homeEmptyTitle}</p>
        <p className="mt-2 text-sm text-[var(--menu-text)]/60">{copy.homeEmptyBody}</p>
        <Link
          href={`/${locale}/account/orders`}
          className="mt-5 inline-flex h-10 items-center rounded-full bg-[var(--menu-primary)] px-4 text-sm font-bold text-[var(--menu-on-primary)]"
        >
          {copy.navOrders}
        </Link>
      </div>
    </CustomerAppShell>
  );
}
