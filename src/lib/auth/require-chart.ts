import { notFound, redirect } from "next/navigation";
import { getChart, type ChartRow } from "@/lib/actions/chart";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { signInHref } from "./next-path";

/**
 * Lá số public: ai cũng xem được. Lá số không xem được (private / không tồn tại):
 * chưa đăng nhập → sang trang đăng nhập rồi quay lại `path`; đã đăng nhập → 404.
 */
export async function loadChartOrSignIn(
  id: string,
  path: string,
): Promise<{ chart: ChartRow; user: SessionUser | null }> {
  const [chart, user] = await Promise.all([getChart(id), getSessionUser()]);
  if (!chart) {
    if (!user) redirect(signInHref(path));
    notFound();
  }
  return { chart, user };
}
