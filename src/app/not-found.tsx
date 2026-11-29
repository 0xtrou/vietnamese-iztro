import type { Metadata } from "next";
import { StatusPage } from "@/components/StatusPage";

export const metadata: Metadata = { title: "Không tìm thấy", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <StatusPage
      code={404}
      actions={[
        { label: "Về trang chủ", href: "/", primary: true },
        { label: "Đăng nhập", href: "/auth/signin" },
      ]}
    />
  );
}
