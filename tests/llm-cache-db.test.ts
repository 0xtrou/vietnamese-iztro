import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { getCachedText, saveCachedText, deleteCachedText, getCachedTextByParams } from "@/lib/server/llm-cache-db";

const CHART_A = "11111111-1111-4111-8111-111111111111";
const CHART_B = "22222222-2222-4222-8222-222222222222";
const LONG = "x".repeat(80);

beforeEach(() => {
  db = new FakeD1();
  db.seedUser("u1");
  db.seedUser("u2");
  db.seedChart(CHART_A, "u1");
  db.seedChart(CHART_B, "u2");
});

describe("llm-cache-db (chartId-bound)", () => {
  it("save → get round-trip hit", async () => {
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v1", text: LONG });
    expect(await getCachedText("k1", CHART_A)).toEqual({ hit: true, text: LONG });
  });

  it("getCachedText returns miss when chart_id doesn't match (cross-tenant blocked)", async () => {
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v1", text: LONG });
    expect(await getCachedText("k1", CHART_B)).toEqual({ hit: false });
  });

  it("saveCachedText skips if text under 50 chars (stub guard)", async () => {
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v1", text: "short" });
    expect(db.get("select count(*) as n from llm_cache")?.n).toBe(0);
  });

  it("saveCachedText upserts on same cache_key", async () => {
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v1", text: LONG });
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v2", text: LONG + "y" });
    const row = db.get("select prompt_version, text from llm_cache where cache_key = 'k1'");
    expect(row).toEqual({ prompt_version: "v2", text: LONG + "y" });
  });

  it("deleteCachedText filters by BOTH cache_key AND chart_id (force=true cross-tenant guard)", async () => {
    await saveCachedText({ cacheKey: "k1", chartId: CHART_A, scope: "palace", promptVersion: "v1", text: LONG });
    await deleteCachedText("k1", CHART_B);
    expect((await getCachedText("k1", CHART_A)).hit).toBe(true);
    await deleteCachedText("k1", CHART_A);
    expect((await getCachedText("k1", CHART_A)).hit).toBe(false);
  });

  it("getCachedTextByParams returns latest matching any prompt_version", async () => {
    await saveCachedText({ cacheKey: "old", chartId: CHART_A, scope: "palace", branch: "Tý", layer: "tamly", promptVersion: "v1", text: LONG + "old" });
    db.exec("update llm_cache set created_at = '2000-01-01T00:00:00.000Z' where cache_key = 'old'");
    await saveCachedText({ cacheKey: "new", chartId: CHART_A, scope: "palace", branch: "Tý", layer: "tamly", promptVersion: "v2", text: LONG + "new" });
    await saveCachedText({ cacheKey: "other", chartId: CHART_A, scope: "palace", branch: "Sửu", layer: "tamly", promptVersion: "v3", text: LONG });
    const r = await getCachedTextByParams({ chartId: CHART_A, scope: "palace", branch: "Tý", layer: "tamly" });
    expect(r).toEqual({ hit: true, text: LONG + "new", promptVersion: "v2" });
    expect((await getCachedTextByParams({ chartId: CHART_B, scope: "palace" })).hit).toBe(false);
  });
});
