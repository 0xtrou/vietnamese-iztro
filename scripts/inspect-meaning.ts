#!/usr/bin/env -S npx tsx
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const line of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(line.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

(async () => {
  const { data, error } = await sb
    .from("tuvi_phi_hoa_emit")
    .select("meaning")
    .eq("source_palace", "Mệnh")
    .eq("target_palace", "Tài Bạch")
    .eq("mutagen_key", "loc")
    .single();
  if (error) throw error;
  const m = data!.meaning;
  console.log("length:", m.length);
  console.log("has \\n:", m.includes("\n"));
  console.log("has CRLF:", m.includes("\r\n"));
  console.log("has \\\\n (escaped):", m.includes("\\n"));
  console.log("first 400 (escaped):", JSON.stringify(m.slice(0, 400)));
  console.log("last 200 (escaped):", JSON.stringify(m.slice(-200)));
})();
