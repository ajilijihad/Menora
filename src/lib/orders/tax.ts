/**
 * TVA (VAT) and extra-tax math. Everything is integer minor units.
 *
 * Business rule (Tax & TVA page):
 * - TVA off → never show or add TVA
 * - TVA on + "prices include TVA" → entered prices are gross; extract TVA for
 *   the breakdown (net subtotal + TVA = product total). Do not add extra TVA.
 * - TVA on + "prices include TVA" off → entered prices are net; add TVA on top.
 */

export const defaultTvaRatePercent = 15;

export type TaxLineInput = {
  priceCents: number;
  quantity: number;
};

export type TaxAmountInput = {
  amountCents: number;
  isActive?: boolean;
};

export type AppliedTax = {
  id: string;
  name: string;
  amountCents: number;
};

export type TvaSettings = {
  tvaEnabled: boolean;
  tvaRatePercent: number;
  pricesIncludeTva?: boolean;
};

/** Only the business TVA setting decides; product prices are entered once in the menu. */
export function effectivePriceIncludesTva(pricesIncludeTva: boolean): boolean {
  return pricesIncludeTva;
}

/** TVA embedded inside a gross (tax-inclusive) amount. */
export function extractTvaFromInclusive(amountCents: number, ratePercent: number): number {
  if (
    !Number.isFinite(amountCents)
    || !Number.isFinite(ratePercent)
    || amountCents <= 0
    || ratePercent <= 0
  ) {
    return 0;
  }
  const exclusive = Math.floor((amountCents * 100) / (100 + ratePercent));
  return amountCents - exclusive;
}

/** Net amount from a gross (tax-inclusive) price. */
export function exclusiveFromInclusive(amountCents: number, ratePercent: number): number {
  return Math.max(0, amountCents - extractTvaFromInclusive(amountCents, ratePercent));
}

/** TVA added on top of a net amount. Zero when the price already includes TVA. */
export function tvaCentsOnAmount(
  amountCents: number,
  ratePercent: number,
  priceIncludesTva: boolean,
): number {
  if (priceIncludesTva) {
    return 0;
  }
  if (!Number.isFinite(amountCents) || !Number.isFinite(ratePercent) || amountCents <= 0 || ratePercent <= 0) {
    return 0;
  }
  return Math.floor((amountCents * ratePercent) / 100);
}

/**
 * TVA for order/cart lines.
 * - Inclusive prices: extract the embedded TVA (breakdown only).
 * - Exclusive prices: add TVA on top.
 */
export function sumLineTva(
  lines: TaxLineInput[],
  ratePercent: number,
  tvaEnabled: boolean,
  pricesIncludeTva = false,
): number {
  if (!tvaEnabled || ratePercent <= 0) {
    return 0;
  }
  return lines.reduce((sum, line) => {
    const amount = line.priceCents * line.quantity;
    if (amount <= 0) {
      return sum;
    }
    if (pricesIncludeTva) {
      return sum + extractTvaFromInclusive(amount, ratePercent);
    }
    return sum + Math.floor((amount * ratePercent) / 100);
  }, 0);
}

/** Subtotal row: net of TVA when prices include tax; otherwise the entered sum. */
export function netSubtotalMinor(
  grossSubtotalMinor: number,
  tvaMinor: number,
  tvaEnabled: boolean,
  pricesIncludeTva: boolean,
): number {
  if (tvaEnabled && pricesIncludeTva) {
    return Math.max(0, grossSubtotalMinor - tvaMinor);
  }
  return grossSubtotalMinor;
}

/**
 * Payable product+tax portion before delivery/extra taxes/discounts.
 * Inclusive: gross already contains TVA. Exclusive: gross + TVA.
 */
export function productsPayableMinor(
  grossSubtotalMinor: number,
  tvaMinor: number,
  tvaEnabled: boolean,
  pricesIncludeTva: boolean,
): number {
  if (!tvaEnabled) {
    return grossSubtotalMinor;
  }
  if (pricesIncludeTva) {
    return grossSubtotalMinor;
  }
  return grossSubtotalMinor + tvaMinor;
}

/** Sum of extra taxes that are active (`isActive` defaults to true). */
export function sumActiveTaxes(taxes: TaxAmountInput[]): number {
  return taxes.reduce(
    (sum, tax) => (tax.isActive === false || tax.amountCents <= 0 ? sum : sum + tax.amountCents),
    0,
  );
}

/** Price shown to customers on the menu (gross when TVA is added on top). */
export function displayUnitMinor(
  priceMinor: number,
  priceIncludesTva: boolean,
  tvaEnabled: boolean,
  ratePercent: number,
): number {
  if (!tvaEnabled) {
    return priceMinor;
  }
  return priceMinor + tvaCentsOnAmount(priceMinor, ratePercent, priceIncludesTva);
}

/** Amount stored on the order line (always net of TVA). */
export function chargedUnitMinor(
  priceMinor: number,
  priceIncludesTva: boolean,
  tvaEnabled: boolean,
  ratePercent: number,
): number {
  if (tvaEnabled && priceIncludesTva) {
    return exclusiveFromInclusive(priceMinor, ratePercent);
  }
  return priceMinor;
}

export function parseTvaRatePercent(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100
    ? value
    : defaultTvaRatePercent;
}

/** Serialises applied taxes for `menu_orders.tax_snapshot`. */
export function taxSnapshotJson(taxes: AppliedTax[]): Array<{ id: string; name: string; amount_cents: number }> {
  return taxes.map((tax) => ({ id: tax.id, name: tax.name, amount_cents: tax.amountCents }));
}

/** Reads `menu_orders.tax_snapshot` safely. */
export function parseTaxSnapshot(value: unknown): AppliedTax[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const result: AppliedTax[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    const name = typeof row.name === "string" ? row.name : "";
    const amount = row.amount_cents;
    if (!name || typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0) continue;
    result.push({ id, name, amountCents: amount });
  }
  return result;
}
