import { z } from "zod";

import { parseBusinessId } from "@/lib/businesses/ids";
import { minorUnits } from "@/lib/menus/money";
import type { PointsEarnMode } from "@/lib/orders/loyalty";
import { defaultTvaRatePercent } from "@/lib/orders/tax";

export const orderFulfillments = ["delivery", "dine_in", "takeaway"] as const;
export type OrderFulfillment = (typeof orderFulfillments)[number];

export const orderStatuses = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const orderMessageCodes = [
  "saved",
  "save_failed",
  "not_found",
  "forbidden",
  "unconfigured",
  "rate_limited",
  "ordering_disabled",
  "fulfillment_invalid",
  "table_required",
  "table_inactive",
  "table_occupied",
  "duration_invalid",
  "address_required",
  "address_invalid",
  "cart_empty",
  "cart_invalid",
  "fee_invalid",
  "status_invalid",
  "auth_required",
  "coupon_invalid",
  "coupon_taken",
  "status_conflict",
  "points_invalid",
  "tax_invalid",
] as const;

export type OrderMessageCode = (typeof orderMessageCodes)[number];

export type OrderingSettingsInput = {
  orderingEnabled: boolean;
  deliveryEnabled: boolean;
  dineInEnabled: boolean;
  reservationEnabled: boolean;
  reservationMaxDurationMinutes: number;
  deliveryFeeCents: number;
  freeDeliveryMinCents: number | null;
  deliveryEtaMinutes: number | null;
  showRatings: boolean;
  pointsEnabled: boolean;
  pointsEarnMode: PointsEarnMode;
  pointsPerCurrency: number;
  pointsEarnPerCurrency: number;
  tvaEnabled: boolean;
  tvaRatePercent: number;
  pricesIncludeTva: boolean;
};

export type ReservationSettingsInput = {
  reservationEnabled: boolean;
  reservationMaxDurationMinutes: number;
};

export const reservationMaxDurationOptions = [60, 90, 120, 150, 180, 240, 300, 360, 480] as const;

export type CustomerAddressInput = {
  label: string;
  line1: string;
  notes: string | null;
  isDefault: boolean;
};

export type PlaceOrderLineInput = {
  productId: string;
  variantId: string | null;
  addonIds: string[];
  quantity: number;
  name: string;
  unitPriceCents: number;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function checked(source: Record<string, unknown>, name: string): boolean {
  return source[name] === "on" || source[name] === "true" || source[name] === "1";
}

export function parseOrderingSettingsForm(
  source: Record<string, unknown>,
  exponent: number,
): { ok: true; data: OrderingSettingsInput } | { ok: false; message: OrderMessageCode } {
  const feeText = text(source.deliveryFee);
  const freeText = text(source.freeDeliveryMin);
  const etaText = text(source.deliveryEtaMinutes);
  const deliveryFeeCents = feeText ? minorUnits(feeText, exponent) : 0;
  const freeDeliveryMinCents = freeText ? minorUnits(freeText, exponent) : null;
  const etaRaw = etaText ? Number(etaText) : null;
  const deliveryEtaMinutes =
    etaRaw === null || etaText === ""
      ? null
      : Number.isInteger(etaRaw)
        ? etaRaw
        : NaN;

  if (deliveryFeeCents === null) {
    return { ok: false, message: "fee_invalid" };
  }
  if (freeText && freeDeliveryMinCents === null) {
    return { ok: false, message: "fee_invalid" };
  }
  if (
    deliveryEtaMinutes !== null
    && (!Number.isInteger(deliveryEtaMinutes) || deliveryEtaMinutes < 5 || deliveryEtaMinutes > 180)
  ) {
    return { ok: false, message: "fee_invalid" };
  }

  const orderingEnabled = checked(source, "orderingEnabled");
  const deliveryEnabled = checked(source, "deliveryEnabled");
  const dineInEnabled = checked(source, "dineInEnabled");

  if (orderingEnabled && !deliveryEnabled && !dineInEnabled) {
    return { ok: false, message: "fulfillment_invalid" };
  }

  const pointsPerCurrencyRaw = Number(text(source.pointsPerCurrency) || "10");
  const pointsEarnPerCurrencyRaw = Number(text(source.pointsEarnPerCurrency) || "1");
  const pointsPerCurrency = Number.isInteger(pointsPerCurrencyRaw) ? pointsPerCurrencyRaw : NaN;
  const pointsEarnPerCurrency = Number.isInteger(pointsEarnPerCurrencyRaw)
    ? pointsEarnPerCurrencyRaw
    : NaN;

  if (
    !Number.isInteger(pointsPerCurrency)
    || pointsPerCurrency < 1
    || pointsPerCurrency > 100_000
    || !Number.isInteger(pointsEarnPerCurrency)
    || pointsEarnPerCurrency < 0
    || pointsEarnPerCurrency > 100_000
  ) {
    return { ok: false, message: "fee_invalid" };
  }

  const earnModeText = text(source.pointsEarnMode);

  return {
    ok: true,
    data: {
      orderingEnabled,
      deliveryEnabled,
      dineInEnabled,
      reservationEnabled: false,
      reservationMaxDurationMinutes: 180,
      deliveryFeeCents,
      freeDeliveryMinCents,
      deliveryEtaMinutes,
      showRatings: checked(source, "showRatings"),
      pointsEnabled: checked(source, "pointsEnabled"),
      pointsEarnMode: earnModeText === "product" ? "product" : "order_total",
      pointsPerCurrency,
      pointsEarnPerCurrency,
      // TVA is managed on its own page; callers keep the stored values.
      tvaEnabled: false,
      tvaRatePercent: defaultTvaRatePercent,
      pricesIncludeTva: false,
    },
  };
}

export type TvaSettingsFormInput = {
  tvaEnabled: boolean;
  tvaRatePercent: number;
  pricesIncludeTva: boolean;
};

export function parseTvaSettingsForm(
  source: Record<string, unknown>,
): { ok: true; data: TvaSettingsFormInput } | { ok: false; message: OrderMessageCode } {
  const rateText = text(source.tvaRatePercent) || String(defaultTvaRatePercent);
  const rate = /^\d{1,3}$/.test(rateText) ? Number(rateText) : NaN;
  if (!Number.isInteger(rate) || rate < 0 || rate > 100) {
    return { ok: false, message: "tax_invalid" };
  }
  return {
    ok: true,
    data: {
      tvaEnabled: checked(source, "tvaEnabled"),
      tvaRatePercent: rate,
      pricesIncludeTva: checked(source, "pricesIncludeTva"),
    },
  };
}

export type TaxFormInput = {
  name: string;
  amountCents: number;
  isActive: boolean;
};

export function parseTaxForm(
  source: Record<string, unknown>,
  exponent: number,
): { ok: true; data: TaxFormInput } | { ok: false; message: OrderMessageCode } {
  const name = text(source.name);
  const amountCents = minorUnits(text(source.amount), exponent);
  if (name.length < 1 || name.length > 80 || amountCents === null || amountCents <= 0) {
    return { ok: false, message: "tax_invalid" };
  }
  return { ok: true, data: { name, amountCents, isActive: checked(source, "isActive") } };
}

export type LoyaltySettingsFormInput = {
  pointsEnabled: boolean;
  pointsEarnMode: PointsEarnMode;
  pointsPerCurrency: number;
  pointsEarnPerCurrency: number;
};

export function parseLoyaltySettingsForm(
  source: Record<string, unknown>,
): { ok: true; data: LoyaltySettingsFormInput } | { ok: false; message: OrderMessageCode } {
  const pointsPerCurrencyRaw = Number(text(source.pointsPerCurrency) || "10");
  const pointsEarnPerCurrencyRaw = Number(text(source.pointsEarnPerCurrency) || "1");
  const pointsPerCurrency = Number.isInteger(pointsPerCurrencyRaw) ? pointsPerCurrencyRaw : NaN;
  const pointsEarnPerCurrency = Number.isInteger(pointsEarnPerCurrencyRaw)
    ? pointsEarnPerCurrencyRaw
    : NaN;

  if (
    !Number.isInteger(pointsPerCurrency)
    || pointsPerCurrency < 1
    || pointsPerCurrency > 100_000
    || !Number.isInteger(pointsEarnPerCurrency)
    || pointsEarnPerCurrency < 0
    || pointsEarnPerCurrency > 100_000
  ) {
    return { ok: false, message: "fee_invalid" };
  }

  const earnModeText = text(source.pointsEarnMode);
  return {
    ok: true,
    data: {
      pointsEnabled: checked(source, "pointsEnabled"),
      pointsEarnMode: earnModeText === "product" ? "product" : "order_total",
      pointsPerCurrency,
      pointsEarnPerCurrency,
    },
  };
}

export function parseProductPointsForm(
  source: Record<string, unknown>,
  productIds: string[],
): { ok: true; data: Array<{ productId: string; pointsEarn: number }> } | { ok: false; message: OrderMessageCode } {
  const rows: Array<{ productId: string; pointsEarn: number }> = [];
  for (const productId of productIds) {
    const raw = Number(text(source[`pointsEarn__${productId}`]) || "0");
    if (!Number.isInteger(raw) || raw < 0 || raw > 1_000_000) {
      return { ok: false, message: "fee_invalid" };
    }
    rows.push({ productId, pointsEarn: raw });
  }
  return { ok: true, data: rows };
}

export function parseReservationSettingsForm(
  source: Record<string, unknown>,
): { ok: true; data: ReservationSettingsInput } | { ok: false; message: OrderMessageCode } {
  const reservationEnabled = checked(source, "reservationEnabled");
  const maxDurationRaw = Number(text(source.reservationMaxDurationMinutes) || "180");
  const reservationMaxDurationMinutes = Number.isInteger(maxDurationRaw) ? maxDurationRaw : NaN;

  if (
    !Number.isInteger(reservationMaxDurationMinutes)
    || reservationMaxDurationMinutes < 30
    || reservationMaxDurationMinutes > 480
  ) {
    return { ok: false, message: "fee_invalid" };
  }

  return {
    ok: true,
    data: {
      reservationEnabled,
      reservationMaxDurationMinutes,
    },
  };
}

export function parseCustomerAddressForm(
  source: Record<string, unknown>,
): { ok: true; data: CustomerAddressInput } | { ok: false; message: OrderMessageCode } {
  const label = text(source.label);
  const line1 = text(source.line1);
  const notes = text(source.notes);

  if (label.length < 1 || label.length > 40 || line1.length < 3 || line1.length > 300) {
    return { ok: false, message: "address_invalid" };
  }
  if (notes.length > 300) {
    return { ok: false, message: "address_invalid" };
  }

  return {
    ok: true,
    data: {
      label,
      line1,
      notes: notes.length > 0 ? notes : null,
      isDefault: checked(source, "isDefault"),
    },
  };
}

const placeLineSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable(),
  addonIds: z.array(z.string().uuid()).max(30),
  quantity: z.number().int().min(1).max(99),
  name: z.string().trim().min(1).max(200),
  unitPriceCents: z.number().int().min(0).max(2_000_000_000),
});

export function parsePlaceOrderPayload(raw: unknown):
  | {
      ok: true;
      data: {
        businessId: string;
        slug: string;
        fulfillment: OrderFulfillment;
        tableId: string | null;
        tableNumber: string | null;
        stayDurationMinutes: number | null;
        addressId: string | null;
        customerNote: string | null;
        couponCode: string | null;
        redeemPoints: boolean;
        lines: PlaceOrderLineInput[];
      };
    }
  | { ok: false; message: OrderMessageCode } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "cart_invalid" };
  }

  const source = raw as Record<string, unknown>;
  const businessId = parseBusinessId(source.businessId);
  const slug = text(source.slug).toLowerCase();
  if (!businessId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    return { ok: false, message: "not_found" };
  }

  const fulfillment =
    source.fulfillment === "delivery"
    || source.fulfillment === "dine_in"
    || source.fulfillment === "takeaway"
      ? source.fulfillment
      : null;
  if (!fulfillment) {
    return { ok: false, message: "fulfillment_invalid" };
  }

  const tableId =
    typeof source.tableId === "string" && source.tableId
      ? parseBusinessId(source.tableId)
      : null;
  const tableNumber = text(source.tableNumber);
  const stayDurationRaw =
    typeof source.stayDurationMinutes === "number"
      ? source.stayDurationMinutes
      : typeof source.stayDurationMinutes === "string"
        ? Number(source.stayDurationMinutes)
        : NaN;
  const stayDurationMinutes = Number.isFinite(stayDurationRaw)
    ? Math.round(stayDurationRaw)
    : null;
  const addressId = typeof source.addressId === "string" && source.addressId
    ? parseBusinessId(source.addressId)
    : null;
  const customerNote = text(source.customerNote);
  const couponCodeRaw = text(source.couponCode).toUpperCase();
  const couponCode = couponCodeRaw.length > 0 ? couponCodeRaw : null;
  if (couponCode && !/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(couponCode)) {
    return { ok: false, message: "coupon_invalid" };
  }
  const redeemPoints =
    source.redeemPoints === true
    || source.redeemPoints === "true"
    || source.redeemPoints === "1"
    || source.redeemPoints === "on"
    || source.redeemPoints === 1;

  if (fulfillment === "dine_in") {
    if (!tableId) {
      return { ok: false, message: "table_required" };
    }
    if (
      stayDurationMinutes === null
      || stayDurationMinutes < 30
      || stayDurationMinutes > 480
      || stayDurationMinutes % 30 !== 0
    ) {
      return { ok: false, message: "duration_invalid" };
    }
  }
  if (fulfillment === "delivery" && !addressId) {
    return { ok: false, message: "address_required" };
  }
  if (customerNote.length > 500) {
    return { ok: false, message: "cart_invalid" };
  }

  if (!Array.isArray(source.lines) || source.lines.length === 0) {
    return { ok: false, message: "cart_empty" };
  }

  const lines: PlaceOrderLineInput[] = [];
  for (const entry of source.lines) {
    const parsed = placeLineSchema.safeParse(entry);
    if (!parsed.success) {
      return { ok: false, message: "cart_invalid" };
    }
    lines.push({
      productId: parsed.data.productId,
      variantId: parsed.data.variantId,
      addonIds: parsed.data.addonIds,
      quantity: parsed.data.quantity,
      name: parsed.data.name,
      unitPriceCents: parsed.data.unitPriceCents,
    });
  }

  return {
    ok: true,
    data: {
      businessId,
      slug,
      fulfillment,
      tableId: fulfillment === "dine_in" ? tableId : null,
      tableNumber: fulfillment === "dine_in" ? (tableNumber.length > 0 ? tableNumber.slice(0, 20) : null) : null,
      stayDurationMinutes: fulfillment === "dine_in" ? stayDurationMinutes : null,
      addressId: fulfillment === "delivery" ? addressId : null,
      customerNote: customerNote.length > 0 ? customerNote : null,
      couponCode,
      redeemPoints,
      lines,
    },
  };
}

export function parseOrderStatus(value: unknown): OrderStatus | null {
  return orderStatuses.find((status) => status === value) ?? null;
}

export function deliveryFeeForSubtotal(
  subtotalCents: number,
  deliveryFeeCents: number,
  freeDeliveryMinCents: number | null,
): number {
  if (freeDeliveryMinCents !== null && subtotalCents >= freeDeliveryMinCents) {
    return 0;
  }
  return Math.max(0, deliveryFeeCents);
}

export function makeOrderPublicCode(random = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += alphabet[Math.floor(random() * alphabet.length)] ?? "X";
  }
  return code;
}
