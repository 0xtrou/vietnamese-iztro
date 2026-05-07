#!/usr/bin/env -S npx tsx
/**
 * Migration 056 — Schema cho `tuvi_cach_cuc` table.
 *
 * Cách cục là pattern combinations of stars × brightness × position.
 * Lookup-able by chart structure để LLM ref by name + meaning thay vì bịa.
 *
 * Categories (10):
 *   chinh_tinh_bo, chinh_tinh_doi, sat_chinh_tinh, dao_hoa,
 *   vong_thai_tue, vong_truong_sinh, phu_tinh_giap,
 *   la_vong_tuan_triet, tai_loc, brightness_mod
 *
 * Estimated records: ~250-350.
 *
 * Search vector: full-text (Vietnamese unaccented + accented).
 * GIN index on required_stars[] for array overlap queries.
 *
 * Idempotent: CREATE TABLE IF NOT EXISTS, CREATE INDEX IF NOT EXISTS.
 *
 * Usage:
 *   1) Paste SQL block (printed below) into Supabase SQL editor + run
 *   2) npx tsx scripts/apply-migration-056-cach-cuc-schema.ts --verify
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const VERIFY = process.argv.slice(2).some((a) => a === "--verify");

const SQL = `
-- Migration 056: tuvi_cach_cuc table

CREATE TABLE IF NOT EXISTS tuvi_cach_cuc (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  vi_label TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,

  -- Star matching
  required_stars TEXT[] NOT NULL,
  brightness_conditions JSONB,
  excluded_stars TEXT[],
  position_type TEXT NOT NULL,
  branch_constraints JSONB,
  modifiers JSONB,

  -- Content
  description TEXT NOT NULL,
  light_side TEXT,
  shadow_side TEXT,
  outcome_summary TEXT,
  archetype TEXT,

  -- Search vector (PostgreSQL FTS)
  search_vector TSVECTOR,

  -- Citation + tracking
  citation JSONB,
  phai_authority TEXT DEFAULT 'thai_thu_lang',
  viet_source TEXT,
  last_authored_at TIMESTAMPTZ,
  authored_by TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-update search_vector trigger
CREATE OR REPLACE FUNCTION tuvi_cach_cuc_update_search_vector() RETURNS trigger AS $$
BEGIN
  NEW.search_vector := to_tsvector('simple',
    COALESCE(NEW.name, '') || ' ' ||
    COALESCE(NEW.vi_label, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.light_side, '') || ' ' ||
    COALESCE(NEW.shadow_side, '') || ' ' ||
    array_to_string(COALESCE(NEW.required_stars, ARRAY[]::TEXT[]), ' ')
  );
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tuvi_cach_cuc_search ON tuvi_cach_cuc;
CREATE TRIGGER trg_tuvi_cach_cuc_search
  BEFORE INSERT OR UPDATE ON tuvi_cach_cuc
  FOR EACH ROW EXECUTE FUNCTION tuvi_cach_cuc_update_search_vector();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cc_stars ON tuvi_cach_cuc USING GIN (required_stars);
CREATE INDEX IF NOT EXISTS idx_cc_search ON tuvi_cach_cuc USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_cc_category ON tuvi_cach_cuc (category);
CREATE INDEX IF NOT EXISTS idx_cc_position ON tuvi_cach_cuc (position_type);
`.trim();

async function main() {
  if (!VERIFY) {
    console.log("─".repeat(72));
    console.log("Migration 056 — tuvi_cach_cuc schema");
    console.log("─".repeat(72));
    console.log();
    console.log("Paste vào Supabase SQL editor, run:");
    console.log();
    console.log(SQL);
    console.log();
    console.log("─".repeat(72));
    console.log("Sau khi run xong:");
    console.log("  npx tsx scripts/apply-migration-056-cach-cuc-schema.ts --verify");
    console.log("─".repeat(72));
    return;
  }

  // Verify
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const sb = createClient(url, key);

  const { data, error } = await sb.from("tuvi_cach_cuc").select("*").limit(1);
  if (error) {
    console.error("✗ Verification failed:", error.message);
    console.error("  Có thể table chưa tồn tại — paste SQL trên vào Supabase trước.");
    process.exit(1);
  }
  console.log("✓ Table tuvi_cach_cuc tồn tại + accessible.");
  console.log(`  Rows: ${data?.length ?? 0} (mới — chưa seed)`);
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
