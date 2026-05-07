#!/usr/bin/env -S npx tsx
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";
import { CAN_XUONG_APPROVED_INTERPRETATIONS } from "./can-xuong-approved";
import { EXPECTED_CAN_XUONG_ROW_COUNT, assertValidCanXuongRows } from "./can-xuong-validate";

const args = new Set(process.argv.slice(2));
const APPLY = args.has("--apply");
const VERIFY_ONLY = args.has("--verify-only") || args.has("--verify");
const CONFIRM_REVIEWED = args.has("--confirm-reviewed");
const DRY_RUN = args.has("--dry-run") || (!APPLY && !VERIFY_ONLY);
const LIVE_APPROVED_AT = new Date().toISOString();
const LIVE_APPROVED_BY = process.env.CAN_XUONG_APPROVED_BY || "manual-review";

function loadEnvLocal() {
  try {
    const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return;
    console.warn(`[can-xuong-seed] Could not read .env.local: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function supabaseClient() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function verifyDb() {
  const sb = supabaseClient();
  const { data, error, count } = await sb
    .from("tuvi_can_xuong_interpretations")
    .select("total_chi, weight_label_vi, table_version, content_version, approved_at", { count: "exact" })
    .order("total_chi", { ascending: true });

  if (error) throw new Error(`Verification failed: ${error.message}`);
  const rows = data ?? [];
  const missing: number[] = [];
  for (let total = 21; total <= 71; total += 1) {
    if (!rows.some((row) => row.total_chi === total)) missing.push(total);
  }

  const unapproved = rows.filter((row) => !row.approved_at);
  const wrongVersion = rows.filter((row) => row.table_version !== "yuan-tiangang-common-cn-v1");

  console.log(`DB rows: ${count ?? rows.length}/${EXPECTED_CAN_XUONG_ROW_COUNT}`);
  if (missing.length) throw new Error(`Missing total_chi rows: ${missing.join(", ")}`);
  if (unapproved.length) throw new Error(`Unapproved rows: ${unapproved.map((row) => row.total_chi).join(", ")}`);
  if (wrongVersion.length) throw new Error(`Wrong table_version rows: ${wrongVersion.map((row) => row.total_chi).join(", ")}`);
  if ((count ?? rows.length) !== EXPECTED_CAN_XUONG_ROW_COUNT) throw new Error("Unexpected row count.");
}

async function main() {
  assertValidCanXuongRows(CAN_XUONG_APPROVED_INTERPRETATIONS);
  console.log(`Validated ${CAN_XUONG_APPROVED_INTERPRETATIONS.length} approved Cân xương rows.`);

  if (VERIFY_ONLY) {
    await verifyDb();
    return;
  }

  if (DRY_RUN) {
    console.log("Dry-run only. No Supabase writes.");
    console.log(CAN_XUONG_APPROVED_INTERPRETATIONS.slice(0, 3).map((row) => ({
      total_chi: row.total_chi,
      weight_label_vi: row.weight_label_vi,
      band: row.band,
      themes: row.themes,
    })));
    console.log(`Last row: ${CAN_XUONG_APPROVED_INTERPRETATIONS.at(-1)?.weight_label_vi}`);
    return;
  }

  if (!CONFIRM_REVIEWED) {
    throw new Error("Live seed requires --apply --confirm-reviewed after human review.");
  }

  const approvedRows = CAN_XUONG_APPROVED_INTERPRETATIONS.map((row) => ({
    ...row,
    approved_by: LIVE_APPROVED_BY,
    approved_at: LIVE_APPROVED_AT,
  }));
  assertValidCanXuongRows(approvedRows);

  const sb = supabaseClient();
  const { error } = await sb
    .from("tuvi_can_xuong_interpretations")
    .upsert(approvedRows, { onConflict: "total_chi" });

  if (error) throw new Error(`Upsert failed: ${error.message}`);
  console.log(`Upserted ${approvedRows.length} Cân xương rows.`);
  await verifyDb();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
