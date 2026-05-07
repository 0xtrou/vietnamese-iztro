#!/usr/bin/env -S npx tsx
/**
 * Reset rate limit + budget cho LLM endpoint.
 *
 * Usage:
 *   npx tsx scripts/reset-rate-limit.ts                     # reset tất cả users + org budget
 *   npx tsx scripts/reset-rate-limit.ts <email>             # chỉ reset 1 user (không reset budget)
 *   npx tsx scripts/reset-rate-limit.ts --quota-only        # chỉ reset llm_quota, giữ budget
 *   npx tsx scripts/reset-rate-limit.ts --budget-only       # chỉ reset budget, giữ quota
 *   npx tsx scripts/reset-rate-limit.ts --release-inflight  # release các slot in-flight đang stuck
 *
 * Tables touched:
 *   - llm_quota (per-user hourly + daily counter + in-flight slot)
 *   - app_config.budget_state (org-level daily cap)
 *
 * Sau khi reset, user có thể gọi LLM ngay.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const args = process.argv.slice(2);
const FLAGS = {
  quotaOnly: args.includes("--quota-only"),
  budgetOnly: args.includes("--budget-only"),
  releaseInflight: args.includes("--release-inflight"),
};
const email = args.find((a) => !a.startsWith("--")) ?? null;

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

async function resetQuota(): Promise<void> {
  if (email) {
    const { data: users, error: lErr } = await sb.auth.admin.listUsers();
    if (lErr) throw lErr;
    const target = users?.users.find((u) => u.email === email);
    if (!target) {
      console.error(`✗ User không tồn tại: ${email}`);
      process.exit(1);
    }
    const { error } = await sb.from("llm_quota").delete().eq("user_id", target.id);
    if (error) throw error;
    console.log(`✓ Reset llm_quota cho ${email} (${target.id})`);
  } else {
    // Đếm trước khi xóa
    const { count: before } = await sb.from("llm_quota").select("user_id", { count: "exact", head: true });
    const { error } = await sb.from("llm_quota").delete().neq("user_id", "00000000-0000-0000-0000-000000000000");
    if (error) throw error;
    console.log(`✓ Reset llm_quota toàn bộ (${before ?? 0} rows xóa)`);
  }
}

async function resetBudget(): Promise<void> {
  const reset_at = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const { error } = await sb
    .from("app_config")
    .update({ value: { used: 0, reset_at } })
    .eq("key", "budget_state");
  if (error) {
    console.warn(`⚠ Reset budget warn: ${error.message}`);
    return;
  }
  console.log(`✓ Reset budget_state (used=0, reset_at=${reset_at.slice(0, 16)})`);
}

async function releaseInFlight(): Promise<void> {
  const { error } = await sb
    .from("llm_quota")
    .update({ in_flight: 0 })
    .neq("user_id", "00000000-0000-0000-0000-000000000000");
  if (error) console.warn(`⚠ Release in-flight warn: ${error.message}`);
  else console.log("✓ Release in-flight slots (in_flight = 0)");
}

async function status(): Promise<void> {
  const { data: quotas } = await sb
    .from("llm_quota")
    .select("user_id, hourly_count, daily_count, in_flight");
  const { data: budget } = await sb
    .from("app_config")
    .select("value")
    .eq("key", "budget_state")
    .single();

  console.log("\n══════ Status sau reset ══════");
  console.log(`llm_quota rows:  ${(quotas ?? []).length}`);
  if ((quotas ?? []).length > 0) {
    const totalHourly = (quotas ?? []).reduce((s, q) => s + (q.hourly_count ?? 0), 0);
    const totalDaily = (quotas ?? []).reduce((s, q) => s + (q.daily_count ?? 0), 0);
    console.log(`  total hourly: ${totalHourly}`);
    const totalInFlight = (quotas ?? []).reduce((s, q) => s + (q.in_flight ?? 0), 0);
    console.log(`  total daily:  ${totalDaily}`);
    console.log(`  in flight:    ${totalInFlight}`);
  }
  if (budget?.value) {
    console.log(`budget_state:    used=${budget.value.used ?? "?"} · reset_at=${(budget.value.reset_at ?? "").slice(0, 16)}`);
  }
}

(async () => {
  console.log("══════ Reset rate limit ══════");
  if (FLAGS.releaseInflight) {
    await releaseInFlight();
  } else if (FLAGS.budgetOnly) {
    await resetBudget();
  } else if (FLAGS.quotaOnly) {
    await resetQuota();
  } else {
    await resetQuota();
    if (!email) await resetBudget(); // chỉ reset budget khi reset all
  }
  await status();
})();
