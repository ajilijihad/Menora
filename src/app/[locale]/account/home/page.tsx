import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { LoadingState } from "@/components/states/loading-state";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { getAuthenticatedUser } from "@/modules/auth";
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
    <Suspense fallback={<LoadingState fullscreen />}>
      <HomeContent params={params} />
    </Suspense>
  );
}

async function HomeContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/${locale}/account/login?next=${encodeURIComponent(`/${locale}/account/home`)}`);
  }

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
      <div className="mt-10 rounded-3xl bg-[#f5f5f5] px-5 py-10 text-center">
        <p className="font-semibold">{copy.homeEmptyTitle}</p>
        <p className="mt-2 text-sm text-[#8a8a8a]">{copy.homeEmptyBody}</p>
        <Link
          href={`/${locale}/account/orders`}
          className="mt-5 inline-flex h-10 items-center rounded-full bg-[#f5c518] px-4 text-sm font-bold text-black"
        >
          {copy.navOrders}
        </Link>
      </div>
    </CustomerAppShell>
  );
}
