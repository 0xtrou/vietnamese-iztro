import { describe, it, expect } from "vitest";
import { validateParams, buildCacheKey } from "@/lib/server/build-payload";

describe("validateParams (defense against malicious thin params)", () => {
  it("rejects invalid scope", () => {
    const r = validateParams({ scope: "evil" as never, layer: "tamly", frame: "nature" });
    expect(r.ok).toBe(false);
  });

  it("rejects invalid layer", () => {
    const r = validateParams({ scope: "palace", layer: "INJECT" as never, frame: "nature", branch: "Dần" });
    expect(r.ok).toBe(false);
  });

  it("rejects invalid frame", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "evil" as never, branch: "Dần" });
    expect(r.ok).toBe(false);
  });

  it("rejects invalid periodKind", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature", periodKind: "DROP TABLE", branch: "Dần" });
    expect(r.ok).toBe(false);
  });

  it("rejects out-of-range refYear", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature", refYear: 1800, branch: "Dần" });
    expect(r.ok).toBe(false);
    const r2 = validateParams({ scope: "palace", layer: "tamly", frame: "nature", refYear: 9999, branch: "Dần" });
    expect(r2.ok).toBe(false);
  });

  it("rejects palace scope without branch", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature" });
    expect(r.ok).toBe(false);
  });

  it("rejects invalid branch (not in 12 chi)", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature", branch: "Foo" });
    expect(r.ok).toBe(false);
  });

  it("rejects overview without domain", () => {
    const r = validateParams({ scope: "overview", layer: "tamly", frame: "nature" });
    expect(r.ok).toBe(false);
  });

  it("rejects invalid domain", () => {
    const r = validateParams({ scope: "overview", layer: "tamly", frame: "nature", domain: "evil" });
    expect(r.ok).toBe(false);
  });

  it("rejects star without starName", () => {
    const r = validateParams({ scope: "star", layer: "tamly", frame: "nature", branch: "Dần" });
    expect(r.ok).toBe(false);
  });

  it("rejects star without starType", () => {
    const r = validateParams({ scope: "star", layer: "tamly", frame: "nature", branch: "Dần", starName: "Tử Vi" });
    expect(r.ok).toBe(false);
  });

  it("rejects starName too long (XSS / injection guard)", () => {
    const longName = "A".repeat(100);
    const r = validateParams({ scope: "star", layer: "tamly", frame: "nature", branch: "Dần", starName: longName, starType: "major" });
    expect(r.ok).toBe(false);
  });

  it("accepts well-formed palace params", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature", branch: "Dần", periodKind: "natal", refYear: 2026 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.params.scope).toBe("palace");
      expect(r.params.branch).toBe("Dần");
    }
  });

  it("accepts well-formed overview params", () => {
    const r = validateParams({ scope: "overview", layer: "tamlinh", frame: "lesson", domain: "spiritual" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.params.domain).toBe("spiritual");
  });

  it("accepts well-formed star params", () => {
    const r = validateParams({ scope: "star", layer: "tamly", frame: "nature", branch: "Dần", starName: "Tử Vi", starType: "major" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.params.starName).toBe("Tử Vi");
  });

  it("defaults periodKind to natal + refYear to current year", () => {
    const r = validateParams({ scope: "palace", layer: "tamly", frame: "nature", branch: "Dần" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.params.periodKind).toBe("natal");
      expect(r.params.refYear).toBeGreaterThanOrEqual(2024);
    }
  });
});

describe("buildCacheKey (deterministic, server-derived)", () => {
  const palaceParams = {
    scope: "palace" as const, layer: "tamly" as const, frame: "nature" as const,
    periodKind: "natal" as const, refYear: 2026, branch: "Dần",
  };

  it("identical params + same chart → identical key", () => {
    const k1 = buildCacheKey(palaceParams, "chart-1", "Bản Mệnh");
    const k2 = buildCacheKey(palaceParams, "chart-1", "Bản Mệnh");
    expect(k1).toBe(k2);
  });

  it("different chart → different key", () => {
    const k1 = buildCacheKey(palaceParams, "chart-1", "Bản Mệnh");
    const k2 = buildCacheKey(palaceParams, "chart-2", "Bản Mệnh");
    expect(k1).not.toBe(k2);
  });

  it("different frame → different key", () => {
    const k1 = buildCacheKey({ ...palaceParams, frame: "nature" }, "c", "Bản Mệnh");
    const k2 = buildCacheKey({ ...palaceParams, frame: "lesson" }, "c", "Bản Mệnh");
    expect(k1).not.toBe(k2);
  });

  it("different period → different key", () => {
    const k1 = buildCacheKey(palaceParams, "c", "Bản Mệnh");
    const k2 = buildCacheKey({ ...palaceParams, periodKind: "decadal" }, "c", "Đại Hạn 2026");
    expect(k1).not.toBe(k2);
  });

  it("star scope encodes starType in layer slot", () => {
    const k = buildCacheKey({
      scope: "star", layer: "tamly", frame: "nature",
      periodKind: "natal", refYear: 2026, branch: "Dần",
      starName: "Tử Vi", starType: "major",
    }, "c1", "Bản Mệnh");
    expect(k).toContain("star:major");
    expect(k).toContain("Tử Vi");
  });

  it("ring star encodes ringName + starName in domain slot", () => {
    const k = buildCacheKey({
      scope: "star", layer: "tamly", frame: "nature",
      periodKind: "natal", refYear: 2026, branch: "Dần",
      starName: "Trường Sinh", starType: "ring", ringName: "Vòng Trường Sinh",
    }, "c1", "Bản Mệnh");
    expect(k).toContain("Vòng Trường Sinh:Trường Sinh");
  });
});
