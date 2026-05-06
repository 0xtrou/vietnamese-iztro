#!/usr/bin/env -S npx tsx
/**
 * Migration 039 — drop `tuvi` layer key from Supabase.
 *
 * Per voice-guide v1.1 (2026-05-06): the `tuvi` layer (Tử Vi cổ điển Hán-Việt)
 * has been merged into `truyenthong`. The 3 remaining layers are:
 *   - truyenthong (classical Hán-Việt voice — was previously split tuvi/truyenthong)
 *   - tamly       (psychology — behavioral observation anchored in star semantics)
 *   - tamlinh     (spiritual — Phật-Đạo light, soul-curriculum framing)
 *
 * Affected table: `tuvi_layer_frames`
 *   - 2 rows where layer_key = 'tuvi' (one for frame_key=nature, one for frame_key=lesson)
 *   - These rows were inserted by migration 038.
 *
 * Idempotency: re-running this script after a successful run is safe — it deletes
 * by predicate `layer_key = 'tuvi'`, so a second run finds 0 rows and exits clean.
 *
 * NOT TOUCHED:
 *   - Other layer rows (truyenthong / tamly / tamlinh) remain.
 *   - tuvi_frames, tuvi_stars, tuvi_palaces, etc. — these are domain tables; the
 *     `tuvi_` prefix is the project namespace, not the layer key.
 *
 * Usage: `npx tsx scripts/apply-migration-039-drop-tuvi-layer.ts`
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

(async () => {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  // 1. Inspect: count rows BEFORE
  const before = await sb
    .from("tuvi_layer_frames")
    .select("frame_key, layer_key, vi_label", { count: "exact" });
  if (before.error) {
    console.error("Failed to read tuvi_layer_frames:", JSON.stringify(before.error, null, 2));
    process.exit(1);
  }
  const allRowsBefore = before.data ?? [];
  const tuviRowsBefore = allRowsBefore.filter((r) => r.layer_key === "tuvi");

  console.log("─".repeat(60));
  console.log("BEFORE migration:");
  console.log(`  Total rows in tuvi_layer_frames: ${allRowsBefore.length}`);
  console.log(`  Rows with layer_key = 'tuvi':    ${tuviRowsBefore.length}`);
  if (tuviRowsBefore.length) {
    tuviRowsBefore.forEach((r) => {
      console.log(`    - frame_key=${r.frame_key}, vi_label="${r.vi_label}"`);
    });
  }
  console.log("─".repeat(60));

  if (tuviRowsBefore.length === 0) {
    console.log("✓ No 'tuvi' rows present — migration already applied (or never needed). Exiting.");
    process.exit(0);
  }

  // 2. Delete: rows where layer_key = 'tuvi'
  const del = await sb.from("tuvi_layer_frames").delete().eq("layer_key", "tuvi");
  if (del.error) {
    console.error("Delete failed:", JSON.stringify(del.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ Deleted rows where layer_key = 'tuvi'.`);

  // 3. Verify: count rows AFTER
  const after = await sb
    .from("tuvi_layer_frames")
    .select("frame_key, layer_key, vi_label", { count: "exact" });
  if (after.error) {
    console.error("Failed to verify after delete:", JSON.stringify(after.error, null, 2));
    process.exit(1);
  }
  const allRowsAfter = after.data ?? [];
  const tuviRowsAfter = allRowsAfter.filter((r) => r.layer_key === "tuvi");

  console.log("─".repeat(60));
  console.log("AFTER migration:");
  console.log(`  Total rows in tuvi_layer_frames: ${allRowsAfter.length}`);
  console.log(`  Rows with layer_key = 'tuvi':    ${tuviRowsAfter.length}  (must be 0)`);
  console.log("─".repeat(60));

  if (tuviRowsAfter.length !== 0) {
    console.error("✗ FAIL: 'tuvi' rows still present after delete. Check RLS / permissions.");
    process.exit(1);
  }

  const remainingLayers = Array.from(new Set(allRowsAfter.map((r) => r.layer_key))).sort();
  console.log(`✓ Remaining layer keys: ${remainingLayers.join(", ")}`);
  console.log(`✓ Expected: tamlinh, tamly, truyenthong`);
  console.log(`✓ Migration 039 complete (${tuviRowsBefore.length} rows removed).`);
})();
