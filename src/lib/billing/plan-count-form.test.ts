import assert from "node:assert/strict";
import test from "node:test";

import { readPlanCountValue } from "./plan-count-form";

test("unlimited plan counts save as null and numbered counts stay bounded", () => {
  const unlimited = new FormData();
  unlimited.set("maxMonthlyOrdersUnlimited", "on");
  unlimited.set("maxMonthlyOrders", "100");
  assert.equal(readPlanCountValue(unlimited, "maxMonthlyOrders", 0, 100000), null);

  const flagged = new FormData();
  flagged.append("maxMonthlyOrdersUnlimited", "");
  flagged.append("maxMonthlyOrdersUnlimited", "on");
  flagged.set("maxMonthlyOrders", "100");
  assert.equal(readPlanCountValue(flagged, "maxMonthlyOrders", 0, 100000), null);

  const empty = new FormData();
  empty.set("maxMonthlyOrders", "");
  assert.equal(readPlanCountValue(empty, "maxMonthlyOrders", 0, 100000), null);

  const numbered = new FormData();
  numbered.set("maxMonthlyOrders", "250");
  assert.equal(readPlanCountValue(numbered, "maxMonthlyOrders", 0, 100000), 250);

  const missing = new FormData();
  assert.equal(readPlanCountValue(missing, "maxMonthlyOrders", 0, 100000), undefined);

  const invalid = new FormData();
  invalid.set("maxMonthlyOrders", "nope");
  assert.equal(readPlanCountValue(invalid, "maxMonthlyOrders", 0, 100000), undefined);
});
