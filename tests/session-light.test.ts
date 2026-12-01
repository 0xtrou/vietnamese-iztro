/** Đọc phiên nhẹ (src/lib/auth/session.ts): không nạp better-auth nhưng phải khớp định dạng cookie ký của Better Auth. */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { serializeSignedCookie } from "better-call";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({ ...(await orig<typeof import("@/lib/db/d1")>()), getDB: () => db }));
vi.mock("next/headers", () => ({ headers: () => new Headers() }));

import { getSessionUser, verifySessionCookie } from "@/lib/auth/session";

const SECRET = "test-secret-test-secret-test-secret";
beforeEach(() => {
  db = new FakeD1();
  db.seedUser("u1");
  process.env.BETTER_AUTH_SECRET = SECRET;
});

const seedSession = (token: string, expiresAt: string) =>
  db.db.prepare(`insert into "session" (id, expiresAt, token, createdAt, updatedAt, userId) values ('s1', ?, ?, '2026-01-01', '2026-01-01', 'u1')`).run(expiresAt, token);
// Đúng hàm Better Auth dùng khi ghi cookie phiên (chuỗi "name=value; Path=…" → lấy phần name=value).
const cookie = async (token: string, name = "better-auth.session_token", secret = SECRET) =>
  new Headers({ cookie: `a=b; ${(await serializeSignedCookie(name, token, secret)).split(";")[0]}; c=d` });

describe("getSessionUser nhẹ", () => {
  it("cookie ký đúng + phiên còn hạn → user", async () => {
    seedSession("tok123", new Date(Date.now() + 3600_000).toISOString());
    expect(await getSessionUser(await cookie("tok123"))).toMatchObject({ id: "u1" });
    expect(await getSessionUser(await cookie("tok123", "__Secure-better-auth.session_token"))).toMatchObject({ id: "u1" });
  });
  it("sai chữ ký / hết hạn / không cookie / token lạ → null", async () => {
    seedSession("tok123", new Date(Date.now() - 1000).toISOString());
    expect(await getSessionUser(await cookie("tok123"))).toBeNull(); // hết hạn
    db.db.prepare(`update "session" set expiresAt = ?`).run(new Date(Date.now() + 3600_000).toISOString());
    expect(await getSessionUser(await cookie("tok123", undefined, "khac"))).toBeNull(); // sai secret
    expect(await getSessionUser(new Headers())).toBeNull();
    expect(await getSessionUser(await cookie("tok-la"))).toBeNull(); // không có trong D1
  });
  it("verifySessionCookie trả token khi chữ ký đúng", async () => {
    const h = await cookie("abc");
    expect(await verifySessionCookie(h.get("cookie"), SECRET)).toBe("abc");
    expect(await verifySessionCookie(h.get("cookie"), "sai")).toBeNull();
  });
});
