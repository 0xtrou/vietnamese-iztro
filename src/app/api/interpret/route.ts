import { NextRequest } from "next/server";
import {
  buildSystemPrompt,
  buildUserPrompt,
  buildOverviewSystemPrompt,
  buildOverviewUserPrompt,
  buildStarSystemPrompt,
  buildStarUserPrompt,
  type LLMRequestPayload,
  type OverviewLLMPayload,
  type StarLLMPayload,
} from "@/lib/interpretation/llm-prompt";
import { createClient } from "@/lib/supabase/server";
import { loadConfig } from "@/lib/server/config";
import { getCachedText, saveCachedText, deleteCachedText } from "@/lib/server/llm-cache-db";
import { checkAndConsumeQuota } from "@/lib/server/llm-quota";
import { checkAndConsumeBudget } from "@/lib/server/llm-budget";
import { logRequest } from "@/lib/server/llm-audit";
import { PROMPT_VERSION } from "@/lib/llm-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RequestEnvelope {
  scope?: "palace" | "overview" | "star";
  cacheKey?: string;
  /** Owner-only: bypass cache lookup, call LLM fresh, overwrite cache row */
  force?: boolean;
  payload?: LLMRequestPayload | OverviewLLMPayload | StarLLMPayload;
}

function jsonError(status: number, error: string, extra?: Record<string, unknown>) {
  return new Response(JSON.stringify({ error, ...(extra ?? {}) }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Replay cached text as SSE chunks — keeps client UX consistent (streaming feel). */
function replayAsStream(text: string): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  const CHUNK = 120;
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (let i = 0; i < text.length; i += CHUNK) {
          const delta = text.slice(i, i + CHUNK);
          controller.enqueue(enc.encode(`data: ${JSON.stringify({ delta })}\n\n`));
        }
        controller.enqueue(enc.encode("data: [DONE]\n\n"));
      } finally {
        controller.close();
      }
    },
  });
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;
  if (!apiKey || !baseUrl || !model) {
    return jsonError(500, "LLM credentials not configured");
  }

  let body: RequestEnvelope;
  try {
    body = (await req.json()) as RequestEnvelope;
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const payloadRaw = body.payload as LLMRequestPayload | OverviewLLMPayload | StarLLMPayload | undefined;
  if (!payloadRaw) return jsonError(400, "Missing payload");

  const chartId = payloadRaw.chartId;
  if (!chartId) return jsonError(400, "Missing chartId in payload");

  const cacheKey = body.cacheKey;
  if (!cacheKey) return jsonError(400, "Missing cacheKey");

  // ────────────────────────────────────────────────────────────────────────
  // 1. Auth + ownership gate
  // ────────────────────────────────────────────────────────────────────────
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return jsonError(401, "Bạn cần đăng nhập để đọc luận giải chi tiết");
  }
  const { data: chart } = await supabase
    .from("charts")
    .select("user_id")
    .eq("id", chartId)
    .maybeSingle();
  if (!chart) return jsonError(404, "Lá số không tồn tại");
  if (chart.user_id !== user.id) {
    return jsonError(403, "Chỉ chủ lá số mới được đọc luận giải chi tiết");
  }

  // ────────────────────────────────────────────────────────────────────────
  // 2. Load runtime config (rate limits + budget + features)
  // ────────────────────────────────────────────────────────────────────────
  const config = await loadConfig();

  const scope = body.scope ?? "palace";
  const layer = (payloadRaw as { layer?: string }).layer;
  const frame = (payloadRaw as { frame?: string }).frame;

  // ────────────────────────────────────────────────────────────────────────
  // 3. Cache lookup (L2 — cross-device, permanent)
  // ────────────────────────────────────────────────────────────────────────
  if (config.features.cache_enabled && !body.force) {
    const lookup = await getCachedText(cacheKey);
    if (lookup.hit && lookup.text) {
      // Audit cache hit (cheap)
      await logRequest({
        userId: user.id, chartId, cacheKey, cached: true,
        scope, layer, frame,
        durationMs: Date.now() - startedAt,
      });
      return new Response(replayAsStream(lookup.text), {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Cache": "HIT",
        },
      });
    }
  }

  // If forcing regen, clear existing row
  if (body.force) {
    await deleteCachedText(cacheKey);
  }

  // ────────────────────────────────────────────────────────────────────────
  // 4. Rate limit (per-user, fresh calls only)
  // ────────────────────────────────────────────────────────────────────────
  if (config.features.rate_limit_enabled) {
    const quota = await checkAndConsumeQuota(
      user.id,
      config.rate_limits.hourly,
      config.rate_limits.daily,
    );
    if (!quota.allowed) {
      return jsonError(429, `Đã đạt giới hạn ${quota.reason === "hourly_exceeded" ? "giờ" : "ngày"}`, {
        reason: quota.reason,
        hourly: quota.hourly,
        daily: quota.daily,
      });
    }
  }

  // ────────────────────────────────────────────────────────────────────────
  // 5. Budget cap (org-level, daily)
  // ────────────────────────────────────────────────────────────────────────
  const budget = await checkAndConsumeBudget(config);
  if (!budget.allowed) {
    return jsonError(503, "Hôm nay đã đạt budget tối đa cho luận giải chi tiết. Thử lại ngày mai.", {
      count: budget.count, limit: budget.limit, resetAt: budget.resetAt,
    });
  }

  // ────────────────────────────────────────────────────────────────────────
  // 6. Build prompts
  // ────────────────────────────────────────────────────────────────────────
  let systemPrompt: string;
  let userPrompt: string;

  if (body.scope === "overview") {
    const payload = body.payload as OverviewLLMPayload;
    if (!payload.layer || !payload.domain || !payload.context) {
      return jsonError(400, "Missing layer/domain/context for overview");
    }
    payload.frame = payload.frame ?? "lesson";
    systemPrompt = buildOverviewSystemPrompt(payload.layer, payload.domain, payload.frame);
    userPrompt = buildOverviewUserPrompt(payload);
  } else if (body.scope === "star") {
    const payload = body.payload as StarLLMPayload;
    if (!payload.star || !payload.palace) {
      return jsonError(400, "Missing star or palace for star scope");
    }
    payload.frame = payload.frame ?? "lesson";
    systemPrompt = buildStarSystemPrompt(payload);
    userPrompt = buildStarUserPrompt(payload);
  } else {
    const payload = body.payload as LLMRequestPayload;
    if (!payload.palaceName || !payload.layer) {
      return jsonError(400, "Missing palaceName or layer");
    }
    payload.frame = payload.frame ?? "lesson";
    systemPrompt = buildSystemPrompt(payload.layer, payload.frame);
    userPrompt = buildUserPrompt(payload);
  }

  // ────────────────────────────────────────────────────────────────────────
  // 7. Call LLM upstream
  // ────────────────────────────────────────────────────────────────────────
  const upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text().catch(() => "");
    return jsonError(502, `Upstream LLM error (${upstream.status})`, { detail: text.slice(0, 500) });
  }

  // ────────────────────────────────────────────────────────────────────────
  // 8. Stream + accumulate + persist cache + audit on done
  // ────────────────────────────────────────────────────────────────────────
  let accumulated = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();
      let buf = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line) continue;
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              continue;
            }
            try {
              const json = JSON.parse(data);
              const delta: string = json?.choices?.[0]?.delta?.content ?? "";
              if (delta) {
                accumulated += delta;
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`));
              }
            } catch { /* skip malformed */ }
          }
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "stream error";
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`));
      } finally {
        controller.close();

        // Persist cache + audit (post-stream, fire-and-forget — failure non-fatal)
        const branch = (payloadRaw as { palaceBranch?: string; palace?: { branch?: string } }).palaceBranch
          ?? (payloadRaw as { palace?: { branch?: string } }).palace?.branch;
        const domain = (payloadRaw as { domain?: string; star?: { name?: string } }).domain
          ?? (payloadRaw as { star?: { name?: string } }).star?.name;
        const periodKey = (payloadRaw as { periodLabel?: string }).periodLabel;

        if (config.features.cache_enabled && accumulated.length >= 50) {
          saveCachedText({
            cacheKey,
            chartId,
            scope,
            layer,
            frame,
            branch,
            domain,
            periodKey,
            promptVersion: PROMPT_VERSION,
            text: accumulated,
            tokenEstimate: Math.round(accumulated.length / 3.5),
          }).catch(() => {});
        }

        if (config.features.audit_enabled) {
          logRequest({
            userId: user.id, chartId, cacheKey, cached: false,
            scope, layer, frame,
            durationMs: Date.now() - startedAt,
          }).catch(() => {});
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Cache": "MISS",
    },
  });
}
