import { getDB, parseJson } from "@/lib/db/d1";

export interface AppConfig {
  rate_limits: { hourly: number; daily: number };
  budget: { daily_max_requests: number; daily_alert_threshold: number; enabled: boolean };
  features: { cache_enabled: boolean; audit_enabled: boolean; rate_limit_enabled: boolean };
  budget_state: { daily_count: number; daily_reset_at: string | null };
}

const DEFAULTS: AppConfig = {
  rate_limits: { hourly: 30, daily: 100 },
  budget: { daily_max_requests: 5000, daily_alert_threshold: 4000, enabled: true },
  features: { cache_enabled: true, audit_enabled: true, rate_limit_enabled: false },
  budget_state: { daily_count: 0, daily_reset_at: null },
};

interface CacheEntry {
  config: AppConfig;
  loadedAt: number;
}

let cached: CacheEntry | null = null;
const TTL_MS = 60_000; // 60s — admin edits picked up within a minute

/**
 * Load runtime config from app_config table. Cached 60s in-memory (per isolate).
 * Defaults applied for missing keys (so partial edits are safe).
 */
export async function loadConfig(): Promise<AppConfig> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < TTL_MS) {
    return cached.config;
  }

  try {
    const { results } = await getDB()
      .prepare("select key, value from app_config")
      .all<{ key: string; value: string }>();
    const map = new Map<string, unknown>(results.map((r) => [r.key, parseJson(r.value, {})]));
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

/** Update a config row. */
export async function setConfigValue(key: keyof AppConfig, value: AppConfig[typeof key]): Promise<void> {
  await getDB()
    .prepare(
      `insert into app_config (key, value, updated_at) values (?1, ?2, ?3)
       on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(key, JSON.stringify(value), new Date().toISOString())
    .run();
  invalidateConfigCache();
}
