#!/usr/bin/env -S npx tsx
/**
 * Apply migration 037 (rename Tử Tức → Tử Nữ) qua Supabase JS client.
 *
 * Vì Postgres FK là ON DELETE CASCADE (không ON UPDATE CASCADE), strategy:
 *   1. Insert palace mới 'Tử Nữ' (copy fields)
 *   2. Update tất cả FK rows trỏ 'Tử Tức' → 'Tử Nữ'
 *   3. Delete row cũ 'Tử Tức'
 *
 * Không atomic (không có transaction trên REST) — nhưng mỗi bước idempotent,
 * có thể chạy lại an toàn.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
  for (const line of raw.split("\n")) {
    const m = /^([A-Z_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

async function main() {
  console.log("▶ 1. Insert palace 'Tử Nữ' (copy từ 'Tử Tức')...");
  const { data: src, error: e1 } = await sb
    .from("tuvi_palaces").select("*").eq("name", "Tử Tức").single();
  if (e1) {
    if (e1.code === "PGRST116") {
      console.log("  (palace 'Tử Tức' không tồn tại — có thể đã chạy rồi)");
    } else {
      throw e1;
    }
  } else if (src) {
    const { error } = await sb.from("tuvi_palaces").upsert({
      ...src,
      name: "Tử Nữ",
      updated_at: undefined,
    });
    if (error && !error.message.includes("duplicate")) throw error;
    console.log("  ✓ done");
  }

  console.log("▶ 2. Update phi_hoa_emit (source_palace + target_palace)...");
  let r = await sb.from("tuvi_phi_hoa_emit").update({ source_palace: "Tử Nữ" }).eq("source_palace", "Tử Tức");
  if (r.error) throw r.error;
  r = await sb.from("tuvi_phi_hoa_emit").update({ target_palace: "Tử Nữ" }).eq("target_palace", "Tử Tức");
  if (r.error) throw r.error;
  console.log("  ✓ done");

  console.log("▶ 3. Update phi_hoa_receive (target_palace + source_palace)...");
  r = await sb.from("tuvi_phi_hoa_receive").update({ target_palace: "Tử Nữ" }).eq("target_palace", "Tử Tức");
  if (r.error) throw r.error;
  r = await sb.from("tuvi_phi_hoa_receive").update({ source_palace: "Tử Nữ" }).eq("source_palace", "Tử Tức");
  if (r.error) throw r.error;
  console.log("  ✓ done");

  console.log("▶ 4. Update legacy palace_mutagen_emit/receive...");
  r = await sb.from("tuvi_palace_mutagen_emit").update({ palace_name: "Tử Nữ" }).eq("palace_name", "Tử Tức");
  if (r.error) throw r.error;
  r = await sb.from("tuvi_palace_mutagen_receive").update({ palace_name: "Tử Nữ" }).eq("palace_name", "Tử Tức");
  if (r.error) throw r.error;
  console.log("  ✓ done");

  console.log("▶ 5. Delete palace 'Tử Tức'...");
  const { error: dErr } = await sb.from("tuvi_palaces").delete().eq("name", "Tử Tức");
  if (dErr) throw dErr;
  console.log("  ✓ done");

  console.log("\n✓ Migration 037 applied. Run audit-phi-hoa.ts để verify.");
}

main().catch((e) => { console.error(e); process.exit(1); });
