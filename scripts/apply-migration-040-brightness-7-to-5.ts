#!/usr/bin/env -S npx tsx
/**
 * Migration 040 — consolidate brightness from 7 cấp → 5 cấp.
 *
 * Per voice-guide v1.2 decision (2026-05-06): brightness scale is normalized
 * from 7 levels down to 5 standard levels.
 *
 *   5 cấp chuẩn:  Miếu (M) > Vượng (V) > Đắc (Đ) > Bình (B) > Hãm (H)
 *
 *   Legacy → new mapping:
 *     • Lợi               → Đắc   (round up — gần thuận hơn trung tính)
 *     • Bất / Bất đắc     → Hãm   (round down — gần tối hơn trung tính)
 *     • Hạ / Hạ địa       → Hãm
 *     • Hạn               → Hãm
 *
 * Affected tables:
 *   1) `tuvi_brightness` — 7 rows currently. Delete legacy rows (`loi`, `han`, etc.)
 *      after merging any conflicting JSONB references in step 2.
 *   2) `tuvi_stars.brightness_notes` (JSONB) — if any star has TOP-LEVEL keys
 *      matching a legacy brightness label (Lợi/Bất/Bất đắc/Hạ/Hạ địa/Hạn), remap
 *      that key to the canonical 5-cấp label. If both legacy + new key co-exist,
 *      keep the new key value and drop the legacy key. NOTE: free-text inside the
 *      `note` field is treated as Sprint 1+ knowledge content and IS NOT rewritten.
 *
 * Idempotency: re-running is safe — script checks BEFORE state and exits cleanly
 * if `tuvi_brightness` already has only the 5 canonical rows AND no JSONB still
 * carries legacy top-level keys.
 *
 * Dry-run: pass `--dry-run` (or `-n`) to print prepared updates without applying.
 *
 * Usage:
 *   npx tsx scripts/apply-migration-040-brightness-7-to-5.ts            # apply
 *   npx tsx scripts/apply-migration-040-brightness-7-to-5.ts --dry-run  # preview
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const DRY_RUN = process.argv.slice(2).some((a) => a === "--dry-run" || a === "-n");

// Canonical 5-cấp keys/labels (lowercase ASCII slug → vi_label)
const CANONICAL_KEYS = ["mieu", "vuong", "dac", "binh", "ham"];
const CANONICAL_LABELS = new Set(["Miếu", "Vượng", "Đắc", "Bình", "Hãm"]);

// Legacy brightness keys/labels that must be removed or remapped.
// Map ANY legacy form → canonical Vietnamese label.
const LEGACY_LABEL_MAP: Record<string, string> = {
  // round up — Lợi → Đắc
  "Lợi": "Đắc",
  "L": "Đắc",
  "loi": "Đắc",
  // round down — anything weaker than Bình → Hãm
  "Bất": "Hãm",
  "Bất đắc": "Hãm",
  "Hạ": "Hãm",
  "Hạ địa": "Hãm",
  "Hạn": "Hãm",
  "han": "Hãm",
};

const LEGACY_TABLE_KEYS_TO_DROP = ["loi", "han"]; // matches `tuvi_brightness.key` slug column

(async () => {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  console.log("─".repeat(70));
  console.log(`Migration 040 — brightness 7 → 5 cấp${DRY_RUN ? "  [DRY-RUN]" : ""}`);
  console.log("─".repeat(70));

  // ── 1. Read tuvi_brightness BEFORE ─────────────────────────────────
  const before = await sb.from("tuvi_brightness").select("key, vi_label, energy_level");
  if (before.error) {
    console.error("Failed to read tuvi_brightness:", JSON.stringify(before.error, null, 2));
    process.exit(1);
  }
  const beforeRows = before.data ?? [];
  console.log("");
  console.log("BEFORE — tuvi_brightness rows:");
  console.log(`  count = ${beforeRows.length}`);
  for (const r of beforeRows) {
    console.log(`    key="${r.key}"  label="${r.vi_label}"  energy=${r.energy_level}`);
  }

  const beforeKeys = new Set(beforeRows.map((r) => r.key as string));
  const stillHasLegacyRows = LEGACY_TABLE_KEYS_TO_DROP.some((k) => beforeKeys.has(k));

  // ── 2. Read tuvi_stars.brightness_notes BEFORE ─────────────────────
  const stars = await sb.from("tuvi_stars").select("name, brightness_notes");
  if (stars.error) {
    console.error("Failed to read tuvi_stars:", JSON.stringify(stars.error, null, 2));
    process.exit(1);
  }
  const allStars = stars.data ?? [];

  type StarUpdate = {
    name: string;
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    touchedKeys: string[];
  };
  const starUpdates: StarUpdate[] = [];

  for (const row of allStars) {
    const notes = row.brightness_notes as Record<string, unknown> | null;
    if (!notes || typeof notes !== "object") continue;

    const oldKeys = Object.keys(notes);
    const legacyTopKeys = oldKeys.filter((k) => k in LEGACY_LABEL_MAP);
    if (legacyTopKeys.length === 0) continue;

    // Build the rewritten JSONB:
    //  - keep all canonical keys (and any non-brightness keys like "note") as-is
    //  - for each legacy top-level key, remap to canonical label
    //  - merge: if canonical already exists AND legacy also exists for same target,
    //    canonical wins; legacy dropped
    const next: Record<string, unknown> = {};
    // First copy non-legacy keys (preserves canonical + free "note")
    for (const k of oldKeys) {
      if (!(k in LEGACY_LABEL_MAP)) next[k] = notes[k];
    }
    // Then fold legacy keys → canonical (only if canonical absent)
    for (const k of legacyTopKeys) {
      const canonical = LEGACY_LABEL_MAP[k];
      if (next[canonical] === undefined) {
        next[canonical] = notes[k];
      }
      // else: canonical already wins; legacy dropped silently
    }

    starUpdates.push({
      name: row.name as string,
      before: notes,
      after: next,
      touchedKeys: legacyTopKeys,
    });
  }

  console.log("");
  console.log(`tuvi_stars rows scanned:        ${allStars.length}`);
  console.log(`tuvi_stars with legacy top-level keys: ${starUpdates.length}`);
  for (const u of starUpdates) {
    console.log(`  - ${u.name} :: drop=[${u.touchedKeys.join(", ")}]`);
    console.log(`      before keys: [${Object.keys(u.before).join(", ")}]`);
    console.log(`      after keys:  [${Object.keys(u.after).join(", ")}]`);
  }

  // ── 3. Idempotency early-exit ──────────────────────────────────────
  const isAlreadyMigrated =
    !stillHasLegacyRows &&
    starUpdates.length === 0 &&
    beforeRows.length === CANONICAL_KEYS.length &&
    CANONICAL_KEYS.every((k) => beforeKeys.has(k));

  if (isAlreadyMigrated) {
    console.log("");
    console.log("✓ Already migrated — tuvi_brightness has only the 5 canonical keys");
    console.log("  and no tuvi_stars JSONB has legacy top-level keys. Exiting cleanly.");
    process.exit(0);
  }

  if (DRY_RUN) {
    console.log("");
    console.log("─".repeat(70));
    console.log("DRY-RUN — no changes applied. Planned operations:");
    console.log(`  1) Update ${starUpdates.length} tuvi_stars rows (brightness_notes JSONB)`);
    const toDrop = LEGACY_TABLE_KEYS_TO_DROP.filter((k) => beforeKeys.has(k));
    console.log(`  2) Delete ${toDrop.length} tuvi_brightness rows: ${toDrop.join(", ") || "(none)"}`);
    console.log("─".repeat(70));
    process.exit(0);
  }

  // ── 4. Apply: update tuvi_stars.brightness_notes JSONB ─────────────
  for (const u of starUpdates) {
    const upd = await sb
      .from("tuvi_stars")
      .update({ brightness_notes: u.after })
      .eq("name", u.name);
    if (upd.error) {
      console.error(`✗ Failed to update star "${u.name}":`, JSON.stringify(upd.error, null, 2));
      process.exit(1);
    }
    console.log(`✓ updated tuvi_stars[${u.name}].brightness_notes`);
  }

  // ── 5. Apply: delete legacy tuvi_brightness rows ───────────────────
  const toDelete = LEGACY_TABLE_KEYS_TO_DROP.filter((k) => beforeKeys.has(k));
  if (toDelete.length > 0) {
    const del = await sb.from("tuvi_brightness").delete().in("key", toDelete);
    if (del.error) {
      console.error("✗ Delete failed:", JSON.stringify(del.error, null, 2));
      process.exit(1);
    }
    console.log(`✓ Deleted ${toDelete.length} legacy rows from tuvi_brightness: ${toDelete.join(", ")}`);
  } else {
    console.log("(no legacy rows to delete in tuvi_brightness)");
  }

  // ── 6. Verify AFTER ────────────────────────────────────────────────
  const after = await sb.from("tuvi_brightness").select("key, vi_label, energy_level");
  if (after.error) {
    console.error("Failed to verify tuvi_brightness:", JSON.stringify(after.error, null, 2));
    process.exit(1);
  }
  const afterRows = after.data ?? [];
  console.log("");
  console.log("AFTER — tuvi_brightness rows:");
  console.log(`  count = ${afterRows.length}  (expected 5)`);
  for (const r of afterRows) {
    const ok = CANONICAL_LABELS.has(r.vi_label as string) ? "✓" : "✗";
    console.log(`    ${ok} key="${r.key}"  label="${r.vi_label}"  energy=${r.energy_level}`);
  }

  if (afterRows.length !== 5) {
    console.error(`✗ FAIL: expected 5 rows in tuvi_brightness, got ${afterRows.length}`);
    process.exit(1);
  }
  for (const r of afterRows) {
    if (!CANONICAL_LABELS.has(r.vi_label as string)) {
      console.error(`✗ FAIL: unexpected label "${r.vi_label}" still present`);
      process.exit(1);
    }
  }

  console.log("");
  console.log("─".repeat(70));
  console.log(`✓ Migration 040 complete.`);
  console.log(`  - tuvi_brightness:  7 → 5 rows`);
  console.log(`  - tuvi_stars:       ${starUpdates.length} brightness_notes JSONB rewritten`);
  console.log("─".repeat(70));
})();
