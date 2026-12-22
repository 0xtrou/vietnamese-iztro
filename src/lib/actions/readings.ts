"use server";

import { getDB } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";
import { readableBy } from "@/lib/server/llm-cache-db";
import { isChild } from "@/lib/tre-em";
import { UUID_RE } from "@/lib/server/mcp/access";

/**
 * HỢP ĐỒNG: liệt kê các bản luận giải LLM đã lưu (llm_cache) của một lá số. CHỈ chủ lá số.
 * Người khác / chưa đăng nhập → null. Agent "Readings" thay thân, KHÔNG đổi chữ ký.
 */

export interface SavedReadingRef {
  /** scope của llm_cache: palace-synthesis | overview-synthesis | chart-frame-synthesis | period-synthesis | star | palace | overview */
  scope: string;
  layer: string | null;
  frame: string | null;
  branch: string | null;
  /** overview domain, hoặc tên sao với scope "star" */
  domain: string | null;
  /** `${periodKind}:${period.label}` */
  periodKey: string | null;
  createdAt: string;
}

export async function listSavedReadings(chartId: string): Promise<SavedReadingRef[] | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (typeof chartId !== "string" || !UUID_RE.test(chartId)) return null;
  const db = getDB();
  const owned = await db
    .prepare("select input from charts where id = ?1 and user_id = ?2")
    .bind(chartId, user.id)
    .first<{ input: string }>();
  if (!owned) return null;
  const { results } = await db
    .prepare(`select scope, layer, frame, branch, domain, period_key, created_at from llm_cache where chart_id = ?1 and ${readableBy(isChild(JSON.parse(owned.input)))}`)
    .bind(chartId)
    .all<{
      scope: string;
      layer: string | null;
      frame: string | null;
      branch: string | null;
      domain: string | null;
      period_key: string | null;
      created_at: string;
    }>();
  return results.map((r) => ({
    scope: r.scope,
    layer: r.layer,
    frame: r.frame,
    branch: r.branch,
    domain: r.domain,
    periodKey: r.period_key,
    createdAt: r.created_at,
  }));
}
