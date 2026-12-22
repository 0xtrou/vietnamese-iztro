import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { DashboardShell } from "../HomeShellLazy";

export const dynamic = "force-dynamic"; // session-aware
export const metadata: Metadata = { title: "Hồ sơ của bạn", robots: { index: false, follow: false } };

// Trả shell ngay: chỉ kiểm phiên. Danh sách hồ sơ do HomeShell tải phía client (skeleton trong lúc chờ),
// không chặn render bằng truy vấn D1.
export default async function Page() {
  const user = await requireUser("/dashboard");
  return <DashboardShell userEmail={user.email} userId={user.id} />;
}
