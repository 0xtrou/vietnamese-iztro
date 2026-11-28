#!/usr/bin/env node
/**
 * Chia / gộp content để nhiều người (agent) viết lại song song.
 *
 *   node scripts/content/work.mjs split <table> <groupBy|size:N>   → content/_work/<table>/<nn>.jsonl
 *   node scripts/content/work.mjs merge <table>                    → ghi đè content/<table>.jsonl (kiểm PK + khoá)
 *
 * groupBy: tên cột (vd source_palace) — mỗi giá trị một file. size:N — N dòng/file.
 */
import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const [cmd, table, by] = process.argv.slice(2);
const schema = JSON.parse(fs.readFileSync(path.join(REPO, "content/_schema.json"), "utf8"))[`tuvi_${table}`];
if (!schema) throw new Error(`Không có bảng ${table}`);
const src = path.join(REPO, `content/${table}.jsonl`);
const workDir = path.join(REPO, `content/_work/${table}`);
const read = (f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l, i) => {
  try { return JSON.parse(l); } catch (e) { throw new Error(`${f}:${i + 1} JSON lỗi: ${e.message}`); }
});
const pk = (r) => schema.primaryKey.map((k) => r[k]).join("|");

if (cmd === "split") {
  const rows = read(src);
  fs.mkdirSync(workDir, { recursive: true });
  const groups = new Map();
  if (by?.startsWith("size:")) {
    const n = Number(by.slice(5));
    rows.forEach((r, i) => { const k = String(Math.floor(i / n)).padStart(2, "0"); (groups.get(k) ?? groups.set(k, []).get(k)).push(r); });
  } else {
    for (const r of rows) { const k = String(r[by]); (groups.get(k) ?? groups.set(k, []).get(k)).push(r); }
  }
  let i = 0;
  for (const [k, rs] of groups) {
    const f = path.join(workDir, `${String(i++).padStart(2, "0")}.jsonl`);
    fs.writeFileSync(f, rs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.log(path.relative(REPO, f), k, rs.length);
  }
} else if (cmd === "merge") {
  const orig = read(src);
  const origByPk = new Map(orig.map((r) => [pk(r), r]));
  const merged = new Map();
  for (const f of fs.readdirSync(workDir).filter((f) => f.endsWith(".jsonl")).sort()) {
    for (const r of read(path.join(workDir, f))) {
      const k = pk(r);
      if (!origByPk.has(k)) throw new Error(`${f}: PK lạ ${k}`);
      if (merged.has(k)) throw new Error(`${f}: PK trùng ${k}`);
      const want = Object.keys(origByPk.get(k)).sort().join(",");
      if (Object.keys(r).sort().join(",") !== want) throw new Error(`${f}: khoá khác bản gốc tại ${k}`);
      merged.set(k, r);
    }
  }
  const missing = orig.filter((r) => !merged.has(pk(r))).length;
  if (missing) throw new Error(`Thiếu ${missing} dòng so với bản gốc`);
  fs.writeFileSync(src, orig.map((r) => JSON.stringify(merged.get(pk(r)))).join("\n") + "\n");
  console.log(`merged ${merged.size} dòng → content/${table}.jsonl`);
} else {
  console.error("usage: work.mjs split|merge <table> [groupBy|size:N]");
  process.exit(2);
}
