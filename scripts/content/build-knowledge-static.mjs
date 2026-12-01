#!/usr/bin/env node
/**
 * content/*.jsonl → public/data/knowledge.<KNOWLEDGE_VERSION>.json
 *
 * Tệp tĩnh có CÙNG shape với GET /api/knowledge (KnowledgeDump): client tải thẳng từ kho asset của Cloudflare
 * (không chạy Worker, không tốn CPU SSR). Danh sách bảng/cột lấy từ src/lib/server/knowledge-specs.json — cùng
 * nguồn với loadKnowledgeDump() (D1). Quy tắc chuyển giá trị bám generate-seed.mjs (jsonl → SQL → D1 → parse):
 * text → chuỗi, integer/real → số, boolean → 0/1, json → giá trị JSON (null nếu thiếu), cột thiếu → null.
 * Tệp nằm trong .gitignore; chạy ở prebuild / predev / content:build.
 *
 *   node scripts/content/build-knowledge-static.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readKnowledgeVersion } from "./build-cach-cuc-static.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function coerce(type, v) {
  if (v === null || v === undefined) return null;
  switch (type) {
    case "json": return JSON.parse(JSON.stringify(v));
    case "integer": case "real": return Number(v);
    case "boolean": return v ? 1 : 0;
    default: return String(v);
  }
}

export function buildKnowledgeDump(repo = REPO) {
  const specs = JSON.parse(fs.readFileSync(path.join(repo, "src/lib/server/knowledge-specs.json"), "utf8"));
  const schema = JSON.parse(fs.readFileSync(path.join(repo, "content/_schema.json"), "utf8"));
  const dump = { version: readKnowledgeVersion(repo) };
  for (const { table, key, cols } of specs) {
    const types = Object.fromEntries(schema[table].columns.map((c) => [c.name, c.type]));
    const names = cols.split(",").map((c) => c.trim());
    const file = path.join(repo, "content", `${table.replace(/^tuvi_/, "")}.jsonl`);
    const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
    dump[key] = lines.map((l, i) => {
      let r;
      try { r = JSON.parse(l); } catch (e) { throw new Error(`${file}:${i + 1}: ${e.message}`); }
      return Object.fromEntries(names.map((n) => [n, coerce(types[n], r[n])]));
    });
  }
  return dump;
}

export function writeKnowledgeStatic(repo = REPO) {
  const dump = buildKnowledgeDump(repo);
  const dir = path.join(repo, "public/data");
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (/^knowledge\..+\.json$/.test(f)) fs.rmSync(path.join(dir, f));
  const out = path.join(dir, `knowledge.${dump.version}.json`);
  fs.writeFileSync(out, JSON.stringify(dump));
  return { out, version: dump.version, bytes: fs.statSync(out).size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = writeKnowledgeStatic();
  console.log(`knowledge static: ${path.relative(REPO, r.out)} · ${(r.bytes / 1024).toFixed(0)} KB`);
}
