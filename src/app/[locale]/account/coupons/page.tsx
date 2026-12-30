import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerCouponEnter } from "@/components/customer/customer-coupon-enter";
import { CustomerCouponList } from "@/components/customer/customer-coupon-list";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { LAST_MENU_COOKIE, parseLastMenuSlug } from "@/lib/orders/last-menu";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { listCustomerMenuCoupons } from "@/modules/orders/customer-coupons";
import { listCustomerLoyaltyBalances } from "@/modules/orders/loyalty";
import { listCustomerOrders } from "@/modules/orders/queries";

type PageProps = { params: Promise<{ locale: string }> };

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.couponsAccountTitle, robots: { index: false, follow: false } };
}

export default function CustomerCouponsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <CouponsContent params={params} />
    </Suspense>
  );
}

async function CouponsContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { user } = await requireCustomerAccount(locale, `/${locale}/account/coupons`);
  const copy = getDictionary(locale).orders;
  const loyaltyBalances = await listCustomerLoyaltyBalances(user.id);
  const cookieStore = await cookies();
  const rememberedMenu = parseLastMenuSlug(cookieStore.get(LAST_MENU_COOKIE)?.value);
  const loyaltyMenu = loyaltyBalances.find((row) => row.businessSlug)?.businessSlug ?? null;
  const orderMenu = rememberedMenu || loyaltyMenu
    ? null
    : (await listCustomerOrders(1)).find((order) => order.businessSlug)?.businessSlug ?? null;
  const menuSlug = rememberedMenu || loyaltyMenu || orderMenu;
  const coupons = menuSlug ? await listCustomerMenuCoupons(menuSlug) : [];

  return (
    <CustomerAppShell locale={locale} copy={copy} slug={menuSlug}>
      <div className="flex items-center gap-1">
        <Link
          href={`/${locale}/account`}
          className="grid size-10 place-items-center text-[var(--menu-text)]"
          aria-label={copy.accountTitle}
        >
          <ChevronLeft className="size-6 rtl:rotate-180" />
        </Link>
        <h1 className="text-[1.65rem] font-bold tracking-tight">{copy.couponsAccountTitle}</h1>
      </div>
      {menuSlug ? (
        <CustomerCouponEnter locale={locale} slug={menuSlug} placeholder={copy.couponEnterCode} />
      ) : null}
      <CustomerCouponList locale={locale} copy={copy} coupons={coupons} hideTitle />
    </CustomerAppShell>
  );
}
