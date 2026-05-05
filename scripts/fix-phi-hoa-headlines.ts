#!/usr/bin/env -S npx tsx
/**
 * Fix cosmetic: wrap headline trong `**...**` cho phi hóa rows.
 *
 * Pattern: `<headline> — <body>` → `**<headline>** — <body>`.
 * Skip rows đã có `**` ở đầu (đã được wrap).
 *
 * Run: npx tsx scripts/fix-phi-hoa-headlines.ts [--dry-run]
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const dryRun = process.argv.includes("--dry-run");

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

/**
 * Wrap headline: tìm ` — ` đầu tiên trên dòng đầu tiên, nếu phía trước
 * không có `**`, chèn `**...**` quanh phần đầu. Trả null nếu không cần.
 */
function fixHeadline(text: string): string | null {
  if (!text) return null;
  const firstNL = text.indexOf("\n");
  const firstLine = firstNL === -1 ? text : text.slice(0, firstNL);
  // Đã có ** ở đầu → skip
  if (firstLine.startsWith("**")) return null;
  // Tìm ` — ` (em-dash với khoảng trắng)
  const sep = firstLine.indexOf(" — ");
  if (sep === -1) return null;
  const headline = firstLine.slice(0, sep);
  const rest = firstLine.slice(sep);
  // Nếu headline có ** trong nó → skip cho an toàn
  if (headline.includes("**")) return null;
  const newFirstLine = `**${headline}**${rest}`;
  return firstNL === -1 ? newFirstLine : newFirstLine + text.slice(firstNL);
}

interface Row {
  source_palace: string;
  target_palace: string;
  mutagen_key: string;
  meaning: string;
}

async function processTable(name: "tuvi_phi_hoa_emit" | "tuvi_phi_hoa_receive") {
  console.log(`\n══════ ${name} ══════`);
  const { data, error } = await sb.from(name).select("source_palace, target_palace, mutagen_key, meaning");
  if (error) throw error;
  const rows = (data ?? []) as Row[];
  let fixed = 0, skipped = 0;
  for (const r of rows) {
    const newText = fixHeadline(r.meaning);
    if (!newText) {
      skipped++;
      continue;
    }
    if (dryRun) {
      fixed++;
      if (fixed <= 3) {
        console.log(`  [DRY] ${r.source_palace} → ${r.target_palace} (${r.mutagen_key})`);
        console.log(`    OLD: ${r.meaning.slice(0, 80)}...`);
        console.log(`    NEW: ${newText.slice(0, 80)}...`);
      }
      continue;
    }
    const { error: uErr } = await sb
      .from(name)
      .update({ meaning: newText })
      .eq("source_palace", r.source_palace)
      .eq("target_palace", r.target_palace)
      .eq("mutagen_key", r.mutagen_key);
    if (uErr) {
      console.log(`  ✗ ${r.source_palace} → ${r.target_palace} (${r.mutagen_key}): ${uErr.message}`);
      continue;
    }
    fixed++;
  }
  console.log(`  fixed: ${fixed}, skipped (đã đúng): ${skipped}, total: ${rows.length}`);
}

(async () => {
  if (dryRun) console.log("DRY RUN — no DB writes\n");
  await processTable("tuvi_phi_hoa_emit");
  await processTable("tuvi_phi_hoa_receive");
})();
