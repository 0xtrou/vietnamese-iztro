#!/usr/bin/env node
/**
 * content/cach_cuc.jsonl → public/data/cach-cuc.<KNOWLEDGE_VERSION>.json
 *
 * Tệp tĩnh cho phía client: trình duyệt tự khớp cách cục (src/components/cach-cuc/useCachCuc.ts) thay vì gọi Worker.
 * Chỉ giữ các trường engine + UI dùng (CACH_CUC_STATIC_FIELDS trong src/lib/cach-cuc-types.ts). Chạy tự động ở
 * prebuild / predev / content:build; tệp nằm trong .gitignore (sinh lại từ content/).
 *
 *   node scripts/content/build-cach-cuc-static.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const FIELDS = [
  "name", "vi_label", "category", "required_stars", "brightness_conditions", "excluded_stars", "position_type",
  "branch_constraints", "description", "light_side", "shadow_side", "outcome_summary", "tier", "cach_type", "ly_do_loai",
];

export function readKnowledgeVersion(repo = REPO) {
  const src = fs.readFileSync(path.join(repo, "src/lib/server/knowledge-db.ts"), "utf8");
  const m = /export const KNOWLEDGE_VERSION\s*=\s*"([^"]+)"/.exec(src);
  if (!m) throw new Error("Không đọc được KNOWLEDGE_VERSION trong src/lib/server/knowledge-db.ts");
  return m[1];
}

export function buildCachCucRows(repo = REPO) {
  const file = path.join(repo, "content/cach_cuc.jsonl");
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l, i) => {
    let r;
    try { r = JSON.parse(l); } catch (e) { throw new Error(`${file}:${i + 1}: ${e.message}`); }
    return Object.fromEntries(FIELDS.map((f) => [f, r[f] ?? null]));
  });
}

export function writeCachCucStatic(repo = REPO) {
  const version = readKnowledgeVersion(repo);
  const dir = path.join(repo, "public/data");
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (/^cach-cuc\..+\.json$/.test(f)) fs.rmSync(path.join(dir, f));
  const rows = buildCachCucRows(repo);
  const out = path.join(dir, `cach-cuc.${version}.json`);
  fs.writeFileSync(out, JSON.stringify(rows));
  return { out, version, count: rows.length, bytes: fs.statSync(out).size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = writeCachCucStatic();
  console.log(`cach-cuc static: ${path.relative(REPO, r.out)} · ${r.count} luật · ${(r.bytes / 1024).toFixed(0)} KB`);
}
