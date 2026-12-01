import { getDB } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);

/** Avatar tự tải lên. Chỉ chính chủ xem được (avatar chỉ hiện cho người đang đăng nhập). */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser(req.headers);
  if (!user || user.id !== params.id) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const row = await getDB()
    .prepare("select mime, data from user_avatar where user_id = ?1")
    .bind(user.id)
    .first<{ mime: string; data: ArrayBuffer | Uint8Array | number[] }>();
  if (!row || !MIMES.has(row.mime)) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const bytes = row.data instanceof ArrayBuffer ? new Uint8Array(row.data) : row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
  return new Response(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: row.mime }), {
    headers: {
      "Content-Type": row.mime,
      // URL có ?v=<thời điểm tải lên> nên cache riêng tư lâu được.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Robots-Tag": "noindex",
    },
  });
}
