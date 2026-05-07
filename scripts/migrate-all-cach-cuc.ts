#!/usr/bin/env -S npx tsx
/**
 * Unified runner cho toàn bộ Sprint 3 migrations.
 *
 * Sequence:
 *   1) Verify M056 schema tồn tại trong Supabase (table tuvi_cach_cuc + tuvi_stars).
 *      Nếu chưa → print SQL và exit với hướng dẫn paste vào Supabase SQL editor.
 *   2) Apply M057 (Sát tinh rework + Thiên Không) — chạy LIVE upsert.
 *   3) Apply M058, M061-M070 (~280 cách cục) — mỗi script chạy với flag phù hợp.
 *   4) Final verify: count rows per category trong tuvi_cach_cuc.
 *
 * Usage:
 *   npx tsx scripts/migrate-all-cach-cuc.ts                # plan-only (default — print sequence, không apply)
 *   npx tsx scripts/migrate-all-cach-cuc.ts --apply        # apply mọi migration live
 *   npx tsx scripts/migrate-all-cach-cuc.ts --verify-only  # chỉ verify state hiện tại
 *
 * Note: dry-run cho từng migration đã chạy + validate xong tại lúc commit (mỗi migration
 * có flag riêng `--dry-run`). Runner này chỉ orchestrate sequence — không lặp lại dry-run.
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve, dirname, basename } from "path";
import { spawn } from "child_process";

const __dirname = dirname(new URL(import.meta.url).pathname);

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const argv = process.argv.slice(2);
const APPLY = argv.includes("--apply") || argv.includes("--live");
const VERIFY_ONLY = argv.includes("--verify-only");

interface MigrationStep {
  id: string;             // e.g. "M058"
  file: string;           // basename only — relative to scripts/
  label: string;          // human-readable
  liveMode:
    | "default-live"      // chạy script không flag = LIVE
    | "needs-live"        // cần --live
    | "needs-apply";      // cần --apply
}

const M056_SCHEMA_SCRIPT = "apply-migration-056-cach-cuc-schema.ts";
const M057_SCRIPT: MigrationStep = {
  id: "M057",
  file: "apply-migration-057-c3-sat-tinh-rework.ts",
  label: "Sát tinh brightness duality + Thiên Không",
  liveMode: "default-live",
};

const CACH_CUC_STEPS: MigrationStep[] = [
  { id: "M058", file: "apply-migration-058-cc1-cach-cuc-bo-doi-chinh-tinh.ts",
    label: "CC1 — 25 bộ tứ + đôi chính tinh", liveMode: "default-live" },
  { id: "M061", file: "apply-migration-061-cc2-cach-cuc-sat-chinh-tai-loc.ts",
    label: "CC2 — 30 sát+chính + tài lộc", liveMode: "needs-live" },
  { id: "M062", file: "apply-migration-062-cc4-cach-cuc-vong-thai-tue.ts",
    label: "CC4 — 40 vòng Thái Tuế", liveMode: "default-live" },
  { id: "M063", file: "apply-migration-063-cc3-cach-cuc-dao-hoa.ts",
    label: "CC3 — 25 đào hoa", liveMode: "needs-apply" },
  { id: "M064", file: "apply-migration-064-cc5a-cach-cuc-vong-truong-sinh-pha-tai-tuan-triet.ts",
    label: "CC5a — 25 Trường Sinh pha + tài + Tuần Triệt", liveMode: "needs-apply" },
  { id: "M065", file: "apply-migration-065-cc6-cach-cuc-giap-tuan-triet.ts",
    label: "CC6 — 30 giáp + Tuần/Triệt + La Võng", liveMode: "default-live" },
  { id: "M066", file: "apply-migration-066-cc7a-cach-cuc-brightness-sang-truc.ts",
    label: "CC7a — 25 brightness sáng (trục)", liveMode: "default-live" },
  { id: "M067", file: "apply-migration-067-cc8a-cach-cuc-brightness-toi-nhat-nguyet-cu-co.ts",
    label: "CC8a — 25 brightness tối (Nhật/Nguyệt/Cự/Cơ/Vũ/Tham)", liveMode: "default-live" },
  { id: "M068", file: "apply-migration-068-cc5b-cach-cuc-vong-truong-sinh-chinh-tinh.ts",
    label: "CC5b — 30 Trường Sinh + chính tinh", liveMode: "default-live" },
  { id: "M069", file: "apply-migration-069-cc7b-cach-cuc-brightness-sang-sat-pha-to-hop.ts",
    label: "CC7b — 25 brightness sáng (sát phá tham + tổ hợp)", liveMode: "default-live" },
  { id: "M070", file: "apply-migration-070-cc8b-cach-cuc-brightness-toi-liem-pha-sat-to-hop.ts",
    label: "CC8b — 25 brightness tối (Liêm/Phá/Sát + tổ hợp)", liveMode: "default-live" },
];

function flagsFor(step: MigrationStep, live: boolean): string[] {
  if (!live) return ["--dry-run"];
  if (step.liveMode === "default-live") return [];
  if (step.liveMode === "needs-live") return ["--live"];
  if (step.liveMode === "needs-apply") return ["--apply"];
  return [];
}

function runScript(scriptPath: string, args: string[]): Promise<{ code: number; stdout: string }> {
  return new Promise((res) => {
    const child = spawn("npx", ["tsx", scriptPath, ...args], {
      cwd: resolve(__dirname, ".."),
      env: process.env,
    });
    let stdout = "";
    child.stdout.on("data", (d) => {
      const text = d.toString();
      stdout += text;
      process.stdout.write(text);
    });
    child.stderr.on("data", (d) => process.stderr.write(d));
    child.on("close", (code) => res({ code: code ?? 0, stdout }));
  });
}

function sb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createClient(url, key);
}

async function verifySchema(): Promise<boolean> {
  const c = sb();
  const { error } = await c.from("tuvi_cach_cuc").select("id").limit(1);
  if (error) {
    console.error(`✗ Schema verify failed: ${error.message}`);
    return false;
  }
  return true;
}

async function countByCategory(): Promise<Record<string, number>> {
  const c = sb();
  const { data, error } = await c.from("tuvi_cach_cuc").select("category");
  if (error) throw new Error(`count failed: ${error.message}`);
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const cat = (row as { category: string }).category;
    counts[cat] = (counts[cat] ?? 0) + 1;
  }
  return counts;
}

async function countSatTinh(): Promise<{ total: number; thienKhong: boolean }> {
  const c = sb();
  const SAT_NAMES = [
    "Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh",
    "Địa Không", "Địa Kiếp", "Thiên Không",
  ];
  const { data, error } = await c
    .from("tuvi_stars")
    .select("name")
    .in("name", SAT_NAMES);
  if (error) throw new Error(`sat tinh count failed: ${error.message}`);
  const names = new Set((data ?? []).map((r) => (r as { name: string }).name));
  return { total: names.size, thienKhong: names.has("Thiên Không") };
}

function header(text: string) {
  console.log("");
  console.log("═".repeat(72));
  console.log(text);
  console.log("═".repeat(72));
}

async function main() {
  header("Sprint 3 — Cách cục unified migration runner");
  console.log(`Mode: ${VERIFY_ONLY ? "VERIFY-ONLY" : APPLY ? "LIVE APPLY" : "PLAN-ONLY (preview, no execution)"}`);
  console.log("");

  // ─── Step 0: env check ───
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.error("✗ NEXT_PUBLIC_SUPABASE_URL chưa có trong .env.local");
    process.exit(1);
  }

  // ─── Step 1: schema check ───
  header("Step 1 / Schema check (M056)");
  const schemaOk = await verifySchema();
  if (!schemaOk) {
    console.log("");
    console.log("⚠  Table tuvi_cach_cuc CHƯA tồn tại — cần apply schema trước.");
    console.log("");
    console.log("Bước 1 (manual): chạy lệnh dưới để in SQL, paste vào Supabase SQL editor:");
    console.log(`  npx tsx scripts/${M056_SCHEMA_SCRIPT}`);
    console.log("");
    if (APPLY) {
      console.log("→ Sau khi paste xong, chạy lại:");
      console.log("  npx tsx scripts/migrate-all-cach-cuc.ts --apply");
      process.exit(1);
    }
    if (VERIFY_ONLY) process.exit(1);
  } else {
    console.log("✓ Schema tuvi_cach_cuc tồn tại + accessible.");
  }

  if (VERIFY_ONLY) {
    header("Verify-only mode — counting rows");
    const counts = await countByCategory();
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    console.log(`Tổng cách cục: ${total}`);
    Object.entries(counts).sort().forEach(([cat, n]) => {
      console.log(`  ${cat.padEnd(24)} ${n}`);
    });
    const sat = await countSatTinh();
    console.log("");
    console.log(`Sát/bại tinh: ${sat.total}/7 (Thiên Không: ${sat.thienKhong ? "✓" : "✗"})`);
    return;
  }

  // ─── Plan-only: preview sequence ───
  if (!APPLY) {
    header("Plan — sequence sẽ chạy khi --apply");
    console.log(`1. ${M057_SCRIPT.id}: ${M057_SCRIPT.label}`);
    console.log(`     → flags: ${flagsFor(M057_SCRIPT, true).join(" ") || "(default)"}`);
    CACH_CUC_STEPS.forEach((s, i) => {
      console.log(`${i + 2}. ${s.id}: ${s.label}`);
      console.log(`     → flags: ${flagsFor(s, true).join(" ") || "(default)"}`);
    });
    console.log("");
    console.log("Chạy live:");
    console.log("  npx tsx scripts/migrate-all-cach-cuc.ts --apply");
    return;
  }

  // ─── Step 2: M057 sát tinh rework ───
  header(`Step 2 / ${M057_SCRIPT.id} — ${M057_SCRIPT.label}`);
  const m057Flags = flagsFor(M057_SCRIPT, true);
  const m057Result = await runScript(`scripts/${M057_SCRIPT.file}`, m057Flags);
  if (m057Result.code !== 0) {
    console.error(`✗ ${M057_SCRIPT.id} failed with code ${m057Result.code}`);
    process.exit(1);
  }

  // ─── Step 3: cách cục migrations ───
  header(`Step 3 / Cách cục migrations (${CACH_CUC_STEPS.length} scripts)`);
  for (let i = 0; i < CACH_CUC_STEPS.length; i++) {
    const step = CACH_CUC_STEPS[i];
    console.log("");
    console.log(`── [${i + 1}/${CACH_CUC_STEPS.length}] ${step.id} ${step.label}`);
    const flags = flagsFor(step, true);
    const r = await runScript(`scripts/${step.file}`, flags);
    if (r.code !== 0) {
      console.error(`✗ ${step.id} failed with code ${r.code}`);
      console.error(`  Bạn có thể fix lỗi và chạy lại script này — UPSERT idempotent.`);
      process.exit(1);
    }
  }

  // ─── Step 4: final verify ───
  header("Step 4 / Final verify");
  const counts = await countByCategory();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`✓ Tổng cách cục: ${total}`);
  Object.entries(counts).sort().forEach(([cat, n]) => {
    console.log(`  ${cat.padEnd(24)} ${n}`);
  });
  const sat = await countSatTinh();
  console.log("");
  console.log(`✓ Sát/bại tinh: ${sat.total}/7 (Thiên Không: ${sat.thienKhong ? "✓" : "✗"})`);

  console.log("");
  console.log("═".repeat(72));
  console.log("DONE — pipeline ready. Khởi động dev:");
  console.log("  npm run dev");
  console.log("═".repeat(72));
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
