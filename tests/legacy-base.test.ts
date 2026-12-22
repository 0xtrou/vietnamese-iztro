import { describe, expect, it } from "vitest";
import { LEGACY_HEADER, routeBase } from "@/lib/legacy-base";
import { isValidResource, legacyOrigin } from "@/lib/server/mcp/oauth";
import { originOf } from "@/lib/server/mcp/http";

const HOST = "https://opensource.solo.engineer";
const go = (path: string, init?: RequestInit) => routeBase(new Request(HOST + path, init), "/story");
const forwarded = (path: string, init?: RequestInit) => {
  const r = go(path, init);
  if (r instanceof Response) throw new Error(`${path} bị trả ngay ${r.status}`);
  return { path: new URL(r.url).pathname, legacy: r.headers.get(LEGACY_HEADER), req: r };
};

describe("địa chỉ cũ /iztro", () => {
  it("trang web chuyển sang /story, giữ query, không để trình duyệt nhớ", () => {
    const r = go("/iztro/chart/abc/van-han?refYear=2026") as Response;
    expect(r.status).toBe(301);
    expect(r.headers.get("location")).toBe(`${HOST}/story/chart/abc/van-han?refYear=2026`);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect((go("/iztro") as Response).headers.get("location")).toBe(`${HOST}/story`);
    expect((go("/iztro/api/x", { method: "POST" }) as Response).status).toBe(308);
  });

  it("Google quay về địa chỉ cũ: code và state đi nguyên sang /story", () => {
    const r = go("/iztro/api/auth/callback/google?code=a%2Fb&state=s") as Response;
    expect(r.headers.get("location")).toBe(`${HOST}/story/api/auth/callback/google?code=a%2Fb&state=s`);
  });

  it("mang theo đúng cookie phiên và xoá bản cũ", () => {
    const r = go("/iztro", { headers: { cookie: "a=1; __Secure-better-auth.session_token=tok.si%3Dg; better-auth.state=z" } }) as Response;
    const set = r.headers.getSetCookie();
    expect(set).toHaveLength(2);
    expect(set[0]).toBe("__Secure-better-auth.session_token=tok.si%3Dg; Path=/story; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure");
    expect(set[1]).toContain("Path=/iztro; Max-Age=0");
  });

  it("agent đã kết nối: chuyển nội bộ kèm dấu gốc cũ, giữ method và Authorization", () => {
    const f = forwarded("/iztro/mcp", { method: "POST", headers: { authorization: "Bearer x" }, body: "{}" });
    expect(f).toMatchObject({ path: "/story/mcp", legacy: "1" });
    expect(f.req.method).toBe("POST");
    expect(f.req.headers.get("authorization")).toBe("Bearer x");
    expect(originOf(f.req)).toBe(`${HOST}/iztro`);
    for (const p of ["token", "register", "revoke"]) expect(forwarded(`/iztro/oauth/${p}`).path).toBe(`/story/oauth/${p}`);
  });

  it("màn đồng ý chạy ở /story nhưng vẫn nhận ra client cũ", () => {
    const to = new URL((go("/iztro/oauth/authorize?client_id=c") as Response).headers.get("location")!);
    expect(to.pathname).toBe("/story/oauth/authorize");
    const resource = to.searchParams.get("resource");
    expect(resource).toBe(`${HOST}/iztro/mcp`);
    expect(isValidResource(resource, `${HOST}/story`)).toBe(true);
    expect(legacyOrigin(resource, `${HOST}/story`)).toBe(`${HOST}/iztro`);
    expect(legacyOrigin(`${HOST}/story/mcp`, `${HOST}/story`)).toBeNull();
    expect(isValidResource("https://evil.test/iztro/mcp", `${HOST}/story`)).toBe(false);
  });

  it("service worker cũ tự gỡ", async () => {
    const r = go("/iztro/sw.js") as Response;
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("unregister");
  });
});

describe("metadata .well-known", () => {
  it.each([
    ["/.well-known/oauth-authorization-server/story", "/story/.well-known/oauth-authorization-server", null],
    ["/.well-known/openid-configuration/story", "/story/.well-known/oauth-authorization-server", null],
    ["/story/.well-known/openid-configuration", "/story/.well-known/oauth-authorization-server", null],
    ["/.well-known/oauth-protected-resource/story/mcp", "/story/.well-known/oauth-protected-resource/mcp", null],
    ["/.well-known/oauth-protected-resource/iztro/mcp", "/story/.well-known/oauth-protected-resource/mcp", "1"],
    ["/iztro/.well-known/oauth-protected-resource/mcp", "/story/.well-known/oauth-protected-resource/mcp", "1"],
    ["/.well-known/oauth-authorization-server/iztro", "/story/.well-known/oauth-authorization-server", "1"],
  ])("%s", (from, path, legacy) => expect(forwarded(from)).toMatchObject({ path, legacy }));

  it("địa chỉ mới đi thẳng, không giả được dấu gốc cũ", () => {
    expect(forwarded("/story/mcp", { headers: { [LEGACY_HEADER]: "1" } })).toMatchObject({ path: "/story/mcp", legacy: null });
    expect(forwarded("/iztrox").path).toBe("/iztrox");
  });
});
