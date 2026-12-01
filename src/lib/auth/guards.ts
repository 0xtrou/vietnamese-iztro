import { notFound, redirect } from "next/navigation";
import { getChart, type ChartRow } from "@/lib/actions/chart";
import { getSessionUser, type SessionUser } from "./session";
import { signInHref } from "./next-path";

/**
 * Guard cho trang cần đăng nhập (server component). Chưa đăng nhập → /auth/signin?next=<path> (có thông báo).
 */
export async function requireUser(path: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(signInHref(path));
  return user;
}

/**
 * Guard cho trang chỉ chủ lá số dùng được:
 *  - chưa đăng nhập → đăng nhập rồi quay lại
 *  - lá số không tồn tại / riêng tư của người khác → 404 (không lộ lá số có tồn tại)
 *  - lá số công khai nhưng không phải chủ → `forbidden` (trang gọi render 403)
 */
export async function requireChartOwner(
  id: string,
  path: string,
): Promise<{ chart: ChartRow; user: SessionUser; forbidden: false } | { chart: ChartRow; user: SessionUser; forbidden: true }> {
  const user = await requireUser(path);
  const chart = await getChart(id);
  if (!chart) notFound();
  return { chart, user, forbidden: chart.user_id !== user.id };
}
