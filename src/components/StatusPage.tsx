import Link from "next/link";
/**
 * Trang thông báo lỗi / trạng thái dùng chung: 401 (cần đăng nhập), 403 (không có quyền), 404, 500.
 * Render được ở server component lẫn client (error boundary). Luôn noindex (đặt ở metadata trang gọi).
 */
import type { ReactNode } from "react";
import { AppNav } from "@/components/nav/AppNav";

export type StatusCode = 401 | 403 | 404 | 500;

const DEFAULTS: Record<StatusCode, { title: string; message: string }> = {
  401: { title: "Cần đăng nhập", message: "Trang này chỉ dành cho tài khoản đã đăng nhập." },
  403: { title: "Bạn không có quyền xem trang này", message: "Trang thuộc về tài khoản khác, hoặc bạn đang đăng nhập bằng tài khoản khác." },
  404: { title: "Không tìm thấy trang", message: "Đường dẫn không tồn tại, đã bị xoá, hoặc lá số đang ở chế độ riêng tư." },
  500: { title: "Có lỗi xảy ra", message: "Hệ thống chưa xử lý được yêu cầu. Thử lại sau ít phút." },
};

export interface StatusAction {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
}

export function StatusPage({
  code, title, message, actions, detail, nav = true,
}: {
  code: StatusCode;
  title?: string;
  message?: ReactNode;
  actions?: StatusAction[];
  /** Dòng nhỏ dưới cùng, vd mã lỗi để báo cáo. */
  detail?: string;
  nav?: boolean;
}) {
  const d = DEFAULTS[code];
  const acts = actions ?? [{ label: "Về trang chủ", href: "/", primary: true }];
  const cls = (primary?: boolean) => `btn ${primary ? "btn-primary" : "btn-ghost"}`;
  return (
    <>
      {nav && <AppNav />}
      <main className="pg pg-split">
        <div>
          <h1>{title ?? d.title}</h1>
          <p>{message ?? d.message}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
            {acts.map((a) =>
              a.href ? (
                <Link key={a.label} href={a.href} className={cls(a.primary)} style={{ textDecoration: "none" }}>{a.label}</Link>
              ) : (
                <button key={a.label} type="button" onClick={a.onClick} className={cls(a.primary)}>{a.label}</button>
              ),
            )}
          </div>
          {detail && <p className="pg-dim">{detail}</p>}
        </div>
        <span className="pg-code">{code}</span>
      </main>
    </>
  );
}
