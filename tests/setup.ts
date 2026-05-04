import { vi } from "vitest";

// Default env for tests — override per-test as needed
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
process.env.LLM_API_KEY = "test-llm-key";
process.env.LLM_BASE_URL = "https://llm.test/v1";
process.env.LLM_MODEL = "test-model";

// Suppress console noise in tests (override per-test if you need to assert logs)
vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});
