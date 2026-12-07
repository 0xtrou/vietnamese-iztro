/**
 * Probe LLM cache via /api/interpret with probe=true.
 *
 * Returns cached text if HIT, null if MISS or error.
 * Used by PDF generation pipeline để pre-fetch toàn bộ luận giải đã cache
 * trước khi build doc — không trigger generation mới, chỉ đọc cache hit.
 */
import type { PeriodKind } from "@/lib/iztro-service";
import { withBase } from "@/lib/base-path";

export interface CacheProbePayload {
  scope: string;
  frame: string;
  layer: string;
  branch?: string;
  domain?: string;
  periodKind: PeriodKind;
  refYear: number;
}

export async function probeCacheText(
  chartId: string,
  payload: CacheProbePayload
): Promise<string | null> {
  try {
    const res = await fetch(withBase("/api/interpret"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chartId, ...payload, probe: true }),
    });
    if (res.status === 204) return null;
    if (!res.ok || !res.body) return null;
    const xCache = res.headers.get("x-cache");
    if (xCache !== "HIT" && xCache?.indexOf("HIT") !== 0) return null;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let acc = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const raw of lines) {
        const line = raw.trim();
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const j = JSON.parse(data);
          if (typeof j.delta === "string") acc += j.delta;
        } catch {
          /* ignore */
        }
      }
    }
    return acc.length > 0 ? acc : null;
  } catch {
    return null;
  }
}
