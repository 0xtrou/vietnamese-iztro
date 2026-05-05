#!/usr/bin/env -S npx tsx
/**
 * Audit phi hóa coverage trên Supabase.
 *
 * Mỗi cặp (source × target × mutagen) cần có entry trong cả `tuvi_phi_hoa_emit`
 * (góc nhìn source) và `tuvi_phi_hoa_receive` (góc nhìn target).
 * Tổng kỳ vọng: 12 × 12 × 4 = 576 rows mỗi bảng.
 *
 * Script:
 *   1. So với iztro vi-VN palace names — flag mismatch (ví dụ Tử Tức vs Tử Nữ).
 *   2. Liệt kê các cặp thiếu trong emit / receive.
 *   3. Tìm orphan rows (palace không có trong tuvi_palaces).
 *
 * Cần env: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY (đọc từ .env.local).
 *
 * Usage: npm run audit:phi-hoa  (sau khi thêm script vào package.json)
 *        hoặc: npx tsx scripts/audit-phi-hoa.ts
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = resolve(__dirname, "..", ".env.local");
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split("\n")) {
    const m = /^([A-Z_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY!;
if (!SUPABASE_URL || !SECRET_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SECRET_KEY, { auth: { persistSession: false } });

// iztro vi-VN palace names (truth source — phải trùng với cái app render)
const IZTRO_PALACES = [
  "Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc",
  "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ",
];
const MUTAGENS = ["loc", "quyen", "khoa", "ki"] as const;

interface EmitRow { source_palace: string; target_palace: string; mutagen_key: string; }
interface ReceiveRow { target_palace: string; source_palace: string; mutagen_key: string; }
interface PalaceRow { name: string; }

async function main() {
  // ── 1. Fetch palaces ─────────────────────────────────────────────────────
  const { data: palaces, error: pErr } = await sb
    .from("tuvi_palaces")
    .select("name")
    .order("name");
  if (pErr) throw pErr;
  const dbPalaces = (palaces as PalaceRow[]).map((p) => p.name).sort();

  console.log("\n══════ 1. Palace name consistency ══════");
  const izSet = new Set(IZTRO_PALACES);
  const dbSet = new Set(dbPalaces);
  const inDbNotIz = dbPalaces.filter((p) => !izSet.has(p));
  const inIzNotDb = IZTRO_PALACES.filter((p) => !dbSet.has(p));

  if (inDbNotIz.length === 0 && inIzNotDb.length === 0) {
    console.log("✓ tuvi_palaces khớp với iztro vi-VN (12 cung)");
  } else {
    if (inDbNotIz.length > 0) {
      console.log("✗ Trong DB nhưng KHÔNG có trong iztro:", inDbNotIz);
    }
    if (inIzNotDb.length > 0) {
      console.log("✗ iztro có nhưng DB KHÔNG có:", inIzNotDb);
      console.log("  → Hệ quả: lookup cho cung này luôn miss (UI hiện trống)");
    }
  }

  // ── 2. Fetch emit + receive ──────────────────────────────────────────────
  const { data: emit, error: eErr } = await sb
    .from("tuvi_phi_hoa_emit")
    .select("source_palace, target_palace, mutagen_key");
  if (eErr) throw eErr;
  const { data: receive, error: rErr } = await sb
    .from("tuvi_phi_hoa_receive")
    .select("target_palace, source_palace, mutagen_key");
  if (rErr) throw rErr;
  const emitRows = emit as EmitRow[];
  const receiveRows = receive as ReceiveRow[];

  // ── 3. Coverage check (dùng iztro names làm baseline) ────────────────────
  const expected = 12 * 12 * 4; // 576
  console.log(`\n══════ 2. Coverage (dùng iztro names: ${IZTRO_PALACES.length} cung) ══════`);
  console.log(`Kỳ vọng mỗi bảng: ${expected} rows`);
  console.log(`tuvi_phi_hoa_emit:    ${emitRows.length} rows  ${emitRows.length === expected ? "✓" : "✗"}`);
  console.log(`tuvi_phi_hoa_receive: ${receiveRows.length} rows ${receiveRows.length === expected ? "✓" : "✗"}`);

  // Build sets
  const emitSet = new Set(emitRows.map((r) => `${r.source_palace}|${r.target_palace}|${r.mutagen_key}`));
  const receiveSet = new Set(receiveRows.map((r) => `${r.target_palace}|${r.source_palace}|${r.mutagen_key}`));

  // ── 4. Missing combos (theo iztro names) ─────────────────────────────────
  const missingEmit: string[] = [];
  const missingReceive: string[] = [];
  for (const src of IZTRO_PALACES) {
    for (const tgt of IZTRO_PALACES) {
      for (const m of MUTAGENS) {
        if (!emitSet.has(`${src}|${tgt}|${m}`)) missingEmit.push(`${src} → ${tgt} (${m})`);
        if (!receiveSet.has(`${tgt}|${src}|${m}`)) missingReceive.push(`${tgt} ← ${src} (${m})`);
      }
    }
  }

  console.log(`\n══════ 3. Missing rows (so với iztro baseline) ══════`);
  if (missingEmit.length === 0) {
    console.log("✓ emit: đầy đủ");
  } else {
    console.log(`✗ emit thiếu ${missingEmit.length} cặp:`);
    summarizeBySource(missingEmit);
  }
  if (missingReceive.length === 0) {
    console.log("✓ receive: đầy đủ");
  } else {
    console.log(`✗ receive thiếu ${missingReceive.length} cặp:`);
    summarizeBySource(missingReceive);
  }

  // ── 5. Orphan rows (palace name không có trong iztro) ────────────────────
  const orphanEmit = emitRows.filter(
    (r) => !izSet.has(r.source_palace) || !izSet.has(r.target_palace),
  );
  const orphanReceive = receiveRows.filter(
    (r) => !izSet.has(r.target_palace) || !izSet.has(r.source_palace),
  );
  console.log(`\n══════ 4. Orphan rows (DB có nhưng iztro không gọi tên) ══════`);
  console.log(`emit orphans:    ${orphanEmit.length}`);
  console.log(`receive orphans: ${orphanReceive.length}`);
  if (orphanEmit.length > 0) {
    const names = new Set<string>();
    orphanEmit.forEach((r) => {
      if (!izSet.has(r.source_palace)) names.add(r.source_palace);
      if (!izSet.has(r.target_palace)) names.add(r.target_palace);
    });
    console.log("  unique names lạ:", [...names]);
  }

  // ── 6. Quick spot-check: target=Mệnh, source=Tử Nữ, mutagen=ki ───────────
  console.log(`\n══════ 5. Spot check user-reported case ══════`);
  const testKeys: Array<[string, string, string]> = [
    ["Mệnh", "Tử Nữ", "ki"],
    ["Mệnh", "Tử Tức", "ki"],
  ];
  for (const [tgt, src, m] of testKeys) {
    const exists = receiveSet.has(`${tgt}|${src}|${m}`);
    console.log(`  receive[${tgt} ← ${src} | ${m}]: ${exists ? "✓ FOUND" : "✗ MISSING"}`);
  }

  console.log("\n──────────────────────────────────────────────");
  if (
    missingEmit.length === 0 &&
    missingReceive.length === 0 &&
    orphanEmit.length === 0 &&
    orphanReceive.length === 0 &&
    inIzNotDb.length === 0 &&
    inDbNotIz.length === 0
  ) {
    console.log("✓ All clean");
  } else {
    console.log("✗ Có gap — xem chi tiết phía trên");
  }
}

function summarizeBySource(items: string[]) {
  const bySource: Record<string, number> = {};
  items.forEach((s) => {
    const src = s.split(/[→←]/)[0].trim();
    bySource[src] = (bySource[src] ?? 0) + 1;
  });
  Object.entries(bySource)
    .sort(([, a], [, b]) => b - a)
    .forEach(([src, n]) => console.log(`  ${src.padEnd(12)} thiếu ${n}`));
  // Hiển thị 10 mẫu đầu
  console.log("  Mẫu (10 đầu):");
  items.slice(0, 10).forEach((s) => console.log(`    - ${s}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
