import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  discountCentsToPoints,
  earnPointsFromOrderTotal,
  earnPointsFromProducts,
  maxRedeemablePoints,
  pointsToDiscountCents,
} from "./loyalty";

describe("loyalty points math", () => {
  it("converts points to money using the redeem rate", () => {
    // 10 points = 1 SAR → 25 points = 2 SAR = 200 cents
    assert.equal(pointsToDiscountCents(25, 10, 2), 200);
    assert.equal(discountCentsToPoints(200, 10, 2), 20);
  });

  it("earns from order total and products", () => {
    assert.equal(earnPointsFromOrderTotal(100_00, 1, 2), 100);
    assert.equal(
      earnPointsFromProducts([
        { pointsEarn: 5, quantity: 2 },
        { pointsEarn: 0, quantity: 3 },
      ]),
      10,
    );
  });

  it("caps redeemable points by balance and payable total", () => {
    assert.equal(
      maxRedeemablePoints({
        balance: 95,
        payableCents: 50_00,
        pointsPerCurrency: 10,
        exponent: 2,
      }),
      90,
    );
  });
});
