#!/usr/bin/env -S npx tsx
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const args = new Set(process.argv.slice(2));
const VERIFY = args.has("--verify") || args.has("--verify-only");
const migrationPath = resolve(__dirname, "..", "supabase", "migrations", "039_can_xuong_interpretations.sql");
const SQL = readFileSync(migrationPath, "utf8").trim();

function loadEnvLocal() {
  try {
    const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return;
    console.warn(`[migration-039] Could not read .env.local: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function supabaseClient() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function verify() {
  const sb = supabaseClient();
  const table = await sb
    .from("tuvi_can_xuong_interpretations")
    .select("total_chi, table_version, approved_at", { count: "exact" })
    .limit(1);

  if (table.error) throw new Error(`Table verification failed: ${table.error.message}`);

  const view = await sb
    .from("tuvi_can_xuong_public")
    .select("total_chi", { count: "exact", head: true });

  if (view.error) throw new Error(`Projection view verification failed: ${view.error.message}`);

  console.log("✓ Migration 039 objects are accessible via service role.");
  console.log(`  tuvi_can_xuong_interpretations rows: ${table.count ?? 0}`);
  console.log(`  tuvi_can_xuong_public rows: ${view.count ?? 0}`);
}

async function main() {
  if (VERIFY) {
    await verify();
    return;
  }

  console.log("─".repeat(72));
  console.log("Migration 039 — tuvi_can_xuong_interpretations schema");
  console.log("─".repeat(72));
  console.log("Paste this SQL into Supabase SQL editor and run:");
  console.log();
  console.log(SQL);
  console.log();
  console.log("─".repeat(72));
  console.log("After applying the SQL:");
  console.log("  npx tsx scripts/apply-migration-039-can-xuong-interpretations.ts --verify");
  console.log("Then seed only after content approval:");
  console.log("  npx tsx scripts/seed-can-xuong-interpretations.ts --apply --confirm-reviewed");
  console.log("─".repeat(72));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
