import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Notice } from "@/components/auth/notice";
import { CouponDialog } from "@/components/orders/coupon-dialog";
import { LoadingState } from "@/components/states/loading-state";
import { canEditBusiness } from "@/lib/businesses/access";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { formatMoney } from "@/lib/i18n/format";
import { formatMinor, currencyExponent } from "@/lib/menus/money";
import type { OrderMessageCode } from "@/lib/orders/schema";
import { parseBusinessId } from "@/lib/businesses/ids";
import {
  deleteCouponAction,
  listBusinessCoupons,
  saveCouponAction,
  toggleCouponAction,
  type BusinessCouponRecord,
} from "@/modules/orders/coupons";
import { preload } from "@/modules/businesses/preload";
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
          <LoadingState fill />
        </main>
      }
    >
      <CouponsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function couponFormValues(coupon: BusinessCouponRecord | null, exponent: number) {
  if (!coupon) {
    return {
      code: "",
      discountType: "percent" as const,
      discountValue: "",
      minSubtotal: "",
      maxDiscount: "",
      maxRedemptions: "",
      isActive: true,
    };
  }

  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue:
      coupon.discountType === "percent"
        ? String(coupon.discountValue)
        : formatMinor(coupon.discountValue, exponent),
    minSubtotal:
      coupon.minSubtotalCents !== null ? formatMinor(coupon.minSubtotalCents, exponent) : "",
    maxDiscount:
      coupon.maxDiscountCents !== null ? formatMinor(coupon.maxDiscountCents, exponent) : "",
    maxRedemptions: coupon.maxRedemptions !== null ? String(coupon.maxRedemptions) : "",
    isActive: coupon.isActive,
  };
}

async function CouponsContent({ params, searchParams }: PageProps) {
  const { locale, businessId } = await params;
  if (!isLocale(locale)) notFound();

  const loading = preload(businessId, (id) => Promise.all([listBusinessCoupons(id), businessCurrency(id)]));
  const business = await getMyBusiness(businessId);
  if (!business || !canEditBusiness(business.role)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.orders;
  const query = await searchParams;
  const notice = typeof query.notice === "string" ? query.notice : null;
  const noticeText =
    notice && notice in copy.messages ? copy.messages[notice as OrderMessageCode] : null;
  const editId = parseBusinessId(typeof query.edit === "string" ? query.edit : null);

  const [coupons, currency] = await loading;
  const exponent = currencyExponent(currency) ?? 2;
  const editing = editId ? (coupons.find((coupon) => coupon.id === editId) ?? null) : null;
  const form = couponFormValues(editing, exponent);
  const listHref = `/${locale}/dashboard/businesses/${business.id}/coupons`;

  return (
    <main className="mx-auto flex w-full  flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.couponsTitle}</h1>
          <p className="mt-1 text-sm text-muted">{copy.couponsDescription}</p>
        </div>
        <Link
          href={`/${locale}/dashboard/businesses/${business.id}/orders`}
          className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 py-2 text-sm font-medium"
        >
          {copy.backToOrders}
        </Link>
      </div>

      {noticeText ? <Notice tone={notice === "saved" ? "success" : "error"}>{noticeText}</Notice> : null}

      <div className="flex justify-end">
        <Link
          href={`${listHref}?add=1`}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white"
        >
          {copy.couponCreate}
        </Link>
      </div>

      {query.add === "1" || editing ? (
      <CouponDialog
        title={editing ? copy.couponEdit : copy.couponCreate}
        closeLabel={copy.couponCancel}
        closeHref={listHref}
      >
      <form
        key={editing?.id ?? "create"}
        action={saveCouponAction}
        className="space-y-4"
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="businessId" value={business.id} />
        {editing ? <input type="hidden" name="couponId" value={editing.id} /> : null}

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponCode}</span>
            <input
              name="code"
              required
              maxLength={32}
              defaultValue={form.code}
              placeholder="SAVE10"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm uppercase tracking-wide"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponType}</span>
            <select
              name="discountType"
              defaultValue={form.discountType}
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm"
            >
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
              defaultValue={form.discountValue}
              placeholder="10"
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMinSubtotal}</span>
            <input
              name="minSubtotal"
              inputMode="decimal"
              defaultValue={form.minSubtotal}
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMaxDiscount}</span>
            <input
              name="maxDiscount"
              inputMode="decimal"
              defaultValue={form.maxDiscount}
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">{copy.couponMaxUses}</span>
            <input
              name="maxRedemptions"
              inputMode="numeric"
              defaultValue={form.maxRedemptions}
              className="h-11 rounded-xl border border-line bg-background px-3 text-sm tabular-nums"
            />
          </label>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3">
          <input type="checkbox" name="isActive" defaultChecked={form.isActive} className="mt-1" />
          <span className="text-sm font-medium">{copy.couponActive}</span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white"
          >
            {editing ? copy.couponSave : copy.couponCreate}
          </button>
        </div>
      </form>
      </CouponDialog>
      ) : null}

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
              const isEditingRow = editing?.id === coupon.id;
              return (
                <li
                  key={coupon.id}
                  className={`flex flex-col gap-3 rounded-3xl border bg-surface p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between ${
                    isEditingRow ? "border-brand/40" : "border-line"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="break-all font-semibold tracking-wide">{coupon.code}</p>
                    <p className="mt-1 break-words text-sm text-muted">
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
                    <Link
                      href={`${listHref}?edit=${coupon.id}`}
                      className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 py-2 text-sm font-medium"
                    >
                      {copy.couponEdit}
                    </Link>
                    <form action={toggleCouponAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={business.id} />
                      <input type="hidden" name="couponId" value={coupon.id} />
                      <input type="hidden" name="isActive" value={coupon.isActive ? "false" : "true"} />
                      <button type="submit" className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 py-2 text-sm font-medium">
                        {coupon.isActive ? copy.couponDisable : copy.couponEnable}
                      </button>
                    </form>
                    <form action={deleteCouponAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="businessId" value={business.id} />
                      <input type="hidden" name="couponId" value={coupon.id} />
                      <button type="submit" className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 py-2 text-sm font-medium text-red-600">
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
