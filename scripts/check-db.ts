#!/usr/bin/env -S npx tsx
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
  console.log("URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const r = await sb.from("tuvi_palaces").select("name").order("name");
  console.log("palaces:", (r.data ?? []).map((p: { name: string }) => p.name));
  const r2 = await sb.from("tuvi_phi_hoa_emit").select("source_palace", { count: "exact" }).eq("source_palace", "Tử Tức");
  console.log("emit src=Tử Tức:", r2.count);
  const r3 = await sb.from("tuvi_phi_hoa_emit").select("source_palace", { count: "exact" }).eq("source_palace", "Tử Nữ");
  console.log("emit src=Tử Nữ:", r3.count);
  const r4 = await sb.from("tuvi_phi_hoa_emit").select("source_palace", { count: "exact" }).eq("target_palace", "Tử Tức");
  console.log("emit tgt=Tử Tức:", r4.count);
  const r5 = await sb.from("tuvi_phi_hoa_emit").select("source_palace", { count: "exact" }).eq("target_palace", "Tử Nữ");
  console.log("emit tgt=Tử Nữ:", r5.count);
})();
