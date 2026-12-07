import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  chargedUnitMinor,
  displayUnitMinor,
  effectivePriceIncludesTva,
  exclusiveFromInclusive,
  extractTvaFromInclusive,
  netSubtotalMinor,
  parseTaxSnapshot,
  productsPayableMinor,
  sumActiveTaxes,
  sumLineTva,
  tvaCentsOnAmount,
} from "./tax";

describe("tva math", () => {
  it("uses only the business prices-include setting", () => {
    assert.equal(effectivePriceIncludesTva(true), true);
    assert.equal(effectivePriceIncludesTva(false), false);
  });

  it("adds TVA only when the price excludes it", () => {
    assert.equal(tvaCentsOnAmount(10_000, 15, false), 1_500);
    assert.equal(tvaCentsOnAmount(10_000, 15, true), 0);
    assert.equal(tvaCentsOnAmount(999, 15, false), 149);
    assert.equal(tvaCentsOnAmount(0, 15, false), 0);
    assert.equal(tvaCentsOnAmount(10_000, 0, false), 0);
  });

  it("extracts TVA from inclusive prices so net + TVA equals gross", () => {
    const gross = 2_000;
    const tva = extractTvaFromInclusive(gross, 15);
    const net = exclusiveFromInclusive(gross, 15);
    assert.equal(net + tva, gross);
    assert.equal(tva, 261);
    assert.equal(net, 1_739);
  });

  it("sums TVA for exclusive and inclusive modes", () => {
    const lines = [
      { priceCents: 1_000, quantity: 2 },
      { priceCents: 5_000, quantity: 1 },
    ];
    assert.equal(sumLineTva(lines, 15, true, false), 1_050);
    assert.equal(sumLineTva(lines, 15, false, false), 0);
    const inclusiveTva = sumLineTva([{ priceCents: 2_000, quantity: 1 }], 15, true, true);
    assert.equal(inclusiveTva, 261);
    assert.equal(netSubtotalMinor(2_000, inclusiveTva, true, true), 1_739);
    assert.equal(productsPayableMinor(2_000, inclusiveTva, true, true), 2_000);
    assert.equal(productsPayableMinor(2_000, 300, true, false), 2_300);
  });

  it("sums only active taxes", () => {
    assert.equal(
      sumActiveTaxes([
        { amountCents: 100 },
        { amountCents: 250, isActive: true },
        { amountCents: 999, isActive: false },
      ]),
      350,
    );
  });

  it("derives display price from base price without changing inclusive prices", () => {
    assert.equal(displayUnitMinor(1_000, false, true, 15), 1_150);
    assert.equal(displayUnitMinor(1_000, true, true, 15), 1_000);
    assert.equal(displayUnitMinor(1_000, false, false, 15), 1_000);
    assert.equal(chargedUnitMinor(2_000, true, true, 15), 1_739);
    assert.equal(chargedUnitMinor(1_000, false, true, 15), 1_000);
  });

  it("parses tax snapshots defensively", () => {
    assert.deepEqual(
      parseTaxSnapshot([
        { id: "a", name: "Service", amount_cents: 200 },
        { id: "b", name: "", amount_cents: 5 },
        { id: "c", name: "Bad", amount_cents: -1 },
      ]),
      [{ id: "a", name: "Service", amountCents: 200 }],
    );
    assert.deepEqual(parseTaxSnapshot(null), []);
  });
});
