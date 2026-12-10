/**
 * API ẩn / mở lại lá số cho chủ tài khoản (đăng nhập bằng cookie phiên như web).
 *   GET  /api/chart/hidden        → danh sách lá số đã ẩn
 *   POST /api/chart/<id>/hide     → ẩn
 *   POST /api/chart/<id>/unhide   → mở lại
 * Web chỉ có nút ẩn; mở lại chỉ qua API này hoặc tool MCP unhide_chart.
 */

import { getSessionUser } from "@/lib/auth/session";
import { listHiddenChartsFor, setChartHiddenFor } from "@/lib/server/chart-store";

const NO_STORE = { "cache-control": "no-store", "x-robots-tag": "noindex" };

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE });
}

/** POST bằng cookie: chặn trang khác gửi thay (Origin phải cùng host nếu trình duyệt gửi kèm). */
function crossSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function listHiddenResponse(req: Request): Promise<Response> {
  const user = await getSessionUser(req.headers);
  if (!user) return json({ error: "Bạn cần đăng nhập" }, 401);
  try {
    const charts = await listHiddenChartsFor(user.id);
    return json({ charts });
  } catch (e) {
    console.warn("[chart/hidden] list failed", e);
    return json({ error: "Chưa tải được danh sách" }, 500);
  }
}

export async function setHiddenResponse(req: Request, id: string, hidden: boolean): Promise<Response> {
  if (crossSite(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403);
  const user = await getSessionUser(req.headers);
  if (!user) return json({ error: "Bạn cần đăng nhập" }, 401);
  try {
    const r = await setChartHiddenFor(user.id, id, hidden, { kind: "web" });
    if ("error" in r) return json({ error: r.error }, 404);
    return json({ ok: true, id: id.toLowerCase(), hidden, changed: r.changed });
  } catch (e) {
    console.warn("[chart/hidden] set failed", e);
    return json({ error: "Chưa lưu được. Thử lại sau." }, 500);
  }
}
