import { minorUnits } from "@/lib/menus/money";
import type { OrderMessageCode } from "./schema";

export const couponDiscountTypes = ["percent", "fixed"] as const;
export type CouponDiscountType = (typeof couponDiscountTypes)[number];

export type CouponInput = {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minSubtotalCents: number | null;
  maxDiscountCents: number | null;
  maxRedemptions: number | null;
  isActive: boolean;
};

export function normalizeCouponCode(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const code = value.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code)) {
    return null;
  }
  return code;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function checked(source: Record<string, unknown>, name: string): boolean {
  return source[name] === "on" || source[name] === "true" || source[name] === "1";
}

export function parseCouponForm(
  source: Record<string, unknown>,
  exponent: number,
): { ok: true; data: CouponInput } | { ok: false; message: OrderMessageCode } {
  const code = normalizeCouponCode(source.code);
  if (!code) {
    return { ok: false, message: "coupon_invalid" };
  }

  const discountType = source.discountType === "percent" || source.discountType === "fixed"
    ? source.discountType
    : null;
  if (!discountType) {
    return { ok: false, message: "coupon_invalid" };
  }

  const valueText = text(source.discountValue);
  let discountValue: number | null = null;
  if (discountType === "percent") {
    const parsed = Number(valueText);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      return { ok: false, message: "coupon_invalid" };
    }
    discountValue = parsed;
  } else {
    discountValue = valueText ? minorUnits(valueText, exponent) : null;
    if (discountValue === null || discountValue < 1) {
      return { ok: false, message: "coupon_invalid" };
    }
  }

  const minText = text(source.minSubtotal);
  const minSubtotalCents = minText ? minorUnits(minText, exponent) : null;
  if (minText && minSubtotalCents === null) {
    return { ok: false, message: "coupon_invalid" };
  }

  const maxText = text(source.maxDiscount);
  const maxDiscountCents = maxText ? minorUnits(maxText, exponent) : null;
  if (maxText && maxDiscountCents === null) {
    return { ok: false, message: "coupon_invalid" };
  }

  const maxRedemptionsText = text(source.maxRedemptions);
  let maxRedemptions: number | null = null;
  if (maxRedemptionsText) {
    const parsed = Number(maxRedemptionsText);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1_000_000) {
      return { ok: false, message: "coupon_invalid" };
    }
    maxRedemptions = parsed;
  }

  return {
    ok: true,
    data: {
      code,
      discountType,
      discountValue,
      minSubtotalCents,
      maxDiscountCents,
      maxRedemptions,
      isActive: checked(source, "isActive"),
    },
  };
}

export function computeCouponDiscountCents(input: {
  discountType: CouponDiscountType;
  discountValue: number;
  subtotalCents: number;
  maxDiscountCents: number | null;
}): number {
  if (input.subtotalCents <= 0 || input.discountValue <= 0) {
    return 0;
  }
  let computed =
    input.discountType === "percent"
      ? Math.floor((input.subtotalCents * input.discountValue) / 100)
      : input.discountValue;
  if (input.maxDiscountCents !== null && computed > input.maxDiscountCents) {
    computed = input.maxDiscountCents;
  }
  return Math.max(0, Math.min(computed, input.subtotalCents));
}
