import fs from "fs";
import path from "path";

const I18N_DIR = path.join(process.cwd(), "src/lib/i18n");
const SRC_DIR = path.join(process.cwd(), "src");

function walk(dir, pred) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules") continue;
      out.push(...walk(p, pred));
    } else if (pred(p)) out.push(p);
  }
  return out;
}

function extractTypeKeys(typeBody, prefix = "") {
  const keys = [];
  const recordWildcards = [];
  let i = 0;
  const len = typeBody.length;

  function skipWs() {
    while (i < len && /\s/.test(typeBody[i])) i++;
  }

  skipWs();
  if (typeBody[i] !== "{") return { keys, recordWildcards };
  i++;

  while (i < len) {
    skipWs();
    if (typeBody[i] === "}") {
      i++;
      break;
    }

    let keyName;
    if (typeBody[i] === '"' || typeBody[i] === "'") {
      const q = typeBody[i++];
      const start = i;
      while (i < len && typeBody[i] !== q) i++;
      keyName = typeBody.slice(start, i);
      i++;
    } else {
      const start = i;
      while (i < len && /[a-zA-Z0-9_$]/.test(typeBody[i])) i++;
      keyName = typeBody.slice(start, i);
    }

    skipWs();
    if (typeBody[i] !== ":") {
      i++;
      continue;
    }
    i++;
    skipWs();

    const fullKey = prefix ? `${prefix}.${keyName}` : keyName;

    if (typeBody.slice(i, i + 6) === "Record") {
      recordWildcards.push(fullKey);
      while (i < len && typeBody[i] !== ";" && typeBody[i] !== ",") {
        if (typeBody[i] === "{") {
          i++;
          let d = 1;
          while (d) {
            if (typeBody[i] === "{") d++;
            if (typeBody[i] === "}") d--;
            i++;
          }
        } else i++;
      }
      if (typeBody[i] === ";") i++;
    } else if (typeBody[i] === "{") {
      const subStart = i;
      let d = 0;
      do {
        if (typeBody[i] === "{") d++;
        if (typeBody[i] === "}") d--;
        i++;
      } while (d > 0);
      const subBody = typeBody.slice(subStart, i);
      const sub = extractTypeKeys(subBody, fullKey);
      keys.push(...sub.keys);
      recordWildcards.push(...sub.recordWildcards);
    } else {
      keys.push(fullKey);
      while (i < len && typeBody[i] !== ";" && typeBody[i] !== "," && typeBody[i] !== "}") i++;
      if (typeBody[i] === ";") i++;
    }

    skipWs();
    if (typeBody[i] === "," || typeBody[i] === ";") i++;
  }

  return { keys, recordWildcards };
}

function extractRuntimeObjectKeys(content, startIdx) {
  const keys = [];
  let i = startIdx;
  if (content[i] !== "{") return keys;
  i++;
  let depth = 1;
  const stack = [""];

  function skipWsLocal() {
    while (i < content.length && /\s/.test(content[i])) i++;
  }

  function readKey() {
    skipWsLocal();
    if (content[i] === "}") return null;
    let key;
    if (content[i] === '"' || content[i] === "'") {
      const q = content[i++];
      const s = i;
      while (content[i] !== q) i++;
      key = content.slice(s, i);
      i++;
    } else {
      const s = i;
      while (/[a-zA-Z0-9_$]/.test(content[i])) i++;
      key = content.slice(s, i);
    }
    return key;
  }

  while (depth > 0 && i < content.length) {
    skipWsLocal();
    if (content[i] === "}") {
      depth--;
      stack.pop();
      i++;
      continue;
    }

    const key = readKey();
    if (!key) {
      i++;
      continue;
    }
    skipWsLocal();
    if (content[i] !== ":") continue;
    i++;
    skipWsLocal();
    const full = stack[stack.length - 1] ? `${stack[stack.length - 1]}.${key}` : key;

    if (content[i] === "{") {
      stack.push(full);
      depth++;
      i++;
    } else {
      keys.push(full);
      while (i < content.length) {
        const c = content[i];
        if (c === '"' || c === "'" || c === "`") {
          const q = c;
          i++;
          while (i < content.length) {
            if (content[i] === "\\") {
              i += 2;
              continue;
            }
            if (content[i] === q) {
              i++;
              break;
            }
            i++;
          }
        } else if (c === "," && depth === 1) {
          i++;
          break;
        } else if (c === "}" && depth === 1) {
          break;
        } else i++;
      }
    }

    skipWsLocal();
    if (content[i] === ",") i++;
  }

  return keys;
}

const nsMap = {
  "orders-copy": "orders",
  "reviews-copy": "reviews",
  "dashboard-copy": "dashboard",
  "public-menu-copy": "publicMenu",
  "menu-copy": "menu",
  "business-copy": "business",
  "ads-copy": "ads",
  "pos-copy": "pos",
  "notifications-copy": "notifications",
  "customers-copy": "customers",
  "reservations-copy": "reservations",
  "tables-copy": "tables",
  "billing-copy": "billing",
  "admin-copy": "admin",
  "appearance-copy": "appearance",
  "qr-copy": "qr",
  "insights-copy": "insights",
};

function extractBracedBlock(content, openBraceIdx) {
  if (content[openBraceIdx] !== "{") return null;
  let depth = 0;
  let i = openBraceIdx;
  while (i < content.length) {
    const c = content[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return content.slice(openBraceIdx, i + 1);
    }
    i++;
  }
  return null;
}

function parseCopyFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const base = path.basename(filePath);
  const typeHead = content.match(/export type (\w+)\s*=\s*\{/);
  if (!typeHead) return null;
  const typeName = typeHead[1];
  const typeBody = extractBracedBlock(content, typeHead.index + typeHead[0].length - 1);
  if (!typeBody) return null;
  const { keys, recordWildcards } = extractTypeKeys(typeBody);

  function extractObjKeys(varName) {
    const re = new RegExp(`export const ${varName}\\s*:\\s*\\w+\\s*=\\s*\\{`);
    const m = content.match(re);
    if (!m) return null;
    const start = content.indexOf("{", m.index + m[0].length - 1);
    return extractRuntimeObjectKeys(content, start);
  }

  const enVar = content.match(/export const (\w+En):/)?.[1];
  const arVar = content.match(/export const (\w+Ar):/)?.[1];
  const stem = base.replace(".ts", "");

  return {
    file: filePath,
    typeName,
    keys,
    recordWildcards,
    enKeys: enVar ? extractObjKeys(enVar) : null,
    arKeys: arVar ? extractObjKeys(arVar) : null,
    dictNs: nsMap[stem] ?? null,
    copyVarPrefix: enVar?.replace(/En$/, "") ?? null,
  };
}

const srcFiles = walk(SRC_DIR, (p) => /\.(tsx?|mdx)$/.test(p) && !p.includes(`${path.sep}lib${path.sep}i18n${path.sep}`));

const srcParts = srcFiles.map((f) => ({ f, c: fs.readFileSync(f, "utf8") }));

const copyFiles = fs.readdirSync(I18N_DIR).filter((f) => f.endsWith("-copy.ts"));
const results = { unused: [], enArMismatch: [], duplicates: [] };

const copyFileData = copyFiles.map((f) => parseCopyFile(path.join(I18N_DIR, f))).filter(Boolean);

function isLeafUnderRecord(key, recordWildcards) {
  for (const rw of recordWildcards) {
    if (key.startsWith(`${rw}.`)) return true;
  }
  return false;
}

function isUsed(key, leaf, parts, dictNs, copyVarPrefix, recordWildcards) {
  if (recordWildcards.includes(key)) return true;
  if (isLeafUnderRecord(key, recordWildcards)) return true;

  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fullPath = parts.map(escape).join("\\.");
  const patterns = [];

  // Prefer qualified paths (reduce false positives on short leaf names)
  if (parts.length > 1) {
    patterns.push(new RegExp(`\\.${fullPath}\\b`));
    if (dictNs) {
      patterns.push(new RegExp(`\\.${escape(dictNs)}\\.${fullPath}\\b`));
      patterns.push(new RegExp(`dictionary\\.${escape(dictNs)}\\.${fullPath}\\b`));
      patterns.push(new RegExp(`dict\\.${escape(dictNs)}\\.${fullPath}\\b`));
    }
  } else if (dictNs) {
    patterns.push(new RegExp(`\\.${escape(dictNs)}\\.${escape(leaf)}\\b`));
    patterns.push(new RegExp(`dictionary\\.${escape(dictNs)}\\.${escape(leaf)}\\b`));
    patterns.push(new RegExp(`dict\\.${escape(dictNs)}\\.${escape(leaf)}\\b`));
    patterns.push(new RegExp(`getDictionary\\([^)]*\\)\\.${escape(dictNs)}\\.${escape(leaf)}\\b`));
  }

  if (copyVarPrefix) {
    patterns.push(new RegExp(`${escape(copyVarPrefix)}\\.${fullPath}\\b`));
    patterns.push(new RegExp(`${escape(copyVarPrefix)}En\\.${fullPath}\\b`));
  }

  patterns.push(new RegExp(`\\['${escape(leaf)}'\\]`));
  patterns.push(new RegExp(`\\["${escape(leaf)}"\\]`));
  patterns.push(new RegExp(`keyof\\s+\\w+Copy[^\\n]*\\b${escape(leaf)}\\b`));

  // Dynamic copy[someKey] — keyof literals appear as quoted strings
  patterns.push(new RegExp(`["']${escape(leaf)}["']`));
  if (parts.length > 1) {
    patterns.push(new RegExp(`["']${escape(parts.join("."))}["']`));
    const parent = parts[0];
    patterns.push(new RegExp(`\\.${escape(parent)}\\[`));
    patterns.push(new RegExp(`\\.${escape(parent)}\\}`));
    patterns.push(new RegExp(`\\.${escape(parent)}\\)`));
    patterns.push(new RegExp(`\\.${escape(parent)},`));
  }

  // copy / dictionary prop access when path is unique enough
  if (leaf.length >= 5 || parts.length > 1) {
    patterns.push(new RegExp(`\\.${escape(leaf)}\\b`));
  }

  for (const { c } of srcParts) {
    for (const pat of patterns) {
      if (pat.test(c)) return { used: true };
    }
  }

  return { used: false };
}

for (const data of copyFileData) {
  const { file, keys, recordWildcards, enKeys, arKeys, dictNs, copyVarPrefix } = data;

  if (enKeys && arKeys) {
    const enSet = new Set(enKeys);
    const arSet = new Set(arKeys);
    for (const k of enSet) {
      if (!arSet.has(k)) results.enArMismatch.push({ file, key: k, side: "EN only" });
    }
    for (const k of arSet) {
      if (!enSet.has(k)) results.enArMismatch.push({ file, key: k, side: "AR only" });
    }
  }

  for (const key of keys) {
    const parts = key.split(".");
    const leaf = parts[parts.length - 1];
    const { used } = isUsed(key, leaf, parts, dictNs, copyVarPrefix, recordWildcards);
    if (!used) results.unused.push({ file, key });
  }
}

// dictionaries.ts inline keys
const dictPath = path.join(I18N_DIR, "dictionaries.ts");
const dictContent = fs.readFileSync(dictPath, "utf8");
const dictTypeHead = dictContent.match(/export type Dictionary = \{/);
const dictTypeBody = dictTypeHead
  ? extractBracedBlock(dictContent, dictTypeHead.index + dictTypeHead[0].length - 1)
  : null;
const topCopyRefs = new Set([
  "dashboard",
  "admin",
  "business",
  "menu",
  "publicMenu",
  "appearance",
  "qr",
  "billing",
  "insights",
  "orders",
  "pos",
  "tables",
  "reservations",
  "notifications",
  "customers",
  "ads",
  "reviews",
]);

if (dictTypeBody) {
  const { keys: dictKeys, recordWildcards: dictRecords } = extractTypeKeys(dictTypeBody);
  for (const key of dictKeys) {
    const root = key.split(".")[0];
    if (topCopyRefs.has(root)) continue;
    if (key.startsWith("messages")) continue;
    if (dictRecords.some((rw) => key === rw || key.startsWith(`${rw}.`))) continue;

    const parts = key.split(".");
    const leaf = parts[parts.length - 1];
    const escaped = parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\.");
    const patterns = [
      new RegExp(`\\.${escaped}\\b`),
      new RegExp(`dictionary\\.${escaped}\\b`),
      new RegExp(`dict\\.${escaped}\\b`),
    ];

    let found = false;
    for (const { c } of srcParts) {
      for (const pat of patterns) {
        if (pat.test(c)) {
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found && leaf.length >= 4) {
      results.unused.push({ file: dictPath, key });
    }
  }
}

// Near-duplicate EN strings (cross-file)
const enStrings = new Map();
for (const data of copyFileData) {
  const content = fs.readFileSync(data.file, "utf8");
  const enVar = content.match(/export const (\w+En):/)?.[1];
  if (!enVar) continue;
  const m = content.match(new RegExp(`export const ${enVar}[\\s\\S]*?=\\s*\\{`));
  if (!m) continue;
  const start = content.indexOf("{", m.index);
  const enBlock = content.slice(start, start + 80000);
  const re = /^\s*(\w+):\s*"((?:\\.|[^"\\])*)"/gm;
  let match;
  while ((match = re.exec(enBlock)) !== null) {
    const val = match[2].replace(/\\n/g, "\n");
    if (val.length < 5) continue;
    const norm = val.trim().toLowerCase();
    if (!enStrings.has(norm)) enStrings.set(norm, []);
    enStrings.get(norm).push({ file: data.file, key: match[1], value: val });
  }
}

const shareCandidates = [];
for (const [norm, entries] of enStrings) {
  if (entries.length < 2) continue;
  const files = new Set(entries.map((e) => e.file));
  if (files.size < 2) continue;
  const locations = [...new Set(entries.map((e) => `${path.basename(e.file)} → ${e.key}`))];
  if (locations.length >= 2 && norm.length >= 10) {
    shareCandidates.push({ en: entries[0].value, locations });
  }
}

const outPath = path.join(process.cwd(), "scripts/i18n-analysis-output.json");
fs.writeFileSync(outPath, JSON.stringify(
    {
      unusedCount: results.unused.length,
      unused: results.unused,
      enArMismatchCount: results.enArMismatch.length,
      enArMismatch: results.enArMismatch,
      shareCandidateCount: shareCandidates.length,
      shareCandidates: shareCandidates.sort((a, b) => a.en.localeCompare(b.en)).slice(0, 50),
      analyzed: copyFileData.map((d) => ({
        file: path.basename(d.file),
        keys: d.keys.length,
        records: d.recordWildcards,
      })),
    },
    null,
    2,
  ));
console.log(`Wrote ${outPath} (unused=${results.unused.length})`);