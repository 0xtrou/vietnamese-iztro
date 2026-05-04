import { describe, it, expect, vi } from "vitest";
import { makeMockSupabase } from "./_helpers";

const mockState: { supabase: ReturnType<typeof makeMockSupabase>["supabase"] } = {
  supabase: makeMockSupabase().supabase,
};

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => mockState.supabase,
}));

import { getCachedText, saveCachedText } from "@/lib/server/llm-cache-db";

describe("llm-cache-db", () => {
  it("getCachedText returns hit + text on row exists", async () => {
    mockState.supabase = makeMockSupabase({
      llm_cache: { data: { text: "cached output" }, error: null },
    }).supabase;

    const result = await getCachedText("key1");
    expect(result.hit).toBe(true);
    expect(result.text).toBe("cached output");
  });

  it("getCachedText returns hit=false on missing row", async () => {
    mockState.supabase = makeMockSupabase({
      llm_cache: { data: null, error: null },
    }).supabase;

    const result = await getCachedText("missing");
    expect(result.hit).toBe(false);
    expect(result.text).toBeUndefined();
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

    expect(m.supabase.from).toHaveBeenCalledWith("llm_cache");
    const upsertCall = m.tableChains["llm_cache"].upsert.mock.calls[0];
    expect(upsertCall[0]).toMatchObject({
      cache_key: "k1",
      chart_id: "c1",
      scope: "palace",
      layer: "tamly",
      frame: "nature",
      branch: "Dần",
      prompt_version: "p3.3",
      text: longText,
    });
    expect(upsertCall[1]).toEqual({ onConflict: "cache_key" });
  });
});
