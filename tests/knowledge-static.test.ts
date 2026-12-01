import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
// @ts-expect-error — script .mjs thuần, không có type
import { buildKnowledgeDump } from "../scripts/content/build-knowledge-static.mjs";

beforeAll(() => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
});

describe("knowledge tĩnh lúc build == dump từ D1 seed", () => {
  it("giống hệt (JSON round-trip) với loadKnowledgeDump()", async () => {
    const fromD1 = JSON.parse(JSON.stringify(await loadKnowledgeDump()));
    const fromJsonl = JSON.parse(JSON.stringify(buildKnowledgeDump()));
    expect(Object.keys(fromJsonl)).toEqual(Object.keys(fromD1));
    for (const k of Object.keys(fromD1)) expect(fromJsonl[k], k).toEqual(fromD1[k]);
  });
});
