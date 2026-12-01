/**
 * Durable Object `LlmJob`: chạy một bài luận giải ở nền, không phụ thuộc trình duyệt (xem types.ts).
 *
 *   POST /start   body LlmJobStart → bắt đầu (đang chạy rồi thì giữ nguyên, trả {state:"running"})
 *   GET  /stream  → SSE: phát lại phần chữ đã có rồi chạy tiếp tới [DONE]; chưa có job / lỗi → 204
 *                   (?runningOnly: chỉ khi đang chạy, không phát lại bài đã xong — dùng cho "Luận lại")
 *
 * Chữ chỉ ghi D1 một lần khi xong (cache); trong lúc chạy giữ trong bộ nhớ + kho riêng của object (định kỳ),
 * nên hợp gói Cloudflare free (giới hạn 50 subrequest mỗi lần chạy).
 */
import { DurableObject } from "cloudflare:workers";
import { saveCachedText } from "@/lib/server/llm-cache-db";
import { logRequest } from "@/lib/server/llm-audit";
import { releaseInFlight } from "@/lib/server/llm-quota";
import { SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import {
  JOB_KEEP_AFTER_DONE_MS,
  UPSTREAM_IDLE_TIMEOUT_MS,
  UPSTREAM_TOTAL_TIMEOUT_MS,
  type LlmJobStart,
  type LlmJobStatus,
} from "./types";

interface JobEnv {
  DB: D1Database;
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL?: string;
}

const enc = new TextEncoder();
const sse = (obj: unknown) => enc.encode(`data: ${JSON.stringify(obj)}\n\n`);
const SSE_DONE = enc.encode("data: [DONE]\n\n");
const SSE_PING = enc.encode(": ping\n\n");
const PERSIST_EVERY_MS = 3_000;

export class LlmJob extends DurableObject<JobEnv> {
  private status: LlmJobStatus = "idle";
  private text = "";
  private subs = new Set<WritableStreamDefaultWriter<Uint8Array>>();

  constructor(ctx: DurableObjectState, env: JobEnv) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.status = ((await ctx.storage.get<LlmJobStatus>("status")) ?? "idle") as LlmJobStatus;
      this.text = (await ctx.storage.get<string>("text")) ?? "";
    });
  }

  async fetch(req: Request): Promise<Response> {
    const path = new URL(req.url).pathname;
    if (req.method === "POST" && path === "/start") return this.start((await req.json()) as LlmJobStart);
    if (req.method === "GET" && path === "/stream") return this.stream(new URL(req.url).searchParams.has("runningOnly"));
    return new Response("not found", { status: 404 });
  }

  private async start(job: LlmJobStart): Promise<Response> {
    if (this.status === "running") return Response.json({ state: "running" });
    this.status = "running";
    this.text = "";
    await this.ctx.storage.put({ status: "running", text: "", job });
    await this.ctx.storage.setAlarm(Date.now());
    return Response.json({ state: "started" });
  }

  private stream(runningOnly = false): Response {
    if (this.status === "idle" || this.status === "error") return new Response(null, { status: 204 });
    if (runningOnly && this.status !== "running") return new Response(null, { status: 204 });
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    const w = writable.getWriter();
    if (this.text) void w.write(sse({ delta: this.text })).catch(() => {});
    if (this.status === "done") {
      void w.write(SSE_DONE).then(() => w.close()).catch(() => {});
    } else {
      this.subs.add(w);
    }
    return new Response(readable, {
      headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" },
    });
  }

  /** Gửi tới mọi trình duyệt đang nối; ai đã ngắt thì bỏ ra. */
  private broadcast(chunk: Uint8Array) {
    for (const w of this.subs) {
      w.write(chunk).catch(() => {
        this.subs.delete(w);
      });
    }
  }

  private closeAll(last: Uint8Array) {
    for (const w of this.subs) {
      w.write(last).then(() => w.close()).catch(() => {});
    }
    this.subs.clear();
  }

  async alarm(): Promise<void> {
    const status = (await this.ctx.storage.get<LlmJobStatus>("status")) ?? "idle";
    // Alarm dọn kho sau khi xong.
    if (status !== "running") {
      if (this.subs.size === 0) {
        await this.ctx.storage.deleteAll();
        this.status = "idle";
        this.text = "";
      }
      return;
    }
    const job = await this.ctx.storage.get<LlmJobStart>("job");
    if (!job) {
      await this.ctx.storage.deleteAll();
      this.status = "idle";
      return;
    }
    // Lỗi trong alarm KHÔNG ném ra ngoài (ném ra thì Cloudflare chạy lại alarm → gọi LLM lại, tốn lượt).
    try {
      await this.run(job);
    } catch (e) {
      console.error("[llm-job] run failed", e);
      await this.finish(job, false);
    }
  }

  private async run(job: LlmJobStart): Promise<void> {
    const { LLM_API_KEY: apiKey, LLM_BASE_URL: baseUrl, LLM_MODEL: model } = this.env;
    if (!apiKey || !baseUrl || !model) throw new Error("LLM config missing");

    const ctrl = new AbortController();
    let idle = setTimeout(() => ctrl.abort(), UPSTREAM_IDLE_TIMEOUT_MS);
    const total = setTimeout(() => ctrl.abort(), UPSTREAM_TOTAL_TIMEOUT_MS);
    const ping = setInterval(() => this.broadcast(SSE_PING), 20_000);
    let completed = false;
    let lastPersist = Date.now();
    try {
      const upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: true,
          messages: [
            { role: "system", content: job.systemPrompt },
            { role: "user", content: job.userPrompt },
          ],
        }),
        signal: ctrl.signal,
      });
      if (!upstream.ok || !upstream.body) throw new Error(`upstream ${upstream.status}`);
      const reader = upstream.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        clearTimeout(idle);
        idle = setTimeout(() => ctrl.abort(), UPSTREAM_IDLE_TIMEOUT_MS);
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") {
            completed = true;
            continue;
          }
          try {
            const delta: string = JSON.parse(data)?.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              this.text += delta;
              this.broadcast(sse({ delta }));
            }
          } catch {
            /* dòng hỏng: bỏ qua */
          }
        }
        if (Date.now() - lastPersist > PERSIST_EVERY_MS) {
          lastPersist = Date.now();
          await this.ctx.storage.put("text", this.text);
        }
      }
    } finally {
      clearTimeout(idle);
      clearTimeout(total);
      clearInterval(ping);
    }
    await this.finish(job, completed);
  }

  /** Kết thúc: ghi cache (chỉ khi xong trọn), audit, nhả quota; báo cho trình duyệt; hẹn dọn kho. */
  private async finish(job: LlmJobStart, completed: boolean): Promise<void> {
    const db = this.env.DB;
    const ok = completed && this.text.length >= 50;
    const pending: Promise<unknown>[] = [];
    if (ok && job.cache.enabled) {
      pending.push(
        saveCachedText(
          {
            cacheKey: job.cache.cacheKey,
            chartId: job.cache.chartId,
            scope: job.cache.scope,
            layer: job.cache.layer,
            frame: job.cache.frame,
            branch: job.cache.branch,
            domain: job.cache.domain,
            periodKey: job.cache.periodKey,
            promptVersion: job.cache.promptVersion,
            text: this.text,
            tokenEstimate: Math.round(this.text.length / 3.5),
          },
          db,
        ),
      );
    }
    if (job.audit.enabled) {
      pending.push(
        logRequest(
          {
            userId: job.audit.userId,
            chartId: job.cache.chartId,
            cacheKey: job.cache.cacheKey,
            cached: false,
            scope: job.audit.scope,
            layer: job.audit.layer,
            frame: job.audit.frame,
            durationMs: Date.now() - job.audit.startedAt,
          },
          db,
        ),
      );
    }
    for (let i = 0; i < job.quotaSlots; i++) pending.push(releaseInFlight(job.userId, db));
    const rs = await Promise.allSettled(pending);
    rs.forEach((r) => r.status === "rejected" && console.error("[llm-job] persist failed", r.reason));

    this.status = ok ? "done" : "error";
    await this.ctx.storage.put({ status: this.status, text: this.text });
    await this.ctx.storage.delete("job");
    this.closeAll(ok ? SSE_DONE : sse({ error: SYNTHESIS_USER_ERROR }));
    await this.ctx.storage.setAlarm(Date.now() + (ok ? JOB_KEEP_AFTER_DONE_MS : 60_000));
  }
}
