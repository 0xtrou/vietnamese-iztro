import { describe, it, expect, vi } from "vitest";

const rpcMock = vi.fn();
const supabaseMock = { rpc: rpcMock };

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => supabaseMock,
}));

import { checkAndConsumeQuota, releaseInFlight } from "@/lib/server/llm-quota";

describe("llm-quota (atomic SQL via RPC)", () => {
  it("calls consume_quota RPC with correct params + concurrency", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{
        status: "ok",
        hourly_count: 1, hourly_reset_at: "2026-01-01T01:00:00Z",
        daily_count: 1, daily_reset_at: "2026-01-02T00:00:00Z",
        in_flight: 1,
      }],
      error: null,
    });

    const result = await checkAndConsumeQuota("user-1", 30, 100, 5);
    expect(result.allowed).toBe(true);
    expect(rpcMock).toHaveBeenCalledWith("consume_quota", {
      p_user_id: "user-1",
      p_hourly_limit: 30,
      p_daily_limit: 100,
      p_concurrency_max: 5,
    });
  });

  it("returns allowed=false on hourly_exceeded", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{
        status: "hourly_exceeded",
        hourly_count: 30, hourly_reset_at: "2026-01-01T01:00:00Z",
        daily_count: 50, daily_reset_at: "2026-01-02T00:00:00Z",
        in_flight: 0,
      }],
      error: null,
    });

    const result = await checkAndConsumeQuota("user-1", 30, 100);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("hourly_exceeded");
  });

  it("returns allowed=false on daily_exceeded", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{
        status: "daily_exceeded",
        hourly_count: 5, hourly_reset_at: "2026-01-01T01:00:00Z",
        daily_count: 100, daily_reset_at: "2026-01-02T00:00:00Z",
        in_flight: 0,
      }],
      error: null,
    });

    const result = await checkAndConsumeQuota("user-1", 30, 100);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("daily_exceeded");
  });

  it("returns allowed=false on concurrency_exceeded", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{
        status: "concurrency_exceeded",
        hourly_count: 5, hourly_reset_at: "2026-01-01T01:00:00Z",
        daily_count: 5, daily_reset_at: "2026-01-02T00:00:00Z",
        in_flight: 5,
      }],
      error: null,
    });

    const result = await checkAndConsumeQuota("user-1", 30, 100, 5);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("concurrency_exceeded");
    expect(result.inFlight).toBe(5);
  });

  it("fail-closed on RPC error", async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: "db down" } });

    const result = await checkAndConsumeQuota("user-1", 30, 100);
    expect(result.allowed).toBe(false);
  });

  it("releaseInFlight calls RPC + swallows errors", async () => {
    rpcMock.mockRejectedValueOnce(new Error("transient"));
    await expect(releaseInFlight("user-1")).resolves.toBeUndefined();
    expect(rpcMock).toHaveBeenCalledWith("release_in_flight", { p_user_id: "user-1" });
  });
});
