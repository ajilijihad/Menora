import { readFileSync } from "node:fs";

function loadEnv() {
  const text = readFileSync(".env", "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase URL or service role key.");
  process.exit(1);
}

const businessId = "e22f3bd5-efc1-4a80-b840-74582d831cdb";

async function rest(path, { method = "GET", headers = {}, body } = {}) {
  const started = performance.now();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...headers,
    },
    body,
  });
  const text = await response.text();
  const ms = Math.round(performance.now() - started);
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  const range = response.headers.get("content-range");
  const count = range && range.includes("/") ? Number(range.split("/")[1]) : null;
  return { ms, status: response.status, count: Number.isFinite(count) ? count : null, data, error: response.ok ? null : data };
}

function rows(result) {
  return Array.isArray(result.data) ? result.data.length : result.data == null ? 0 : 1;
}

const dayStart = new Date();
dayStart.setUTCHours(0, 0, 0, 0);
const dayEnd = new Date(dayStart.getTime() + 86_400_000);
const startIso = encodeURIComponent(dayStart.toISOString());
const endIso = encodeURIComponent(dayEnd.toISOString());

const counts = {
  menu_orders: await rest(`menu_orders?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  menu_order_reviews_visible: await rest(`menu_order_reviews?select=id&business_id=eq.${businessId}&is_visible=eq.true`, {
    method: "HEAD",
    headers: { Prefer: "count=exact" },
  }),
  analytics_menu_view: await rest(`analytics_events?select=id&business_id=eq.${businessId}&event_name=eq.menu_view`, {
    method: "HEAD",
    headers: { Prefer: "count=exact" },
  }),
  business_members: await rest(`business_members?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  menu_categories: await rest(`menu_categories?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  menu_products: await rest(`menu_products?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
};

const todayRows = await rest(
  `menu_orders?select=total_cents,status&business_id=eq.${businessId}&created_at=gte.${startIso}&created_at=lt.${endIso}&limit=5000`,
);
const todayCount = await rest(
  `menu_orders?select=id&business_id=eq.${businessId}&status=neq.cancelled&created_at=gte.${startIso}&created_at=lt.${endIso}`,
  { method: "HEAD", headers: { Prefer: "count=exact" } },
);
const customerRows = await rest(`menu_orders?select=customer_user_id&business_id=eq.${businessId}&limit=5000`);
const reviewRows = await rest(`menu_order_reviews?select=rating&business_id=eq.${businessId}&is_visible=eq.true&limit=5000`);
const reviewCount = await rest(`menu_order_reviews?select=id&business_id=eq.${businessId}&is_visible=eq.true`, {
  method: "HEAD",
  headers: { Prefer: "count=exact" },
});
const aggregateTry = await rest(
  `menu_orders?select=total_cents.sum(),id.count()&business_id=eq.${businessId}&status=neq.cancelled&created_at=gte.${startIso}&created_at=lt.${endIso}`,
);
const ratingAgg = await rest(`menu_order_reviews?select=rating.avg(),id.count()&business_id=eq.${businessId}&is_visible=eq.true`);

const rangeEnd = new Date();
const rangeStart = new Date(rangeEnd.getTime() - 29 * 86_400_000);
const prevEnd = new Date(rangeStart.getTime() - 1);
const prevStart = new Date(prevEnd.getTime() - 29 * 86_400_000);

async function analyticsRpc(range_start, range_end) {
  return rest("rpc/business_analytics_summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      target_business_id: businessId,
      range_start,
      range_end,
    }),
  });
}

const analyticsOnce = await analyticsRpc(rangeStart.toISOString(), rangeEnd.toISOString());
const analyticsTwiceStarted = performance.now();
const [analyticsCurrent, analyticsPrior] = await Promise.all([
  analyticsRpc(rangeStart.toISOString(), rangeEnd.toISOString()),
  analyticsRpc(prevStart.toISOString(), prevEnd.toISOString()),
]);
const analyticsTwiceMs = Math.round(performance.now() - analyticsTwiceStarted);

const cardStarted = performance.now();
const cardCounts = await Promise.all([
  rest(`business_members?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  rest(`analytics_events?select=id&business_id=eq.${businessId}&event_name=eq.menu_view`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  rest(`menu_categories?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
  rest(`menu_products?select=id&business_id=eq.${businessId}`, { method: "HEAD", headers: { Prefer: "count=exact" } }),
]);
const cardCountsMs = Math.round(performance.now() - cardStarted);

const cardRowsStarted = performance.now();
const cardRows = await Promise.all([
  rest(`business_members?select=business_id&business_id=in.(${businessId})`),
  rest(`analytics_events?select=business_id&business_id=in.(${businessId})&event_name=eq.menu_view`),
  rest(`menu_categories?select=business_id&business_id=in.(${businessId})`),
  rest(`menu_products?select=business_id&business_id=in.(${businessId})`),
]);
const cardRowsMs = Math.round(performance.now() - cardRowsStarted);

function slimCount(result) {
  return { ms: result.ms, status: result.status, count: result.count, error: result.error };
}

console.log(
  JSON.stringify(
    {
      businessId,
      counts: Object.fromEntries(Object.entries(counts).map(([name, result]) => [name, slimCount(result)])),
      todayRows: { ms: todayRows.ms, rows: rows(todayRows), error: todayRows.error },
      todayCount: slimCount(todayCount),
      customerRows: { ms: customerRows.ms, rows: rows(customerRows), error: customerRows.error },
      reviewRows: { ms: reviewRows.ms, rows: rows(reviewRows), error: reviewRows.error },
      reviewCount: slimCount(reviewCount),
      aggregateTry: { ms: aggregateTry.ms, status: aggregateTry.status, data: aggregateTry.data, error: aggregateTry.error },
      ratingAgg: { ms: ratingAgg.ms, status: ratingAgg.status, data: ratingAgg.data, error: ratingAgg.error },
      analyticsOnce: {
        ms: analyticsOnce.ms,
        status: analyticsOnce.status,
        menuViews: analyticsOnce.data?.menuViews ?? null,
        error: analyticsOnce.error,
      },
      analyticsTwice: {
        ms: analyticsTwiceMs,
        currentMenuViews: analyticsCurrent.data?.menuViews ?? null,
        priorMenuViews: analyticsPrior.data?.menuViews ?? null,
        currentError: analyticsCurrent.error,
        priorError: analyticsPrior.error,
      },
      cardCounts: {
        ms: cardCountsMs,
        users: cardCounts[0].count,
        scans: cardCounts[1].count,
        categories: cardCounts[2].count,
        products: cardCounts[3].count,
      },
      cardRows: {
        ms: cardRowsMs,
        users: rows(cardRows[0]),
        scans: rows(cardRows[1]),
        categories: rows(cardRows[2]),
        products: rows(cardRows[3]),
        scanError: cardRows[1].error,
      },
    },
    null,
    2,
  ),
);
