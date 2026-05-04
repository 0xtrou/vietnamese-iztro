import { adminClient } from "@/lib/supabase/admin";

export interface AppConfig {
  rate_limits: { hourly: number; daily: number };
  budget: { daily_max_requests: number; daily_alert_threshold: number; enabled: boolean };
  features: { cache_enabled: boolean; audit_enabled: boolean; rate_limit_enabled: boolean };
  budget_state: { daily_count: number; daily_reset_at: string | null };
}

const DEFAULTS: AppConfig = {
  rate_limits: { hourly: 30, daily: 100 },
  budget: { daily_max_requests: 5000, daily_alert_threshold: 4000, enabled: true },
  features: { cache_enabled: true, audit_enabled: true, rate_limit_enabled: true },
  budget_state: { daily_count: 0, daily_reset_at: null },
};

interface CacheEntry {
  config: AppConfig;
  loadedAt: number;
}

let cached: CacheEntry | null = null;
const TTL_MS = 60_000; // 60s — admin edits picked up within a minute

/**
 * Load runtime config from app_config table. Cached 60s in-memory.
 * Defaults applied for missing keys (so partial edits in dashboard are safe).
 */
export async function loadConfig(): Promise<AppConfig> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < TTL_MS) {
    return cached.config;
  }

  try {
    const { data } = await adminClient().from("app_config").select("key, value");
    const map = new Map<string, unknown>(data?.map((r) => [r.key, r.value]) ?? []);
    const config: AppConfig = {
      rate_limits: { ...DEFAULTS.rate_limits, ...(map.get("rate_limits") as object || {}) } as AppConfig["rate_limits"],
      budget: { ...DEFAULTS.budget, ...(map.get("budget") as object || {}) } as AppConfig["budget"],
      features: { ...DEFAULTS.features, ...(map.get("features") as object || {}) } as AppConfig["features"],
      budget_state: { ...DEFAULTS.budget_state, ...(map.get("budget_state") as object || {}) } as AppConfig["budget_state"],
    };
    cached = { config, loadedAt: now };
    return config;
  } catch {
    return DEFAULTS;
  }
}

/** Force reload on next call (testing or manual flush). */
export function invalidateConfigCache() {
  cached = null;
}

/** Update a config row. Used by budget increment / state mutations. */
export async function setConfigValue(key: keyof AppConfig, value: AppConfig[typeof key]): Promise<void> {
  await adminClient()
    .from("app_config")
    .upsert({ key, value }, { onConflict: "key" });
  invalidateConfigCache();
}
