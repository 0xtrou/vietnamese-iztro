import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Secret-key Supabase client — bypasses RLS. SERVER ONLY.
 * Used for system tables (llm_cache, llm_quota, llm_requests, app_config)
 * where no per-user policy applies.
 *
 * Requires SUPABASE_SECRET_KEY env (sb_secret_*) — no NEXT_PUBLIC prefix.
 * (Replaces legacy SUPABASE_SERVICE_ROLE_KEY in new Supabase API key system.)
 */
let _admin: SupabaseClient | null = null;

export function adminClient(): SupabaseClient {
  if (_admin) return _admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Prefer new secret key; fall back to legacy service_role for backwards-compat
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY env vars",
    );
  }
  _admin = createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      // Tránh Next.js auto-cache fetch responses ở .next/cache/fetch-cache/.
      // supabase-js dùng fetch() nội bộ; nếu không pass `cache: "no-store"`,
      // Next.js sẽ cache snapshot DB cũ và mọi update sau đó không tới user.
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
  return _admin;
}
