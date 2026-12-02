import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(filePath) {
  const values = {};
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

const env = loadEnv(path.join(root, ".env"));
const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase env");
  process.exit(1);
}

async function rest(pathname, { method = "GET", body, prefer } = {}) {
  const headers = {
    apikey: key,
    authorization: `Bearer ${key}`,
    "content-type": "application/json",
  };
  if (prefer) headers.prefer = prefer;
  const response = await fetch(`${url}/rest/v1/${pathname}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${method} ${pathname} failed: ${response.status} ${text}`);
  }
  return data;
}

const businessId = "e22f3bd5-efc1-4a80-b840-74582d831cdb";
const plans = await rest("subscription_plans?select=id,code,name,max_products,is_active&order=amount_cents.asc");
const pro = plans.find((plan) => plan.code === "pro");
const free = plans.find((plan) => plan.code === "free");
console.log("plans", plans.map((plan) => ({ code: plan.code, max_products: plan.max_products, active: plan.is_active })));

const subscriptions = await rest(
  `subscriptions?select=id,business_id,plan_id,status,current_period_start,current_period_end,requested_plan_id&business_id=eq.${businessId}`,
);
console.log("subscriptions before", subscriptions);

if (!pro) {
  console.error("Pro plan missing");
  process.exit(1);
}

const now = new Date();
const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
const current =
  subscriptions.find((row) => row.status === "active") ??
  subscriptions.find((row) => row.plan_id === pro.id) ??
  subscriptions[0];

if (!current) {
  const created = await rest("subscriptions?select=*", {
    method: "POST",
    prefer: "return=representation",
    body: {
      business_id: businessId,
      plan_id: pro.id,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: end.toISOString(),
      requested_plan_id: null,
    },
  });
  console.log("created", created);
} else {
  const updated = await rest(`subscriptions?id=eq.${current.id}&select=*`, {
    method: "PATCH",
    prefer: "return=representation",
    body: {
      plan_id: pro.id,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: end.toISOString(),
      requested_plan_id: null,
    },
  });
  console.log("updated", updated);
}

const limit = await rest("rpc/business_product_limit", {
  method: "POST",
  body: { target_business_id: businessId },
});
const countRows = await rest(`menu_products?select=id&business_id=eq.${businessId}`);
console.log({
  productLimit: limit,
  productCount: countRows.length,
  freeFallback: free?.max_products ?? 25,
  canAdd: countRows.length < Number(limit),
});
