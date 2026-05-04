import { vi } from "vitest";

/**
 * Build a chainable + thenable mock for `supabase.from(table)`.
 * Pass the result that terminal methods (maybeSingle, single, await) should resolve to.
 */
export function makeQueryChain(result: { data: unknown; error: unknown }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chain: any = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    upsert: vi.fn(() => chain),
    insert: vi.fn(() => chain),
    delete: vi.fn(() => chain),
    update: vi.fn(() => chain),
    order: vi.fn(() => chain),
    limit: vi.fn(() => chain),
    in: vi.fn(() => chain),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    single: vi.fn(() => Promise.resolve(result)),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    then: (onFulfilled: (v: typeof result) => unknown) =>
      Promise.resolve(result).then(onFulfilled),
  };
  return chain;
}

/** Build a mock supabase client where each `.from(table)` returns a fresh chain. */
export function makeMockSupabase(
  resultsByTable: Record<string, { data: unknown; error: unknown }> = {},
) {
  const fromCalls: { table: string }[] = [];
  const tableChains: Record<string, ReturnType<typeof makeQueryChain>> = {};
  for (const [table, result] of Object.entries(resultsByTable)) {
    tableChains[table] = makeQueryChain(result);
  }

  const supabase = {
    from: vi.fn((table: string) => {
      fromCalls.push({ table });
      if (!tableChains[table]) {
        tableChains[table] = makeQueryChain({ data: null, error: null });
      }
      return tableChains[table];
    }),
  };

  return { supabase, fromCalls, tableChains };
}
