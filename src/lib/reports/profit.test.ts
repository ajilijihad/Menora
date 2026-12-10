import assert from "node:assert/strict";
import test from "node:test";

import { changeDirection, monthsBetween, parseProfitRange, percentChange, sumMonths, finalizeMonth, emptyMonth } from "./profit";
import { buildXlsx } from "./xlsx";

test("month range compares with the previous month", () => {
  const range = parseProfitRange({ period: "month", month: "2026-12" });
  assert.deepEqual(range.months, ["2026-12-01"]);
  assert.deepEqual(range.previousMonths, ["2026-11-01"]);
});

test("year range covers twelve months and the previous year", () => {
  const range = parseProfitRange({ period: "year", year: "2026" });
  assert.equal(range.months.length, 12);
  assert.equal(range.months[0], "2026-01-01");
  assert.equal(range.previousMonths[0], "2025-01-01");
  assert.equal(range.previousMonths.length, 12);
});

test("selected months compare with the preceding span", () => {
  const range = parseProfitRange({ period: "range", from: "2026-10", to: "2026-12" });
  assert.deepEqual(range.months, ["2026-10-01", "2026-11-01", "2026-12-01"]);
  assert.deepEqual(range.previousMonths, ["2026-07-01", "2026-08-01", "2026-09-01"]);
  assert.deepEqual(monthsBetween("2026-11-01", "2026-12-01"), ["2026-11-01", "2026-12-01"]);
});

test("profit subtracts salaries, fixed costs, and invoices from sales", () => {
  const row = finalizeMonth({
    ...emptyMonth("2026-12-01"),
    salesCents: 10000,
    payrollCents: 2000,
    fixedCents: 3000,
    invoiceCents: 1500,
  });
  assert.equal(row.expensesCents, 6500);
  assert.equal(row.profitCents, 3500);
  assert.equal(sumMonths([row]).profitCents, 3500);
  assert.equal(percentChange(120, 100), 20);
  assert.equal(changeDirection(80, 100), "down");
});

test("xlsx starts with a zip signature", () => {
  const file = buildXlsx([{ name: "Summary", rows: [["البند", 12.5]] }]);
  assert.equal(file[0], 0x50);
  assert.equal(file[1], 0x4b);
});
