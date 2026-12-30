import Link from "next/link";
import { Ticket } from "lucide-react";

import { CustomerCouponExpiry } from "@/components/customer/customer-coupon-expiry";
import { formatMoney } from "@/lib/i18n/format";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { CustomerCouponRecord } from "@/modules/orders/customer-coupons";

function couponHeadline(coupon: CustomerCouponRecord, locale: Locale, copy: OrdersCopy) {
  if (coupon.discountType === "percent") {
    return copy.couponOffPercent.replace("{value}", String(coupon.discountValue));
  }
  return copy.couponOffFixed.replace(
    "{amount}",
    formatMoney(coupon.discountValue, coupon.currency, locale),
  );
}

export function CustomerCouponList({
  locale,
  copy,
  coupons,
  hideTitle = false,
}: {
  locale: Locale;
  copy: OrdersCopy;
  coupons: CustomerCouponRecord[];
  hideTitle?: boolean;
}) {
  const featured = coupons[0] ?? null;

  return (
    <section className="mt-4">
      {hideTitle ? null : (
        <h2 className="text-[15px] font-semibold text-[var(--menu-text)]">{copy.couponsAccountTitle}</h2>
      )}

      {featured ? (
        <Link
          href={`/${locale}/menu/${featured.businessSlug}?coupon=${encodeURIComponent(featured.code)}`}
          className="relative mt-4 flex min-h-[8.5rem] items-center overflow-hidden rounded-[1.25rem] bg-[var(--menu-primary)] px-5 py-5 text-[var(--menu-on-primary)]"
        >
          <div className="relative z-10 max-w-[70%]">
            <p className="text-sm font-semibold opacity-90">{copy.couponToday}</p>
            <p className="mt-1 text-[2.4rem] font-black leading-none tracking-tight">
              {couponHeadline(featured, locale, copy)}
            </p>
            <span className="mt-4 inline-flex h-8 items-center rounded-full bg-black px-3 text-xs font-bold text-white">
              {copy.couponUseNow}
            </span>
          </div>
          <Ticket
            className="absolute end-4 top-1/2 size-20 -translate-y-1/2 opacity-25"
            aria-hidden="true"
          />
        </Link>
      ) : null}

      {coupons.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white px-4 py-4 text-sm text-[var(--menu-text)]/60">
          {copy.couponsAccountEmpty}
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {coupons.map((coupon) => {
            const details = [
              coupon.minSubtotalCents
                ? copy.couponMinOrder.replace("{amount}", formatMoney(coupon.minSubtotalCents, coupon.currency, locale))
                : null,
              coupon.maxDiscountCents
                ? copy.couponMaxOff.replace("{amount}", formatMoney(coupon.maxDiscountCents, coupon.currency, locale))
                : null,
            ].filter(Boolean);

            return (
              <li key={coupon.id} className="relative pt-2">
                {coupon.remainingUses !== null ? (
                  <span className="absolute top-0 end-3 z-10 rounded-full bg-[#ef4444] px-2 py-0.5 text-[11px] font-bold text-white">
                    x{coupon.remainingUses}
                  </span>
                ) : null}
                <article className="relative overflow-hidden rounded-[1.15rem] bg-[#fff8ee] shadow-[0_10px_22px_color-mix(in_srgb,var(--menu-text)_8%,transparent)]">
                  <span
                    aria-hidden="true"
                    className="absolute start-0 top-[5.55rem] size-[1.15rem] -translate-x-1/2 rounded-full bg-[var(--menu-bg)] rtl:translate-x-1/2"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute end-0 top-[5.55rem] size-[1.15rem] translate-x-1/2 rounded-full bg-[var(--menu-bg)] rtl:-translate-x-1/2"
                  />
                  <div className="px-4 pb-3 pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex rounded-md bg-[#ffe566] px-2 py-0.5 text-[11px] font-bold text-[#3f3f3f]">
                        {copy.couponBadge}
                      </span>
                      <Ticket className="size-7 text-[#f5b942]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-[1.7rem] font-black leading-none text-[#e23b2f]">
                      {couponHeadline(coupon, locale, copy)}
                    </p>
                    {details.length > 0 ? (
                      <p className="mt-2 text-[12px] leading-5 text-[var(--menu-text)]/55">{details.join("  |  ")}</p>
                    ) : null}
                  </div>
                  <div className="border-t border-dashed border-[#eadfce] px-4 py-3">
                    <div className="flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--menu-text)]" dir="ltr">
                          {coupon.code}
                        </p>
                        {coupon.endsAt ? (
                          <CustomerCouponExpiry
                            endsAt={coupon.endsAt}
                            label={copy.couponEndsIn}
                            dayShort={copy.couponDayShort}
                            hourShort={copy.couponHourShort}
                            minShort={copy.couponMinShort}
                            secShort={copy.couponSecShort}
                          />
                        ) : null}
                      </div>
                      <Link
                        href={`/${locale}/menu/${coupon.businessSlug}?coupon=${encodeURIComponent(coupon.code)}`}
                        className="inline-flex h-9 shrink-0 items-center rounded-xl bg-[#ffe14a] px-3 text-sm font-bold text-[#2b2b2b]"
                      >
                        {copy.couponUseNow}
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
