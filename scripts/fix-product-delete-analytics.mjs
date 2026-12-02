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

const env = {
  ...loadEnv(path.join(root, ".env")),
  ...(existsEnvLocal() ? loadEnv(path.join(root, ".env.local")) : {}),
};

function existsEnvLocal() {
  try {
    readFileSync(path.join(root, ".env.local"));
    return true;
  } catch {
    return false;
  }
}

const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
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
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: response.ok, status: response.status, data, text };
}

const businessId = "e22f3bd5-efc1-4a80-b840-74582d831cdb";

const listed = await rest(
  `menu_products?business_id=eq.${businessId}&select=id,name&limit=1`,
);
if (!listed.ok) {
  console.error("list failed", listed.status, listed.text);
  process.exit(1);
}

const product = listed.data?.[0];
console.log("sample product", product);
if (!product) {
  console.log("no products");
  process.exit(0);
}

const delA = await rest(`analytics_events?menu_product_id=eq.${product.id}`, {
  method: "DELETE",
  prefer: "return=minimal",
});
console.log("analytics delete", delA.status, delA.ok ? "ok" : delA.text);

const delP = await rest(`menu_products?id=eq.${product.id}`, {
  method: "DELETE",
  prefer: "return=representation",
});
console.log("product delete", delP.status, delP.ok ? "ok" : delP.text, delP.data);

if (!delP.ok) process.exit(1);
console.log("manual clear+delete works");
