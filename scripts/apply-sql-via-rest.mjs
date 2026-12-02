/**
 * Applies the category-limits migration using the Supabase SQL HTTP API when
 * SUPABASE_ACCESS_TOKEN + project ref are available. Otherwise prints the SQL path.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sqlPath = path.join(root, "supabase/migrations/20261202140000_plan_category_limits_and_delete.sql");
const sql = readFileSync(sqlPath, "utf8");

function loadEnv(filePath) {
  const values = {};
  try {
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
  } catch {
    // ignore missing file
  }
  return values;
}

const env = { ...loadEnv(path.join(root, ".env")), ...process.env };
const token = env.SUPABASE_ACCESS_TOKEN;
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const ref = url ? new URL(url).host.split(".")[0] : null;

if (!token || !ref) {
  console.log("Migration SQL is ready at:");
  console.log(sqlPath);
  console.log("");
  console.log("Apply it in the Supabase SQL Editor, then restart the app.");
  console.log("Optional: set SUPABASE_ACCESS_TOKEN to apply from this script.");
  process.exit(0);
}

const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${token}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ query: sql }),
});
const text = await response.text();
if (!response.ok) {
  console.error(response.status, text);
  process.exit(1);
}
console.log("Migration applied via Management API.");
console.log(text.slice(0, 500));
