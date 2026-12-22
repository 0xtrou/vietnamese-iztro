import { NextRequest } from "next/server";
import {
  buildSystemPrompt,
  buildUserPrompt,
  buildOverviewSystemPrompt,
  buildOverviewUserPrompt,
  buildStarSystemPrompt,
  buildStarUserPrompt,
} from "@/lib/interpretation/llm-prompt";
import { CHILD_PROMPT_VERSION, CHILD_UNDER, ageOf, childPrompt } from "@/lib/tre-em";
import { buildVanHanBlock, buildSaoLeBlock } from "@/lib/server/doi-song-prompt";
import { CITATION_RULES } from "@/lib/server/compact-format";
import {
  buildPalaceSynthesisSystemPrompt,
  buildPalaceSynthesisUserPrompt,
  buildOverviewSynthesisSystemPrompt,
  buildOverviewSynthesisUserPrompt,
  buildChartFrameSynthesisSystemPrompt,
  buildChartFrameSynthesisUserPrompt,
  buildPeriodSynthesisSystemPrompt,
  buildPeriodSynthesisUserPrompt,
} from "@/lib/server/synthesis-prompt";
import { buildPeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { loadCanXuongReading } from "@/lib/server/can-xuong-db";
import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
import {
  buildKnowledgeIndex,
  resolveFrameLayerLabels,
} from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { buildDomainKnowledgePack } from "@/lib/interpretation/domain-pack";
import {
  findMatchingCachCucForPalace,
  findMatchingCachCucForOverview,
} from "@/lib/server/cach-cuc-matcher";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { getSessionUser } from "@/lib/auth/session";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Giữ Worker sống tới khi promise xong (phòng client ngắt kết nối giữa chừng). */
function keepAlive(p: Promise<unknown>) {
  try {
    getCloudflareContext().ctx.waitUntil(p);
  } catch {
    /* ngoài Workers (dev/test) — bỏ qua */
  }
}
import { loadConfig } from "@/lib/server/config";
import { llmJobName, type LlmJobStart } from "@/lib/server/llm-job/types";

/** Namespace Durable Object `LlmJob` (job luận giải chạy nền); null khi chạy ngoài Workers (next dev, test). */
function llmJobNamespace(): DurableObjectNamespace | null {
  try {
    return (getCloudflareContext().env as { LLM_JOB?: DurableObjectNamespace }).LLM_JOB ?? null;
  } catch {
    return null;
  }
}

const SSE_HEADERS = { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" };

/**
 * Nối lại bài đang viết (tải lại trang / mở tab khác): job cho cacheKey này còn chạy → phát lại phần đã có rồi chạy tiếp.
 * runningOnly: chỉ nối khi đang chạy (dùng cho "Luận lại"); mặc định cũng nhận bài vừa xong còn giữ trong job.
 */
async function resumeLlmJob(cacheKey: string, runningOnly: boolean): Promise<Response | null> {
  const ns = llmJobNamespace();
  if (!ns) return null;
  try {
    const stub = ns.get(ns.idFromName(llmJobName(cacheKey)));
    const r = await stub.fetch(`https://llm-job/stream${runningOnly ? "?runningOnly=1" : ""}`);
    if (r.status !== 200 || !r.body) return null;
    return new Response(r.body, { headers: { ...SSE_HEADERS, "X-Cache": "RESUME" } });
  } catch (e) {
    console.warn("[api/interpret] resume job failed", e);
    return null;
  }
}
import { getCachedText, getCachedTextByParams, saveCachedText, deleteCachedText } from "@/lib/server/llm-cache-db";
import { checkAndConsumeQuota, releaseInFlight } from "@/lib/server/llm-quota";
import { checkAndConsumeBudget } from "@/lib/server/llm-budget";
import { logRequest } from "@/lib/server/llm-audit";
import { PROMPT_VERSION } from "@/lib/llm-cache";
import {
  validateParams,
  deriveAstrolabeAndPeriod,
  buildPalacePayload,
  buildOverviewPayload,
  buildStarPayload,
  buildCacheKey,
  type ThinClientParams,
} from "@/lib/server/build-payload";
import { getChart } from "@/lib/actions/chart";
import {
  SYNTHESIS_DAILY_LIMIT_USER_ERROR,
  SYNTHESIS_DATA_USER_ERROR,
  SYNTHESIS_RATE_LIMIT_USER_ERROR,
  SYNTHESIS_REQUEST_USER_ERROR,
  SYNTHESIS_USER_ERROR,
} from "@/lib/user-facing-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Timeout theo thời gian IM LẶNG của upstream (không có byte nào), reset mỗi khi nhận chunk.
// Model reasoning có thể nghĩ lâu trước token đầu và stream chậm — không cắt khi còn đang trả chữ.
const UPSTREAM_IDLE_TIMEOUT_MS = 300_000; // 5 phút không có dữ liệu → huỷ
const UPSTREAM_TOTAL_TIMEOUT_MS = 900_000; // trần cứng 15 phút cho cả request
const FORCE_HOURLY_RATIO = 3;        // force=true counts 3x toward quota (rate-limit forced regen harder)

interface RequestEnvelope extends ThinClientParams {
  chartId?: string;
  force?: boolean;
  /** Probe mode: nếu cache hit → replay; cache miss → 204 No Content (no LLM, no quota). */
  probe?: boolean;
}

function jsonError(status: number, error: string, extra?: Record<string, unknown>) {
  return new Response(JSON.stringify({ error, ...(extra ?? {}) }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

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
    console.error("[api/interpret] luận giải config missing", {
      hasApiKey: Boolean(apiKey),
      hasBaseUrl: Boolean(baseUrl),
      hasModel: Boolean(model),
    });
    return jsonError(500, SYNTHESIS_USER_ERROR);
  }

  let body: RequestEnvelope;
  try {
    body = (await req.json()) as RequestEnvelope;
  } catch {
    return jsonError(400, SYNTHESIS_REQUEST_USER_ERROR);
  }

  // ── 1. Validate thin client params (enum check + bounds)
  const validation = validateParams(body);
  if (!validation.ok) {
    console.warn("[api/interpret] invalid params", validation.error);
    return jsonError(400, SYNTHESIS_REQUEST_USER_ERROR);
  }
  const params = validation.params;

  if (!body.chartId || typeof body.chartId !== "string") {
    console.warn("[api/interpret] missing chart id");
    return jsonError(400, SYNTHESIS_REQUEST_USER_ERROR);
  }
  const chartId = body.chartId;

  // ── 2. Auth + ownership (single 404 — no enumeration via 403/404 split)
  const user = await getSessionUser(req.headers);
  if (!user) {
    return jsonError(401, "Bạn cần đăng nhập để đọc luận giải chi tiết");
  }
  const chart = await getChart(chartId);
  if (!chart || chart.user_id !== user.id) {
    // Single 404 — don't reveal existence of charts user doesn't own
    return jsonError(404, "Không tìm thấy lá số");
  }

  // ── 3. Derive astrolabe + period server-side (don't trust client payload content)
  let astrolabe;
  let period;
  try {
    ({ astrolabe, period } = deriveAstrolabeAndPeriod(chart, params));
  } catch (e) {
    console.error("[api/interpret] derive astrolabe/period failed", e);
    return jsonError(500, SYNTHESIS_DATA_USER_ERROR);
  }

  // ── 4. Build cacheKey deterministically (server-side, never trust client)
  // Hồ sơ trẻ em có luật đọc riêng nên khoá riêng; bài của người lớn giữ khoá cũ.
  const age = ageOf(chart.input);
  const child = age < CHILD_UNDER;
  const cacheKey = buildCacheKey(params, chartId, period.label) + (child ? `|${CHILD_PROMPT_VERSION}|${age}` : "");

  // ── 5. Load runtime config
  const config = await loadConfig();

  // ── 6. Cache lookup luôn chạy — cache hit không tốn quota
  const cached = config.features.cache_enabled
    ? await getCachedText(cacheKey, chartId)
    : { hit: false as const, text: null as string | null };

  // Normal cache hit (force=false): replay không tốn quota
  if (cached.hit && cached.text && !body.force) {
    await logRequest({
      userId: user.id, chartId, cacheKey, cached: true,
      scope: params.scope, layer: params.layer, frame: params.frame,
      durationMs: Date.now() - startedAt,
    });
    return new Response(replayAsStream(cached.text), {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Cache": "HIT",
      },
    });
  }

  // Bài này đang được viết ở nền (vd vừa tải lại trang) → nối lại, không gọi LLM lần hai, không tốn lượt.
  const resumed = await resumeLlmJob(cacheKey, !!body.force);
  if (resumed) return resumed;

  // Probe mode: client chỉ check cache có hay không. Cache miss → 204 No Content,
  // không consume quota, không gọi LLM. Dùng để auto-load cache khi component mount.
  if (body.probe) {
    return new Response(null, {
      status: 204,
      headers: { "X-Cache": "MISS" },
    });
  }

  // Cần LLM call (force=true hoặc cache miss). Check quota.
  let quotaSlotsConsumed = 0;
  const releaseConsumedQuota = async () => {
    const releases = quotaSlotsConsumed;
    quotaSlotsConsumed = 0;
    for (let i = 0; i < releases; i++) await releaseInFlight(user.id);
  };
  if (config.features.rate_limit_enabled) {
    const passes = body.force ? FORCE_HOURLY_RATIO : 1;
    let blockedReason: Record<string, unknown> | null = null;
    for (let i = 0; i < passes; i++) {
      const quota = await checkAndConsumeQuota(
        user.id,
        config.rate_limits.hourly,
        config.rate_limits.daily,
        5, // concurrency cap
      );
      if (!quota.allowed) {
        // Release any partial consumption for force
        await releaseConsumedQuota();
        blockedReason = {
          reason: quota.reason,
          hourly: quota.hourly,
          daily: quota.daily,
          inFlight: quota.inFlight,
        };
        break;
      }
      quotaSlotsConsumed += 1;
    }
    if (blockedReason) {
      // Quota fail. Nếu có cache cho version hiện tại → fallback.
      if (cached.hit && cached.text) {
        await logRequest({
          userId: user.id, chartId, cacheKey, cached: true,
          scope: params.scope, layer: params.layer, frame: params.frame,
          durationMs: Date.now() - startedAt,
        });
        return new Response(replayAsStream(cached.text), {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Cache": "HIT-RATELIMITED",
          },
        });
      }
      // Fallback any-version: tìm cache cho cùng (chart, scope, frame, layer, branch, domain, period)
      // bất kỳ prompt_version nào (entry mới nhất). Tránh 429 khi user vừa bump version.
      const fallback = await getCachedTextByParams({
        chartId,
        child,
        scope: params.scope,
        frame: params.frame,
        layer: params.layer,
        branch: params.branch,
        domain: params.domain,
        periodKey: `${params.periodKind}:${period.label}`,
      });
      if (fallback.hit && fallback.text) {
        await logRequest({
          userId: user.id, chartId, cacheKey, cached: true,
          scope: params.scope, layer: params.layer, frame: params.frame,
          durationMs: Date.now() - startedAt,
        });
        return new Response(replayAsStream(fallback.text), {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Cache": `HIT-OUTDATED-${fallback.promptVersion ?? "any"}`,
          },
        });
      }
      console.warn("[api/interpret] quota blocked", blockedReason);
      return jsonError(429, SYNTHESIS_RATE_LIMIT_USER_ERROR);
    }

  }

  // Force regen passed quota → wipe old cache, sẽ regen.
  if (body.force) {
    await deleteCachedText(cacheKey, chartId);
  }

  // ── 8. Budget cap
  const budget = await checkAndConsumeBudget(config);
  if (!budget.allowed) {
    await releaseConsumedQuota();
    if (cached.hit && cached.text) {
      return new Response(replayAsStream(cached.text), {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Cache": "HIT-BUDGETLIMITED",
        },
      });
    }
    const fallback = await getCachedTextByParams({
      chartId,
      child,
      scope: params.scope,
      frame: params.frame,
      layer: params.layer,
      branch: params.branch,
      domain: params.domain,
      periodKey: `${params.periodKind}:${period.label}`,
    });
    if (fallback.hit && fallback.text) {
      return new Response(replayAsStream(fallback.text), {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Cache": `HIT-OUTDATED-${fallback.promptVersion ?? "any"}`,
        },
      });
    }
    console.warn("[api/interpret] generation limit blocked", {
      count: budget.count,
      limit: budget.limit,
      resetAt: budget.resetAt,
    });
    return jsonError(503, SYNTHESIS_DAILY_LIMIT_USER_ERROR, {
      resetAt: budget.resetAt,
    });
  }

  // ── 9. Build payload + prompts (server-side from chartId)
  let systemPrompt: string;
  let userPrompt: string;
  let payloadForCache: { branch?: string; domain?: string; periodKey: string };

  try {
    if (params.scope === "overview") {
      const payload = buildOverviewPayload(chart, params, astrolabe, period);
      if (!payload) throw new Error("Không xây dựng được dữ liệu khía cạnh");
      systemPrompt = buildOverviewSystemPrompt(params.layer, params.domain!, params.frame);
      userPrompt = buildOverviewUserPrompt(payload) + "\n\n" + buildVanHanBlock(astrolabe, [], period).join("\n") + "\n" + CITATION_RULES;
      payloadForCache = { domain: params.domain, periodKey: `${params.periodKind}:${period.label}` };
    } else if (params.scope === "star") {
      const payload = buildStarPayload(chart, params, astrolabe, period);
      if (!payload) throw new Error("Sao không tồn tại tại cung này");
      systemPrompt = buildStarSystemPrompt(payload);
      userPrompt = buildStarUserPrompt(payload) + "\n\n" + buildVanHanBlock(astrolabe, [payload.palace.name], period).join("\n") + "\n" + CITATION_RULES;
      payloadForCache = { branch: params.branch, domain: params.starName, periodKey: `${params.periodKind}:${period.label}` };
    } else if (params.scope === "palace-synthesis") {
      // Phase 2 synthesis: server-side build full KnowledgePack từ Supabase + iztro
      if (!params.branch) throw new Error("Thiếu branch");
      const palace = astrolabe.palaces.find((p) => p.earthlyBranch === params.branch);
      if (!palace) throw new Error("Cung không tồn tại");
      const dump = await loadKnowledgeDump();
      const index = buildKnowledgeIndex(dump);
      const pack = buildPalaceKnowledgePack({ astrolabe, palace, period, index });
      const labels = resolveFrameLayerLabels(index, params.frame, params.layer);
      const cachCuc = await findMatchingCachCucForPalace(astrolabe, params.branch);
      systemPrompt = buildPalaceSynthesisSystemPrompt(params.layer, params.frame, labels, pack.palaceName);
      userPrompt = buildPalaceSynthesisUserPrompt(pack, astrolabe, period, cachCuc);
      payloadForCache = { branch: params.branch, periodKey: `${params.periodKind}:${period.label}` };
    } else if (params.scope === "period-synthesis") {
      const dump = await loadKnowledgeDump();
      const index = buildKnowledgeIndex(dump);
      const labels = resolveFrameLayerLabels(index, params.frame, params.layer);
      const pack = buildPeriodKnowledgePack({ astrolabe, period });
      systemPrompt = buildPeriodSynthesisSystemPrompt(params.layer, params.frame, params.periodKind, labels);
      const periodCachCuc = pack.periodMingBranch ? await findMatchingCachCucForPalace(astrolabe, pack.periodMingBranch) : [];
      userPrompt = buildPeriodSynthesisUserPrompt(pack, astrolabe, period, periodCachCuc);
      payloadForCache = { periodKey: `${params.periodKind}:${period.label}` };
    } else if (params.scope === "chart-frame-synthesis") {
      const dump = await loadKnowledgeDump();
      const index = buildKnowledgeIndex(dump);
      const labels = resolveFrameLayerLabels(index, params.frame, params.layer);
      const centerInfo = buildChartCenterInfo(astrolabe);
      if (!centerInfo) throw new Error("Không xây dựng được khung lá số");
      systemPrompt = buildChartFrameSynthesisSystemPrompt(params.layer, params.frame, labels);
      const frameCachCuc = await findMatchingCachCucForOverview(astrolabe, astrolabe.palaces.map((pl) => pl.earthlyBranch));
      userPrompt = buildChartFrameSynthesisUserPrompt(centerInfo, astrolabe, period, index, frameCachCuc, await loadCanXuongReading(chart.input));
      payloadForCache = { periodKey: `${params.periodKind}:${period.label}` };
    } else if (params.scope === "overview-synthesis") {
      if (!params.domain) throw new Error("Thiếu domain");
      const dump = await loadKnowledgeDump();
      const index = buildKnowledgeIndex(dump);
      const pack = buildDomainKnowledgePack({ astrolabe, period, index, domain: params.domain });
      if (pack.palaces.length === 0) throw new Error("Không xây dựng được dữ liệu khía cạnh");
      const labels = resolveFrameLayerLabels(index, params.frame, params.layer);
      const centerInfo = buildChartCenterInfo(astrolabe);
      const palaceBranches = pack.palaces.map((p) => p.branch);
      const cachCuc = await findMatchingCachCucForOverview(astrolabe, palaceBranches);
      systemPrompt = buildOverviewSynthesisSystemPrompt(params.layer, params.domain, params.frame, labels);
      userPrompt = buildOverviewSynthesisUserPrompt(pack, centerInfo, astrolabe, period, cachCuc);
      payloadForCache = { domain: params.domain, periodKey: `${params.periodKind}:${period.label}` };
    } else {
      const payload = buildPalacePayload(chart, params, astrolabe, period);
      if (!payload) throw new Error("Không xây dựng được dữ liệu cung");
      systemPrompt = buildSystemPrompt(params.layer, params.frame, payload.palaceName);
      const legacyBranch = params.branch ?? "";
      const legacyCach = legacyBranch ? await findMatchingCachCucForPalace(astrolabe, legacyBranch) : [];
      const saoLe = buildSaoLeBlock(astrolabe, [legacyBranch], () => legacyCach.flatMap((m) => m.required_stars ?? []), { withTamPhuong: true });
      userPrompt = buildUserPrompt(payload) + "\n\n" + saoLe.join("\n") + "\n" + buildVanHanBlock(astrolabe, [payload.palaceName], period).join("\n") + "\n" + CITATION_RULES;
      payloadForCache = { branch: params.branch, periodKey: `${params.periodKind}:${period.label}` };
    }
  } catch (e) {
    await releaseConsumedQuota();
    console.warn("[api/interpret] build synthesis payload failed", e);
    return jsonError(400, SYNTHESIS_DATA_USER_ERROR);
  }

  if (child) systemPrompt += childPrompt(age);

  // ── 10a. Giao job cho Durable Object: chạy ở nền tới khi xong, tải lại trang vẫn nối lại được.
  const jobNs = llmJobNamespace();
  if (jobNs) {
    const job: LlmJobStart = {
      systemPrompt,
      userPrompt,
      cache: {
        enabled: config.features.cache_enabled,
        cacheKey,
        chartId,
        scope: params.scope,
        layer: params.layer,
        frame: params.frame,
        branch: payloadForCache.branch,
        domain: payloadForCache.domain,
        periodKey: payloadForCache.periodKey,
        promptVersion: PROMPT_VERSION,
      },
      audit: {
        enabled: config.features.audit_enabled,
        userId: user.id,
        scope: params.scope,
        layer: params.layer,
        frame: params.frame,
        startedAt,
      },
      quotaSlots: quotaSlotsConsumed,
      userId: user.id,
    };
    let started = false;
    const stub = jobNs.get(jobNs.idFromName(llmJobName(cacheKey)));
    try {
      const res = await stub.fetch("https://llm-job/start", { method: "POST", body: JSON.stringify(job) });
      const { state } = (await res.json()) as { state?: string };
      started = true;
      if (state === "running") {
        // Một tab khác vừa bắt đầu đúng bài này: lượt này không dùng tới.
        await releaseConsumedQuota();
      } else {
        quotaSlotsConsumed = 0; // job giữ lượt, tự nhả khi xong
      }
    } catch (e) {
      console.error("[api/interpret] start job failed, chạy trực tiếp", e);
    }
    if (started) {
      try {
        const s = await stub.fetch("https://llm-job/stream");
        if (s.status === 200 && s.body) return new Response(s.body, { headers: { ...SSE_HEADERS, "X-Cache": "MISS" } });
      } catch (e) {
        console.error("[api/interpret] stream job failed", e);
      }
      return jsonError(502, SYNTHESIS_USER_ERROR);
    }
  }

  // ── 10b. Không có Durable Object (next dev, test) hoặc giao job lỗi: gọi LLM trực tiếp trong request như trước.
  const upstreamCtrl = new AbortController();
  let idleTimer = setTimeout(() => upstreamCtrl.abort(), UPSTREAM_IDLE_TIMEOUT_MS);
  const totalTimer = setTimeout(() => upstreamCtrl.abort(), UPSTREAM_TOTAL_TIMEOUT_MS);
  const bumpIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => upstreamCtrl.abort(), UPSTREAM_IDLE_TIMEOUT_MS);
  };
  const clearUpstreamTimers = () => {
    clearTimeout(idleTimer);
    clearTimeout(totalTimer);
  };

  let upstream: Response;
  try {
    upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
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
      signal: upstreamCtrl.signal,
    });
  } catch (e) {
    clearUpstreamTimers();
    await releaseConsumedQuota();
    console.error("[api/interpret] synthesis service request failed", e);
    return jsonError(502, SYNTHESIS_USER_ERROR);
  }

  if (!upstream.ok || !upstream.body) {
    clearUpstreamTimers();
    await releaseConsumedQuota();
    console.error("[api/interpret] synthesis service non-ok", {
      status: upstream.status,
      statusText: upstream.statusText,
    });
    return jsonError(502, SYNTHESIS_USER_ERROR);
  }

  // ── 11. Stream + accumulate. Cache only on clean completion.
  let accumulated = "";
  let completed = false; // true ONLY when [DONE] received cleanly

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();
      let buf = "";
      // SSE comment giữ kết nối trình duyệt ↔ Worker khi model đang nghĩ lâu (client bỏ qua dòng không phải "data:").
      const ping = setInterval(() => {
        try { controller.enqueue(encoder.encode(": ping\n\n")); } catch { /* stream đã đóng */ }
      }, 20_000);
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          bumpIdle();
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line) continue;
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              completed = true; // ← only set on clean DONE marker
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
        console.error("[api/interpret] synthesis stream failed", e);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: SYNTHESIS_USER_ERROR })}\n\n`));
      } finally {
        clearInterval(ping);
        clearUpstreamTimers();

        // Ghi cache / audit / nhả quota TRƯỚC khi đóng stream: trên Cloudflare Workers,
        // promise còn treo sau khi response đóng sẽ bị huỷ → trước đây không dòng cache nào được lưu.
        const pending: Promise<unknown>[] = [];

        // Persist cache ONLY on clean completion. Truncated streams = no cache write.
        if (completed && config.features.cache_enabled && accumulated.length >= 50) {
          pending.push(saveCachedText({
            cacheKey,
            chartId,
            scope: params.scope,
            layer: params.layer,
            frame: params.frame,
            branch: payloadForCache.branch,
            domain: payloadForCache.domain,
            periodKey: payloadForCache.periodKey,
            promptVersion: PROMPT_VERSION,
            text: accumulated,
            tokenEstimate: Math.round(accumulated.length / 3.5),
          }));
        }

        if (config.features.audit_enabled) {
          pending.push(logRequest({
            userId: user.id, chartId, cacheKey, cached: false,
            scope: params.scope, layer: params.layer, frame: params.frame,
            durationMs: Date.now() - startedAt,
          }));
        }

        pending.push(releaseConsumedQuota());

        const settled = Promise.allSettled(pending).then((rs) => {
          rs.forEach((r) => {
            if (r.status === "rejected") console.error("[api/interpret] persist failed", r.reason);
          });
        });
        keepAlive(settled);
        await settled;
        controller.close();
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
