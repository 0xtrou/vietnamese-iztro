#!/usr/bin/env -S npx tsx
/**
 * Migration 041 — add Việt phái tracking columns.
 *
 * Foundation cho Sprint 1+2 bulk rewrite (113 sao × Nam Phái rewrite per
 * voice-guide v1.2). Adds citation tracking để biết content nào do phái nào
 * author, từ source nào, lúc nào.
 *
 * Columns added (idempotent, ADD COLUMN IF NOT EXISTS):
 *
 *   tuvi_stars
 *     - phai_authority    text     DEFAULT 'thai_thu_lang'
 *     - viet_source       text     NULL
 *     - citation          jsonb    NULL
 *     - last_authored_at  timestamptz NULL
 *     - authored_by       text     NULL
 *
 *   tuvi_brightness
 *     - phai_authority    text     DEFAULT 'thai_thu_lang'
 *     - viet_source       text     NULL
 *
 *   tuvi_palaces
 *     - phai_authority    text     DEFAULT 'thai_thu_lang'
 *     - viet_source       text     NULL
 *     - last_authored_at  timestamptz NULL
 *     - authored_by       text     NULL
 *
 *   tuvi_phi_hoa_emit
 *     - phai_authority    text     DEFAULT 'thai_thu_lang'
 *     - viet_source       text     NULL
 *     - last_authored_at  timestamptz NULL
 *     - authored_by       text     NULL
 *
 *   tuvi_phi_hoa_receive
 *     - phai_authority    text     DEFAULT 'thai_thu_lang'
 *     - viet_source       text     NULL
 *     - last_authored_at  timestamptz NULL
 *     - authored_by       text     NULL
 *
 * Existing rows: get default `phai_authority = 'thai_thu_lang'` (we'll re-author
 * per source as we rewrite). Other new columns stay NULL until first rewrite.
 *
 * NOT TOUCHED: no data migration, no FKs, no constraints, no type changes.
 *
 * IMPORTANT — this script does NOT execute the ALTER TABLE statements directly.
 * Supabase JS client cannot run raw DDL. Instead, the script:
 *   1. Prints the SQL block ready to paste into Supabase SQL editor.
 *   2. Optionally (with `--verify` after running SQL manually) checks that
 *      the new columns are present + reports row counts per table.
 *
 * Usage:
 *   npx tsx scripts/apply-migration-041-phai-tracking-columns.ts           # print SQL
 *   npx tsx scripts/apply-migration-041-phai-tracking-columns.ts --verify  # post-apply check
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

const SQL = `-- Migration 041 — add Việt phái tracking columns
-- Run this in Supabase SQL editor. All ADD COLUMN IF NOT EXISTS — safe to re-run.

ALTER TABLE tuvi_stars
  ADD COLUMN IF NOT EXISTS phai_authority   text DEFAULT 'thai_thu_lang',
  ADD COLUMN IF NOT EXISTS viet_source      text,
  ADD COLUMN IF NOT EXISTS citation         jsonb,
  ADD COLUMN IF NOT EXISTS last_authored_at timestamptz,
  ADD COLUMN IF NOT EXISTS authored_by      text;

ALTER TABLE tuvi_brightness
  ADD COLUMN IF NOT EXISTS phai_authority   text DEFAULT 'thai_thu_lang',
  ADD COLUMN IF NOT EXISTS viet_source      text;

ALTER TABLE tuvi_palaces
  ADD COLUMN IF NOT EXISTS phai_authority   text DEFAULT 'thai_thu_lang',
  ADD COLUMN IF NOT EXISTS viet_source      text,
  ADD COLUMN IF NOT EXISTS last_authored_at timestamptz,
  ADD COLUMN IF NOT EXISTS authored_by      text;

ALTER TABLE tuvi_phi_hoa_emit
  ADD COLUMN IF NOT EXISTS phai_authority   text DEFAULT 'thai_thu_lang',
  ADD COLUMN IF NOT EXISTS viet_source      text,
  ADD COLUMN IF NOT EXISTS last_authored_at timestamptz,
  ADD COLUMN IF NOT EXISTS authored_by      text;

ALTER TABLE tuvi_phi_hoa_receive
  ADD COLUMN IF NOT EXISTS phai_authority   text DEFAULT 'thai_thu_lang',
  ADD COLUMN IF NOT EXISTS viet_source      text,
  ADD COLUMN IF NOT EXISTS last_authored_at timestamptz,
  ADD COLUMN IF NOT EXISTS authored_by      text;
`;

interface ExpectedColumn {
  table: string;
  columns: string[];
}

const EXPECTED: ExpectedColumn[] = [
  {
    table: "tuvi_stars",
    columns: ["phai_authority", "viet_source", "citation", "last_authored_at", "authored_by"],
  },
  {
    table: "tuvi_brightness",
    columns: ["phai_authority", "viet_source"],
  },
  {
    table: "tuvi_palaces",
    columns: ["phai_authority", "viet_source", "last_authored_at", "authored_by"],
  },
  {
    table: "tuvi_phi_hoa_emit",
    columns: ["phai_authority", "viet_source", "last_authored_at", "authored_by"],
  },
  {
    table: "tuvi_phi_hoa_receive",
    columns: ["phai_authority", "viet_source", "last_authored_at", "authored_by"],
  },
];

function printSql() {
  console.log("─".repeat(72));
  console.log("Migration 041 — SQL to paste into Supabase SQL editor:");
  console.log("─".repeat(72));
  console.log();
  console.log(SQL);
  console.log("─".repeat(72));
  console.log("After running the SQL above, verify with:");
  console.log("  npx tsx scripts/apply-migration-041-phai-tracking-columns.ts --verify");
  console.log("─".repeat(72));
}

async function verify() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  let ok = true;
  for (const { table, columns } of EXPECTED) {
    const { data, error, count } = await sb
      .from(table)
      .select("*", { count: "exact" })
      .limit(1);

    console.log("─".repeat(72));
    console.log(`Table: ${table}  (rows=${count ?? "?"})`);

    if (error) {
      console.log(`  ✗ ERROR reading table: ${JSON.stringify(error)}`);
      ok = false;
      continue;
    }
    if (!data || data.length === 0) {
      console.log(`  (table empty — cannot verify columns from a sample row)`);
      continue;
    }
    const sampleKeys = new Set(Object.keys(data[0]));
    const missing = columns.filter((c) => !sampleKeys.has(c));
    if (missing.length === 0) {
      console.log(`  ✓ All ${columns.length} expected columns present: ${columns.join(", ")}`);
    } else {
      console.log(`  ✗ Missing columns: ${missing.join(", ")}`);
      console.log(`    Found: ${[...sampleKeys].join(", ")}`);
      ok = false;
    }

    // Sanity: phai_authority default applied to existing rows
    if (sampleKeys.has("phai_authority")) {
      const { count: defaultCount } = await sb
        .from(table)
        .select("phai_authority", { count: "exact", head: true })
        .eq("phai_authority", "thai_thu_lang");
      console.log(`  · phai_authority='thai_thu_lang' on ${defaultCount ?? 0}/${count ?? 0} rows`);
    }
  }

  console.log("─".repeat(72));
  if (ok) {
    console.log("✓ Migration 041 verified — all expected columns present.");
  } else {
    console.log("✗ Verification failed — see above. Re-run the SQL block.");
    process.exit(1);
  }
}

(async () => {
  if (VERIFY) {
    await verify();
  } else {
    printSql();
  }
})();
