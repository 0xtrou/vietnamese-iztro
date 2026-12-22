/**
 * Địa chỉ cũ của app là /iztro, nay là /story. Tệp này chạy trong worker.ts, trước Next.
 *
 *  - Agent đã kết nối vẫn gọi /iztro/mcp, /iztro/oauth/* và metadata .well-known cũ: chuyển nội bộ, không redirect
 *    (client MCP so khớp resource và issuer với địa chỉ nó đã lưu), kèm LEGACY_HEADER để app trả lời theo gốc cũ.
 *  - Trang web: 301/308 sang /story, mang theo cookie phiên (cookie cũ có Path=/iztro) để không ai bị đăng xuất.
 *  - Service worker cũ: tự gỡ.
 */
export const LEGACY_BASE = "/iztro";
export const LEGACY_HEADER = "x-story-legacy-base";

const WELL_KNOWN = /^\/\.well-known\/(oauth-authorization-server|openid-configuration|oauth-protected-resource)(\/.*)?$/;
const MACHINE = /^\/(mcp|oauth\/(token|register|revoke))\/?$/;
const SESSION_COOKIE = /^(__Secure-)?better-auth\.session_token$/;
const SW_CLEANUP =
  'self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",(e)=>e.waitUntil(self.registration.unregister()));';

/** Metadata OAuth/MCP: nhận cả kiểu chèn path (/.well-known/x/<base>/mcp) lẫn nối path (/<base>/.well-known/x/mcp). */
function wellKnown(pathname: string, base: string): string | null {
  let m = WELL_KNOWN.exec(pathname);
  let tail = m?.[2] ?? "";
  if (m) {
    if (tail !== base && !tail.startsWith(`${base}/`)) return null;
    tail = tail.slice(base.length);
  } else {
    if (!pathname.startsWith(`${base}/`)) return null;
    m = WELL_KNOWN.exec(pathname.slice(base.length));
    if (!m) return null;
    tail = m[2] ?? "";
  }
  return m[1] === "oauth-protected-resource" ? `/.well-known/${m[1]}${tail}` : "/.well-known/oauth-authorization-server";
}

function forward(request: Request, url: URL, path: string, legacy: boolean): Request {
  const to = new URL(url);
  to.pathname = path;
  const out = new Request(to, request);
  if (legacy) out.headers.set(LEGACY_HEADER, "1");
  else out.headers.delete(LEGACY_HEADER);
  return out;
}

/** Request → chuyển tiếp cho app; Response → trả luôn. */
export function routeBase(request: Request, base: string): Request | Response {
  const url = new URL(request.url);
  const { pathname } = url;

  const meta = wellKnown(pathname, base);
  if (meta) return forward(request, url, base + meta, false);
  const oldMeta = wellKnown(pathname, LEGACY_BASE);
  if (oldMeta) return forward(request, url, base + oldMeta, true);
  if (pathname !== LEGACY_BASE && !pathname.startsWith(`${LEGACY_BASE}/`)) return forward(request, url, pathname, false);

  const rest = pathname.slice(LEGACY_BASE.length);
  if (MACHINE.test(rest)) return forward(request, url, base + rest, true);
  if (rest === "/sw.js") {
    return new Response(SW_CLEANUP, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
  }

  const to = new URL(url);
  to.pathname = base + rest;
  // Client cũ không gửi resource thì màn đồng ý không biết phải trả issuer nào.
  if (rest === "/oauth/authorize" && !to.searchParams.get("resource")) to.searchParams.set("resource", `${url.origin}${LEGACY_BASE}/mcp`);
  // no-store: 301 bị trình duyệt nhớ mãi sẽ chặn đường lùi về bản cũ.
  const headers = new Headers({ Location: to.toString(), "Cache-Control": "no-store" });
  for (const part of (request.headers.get("cookie") ?? "").split(/;\s*/)) {
    const eq = part.indexOf("=");
    const name = part.slice(0, eq);
    if (eq < 1 || !SESSION_COOKIE.test(name)) continue;
    const attrs = `HttpOnly; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`;
    headers.append("Set-Cookie", `${name}=${part.slice(eq + 1)}; Path=${base}; Max-Age=2592000; ${attrs}`);
    headers.append("Set-Cookie", `${name}=; Path=${LEGACY_BASE}; Max-Age=0; ${attrs}`);
  }
  return new Response(null, { status: request.method === "GET" || request.method === "HEAD" ? 301 : 308, headers });
}
