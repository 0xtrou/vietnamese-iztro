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

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RequestEnvelope {
  scope?: "palace" | "overview" | "star";
  payload?: LLMRequestPayload | OverviewLLMPayload | StarLLMPayload;
  // Backwards-compat: original palace requests sent payload at top level
  [key: string]: unknown;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;

  if (!apiKey || !baseUrl || !model) {
    return new Response(
      JSON.stringify({ error: "LLM credentials not configured. Set LLM_BASE_URL, LLM_API_KEY, LLM_MODEL in .env.local." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  let body: RequestEnvelope;
  try {
    body = (await req.json()) as RequestEnvelope;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ────────────────────────────────────────────────────────────────────────
  // Ownership gate — chỉ owner của chart mới được generate LLM detail
  // ────────────────────────────────────────────────────────────────────────
  const payload = (body.payload ?? body) as { chartId?: string };
  const chartId = payload.chartId;
  if (!chartId) {
    return new Response(JSON.stringify({ error: "Missing chartId in payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response(
      JSON.stringify({ error: "Bạn cần đăng nhập để đọc luận giải chi tiết" }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }
  const { data: chart } = await supabase
    .from("charts")
    .select("user_id")
    .eq("id", chartId)
    .maybeSingle();
  if (!chart) {
    return new Response(JSON.stringify({ error: "Lá số không tồn tại" }), {
      status: 404, headers: { "Content-Type": "application/json" },
    });
  }
  if (chart.user_id !== user.id) {
    return new Response(
      JSON.stringify({ error: "Chỉ chủ lá số mới được đọc luận giải chi tiết" }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    );
  }

  let systemPrompt: string;
  let userPrompt: string;

  if (body.scope === "overview") {
    const payload = body.payload as OverviewLLMPayload | undefined;
    if (!payload || !payload.layer || !payload.domain || !payload.context) {
      return new Response(JSON.stringify({ error: "Missing layer/domain/context for overview" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const frame = payload.frame ?? "lesson";
    payload.frame = frame;
    systemPrompt = buildOverviewSystemPrompt(payload.layer, payload.domain, frame);
    userPrompt = buildOverviewUserPrompt(payload);
  } else if (body.scope === "star") {
    const payload = body.payload as StarLLMPayload | undefined;
    if (!payload || !payload.star || !payload.palace) {
      return new Response(JSON.stringify({ error: "Missing star or palace for star scope" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    payload.frame = payload.frame ?? "lesson";
    systemPrompt = buildStarSystemPrompt(payload);
    userPrompt = buildStarUserPrompt(payload);
  } else {
    // palace scope (default, keeps backwards-compat with top-level palace payload)
    const payload = (body.payload ?? body) as LLMRequestPayload;
    if (!payload.palaceName || !payload.layer) {
      return new Response(JSON.stringify({ error: "Missing palaceName or layer" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const frame = payload.frame ?? "lesson";
    payload.frame = frame;
    systemPrompt = buildSystemPrompt(payload.layer, frame);
    userPrompt = buildUserPrompt(payload);
  }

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
    return new Response(
      JSON.stringify({ error: `Upstream LLM error (${upstream.status})`, detail: text.slice(0, 500) }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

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
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`),
                );
              }
            } catch {
              // skip malformed line
            }
          }
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "stream error";
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}
