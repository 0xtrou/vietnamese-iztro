import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeMockSupabase } from "./_helpers";

const mockState: { supabase: ReturnType<typeof makeMockSupabase>["supabase"] } = {
  supabase: makeMockSupabase().supabase,
};

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => mockState.supabase,
}));

import { checkAndConsumeQuota } from "@/lib/server/llm-quota";

const USER = "user-uuid";
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

describe("checkAndConsumeQuota", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("first call creates fresh window, allowed, count=1", async () => {
    const m = makeMockSupabase({
      llm_quota: { data: null, error: null },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(true);
    expect(result.hourly.count).toBe(1);
    expect(result.daily.count).toBe(1);

    const upsert = m.tableChains["llm_quota"].upsert.mock.calls[0][0];
    expect(upsert.user_id).toBe(USER);
    expect(upsert.hourly_count).toBe(1);
    expect(upsert.daily_count).toBe(1);
  });

  it("within limit: increments existing counter", async () => {
    const now = new Date();
    const m = makeMockSupabase({
      llm_quota: {
        data: {
          user_id: USER,
          hourly_count: 5,
          hourly_reset_at: new Date(now.getTime() + HOUR_MS / 2).toISOString(),
          daily_count: 5,
          daily_reset_at: new Date(now.getTime() + DAY_MS / 2).toISOString(),
        },
        error: null,
      },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(true);
    expect(result.hourly.count).toBe(6);
    expect(result.daily.count).toBe(6);
  });

  it("at hourly limit: rejects with hourly_exceeded", async () => {
    const now = new Date();
    const m = makeMockSupabase({
      llm_quota: {
        data: {
          user_id: USER,
          hourly_count: 30,
          hourly_reset_at: new Date(now.getTime() + HOUR_MS / 2).toISOString(),
          daily_count: 50,
          daily_reset_at: new Date(now.getTime() + DAY_MS / 2).toISOString(),
        },
        error: null,
      },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("hourly_exceeded");
    // Did NOT increment
    expect(m.tableChains["llm_quota"].upsert).not.toHaveBeenCalled();
  });

  it("at daily limit: rejects with daily_exceeded", async () => {
    const now = new Date();
    const m = makeMockSupabase({
      llm_quota: {
        data: {
          user_id: USER,
          hourly_count: 5,
          hourly_reset_at: new Date(now.getTime() + HOUR_MS / 2).toISOString(),
          daily_count: 100,
          daily_reset_at: new Date(now.getTime() + DAY_MS / 2).toISOString(),
        },
        error: null,
      },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("daily_exceeded");
    expect(m.tableChains["llm_quota"].upsert).not.toHaveBeenCalled();
  });

  it("hourly window expired: resets count to 1", async () => {
    const now = new Date();
    const m = makeMockSupabase({
      llm_quota: {
        data: {
          user_id: USER,
          hourly_count: 30,
          hourly_reset_at: new Date(now.getTime() - 1000).toISOString(), // expired
          daily_count: 50,
          daily_reset_at: new Date(now.getTime() + DAY_MS / 2).toISOString(),
        },
        error: null,
      },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(true);
    expect(result.hourly.count).toBe(1); // reset
    expect(result.daily.count).toBe(51); // continues
  });

  it("daily window expired: resets daily, hourly continues", async () => {
    const now = new Date();
    const m = makeMockSupabase({
      llm_quota: {
        data: {
          user_id: USER,
          hourly_count: 5,
          hourly_reset_at: new Date(now.getTime() + HOUR_MS / 2).toISOString(),
          daily_count: 100,
          daily_reset_at: new Date(now.getTime() - 1000).toISOString(), // expired
        },
        error: null,
      },
    });
    mockState.supabase = m.supabase;

    const result = await checkAndConsumeQuota(USER, 30, 100);
    expect(result.allowed).toBe(true);
    expect(result.hourly.count).toBe(6);
    expect(result.daily.count).toBe(1); // reset
  });
});
