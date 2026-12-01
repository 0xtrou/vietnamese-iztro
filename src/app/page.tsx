import { getSessionUser } from "@/lib/auth/session";
import { HomeShell } from "./HomeShellLazy";

export const dynamic = "force-dynamic"; // session-aware

// Trả shell ngay: chỉ lấy session nhẹ để biết đã đăng nhập. Danh sách lá số do HomeShell tải phía client
// (skeleton trong lúc chờ) — không chặn render bằng truy vấn D1.
export default async function Page() {
  const user = await getSessionUser();
  return <HomeShell userEmail={user?.email ?? null} userId={user?.id ?? null} />;
}
