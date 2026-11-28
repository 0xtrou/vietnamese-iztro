import { PGlite } from "@electric-sql/pglite";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawnSync, spawn } from "node:child_process";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const DIR = path.dirname(new URL(import.meta.url).pathname);
const LOGDIR = process.env.LOGDIR || path.join(DIR, "logs");
// Scripts đọc .env.local để lấy Supabase URL/key — tạo file giả tạm thời (shim không dùng giá trị).
const ENV_LOCAL = path.join(REPO, ".env.local");
const createdEnv = !fs.existsSync(ENV_LOCAL);
if (createdEnv) fs.writeFileSync(ENV_LOCAL, "NEXT_PUBLIC_SUPABASE_URL=http://shim\nSUPABASE_SECRET_KEY=shim\nSUPABASE_SERVICE_ROLE_KEY=shim\n");
process.on("exit", () => { if (createdEnv) fs.rmSync(ENV_LOCAL, { force: true }); });
const db = new PGlite();
await db.exec(`
  create schema if not exists auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql as 'select null::uuid';
  create function uuid_generate_v4() returns uuid language sql as 'select gen_random_uuid()';
  do $$ begin create role service_role; exception when others then null; end $$;
  do $$ begin create role authenticated; exception when others then null; end $$;
  do $$ begin create role anon; exception when others then null; end $$;
`);

const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", async () => {
    const { sql, params } = JSON.parse(body);
    try {
      const r = await db.query(sql, params);
      res.end(JSON.stringify({ rows: r.rows }));
    } catch (e) {
      res.end(JSON.stringify({ rows: [], error: { message: e.message } }));
    }
  });
});
await new Promise((r) => server.listen(54329, "127.0.0.1", r));

function stripExt(sql) {
  return sql.replace(/create extension[^;]*;/gi, "");
}
const migDir = path.join(REPO, "supabase/migrations");
for (const f of fs.readdirSync(migDir).sort()) {
  try { await db.exec(stripExt(fs.readFileSync(path.join(migDir, f), "utf8"))); console.log("SQL ok", f); }
  catch (e) { console.log("SQL FAIL", f, e.message); }
}

function runScript(file, args) {
  return new Promise((resolve) => {
    const child = spawn("npx", ["tsx", "--require", path.join(DIR, "preload.cjs"), "--import", path.join(DIR, "loader.mjs"), path.join(REPO, "scripts", file), ...args], {
      cwd: REPO, env: { ...process.env, SEEDGEN_DIR: DIR }, stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => { console.log(`SCRIPT ${code === 0 ? "ok" : "FAIL(" + code + ")"} ${file}`); if (code !== 0) console.log(out.slice(-1500)); fs.writeFileSync(path.join(LOGDIR, file + ".log"), out); resolve(code); });
  });
}
async function execEmbeddedSql(file) {
  const src = fs.readFileSync(path.join(REPO, "scripts", file), "utf8");
  const m = /const SQL\s*=\s*`([\s\S]*?)`/.exec(src);
  try { await db.exec(m[1]); console.log("EMBEDDED SQL ok", file); } catch (e) { console.log("EMBEDDED SQL FAIL", file, e.message); }
}
fs.mkdirSync(path.join(LOGDIR), { recursive: true });

const steps = [
  ["apply-migration-039-drop-tuvi-layer.ts", []],
  ["apply-migration-040-brightness-7-to-5.ts", []],
  ["SQL", "apply-migration-041-phai-tracking-columns.ts"],
  ...["042-c1-chinh-tinh","043-c2-cat-phu-tinh","044-c3-sat-hung-tinh","045-c4-phu-tinh-dac-biet","046-c5a-vong-truong-sinh","047-c5b-vong-tuong-bac-si","048-c5c-sao-le","049-c6-phi-hoa-flows","050-c6a-phi-hoa-loc-emit","051-c6b-phi-hoa-loc-receive","052-c6c-phi-hoa-quyen","053-c6d-phi-hoa-khoa","054-c6e-phi-hoa-ky-emit","055-c6f-phi-hoa-ky-receive"].map((n) => [`apply-migration-${n}-nam-phai.ts`, []]),
  ["SQL", "apply-migration-056-cach-cuc-schema.ts"],
  ["apply-migration-057-c3-sat-tinh-rework.ts", []],
  ["apply-migration-058-cc1-cach-cuc-bo-doi-chinh-tinh.ts", []],
  ["apply-migration-061-cc2-cach-cuc-sat-chinh-tai-loc.ts", ["--live"]],
  ["apply-migration-062-cc4-cach-cuc-vong-thai-tue.ts", []],
  ["apply-migration-063-cc3-cach-cuc-dao-hoa.ts", ["--apply"]],
  ["apply-migration-064-cc5a-cach-cuc-vong-truong-sinh-pha-tai-tuan-triet.ts", ["--apply"]],
  ["apply-migration-065-cc6-cach-cuc-giap-tuan-triet.ts", []],
  ["apply-migration-066-cc7a-cach-cuc-brightness-sang-truc.ts", []],
  ["apply-migration-067-cc8a-cach-cuc-brightness-toi-nhat-nguyet-cu-co.ts", []],
  ["apply-migration-068-cc5b-cach-cuc-vong-truong-sinh-chinh-tinh.ts", []],
  ["apply-migration-069-cc7b-cach-cuc-brightness-sang-sat-pha-to-hop.ts", []],
  ["apply-migration-070-cc8b-cach-cuc-brightness-toi-liem-pha-sat-to-hop.ts", []],
  ["seed-can-xuong-interpretations.ts", ["--apply", "--confirm-reviewed"]],
];
for (const [a, b] of steps) {
  if (a === "SQL") await execEmbeddedSql(b); else await runScript(a, b);
}

// Export knowledge tables
const tables = (await db.query(`select table_name from information_schema.tables where table_schema='public' and table_name like 'tuvi_%' order by 1`)).rows.map((r) => r.table_name);
const out = {};
for (const t of tables) {
  const cols = (await db.query(`select column_name, data_type, udt_name from information_schema.columns where table_schema='public' and table_name=$1 order by ordinal_position`, [t])).rows;
  const rows = (await db.query(`select * from "${t}"`)).rows;
  out[t] = { cols, rows };
  console.log("EXPORT", t, rows.length);
}
fs.writeFileSync(process.env.OUT || path.join(DIR, "knowledge.json"), JSON.stringify(out));
server.close();
await db.close();
