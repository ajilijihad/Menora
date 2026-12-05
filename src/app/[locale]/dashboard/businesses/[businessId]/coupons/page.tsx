import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { formatMoney } from "@/lib/i18n/format";
import { formatMinor, currencyExponent } from "@/lib/menus/money";
import type { OrderMessageCode } from "@/lib/orders/schema";
import {
  deleteCouponAction,
  listBusinessCoupons,
  saveCouponAction,
  toggleCouponAction,
} from "@/modules/orders/coupons";
import { getMyBusiness } from "@/modules/businesses/queries";
import { businessCurrency } from "@/modules/menus/queries";

type PageProps = {
  params: Promise<{ locale: string; businessId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).orders.couponsTitle, robots: { index: false, follow: false } };
}

export default function CouponsPage({ params, searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col justify-center">
          <LoadingState fullscreen />
        </main>
      }
    >
      <CouponsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CouponsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;

  const [coupons, currency] = await Promise.all([
    listBusinessCoupons(business.id),
    businessCurrency(business.id),
  ]);
  const exponent = currencyExponent(currency) ?? 2;

  return (
    <main className="mx-auto flex w-full  flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.couponsTitle}</h1>
          <p className="mt-1 text-sm text-muted">{copy.couponsDescription}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/orders`}
          className="rounded-xl border border-line px-3 py-2 text-sm font-medium"
        >
          {copy.backToOrders}
        </Link>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      <form action={saveCouponAction} className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={business.id} />

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponCode}</span>
            <input
              name="code"
              required
              maxLength={32}
              placeholder="SAVE10"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm uppercase tracking-wide"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponType}</span>
            <select name="discountType" defaultValue="percent" className="h-11 rounded-xl border border-line bg-background px-3 text-sm">
              <option value="percent">{copy.couponTypePercent}</option>
              <option value="fixed">{copy.couponTypeFixed}</option>
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponValue}</span>
            <input
              name="discountValue"
              required
              inputMode="decimal"
              placeholder={locale === "ar" ? "10" : "10"}
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMinSubtotal}</span>
            <input
              name="minSubtotal"
              inputMode="decimal"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMaxDiscount}</span>
            <input
              name="maxDiscount"
              inputMode="decimal"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMaxUses}</span>
            <input
              name="maxRedemptions"
              inputMode="numeric"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input type="checkbox" name="isActive" defaultChecked className="mt-1" />
          <span className="text-sm font-medium">{copy.couponActive}</span>
        </label>

        <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white">
          {copy.couponCreate}
        </button>
      </form>

      <section className="space-y-3">
        {coupons.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            {copy.couponEmpty}
          </p>
        ) : (
          <ul className="space-y-3">
            {coupons.map((coupon) => {
              const valueLabel =
                coupon.discountType === "percent"
                  ? `${coupon.discountValue}%`
                  : formatMoney(coupon.discountValue, currency, locale)
                    || formatMinor(coupon.discountValue, exponent);
              return (
                <li
                  key={coupon.id}
                  className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold tracking-wide">{coupon.code}</p>
                    <p className="mt-1 text-sm text-muted">
                      {valueLabel}
                      {coupon.minSubtotalCents
                        ? ` · ≥ ${formatMoney(coupon.minSubtotalCents, currency, locale)}`
                        : ""}
                      {" · "}
                      {copy.couponUses.replace("{count}", String(coupon.redemptionCount))}
                      {coupon.maxRedemptions ? ` / ${coupon.maxRedemptions}` : ""}
                      {" · "}
                      {coupon.isActive ? copy.couponActive : copy.couponDisable}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={toggleCouponAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={business.id} />
                      <input type="hidden" name="couponId" value={coupon.id} />
                      <input type="hidden" name="isActive" value={coupon.isActive ? "false" : "true"} />
                      <button type="submit" className="rounded-xl border border-line px-3 py-2 text-sm font-medium">
                        {coupon.isActive ? copy.couponDisable : copy.couponEnable}
                      </button>
                    </form>
                    <form action={deleteCouponAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={business.id} />
                      <input type="hidden" name="couponId" value={coupon.id} />
                      <button type="submit" className="rounded-xl border border-line px-3 py-2 text-sm font-medium text-red-600">
                        {copy.couponDelete}
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
