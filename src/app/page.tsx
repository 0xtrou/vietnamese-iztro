import { getSessionUser } from "@/lib/auth/session";
import { LandingShell } from "./HomeShellLazy";

export const dynamic = "force-dynamic"; // session-aware

// Trang giới thiệu cho mọi người. Đã đăng nhập thì chỉ khác nút trên thanh và chỗ lưu hồ sơ; danh sách ở /dashboard.
export default async function Page() {
  const user = await getSessionUser();
  return <LandingShell userEmail={user?.email ?? null} userId={user?.id ?? null} />;
}
