import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CustomerAppShell } from "@/components/customer/customer-app-shell";
import { CustomerOrderCard } from "@/components/customer/customer-order-card";
import { CustomerOrdersLive } from "@/components/customer/customer-orders-live";
import { CustomerLoadingFallback } from "@/components/customer/customer-loading";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { publicMediaUrl } from "@/lib/businesses/media";
import { requireCustomerAccount } from "@/modules/auth/customer-guard";
import { listCustomerOrders } from "@/modules/orders/queries";
import { listCustomerReviewedOrderIds } from "@/modules/reviews/queries";

type PageProps = { params: Promise<{ locale: string }> };

/** Always read again on a visit; only dashboard pages are kept in the browser. */
export const unstable_dynamicStaleTime = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.myOrders, robots: { index: false, follow: false } };
}

export default function CustomerOrdersPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CustomerLoadingFallback />}>
      <CustomerOrdersContent params={params} />
    </Suspense>
  );
}

async function CustomerOrdersContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { user } = await requireCustomerAccount(locale, `/${locale}/account/orders`);

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const reviewsCopy = dict.reviews;
  const orders = await listCustomerOrders();
  const reviewedIds = await listCustomerReviewedOrderIds(orders.map((order) => order.id));
  const supabaseUrl = safeSupabaseUrl();

  return (
    <CustomerAppShell locale={locale} copy={copy}>
      <CustomerOrdersLive userId={user.id} />
      <h1 className="text-[1.75rem] font-bold tracking-tight">{copy.myOrders}</h1>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))] px-5 py-10 text-center">
          <p className="font-semibold">{copy.emptyTitle}</p>
          <p className="mt-2 text-sm text-[var(--menu-text)]/60">{copy.emptyDescription}</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[var(--menu-primary)]/10">
          {orders.map((order) => (
            <CustomerOrderCard
              key={order.id}
              order={order}
              locale={locale}
              copy={copy}
              logoUrl={publicMediaUrl(supabaseUrl, order.businessLogoPath)}
              canRate={order.status === "completed"}
              alreadyRated={reviewedIds.has(order.id)}
              rateLabel={reviewsCopy.rateOrder}
              ratedLabel={reviewsCopy.alreadyRated}
            />
          ))}
        </ul>
      )}
    </CustomerAppShell>
  );
}

function safeSupabaseUrl(): string {
  try {
    return getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  } catch (error) {
    if (error instanceof EnvConfigError) return "";
    throw error;
  }
}
