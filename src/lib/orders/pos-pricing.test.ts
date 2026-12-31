import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PublicCategory, PublicProduct } from "../menus/public-menu";
import { pricePosOrder, type PosPricingSettings } from "./pos-pricing";

const option = (id: string, priceMinor: number) => ({
  id,
  name: id,
  nameAr: null,
  nameFr: null,
  priceMinor,
  displayPriceMinor: priceMinor,
  listMinor: null,
  priceLabel: "",
});

function product(id: string, overrides: Partial<PublicProduct> = {}): PublicProduct {
  return {
    id,
    categoryId: "c",
    name: id,
    nameAr: null,
    nameFr: null,
    description: null,
    descriptionAr: null,
    descriptionFr: null,
    priceMinor: 1000,
    compareMinor: null,
    priceIncludesTva: false,
    displayPriceMinor: 1000,
    displayCompareMinor: null,
    discountPercent: null,
    priceLabel: "",
    compareAtLabel: null,
    imageUrls: [],
    unavailable: false,
    featured: false,
    freeDelivery: false,
    pointsEarn: 0,
    bestSellerRank: null,
    labels: [],
    variants: [],
    addons: [],
    ...overrides,
  };
}

const categories: PublicCategory[] = [
  {
    id: "c",
    name: "c",
    nameAr: null,
    nameFr: null,
    description: null,
    descriptionAr: null,
    descriptionFr: null,
    icon: null,
    imageUrl: null,
    products: [
      product("tea"),
      product("pizza", { variants: [option("large", 3000)], addons: [option("cheese", 500)] }),
      product("gone", { unavailable: true }),
    ],
  },
];

const ordering: PosPricingSettings = {
  deliveryFeeCents: 700,
  freeDeliveryMinCents: null,
  tvaEnabled: false,
  tvaRatePercent: 15,
  pricesIncludeTva: false,
  taxes: [],
};

const line = (productId: string, extra: Partial<{ variantId: string; addonIds: string[]; quantity: number }> = {}) => ({
  productId,
  variantId: extra.variantId ?? null,
  addonIds: extra.addonIds ?? [],
  quantity: extra.quantity ?? 1,
  name: productId,
  unitPriceCents: 1,
});

describe("pricePosOrder", () => {
  it("prices from the menu and ignores the price sent with the line", () => {
    const priced = pricePosOrder({ categories, ordering, fulfillment: "takeaway", lines: [line("tea", { quantity: 3 })] });
    assert.equal(priced?.subtotalCents, 3000);
    assert.equal(priced?.totalCents, 3000);
  });

  it("adds variant and add-on prices", () => {
    const priced = pricePosOrder({
      categories,
      ordering,
      fulfillment: "takeaway",
      lines: [line("pizza", { variantId: "large", addonIds: ["cheese"] })],
    });
    assert.equal(priced?.totalCents, 3500);
  });

  it("charges the delivery fee only for delivery", () => {
    const lines = [line("tea")];
    assert.equal(pricePosOrder({ categories, ordering, fulfillment: "delivery", lines })?.totalCents, 1700);
    assert.equal(pricePosOrder({ categories, ordering, fulfillment: "dine_in", lines })?.totalCents, 1000);
  });

  it("adds TVA on top, or extracts it when prices include it", () => {
    const lines = [line("tea")];
    const added = pricePosOrder({ categories, ordering: { ...ordering, tvaEnabled: true }, fulfillment: "takeaway", lines });
    assert.equal(added?.tvaCents, 150);
    assert.equal(added?.totalCents, 1150);

    const included = pricePosOrder({
      categories,
      ordering: { ...ordering, tvaEnabled: true, pricesIncludeTva: true },
      fulfillment: "takeaway",
      lines,
    });
    assert.equal(included?.totalCents, 1000);
  });

  it("rejects lines that no longer match the menu", () => {
    const attempt = (entry: ReturnType<typeof line>) =>
      pricePosOrder({ categories, ordering, fulfillment: "takeaway", lines: [entry] });
    assert.equal(attempt(line("missing")), null);
    assert.equal(attempt(line("gone")), null);
    assert.equal(attempt(line("pizza")), null);
    assert.equal(attempt(line("pizza", { variantId: "small" })), null);
    assert.equal(attempt(line("tea", { addonIds: ["cheese"] })), null);
  });
});
