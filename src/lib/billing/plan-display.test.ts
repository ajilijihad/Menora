import assert from "node:assert/strict";
import test from "node:test";

import { planLimitsFromRow } from "./plan-catalog";
import { planDisplayItems } from "./plan-display";
import { planDisplayCopy } from "../i18n/plan-display-copy";

const plan = planLimitsFromRow({
  code: "starter",
  name: "Starter",
  description: null,
  amount_cents: 1900,
  currency: "SAR",
  is_active: true,
  max_businesses: 3,
  max_products: 150,
  max_categories: 40,
  max_themes: 3,
  analytics_retention_days: 90,
  custom_domains: false,
  allowed_themes: ["modern-dark", "fresh-green"],
  max_menu_views: null,
  max_employees: 10,
  max_team_roles: 5,
  max_tables: 20,
  max_banner_ads: 3,
  max_intro_ads: 1,
  max_coupons: 10,
  max_fixed_expenses: 15,
  max_invoices: 30,
  max_monthly_orders: 1000,
  max_monthly_reservations: 200,
  feature_ordering: true,
  feature_pos: true,
  feature_reservations: true,
  feature_tables: false,
  feature_coupons: true,
  feature_loyalty: false,
  feature_ads: true,
  feature_reviews: true,
  feature_tax: true,
  feature_hr: true,
  feature_expenses: false,
  feature_profit: false,
  feature_team: true,
  feature_analytics: true,
  feature_qr: true,
  feature_bilingual: true,
});

function item(text: string) {
  return planDisplayItems(plan, planDisplayCopy("en")).find((entry) => entry.text === text);
}

test("plan cards use clear labels, end counts, and struck missing features", () => {
  assert.deepEqual(item("Menu style: Modern App"), { text: "Menu style: Modern App", included: true });
  assert.deepEqual(item("Menu style: Clean Light"), { text: "Menu style: Clean Light", included: false });
  assert.deepEqual(item("Menu views / month"), { text: "Menu views / month", value: "Unlimited", included: true });
  assert.deepEqual(item("Employees"), { text: "Employees", value: "10", included: true });
  assert.deepEqual(item("Tables"), { text: "Tables", included: false });
  assert.deepEqual(item("Invoices"), { text: "Invoices", included: false });
  assert.deepEqual(item("Analytics"), { text: "Analytics", value: "90 days", included: true });
  assert.deepEqual(item("Custom domains"), { text: "Custom domains", included: false });
  assert.deepEqual(item("Loyalty"), { text: "Loyalty", included: false });
  assert.deepEqual(item("Point of sale"), { text: "Point of sale", included: true });
});
