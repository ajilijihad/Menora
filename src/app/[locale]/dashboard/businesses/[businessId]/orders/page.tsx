import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { OrderingSettingsForm } from "@/components/orders/ordering-settings-form";
import { OrdersList } from "@/components/orders/orders-list";
import { OrdersSearchForm } from "@/components/orders/orders-search-form";
import { DynamicMarker } from "@/components/navigation/dynamic-marker";
import { RefreshIfStale } from "@/components/navigation/refresh-if-stale";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness, canEditMenu } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { formatMinor, currencyExponent } from "@/lib/menus/money";
import type { OrderMessageCode } from "@/lib/orders/schema";
import {
  getBusinessOrder,
  getOrderingSettings,
  listBusinessOrdersPaginated,
} from "@/modules/orders/queries";
import { preload } from "@/modules/businesses/preload";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

const ORDERS_PAGE_SIZE = 10;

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
    <>
      <Suspense
        fallback={
          <main className="flex flex-1 flex-col justify-center">
            <LoadingState fill />
          </main>
        }
      >
        <OrdersContent params={params} searchParams={searchParams} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}

async function OrdersContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;
  const requestedPage = Number(typeof query.page === "string" ? query.page : "1");
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? Math.floor(requestedPage) : 1;
  const openOrderId = typeof query.order === "string" ? query.order : null;
  const codeQueryRaw = typeof query.q === "string" ? query.q : "";
  const codeQuery = codeQueryRaw.trim();

  const loading = preload(businessId, (id) =>
    Promise.all([
      listBusinessOrdersPaginated(id, { page, pageSize: ORDERS_PAGE_SIZE, codeQuery }),
      businessCurrency(id),
      getOrderingSettings(id),
    ]),
  );
  const business = await getMyBusiness(businessId);
  if (!business || !canEditMenu(business.role)) notFound();

  const showSettings = canEditBusiness(business.role);
  const renderedAt = new Date().getTime();
  const [ordersPage, currency, orderingSettings] = await loading;
  const settings = showSettings ? orderingSettings : null;

  const { total, totalPages } = ordersPage;
  const currentPage = ordersPage.page;
  const from = total === 0 ? 0 : (currentPage - 1) * ordersPage.pageSize + 1;
  const to = Math.min(currentPage * ordersPage.pageSize, total);

  let orders = ordersPage.orders;
  if (openOrderId && !orders.some((order) => order.id === openOrderId)) {
    const opened = await getBusinessOrder(business.id, openOrderId);
    if (opened) orders = [opened, ...orders];
  }

  const exponent = currencyExponent(currency) ?? 2;
  const feeValue = settings ? formatMinor(settings.deliveryFeeCents, exponent) : "";
  const freeValue =
    settings && settings.freeDeliveryMinCents !== null
      ? formatMinor(settings.freeDeliveryMinCents, exponent)
      : "";

  const basePath = `/${locale}/dashboard/businesses/${business.id}/orders`;
  const pageHref = (target: number) => {
    const params = new URLSearchParams();
    if (codeQuery) params.set("q", codeQuery);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <main className="mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <RefreshIfStale renderedAt={renderedAt} />
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted">{copy.emptyDescription}</p>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      {showSettings && settings ? (
        <OrderingSettingsForm
          locale={locale}
          businessId={business.id}
          copy={copy}
          settings={settings}
          deliveryFeeValue={feeValue}
          freeDeliveryMinValue={freeValue}
          currency={currency}
          defaultOpen={false}
        />
      ) : null}

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{copy.ordersNav}</h2>
          {total > 0 ? (
            <p className="text-xs font-medium text-muted">
              {copy.showingOrders
                .replace("{from}", String(from))
                .replace("{to}", String(to))
                .replace("{total}", String(total))}
            </p>
          ) : null}
        </div>

        <OrdersSearchForm
          action={basePath}
          initialQuery={codeQuery}
          searchLabel={copy.searchOrders}
          placeholder={copy.searchOrdersPlaceholder}
          clearLabel={copy.clearSearch}
          clearHref={basePath}
        />

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-10 text-center">
            <p className="font-semibold">{codeQuery ? copy.searchOrdersEmpty : copy.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted">
              {codeQuery ? copy.searchOrdersPlaceholder : copy.emptyDescription}
            </p>
          </div>
        ) : (
          <>
            <OrdersList
              locale={locale}
              currency={currency}
              copy={copy}
              orders={orders}
              businessName={business.name}
              initialOrderId={openOrderId}
              returnPage={currentPage}
            />

            {totalPages > 1 ? (
              <nav
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3"
                aria-label={copy.ordersNav}
              >
                <p className="text-sm font-medium text-muted">
                  {copy.pageOf
                    .replace("{page}", String(currentPage))
                    .replace("{total}", String(totalPages))}
                </p>
                <div className="flex items-center gap-2">
                  {currentPage > 1 ? (
                    <Link
                      href={pageHref(currentPage - 1)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-surface-muted"
                    >
                      {copy.previousPage}
                    </Link>
                  ) : (
                    <span className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold opacity-40">
                      {copy.previousPage}
                    </span>
                  )}
                  {currentPage < totalPages ? (
                    <Link
                      href={pageHref(currentPage + 1)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-brand bg-brand/5 px-3 text-sm font-semibold text-brand hover:bg-brand/10"
                    >
                      {copy.nextPage}
                    </Link>
                  ) : (
                    <span className="inline-flex h-10 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold opacity-40">
                      {copy.nextPage}
                    </span>
                  )}
                </div>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}
