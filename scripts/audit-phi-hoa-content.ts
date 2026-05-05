#!/usr/bin/env -S npx tsx
/**
 * Audit content quality của phi hóa entries trong Supabase.
 *
 * Read-only — không modify. Quét cả 2 bảng:
 *   - tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning)
 *   - tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning)
 *
 * Flag rows nếu:
 *   1. meaning empty / null
 *   2. meaning < 200 ký tự (likely truncated/placeholder)
 *   3. thiếu markdown headline `**source palace ... target palace**`
 *   4. có marker placeholder: TODO / FIXME / (stub) / (chưa có)
 *
 * Usage: npx tsx scripts/audit-phi-hoa-content.ts
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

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

const PLACEHOLDER_MARKERS = ["TODO", "FIXME", "(stub)", "(chưa có)"];
const MIN_LEN = 200;
const CAP = 30;

interface Row {
  source_palace: string;
  target_palace: string;
  mutagen_key: string;
  meaning: string | null;
}

interface Issue {
  table: "emit" | "receive";
  source: string;
  target: string;
  mutagen: string;
  len: number;
  preview: string;
  reason: "empty" | "short" | "missing-headline" | "placeholder-marker";
  marker?: string;
}

function checkRow(table: "emit" | "receive", row: Row): Issue[] {
  const issues: Issue[] = [];
  const meaning = row.meaning ?? "";
  const len = meaning.length;
  const preview = meaning.slice(0, 100).replace(/\n/g, " ");
  const base = {
    table,
    source: row.source_palace,
    target: row.target_palace,
    mutagen: row.mutagen_key,
    len,
    preview,
  };

  if (!meaning || meaning.trim() === "") {
    issues.push({ ...base, reason: "empty" });
    return issues; // không check tiếp các điều kiện khác
  }

  if (len < MIN_LEN) {
    issues.push({ ...base, reason: "short" });
  }

  // Headline check: phải chứa **<...source palace name...>** hoặc **<...target...>**
  // Kỳ vọng pattern dạng: "**Mệnh phi Lộc → Tài Bạch** —"
  // Strict: bold segment phải chứa cả source và target palace name.
  const boldSegments = [...meaning.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
  const hasHeadline = boldSegments.some(
    (seg) => seg.includes(row.source_palace) && seg.includes(row.target_palace),
  );
  if (!hasHeadline) {
    issues.push({ ...base, reason: "missing-headline" });
  }

  for (const marker of PLACEHOLDER_MARKERS) {
    if (meaning.includes(marker)) {
      issues.push({ ...base, reason: "placeholder-marker", marker });
      break;
    }
  }

  return issues;
}

async function fetchAll(table: string): Promise<Row[]> {
  // Page through to be safe (>1000 default limit).
  const all: Row[] = [];
  const pageSize = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await sb
      .from(table)
      .select("source_palace, target_palace, mutagen_key, meaning")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...(data as Row[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return all;
}

function printGroup(label: string, issues: Issue[]) {
  if (issues.length === 0) {
    console.log(`\n── ${label}: 0 ✓`);
    return;
  }
  console.log(`\n── ${label}: ${issues.length} ${issues.length > CAP ? `(showing first ${CAP})` : ""}`);
  for (const it of issues.slice(0, CAP)) {
    const extra = it.marker ? ` marker="${it.marker}"` : "";
    console.log(
      `  [${it.table}] ${it.source} → ${it.target} (${it.mutagen}): len=${it.len}${extra}, "${it.preview}"`,
    );
  }
}

async function main() {
  console.log("Fetching tuvi_phi_hoa_emit + tuvi_phi_hoa_receive…");
  const [emitRows, receiveRows] = await Promise.all([
    fetchAll("tuvi_phi_hoa_emit"),
    fetchAll("tuvi_phi_hoa_receive"),
  ]);

  const total = emitRows.length + receiveRows.length;
  console.log(`\n══════ Scanned ══════`);
  console.log(`tuvi_phi_hoa_emit:    ${emitRows.length} rows`);
  console.log(`tuvi_phi_hoa_receive: ${receiveRows.length} rows`);
  console.log(`Total:                ${total} rows`);

  const allIssues: Issue[] = [];
  for (const r of emitRows) allIssues.push(...checkRow("emit", r));
  for (const r of receiveRows) allIssues.push(...checkRow("receive", r));

  const empty = allIssues.filter((i) => i.reason === "empty");
  const short = allIssues.filter((i) => i.reason === "short");
  const missingHeadline = allIssues.filter((i) => i.reason === "missing-headline");
  const placeholder = allIssues.filter((i) => i.reason === "placeholder-marker");

  console.log(`\n══════ Counts ══════`);
  console.log(`empty / null:        ${empty.length}`);
  console.log(`short (<${MIN_LEN}):       ${short.length}`);
  console.log(`missing-headline:    ${missingHeadline.length}`);
  console.log(`placeholder-marker:  ${placeholder.length}`);

  // Distinct rows affected (one row could trigger multiple reasons)
  const distinctKeys = new Set(allIssues.map((i) => `${i.table}|${i.source}|${i.target}|${i.mutagen}`));
  console.log(`distinct rows flagged: ${distinctKeys.size} / ${total}`);

  printGroup("EMPTY / NULL meaning", empty);
  printGroup(`SHORT meaning (<${MIN_LEN} chars)`, short);
  printGroup("MISSING headline (no **source ... target**)", missingHeadline);
  printGroup("PLACEHOLDER marker (TODO/FIXME/stub/chưa có)", placeholder);

  // Distribution of missing-headline by source palace
  if (missingHeadline.length > 0) {
    console.log(`\n══════ missing-headline by SOURCE palace ══════`);
    const bySrc: Record<string, number> = {};
    for (const it of missingHeadline) bySrc[it.source] = (bySrc[it.source] ?? 0) + 1;
    Object.entries(bySrc)
      .sort(([, a], [, b]) => b - a)
      .forEach(([s, n]) => console.log(`  ${s.padEnd(12)} ${n}`));
  }

  // Per-table breakdown for the most concerning categories
  console.log(`\n══════ Per-table breakdown ══════`);
  const tally = (rs: Issue[]) => ({
    emit: rs.filter((r) => r.table === "emit").length,
    receive: rs.filter((r) => r.table === "receive").length,
  });
  console.log("empty:              ", tally(empty));
  console.log("short:              ", tally(short));
  console.log("missing-headline:   ", tally(missingHeadline));
  console.log("placeholder-marker: ", tally(placeholder));

  console.log("\n──────────────────────────────────────────────");
  if (allIssues.length === 0) {
    console.log("✓ All meanings pass content quality checks");
  } else {
    console.log(`✗ ${distinctKeys.size} rows need review — consider re-seeding flagged combos`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
