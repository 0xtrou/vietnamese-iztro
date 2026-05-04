/**
 * Cache cho LLM responses — localStorage backed.
 *
 * Key includes:
 * - PROMPT_VERSION: bump khi system prompt thay đổi → invalidate caches cũ
 * - chartId: cache theo lá số
 * - scope: "palace" | "overview"
 * - layer: tầng đọc
 * - branch (palace) / domain (overview)
 * - periodKey: kind + ref (Bản Mệnh / Đại Hạn 6-15 / Lưu Niên 2026 ...)
 */

const STORAGE_KEY = "tuvi.llm-cache.v1";
const PROMPT_VERSION = "p3.3-trungchau"; // v3.3: Vương Đình Chi / Trung Châu phái alignment — phi hóa elevated to primary lens, tự hóa added, thần sát filtered

export interface CachedEntry {
  text: string;
  completedAt: string;
  promptVersion: string;
}

interface CacheStore {
  [key: string]: CachedEntry;
}

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}

function loadStore(): CacheStore {
  const s = safeStorage();
  if (!s) return {};
  try { return JSON.parse(s.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}

function saveStore(store: CacheStore) {
  const s = safeStorage();
  if (!s) return;
  try { s.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {
    // QuotaExceededError — drop oldest 50% entries and retry once
    const entries = Object.entries(store).sort(
      (a, b) => new Date(a[1].completedAt).getTime() - new Date(b[1].completedAt).getTime(),
    );
    const half = Math.floor(entries.length / 2);
    const trimmed: CacheStore = {};
    entries.slice(half).forEach(([k, v]) => { trimmed[k] = v; });
    try { s.setItem(STORAGE_KEY, JSON.stringify(trimmed)); } catch {/* give up */}
  }
}

export interface CacheKeyParts {
  chartId: string;
  scope: "palace" | "overview";
  layer: string;
  frame?: string;        // "lesson" | "nature" — defaults to lesson for legacy keys
  branch?: string;       // for palace
  domain?: string;       // for overview
  periodKey: string;     // periodKind + ref label
}

export function buildCacheKey(parts: CacheKeyParts): string {
  return [
    PROMPT_VERSION,
    parts.chartId,
    parts.scope,
    parts.frame ?? "lesson",
    parts.layer,
    parts.branch ?? "",
    parts.domain ?? "",
    parts.periodKey,
  ].join("|");
}

export function getCached(key: string): CachedEntry | null {
  const store = loadStore();
  const entry = store[key];
  if (!entry) return null;
  if (entry.promptVersion !== PROMPT_VERSION) return null;
  return entry;
}

export function setCached(key: string, text: string): void {
  if (!text || text.length < 50) return; // don't cache stubs/empty
  const store = loadStore();
  store[key] = {
    text,
    completedAt: new Date().toISOString(),
    promptVersion: PROMPT_VERSION,
  };
  saveStore(store);
}

export function clearCached(key: string): void {
  const store = loadStore();
  if (store[key]) {
    delete store[key];
    saveStore(store);
  }
}

export function clearAllCache(): void {
  const s = safeStorage();
  if (!s) return;
  try { s.removeItem(STORAGE_KEY); } catch {/* ignore */}
}

export function getCacheStats(): { count: number; sizeKB: number } {
  const store = loadStore();
  const count = Object.keys(store).length;
  const sizeKB = Math.round(JSON.stringify(store).length / 1024);
  return { count, sizeKB };
}

export { PROMPT_VERSION };
