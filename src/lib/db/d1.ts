import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * D1 binding accessor. SERVER ONLY.
 *
 * Chạy trên Workers (OpenNext) → binding `DB` trong wrangler.jsonc.
 * `next dev` → initOpenNextCloudflareForDev() (next.config.js) proxy binding qua wrangler local.
 */
export function getDB(): D1Database {
  const db = getCloudflareContext().env.DB;
  if (!db) throw new Error("D1 binding `DB` chưa được cấu hình (wrangler.jsonc)");
  return db;
}

/** ISO-8601 UTC — format thống nhất cho mọi cột thời gian trong D1 (so sánh chuỗi được). */
export function nowIso(): string {
  return new Date().toISOString();
}

export function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Parse các cột JSON (TEXT) của một row về object/array. */
export function parseJsonColumns<T>(row: Record<string, unknown>, cols: readonly string[]): T {
  const out: Record<string, unknown> = { ...row };
  for (const c of cols) if (c in out) out[c] = parseJson(out[c], null);
  return out as T;
}
