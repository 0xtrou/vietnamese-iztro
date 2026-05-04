import { describe, it, expect, vi } from "vitest";
import { makeMockSupabase } from "./_helpers";

const mockState: { supabase: ReturnType<typeof makeMockSupabase>["supabase"] } = {
  supabase: makeMockSupabase().supabase,
};

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => mockState.supabase,
}));

import { getCachedText, saveCachedText, deleteCachedText } from "@/lib/server/llm-cache-db";

describe("llm-cache-db (chartId-bound)", () => {
  it("getCachedText returns hit + text when row matches both keys", async () => {
    mockState.supabase = makeMockSupabase({
      llm_cache: { data: { text: "cached output" }, error: null },
    }).supabase;

    const result = await getCachedText("key1", "chart-1");
    expect(result.hit).toBe(true);
    expect(result.text).toBe("cached output");
  });

  it("getCachedText filters by BOTH cache_key AND chart_id (cross-tenant guard)", async () => {
    const m = makeMockSupabase({
      llm_cache: { data: null, error: null },
    });
    mockState.supabase = m.supabase;

    await getCachedText("victims-key", "attackers-chart-id");

    const chain = m.tableChains["llm_cache"];
    // Must call .eq twice — once for cache_key, once for chart_id
    expect(chain.eq).toHaveBeenCalledTimes(2);
    expect(chain.eq).toHaveBeenCalledWith("cache_key", "victims-key");
    expect(chain.eq).toHaveBeenCalledWith("chart_id", "attackers-chart-id");
  });

  it("getCachedText returns miss when chart_id doesn't match (cross-tenant blocked)", async () => {
    mockState.supabase = makeMockSupabase({
      llm_cache: { data: null, error: null }, // RLS-equivalent: row exists but for different chart_id
    }).supabase;

    const result = await getCachedText("victims-key", "attackers-chart-id");
    expect(result.hit).toBe(false);
  });

  it("saveCachedText skips if text under 50 chars (stub guard)", async () => {
    const m = makeMockSupabase({ llm_cache: { data: null, error: null } });
    mockState.supabase = m.supabase;

    await saveCachedText({
      cacheKey: "k", chartId: "c", scope: "palace",
      promptVersion: "p1", text: "short",
    });

    expect(m.supabase.from).not.toHaveBeenCalled();
  });

  it("saveCachedText upserts row when text long enough", async () => {
    const m = makeMockSupabase({ llm_cache: { data: null, error: null } });
    mockState.supabase = m.supabase;

    const longText = "a".repeat(100);
    await saveCachedText({
      cacheKey: "k1", chartId: "c1", scope: "palace",
      layer: "tamly", frame: "nature", branch: "Dần",
      promptVersion: "p3.3", text: longText,
    });

    const upsertCall = m.tableChains["llm_cache"].upsert.mock.calls[0];
    expect(upsertCall[0]).toMatchObject({
      cache_key: "k1", chart_id: "c1", scope: "palace",
      layer: "tamly", frame: "nature", branch: "Dần",
      prompt_version: "p3.3", text: longText,
    });
  });

  it("deleteCachedText filters by BOTH cache_key AND chart_id (force=true cross-tenant guard)", async () => {
    const m = makeMockSupabase({ llm_cache: { data: null, error: null } });
    mockState.supabase = m.supabase;

    await deleteCachedText("victims-key", "attackers-chart-id");

    const chain = m.tableChains["llm_cache"];
    expect(chain.eq).toHaveBeenCalledWith("cache_key", "victims-key");
    expect(chain.eq).toHaveBeenCalledWith("chart_id", "attackers-chart-id");
  });
});
