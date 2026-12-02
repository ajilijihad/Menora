import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { LoadingState } from "@/components/states/loading-state";
import { canEditMenu } from "@/lib/businesses/access";
import { formatMoney } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { listBusinessOrders } from "@/modules/orders/queries";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.title, robots: { index: false, follow: false } };
}

export default function OrdersPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState />
        </main>
      }
    >
      <OrdersContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  const [orders, currency] = await Promise.all([
    listBusinessOrders(business.id),
    businessCurrency(business.id),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/orders/settings`}
          className="rounded-xl border border-line px-3 py-2 text-sm font-medium"
        >
          {copy.settingsTitle}
        </Link>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
          <p className="font-semibold">{copy.emptyTitle}</p>
          <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <p className="font-semibold">
                  {copy.orderCode} {order.publicCode}
                  <span className="ms-2 text-sm font-medium text-muted">{copy.status[order.status]}</span>
                </p>
                <p className="mt-1 text-sm text-muted">
                  {order.fulfillment === "delivery" ? copy.fulfillmentDelivery : copy.fulfillmentDineIn}
                  {order.customerName ? ` · ${order.customerName}` : null}
                  {" · "}
                  {formatWhen(order.createdAt, locale)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold tabular-nums">
                  {formatMoney(order.totalCents, currency, locale)}
                </p>
                <Link
                  href={`/${locale}/dashboard/businesses/${business.id}/orders/${order.id}`}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-medium"
                >
                  {copy.openOrder}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}
