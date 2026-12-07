export type PointsEarnMode = "product" | "order_total";

export type LoyaltySettings = {
  enabled: boolean;
  earnMode: PointsEarnMode;
  /** Points required to equal 1 major currency unit when redeeming. */
  pointsPerCurrency: number;
  /** Points earned per 1 major currency unit of subtotal (order_total mode). */
  pointsEarnPerCurrency: number;
};

export const disabledLoyalty: LoyaltySettings = {
  enabled: false,
  earnMode: "order_total",
  pointsPerCurrency: 10,
  pointsEarnPerCurrency: 1,
};

export function majorUnitsFromCents(cents: number, exponent: number): number {
  const factor = 10 ** Math.max(0, exponent);
  return Math.floor(Math.max(0, cents) / factor);
}

export function centsFromMajorUnits(major: number, exponent: number): number {
  const factor = 10 ** Math.max(0, exponent);
  return Math.max(0, Math.floor(major)) * factor;
}

/** Convert redeemable points into discount cents using points_per_currency. */
export function pointsToDiscountCents(
  points: number,
  pointsPerCurrency: number,
  exponent: number,
): number {
  if (points <= 0 || pointsPerCurrency <= 0) return 0;
  const major = Math.floor(points / pointsPerCurrency);
  return centsFromMajorUnits(major, exponent);
}

/** How many points are needed to cover a discount in cents. */
export function discountCentsToPoints(
  discountCents: number,
  pointsPerCurrency: number,
  exponent: number,
): number {
  if (discountCents <= 0 || pointsPerCurrency <= 0) return 0;
  const major = majorUnitsFromCents(discountCents, exponent);
  return major * pointsPerCurrency;
}

export function earnPointsFromOrderTotal(
  subtotalCents: number,
  pointsEarnPerCurrency: number,
  exponent: number,
): number {
  if (pointsEarnPerCurrency <= 0) return 0;
  return majorUnitsFromCents(subtotalCents, exponent) * pointsEarnPerCurrency;
}

export function earnPointsFromProducts(
  lines: Array<{ pointsEarn: number; quantity: number }>,
): number {
  return lines.reduce((sum, line) => sum + Math.max(0, line.pointsEarn) * Math.max(0, line.quantity), 0);
}

export function maxRedeemablePoints(input: {
  balance: number;
  payableCents: number;
  pointsPerCurrency: number;
  exponent: number;
}): number {
  if (input.balance <= 0 || input.payableCents <= 0 || input.pointsPerCurrency <= 0) {
    return 0;
  }
  const maxByMoney = discountCentsToPoints(
    input.payableCents,
    input.pointsPerCurrency,
    input.exponent,
  );
  const capped = Math.min(input.balance, maxByMoney);
  // Keep redeem amounts aligned to whole currency units.
  return Math.floor(capped / input.pointsPerCurrency) * input.pointsPerCurrency;
}

export function moneyValueFromPoints(
  points: number,
  pointsPerCurrency: number,
  exponent: number,
): number {
  return pointsToDiscountCents(points, pointsPerCurrency, exponent);
}

export function parsePointsEarnMode(value: unknown): PointsEarnMode {
  return value === "product" ? "product" : "order_total";
}
