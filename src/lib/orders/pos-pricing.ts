import type { PublicCategory, PublicOrdering } from "@/lib/menus/public-menu";
import { deliveryFeeForSubtotal, type OrderFulfillment, type PlaceOrderLineInput } from "@/lib/orders/schema";
import { chargedUnitMinor, sumActiveTaxes, sumLineTva, type AppliedTax } from "@/lib/orders/tax";

export type PosPricingSettings = Pick<
  PublicOrdering,
  | "deliveryFeeCents"
  | "freeDeliveryMinCents"
  | "tvaEnabled"
  | "tvaRatePercent"
  | "pricesIncludeTva"
  | "taxes"
>;

export type PricedPosLine = {
  productId: string;
  name: string;
  nameAr: string | null;
  nameFr: string | null;
  unitPriceCents: number;
  quantity: number;
  optionsSnapshot: {
    variantId: string | null;
    variantName: string | null;
    addons: Array<{ id: string; name: string; priceMinor: number }>;
  };
};

export type PricedPosOrder = {
  lines: PricedPosLine[];
  subtotalCents: number;
  deliveryFeeCents: number;
  tvaCents: number;
  taxCents: number;
  taxes: AppliedTax[];
  totalCents: number;
};

/**
 * Prices a cashier cart from the menu, ignoring any price sent with the lines.
 * The browser uses it to show the order at once; the server runs it again on its
 * own copy of the menu, and only the server's result is stored.
 * Returns null when a line no longer matches the menu.
 */
export function pricePosOrder(input: {
  categories: PublicCategory[];
  ordering: PosPricingSettings;
  fulfillment: OrderFulfillment;
  lines: PlaceOrderLineInput[];
}): PricedPosOrder | null {
  const { ordering } = input;
  const products = new Map(
    input.categories.flatMap((category) => category.products).map((product) => [product.id, product]),
  );

  const lines: PricedPosLine[] = [];
  const grossLines: Array<{ priceCents: number; quantity: number }> = [];

  for (const line of input.lines) {
    const product = products.get(line.productId);
    if (!product || product.unavailable) return null;

    const variant = line.variantId
      ? product.variants.find((option) => option.id === line.variantId) ?? null
      : null;
    if (line.variantId && !variant) return null;
    if (!line.variantId && product.variants.length > 0) return null;

    const addons = product.addons.filter((option) => line.addonIds.includes(option.id));
    if (addons.length !== line.addonIds.length) return null;

    const grossUnitCents =
      (variant ? variant.priceMinor : product.priceMinor)
      + addons.reduce((sum, option) => sum + option.priceMinor, 0);

    grossLines.push({ priceCents: grossUnitCents, quantity: line.quantity });
    lines.push({
      productId: product.id,
      name: line.name.slice(0, 200),
      nameAr: product.nameAr,
      nameFr: product.nameFr,
      unitPriceCents: chargedUnitMinor(
        grossUnitCents,
        ordering.pricesIncludeTva,
        ordering.tvaEnabled,
        ordering.tvaRatePercent,
      ),
      quantity: line.quantity,
      optionsSnapshot: {
        variantId: variant?.id ?? null,
        variantName: variant?.name ?? null,
        addons: addons.map((option) => ({ id: option.id, name: option.name, priceMinor: option.priceMinor })),
      },
    });
  }

  const grossSubtotalCents = grossLines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const deliveryFeeCents =
    input.fulfillment === "delivery"
      ? deliveryFeeForSubtotal(grossSubtotalCents, ordering.deliveryFeeCents, ordering.freeDeliveryMinCents)
      : 0;
  const tvaCents = sumLineTva(
    grossLines,
    ordering.tvaRatePercent,
    ordering.tvaEnabled,
    ordering.pricesIncludeTva,
  );
  const taxes = ordering.taxes.map((tax) => ({ id: tax.id, name: tax.name, amountCents: tax.amountCents }));
  const taxCents = sumActiveTaxes(taxes);

  return {
    lines,
    subtotalCents,
    deliveryFeeCents,
    tvaCents,
    taxCents,
    taxes,
    totalCents: subtotalCents + deliveryFeeCents + tvaCents + taxCents,
  };
}
