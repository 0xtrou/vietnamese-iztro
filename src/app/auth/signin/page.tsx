import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, isGoogleEnabled } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/next-path";
import { SignInForm } from "./SignInForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false, follow: false } };

const NOTICE: Record<string, string> = {
  auth: "Cần đăng nhập để mở trang này.",
  expired: "Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.",
  save: "Hồ sơ bạn vừa nhập đang được giữ trong trình duyệt này. Đăng nhập xong là hồ sơ vào tài khoản.",
  callback: "Đăng nhập chưa hoàn tất. Thử lại hoặc chọn cách khác.",
};

export default async function SignInPage({ searchParams }: { searchParams: { next?: string; reason?: string; error?: string } }) {
  const next = safeNextPath(searchParams.next);
  // Đã đăng nhập thì quay lại luôn trang định tới.
  if (await getSessionUser()) redirect(next);
  const key = searchParams.error ?? searchParams.reason ?? (next !== "/dashboard" ? "auth" : "");
  return <SignInForm googleEnabled={isGoogleEnabled()} next={next} notice={NOTICE[key] ?? null} />;
}
