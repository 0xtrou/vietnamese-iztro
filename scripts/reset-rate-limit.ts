#!/usr/bin/env -S npx tsx
/**
 * Reset rate limit + budget cho user (or all users).
 * Usage: npx tsx scripts/reset-rate-limit.ts [email]
 *   - Không truyền email → reset tất cả users
 *   - Truyền email → chỉ reset user đó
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

  const email = process.argv[2];

  // Reset llm_quota
  if (email) {
    const { data: users } = await sb.auth.admin.listUsers();
    const target = users?.users.find((u) => u.email === email);
    if (!target) {
      console.error("User không tồn tại:", email);
      process.exit(1);
    }
    const { error } = await sb.from("llm_quota").delete().eq("user_id", target.id);
    if (error) throw error;
    console.log(`✓ Reset rate limit for ${email} (${target.id})`);
  } else {
    const { error, count } = await sb.from("llm_quota").delete({ count: "exact" }).neq("user_id", "00000000-0000-0000-0000-000000000000");
    if (error) throw error;
    console.log(`✓ Reset rate limit cho tất cả (${count ?? "?"} rows xóa)`);
  }

  // Reset budget_state (org-level daily cap)
  const { error: bErr } = await sb.from("app_config")
    .update({ value: { used: 0, reset_at: new Date(Date.now() + 24*3600*1000).toISOString() } })
    .eq("key", "budget_state");
  if (bErr) console.warn("budget_state reset warn:", bErr.message);
  else console.log("✓ Reset org budget_state");
})();
