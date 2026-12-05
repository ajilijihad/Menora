import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  deliveryFeeForSubtotal,
  makeOrderPublicCode,
  parseOrderingSettingsForm,
  parsePlaceOrderPayload,
} from "./schema";

describe("ordering schema", () => {
  it("parses settings and waives delivery above the free threshold", () => {
    const parsed = parseOrderingSettingsForm(
      {
        orderingEnabled: "on",
        deliveryEnabled: "on",
        dineInEnabled: "on",
        deliveryFee: "2.50",
        freeDeliveryMin: "20",
      },
      2,
    );
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.data.deliveryFeeCents, 250);
    assert.equal(parsed.data.freeDeliveryMinCents, 2000);
    assert.equal(deliveryFeeForSubtotal(1999, 250, 2000), 250);
    assert.equal(deliveryFeeForSubtotal(2000, 250, 2000), 0);
  });

  it("requires table or address by fulfillment and builds a short public code", () => {
    const businessId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const tableId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const productId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    assert.equal(
      parsePlaceOrderPayload({
        businessId,
        slug: "harbor-grill",
        fulfillment: "dine_in",
        tableId: "",
        stayDurationMinutes: 60,
        lines: [{ productId, variantId: null, addonIds: [], quantity: 1, name: "Steak", unitPriceCents: 1000 }],
      }).ok,
      false,
    );
    const dineIn = parsePlaceOrderPayload({
      businessId,
      slug: "harbor-grill",
      fulfillment: "dine_in",
      tableId,
      stayDurationMinutes: 60,
      lines: [{ productId, variantId: null, addonIds: [], quantity: 1, name: "Steak", unitPriceCents: 1000 }],
    });
    assert.equal(dineIn.ok, true);
    if (dineIn.ok) {
      assert.equal(dineIn.data.tableId, tableId);
      assert.equal(dineIn.data.stayDurationMinutes, 60);
    }
    assert.equal(makeOrderPublicCode(() => 0).length, 6);
  });
});
