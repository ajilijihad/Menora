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
import { canTransitionOrderStatus, nextStatusForWorkflow } from "@/lib/orders/pos";
import type { OrderMessageCode, OrderStatus } from "@/lib/orders/schema";
import { updateOrderStatusAction } from "@/modules/orders/actions";
import { getBusinessOrder } from "@/modules/orders/queries";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string; orderId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.title, robots: { index: false, follow: false } };
}

export default function OrderDetailPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState />
        </main>
      }
    >
      <OrderDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function OrderDetailContent({ params, searchParams }: PageProps) {
  const { locale, businessId, orderId } = await params;
  if (!isLocale(locale)) notFound();

  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const order = await getBusinessOrder(business.id, orderId);
  if (!order) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;
  const currency = await businessCurrency(business.id);
  const address =
    order.deliveryAddressSnapshot && typeof order.deliveryAddressSnapshot === "object"
      ? (order.deliveryAddressSnapshot as { label?: string; line1?: string; notes?: string | null })
      : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {copy.orderCode} {order.publicCode}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {copy.status[order.status]} · {formatWhen(order.createdAt, locale)} · {copy.cash}
          </p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/orders`}
          className="rounded-xl border border-line px-3 py-2 text-sm font-medium"
        >
          {copy.backToOrders}
        </Link>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm font-semibold">{copy.customer}</p>
        <p className="mt-1 text-sm">{order.customerName ?? "—"}</p>
        {order.customerEmail ? <p className="text-sm text-muted">{order.customerEmail}</p> : null}
        <p className="mt-3 text-sm">
          {order.fulfillment === "delivery" ? copy.fulfillmentDelivery : copy.fulfillmentDineIn}
          {order.tableNumber ? ` · ${copy.tableNumber}: ${order.tableNumber}` : null}
        </p>
        {address ? (
          <p className="mt-2 text-sm text-muted">
            {address.label ? `${address.label}: ` : null}
            {address.line1}
            {address.notes ? ` (${address.notes})` : null}
          </p>
        ) : null}
        {order.customerNote ? (
          <p className="mt-2 text-sm">
            <span className="font-medium">{copy.note}: </span>
            {order.customerNote}
          </p>
        ) : null}
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm font-semibold">{copy.items}</p>
        <ul className="mt-3 space-y-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 text-sm">
              <span>
                {item.quantity}× {item.name}
              </span>
              <span className="tabular-nums">
                {formatMoney(item.unitPriceCents * item.quantity, currency, locale)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt>{copy.subtotal}</dt>
            <dd className="tabular-nums">{formatMoney(order.subtotalCents, currency, locale)}</dd>
          </div>
          {order.discountCents > 0 ? (
            <div className="flex justify-between gap-3">
              <dt>
                {copy.discount}
                {order.couponCode ? ` (${order.couponCode})` : ""}
              </dt>
              <dd className="tabular-nums">-{formatMoney(order.discountCents, currency, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-3">
            <dt>{copy.delivery}</dt>
            <dd className="tabular-nums">{formatMoney(order.deliveryFeeCents, currency, locale)}</dd>
          </div>
          <div className="flex justify-between gap-3 font-semibold">
            <dt>{copy.total}</dt>
            <dd className="tabular-nums">{formatMoney(order.totalCents, currency, locale)}</dd>
          </div>
        </dl>
      </section>

      <OrderStatusForm
        locale={locale}
        businessId={business.id}
        orderId={order.id}
        status={order.status}
        copy={copy}
      />
    </main>
  );
}

function OrderStatusForm({
  locale,
  businessId,
  orderId,
  status,
  copy,
}: {
  locale: Locale;
  businessId: string;
  orderId: string;
  status: OrderStatus;
  copy: ReturnType<typeof getDictionary>["orders"];
}) {
  const next = nextStatusForWorkflow(status);
  const options: OrderStatus[] = [];
  if (next) options.push(next);
  if (canTransitionOrderStatus(status, "cancelled")) options.push("cancelled");
  if (options.length === 0) return null;

  return (
    <form action={updateOrderStatusAction} className="flex flex-wrap items-end gap-3 rounded-3xl border border-line bg-surface p-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="businessId" value={businessId} />
      <input type="hidden" name="orderId" value={orderId} />
      <label className="grid min-w-[12rem] flex-1 gap-1.5">
        <span className="text-sm font-medium">{copy.updateStatus}</span>
        <select
          name="status"
          defaultValue={options[0]}
          className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
        >
          {options.map((value) => (
            <option key={value} value={value}>
              {copy.status[value]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white">
        {copy.updateStatus}
      </button>
    </form>
  );
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}
