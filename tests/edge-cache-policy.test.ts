import { describe, it, expect } from "vitest";
import { classifyPath, decideRequest, edgeCacheKey, hasSessionCookie, isCacheableResponse } from "@/lib/edge-cache/policy";

const ID = "4489a4bb-46e2-4547-a249-bbfb13f81702";
const req = (path: string, init: { method?: string; headers?: Record<string, string> } = {}) =>
  decideRequest(new Request(`https://iztro.solo.engineer${path}`, { method: init.method ?? "GET", headers: init.headers }));

describe("classifyPath", () => {
  it("nhận trang công khai", () => {
    expect(classifyPath("/")?.kind).toBe("home");
    expect(classifyPath("/privacy")?.kind).toBe("static");
    expect(classifyPath(`/chart/${ID}`)?.kind).toBe("chart");
    expect(classifyPath(`/chart/${ID}`)?.chartId).toBe(ID);
    for (const sub of ["overview", "van-han", "can-xuong", "llm.md", "palace/Dan", "palace/Than"]) {
      expect(classifyPath(`/chart/${ID}/${sub}`)?.kind, sub).toBe("chart");
    }
  });
  it("loại trang riêng tư / hệ thống", () => {
    for (const p of [
      "/tai-khoan", "/tai-khoan/ket-noi", "/auth/signin", "/oauth/authorize", "/mcp", "/api/knowledge", "/api/auth/get-session",
      `/chart/${ID}/thong-tin`, `/chart/${ID}/ket-noi`, `/chart/${ID}/cach-luan`, `/chart/${ID}/`, "/chart/abc", `/chart/${ID}/palace/a/b`,
    ]) expect(classifyPath(p), p).toBeNull();
  });
});

describe("hasSessionCookie", () => {
  it("phát hiện cookie phiên", () => {
    expect(hasSessionCookie("better-auth.session_token=abc.def")).toBe(true);
    expect(hasSessionCookie("a=1; __Secure-better-auth.session_token=abc")).toBe(true);
    expect(hasSessionCookie("better-auth.session_data=xyz")).toBe(true);
  });
  it("cookie khác không chặn cache", () => {
    expect(hasSessionCookie(null)).toBe(false);
    expect(hasSessionCookie("")).toBe(false);
    expect(hasSessionCookie("theme=dark; _ga=1")).toBe(false);
  });
});

describe("decideRequest", () => {
  it("khách vào trang public → cacheable", () => {
    const d = req(`/chart/${ID}/overview`);
    expect(d.cacheable).toBe(true);
  });
  it("người đăng nhập luôn bỏ qua", () => {
    expect(req("/", { headers: { cookie: "better-auth.session_token=x.y" } })).toEqual({ cacheable: false, reason: "session" });
    expect(req(`/chart/${ID}`, { headers: { cookie: "__Secure-better-auth.session_token=x" } })).toEqual({ cacheable: false, reason: "session" });
  });
  it("bỏ qua POST, query, Authorization, RSC, prefetch, server action", () => {
    expect(req("/", { method: "POST" })).toEqual({ cacheable: false, reason: "method" });
    expect(req("/?next=/x")).toEqual({ cacheable: false, reason: "query" });
    expect(req("/?_rsc=abc")).toEqual({ cacheable: false, reason: "query" });
    expect(req("/", { headers: { authorization: "Bearer t" } })).toEqual({ cacheable: false, reason: "authorization" });
    expect(req("/", { headers: { rsc: "1" } })).toEqual({ cacheable: false, reason: "rsc" });
    expect(req("/", { headers: { "next-router-prefetch": "1" } })).toEqual({ cacheable: false, reason: "rsc" });
    expect(req("/", { headers: { "next-action": "id" } })).toEqual({ cacheable: false, reason: "rsc" });
  });
  it("không cache trang ngoài danh sách trắng", () => {
    expect(req("/tai-khoan")).toEqual({ cacheable: false, reason: "path" });
    expect(req("/api/knowledge")).toEqual({ cacheable: false, reason: "path" });
    expect(req("/oauth/authorize")).toEqual({ cacheable: false, reason: "path" });
  });
});

describe("isCacheableResponse", () => {
  const r = (status: number, h: Record<string, string>) => new Response("x", { status, headers: h });
  it("chỉ 200 html/markdown không Set-Cookie", () => {
    expect(isCacheableResponse(r(200, { "content-type": "text/html; charset=utf-8" }))).toBe(true);
    expect(isCacheableResponse(r(200, { "content-type": "text/markdown; charset=utf-8" }))).toBe(true);
    expect(isCacheableResponse(r(307, { "content-type": "text/html" }))).toBe(false);
    expect(isCacheableResponse(r(404, { "content-type": "text/html" }))).toBe(false);
    expect(isCacheableResponse(r(200, { "content-type": "text/html", "set-cookie": "a=b" }))).toBe(false);
    expect(isCacheableResponse(r(200, { "content-type": "application/json" }))).toBe(false);
  });
});

describe("edgeCacheKey", () => {
  const chart = classifyPath(`/chart/${ID}`)!;
  const home = classifyPath("/")!;
  it("khoá đổi theo deploy và updated_at của lá số", () => {
    const a = edgeCacheKey("v1", chart, `/chart/${ID}`, "2026-01-01T00:00:00Z");
    expect(edgeCacheKey("v1", chart, `/chart/${ID}`, "2026-01-01T00:00:00Z")).toBe(a);
    expect(edgeCacheKey("v2", chart, `/chart/${ID}`, "2026-01-01T00:00:00Z")).not.toBe(a);
    expect(edgeCacheKey("v1", chart, `/chart/${ID}`, "2026-01-02T00:00:00Z")).not.toBe(a);
  });
  it("trang không phải lá số không phụ thuộc updated_at", () => {
    expect(edgeCacheKey("v1", home, "/", "x")).toBe(edgeCacheKey("v1", home, "/", null));
  });
});
