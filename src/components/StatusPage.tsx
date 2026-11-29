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
  const btn = (primary?: boolean): React.CSSProperties => ({
    minHeight: 44, padding: "0 18px", borderRadius: 10, display: "inline-flex", alignItems: "center", justifyContent: "center",
    fontFamily: "var(--sans)", fontSize: 14, fontWeight: 500, textDecoration: "none", cursor: "pointer", whiteSpace: "nowrap",
    border: primary ? "1px solid var(--ink)" : "1px solid var(--rule)", background: primary ? "var(--ink)" : "transparent",
    color: primary ? "var(--paper)" : "var(--ink)",
  });
  return (
    <>
      {nav && <AppNav />}
      <main
        role="main"
        style={{
          minHeight: "60vh", maxWidth: 520, margin: "0 auto", padding: "64px 16px", boxSizing: "border-box",
          display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14, color: "var(--ink)", fontFamily: "var(--sans)",
        }}
      >
        <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13, color: "var(--accent)", letterSpacing: 1 }}>{code}</span>
        <h1 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 30, fontWeight: 500, lineHeight: 1.2 }}>{title ?? d.title}</h1>
        <p style={{ margin: 0, fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.6 }}>{message ?? d.message}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
          {acts.map((a) =>
            a.href ? (
              <Link key={a.label} href={a.href} style={btn(a.primary)}>{a.label}</Link>
            ) : (
              <button key={a.label} type="button" onClick={a.onClick} style={btn(a.primary)}>{a.label}</button>
            ),
          )}
        </div>
        {detail && <p style={{ margin: "12px 0 0", fontSize: 12, color: "var(--ink-faint)" }}>{detail}</p>}
      </main>
    </>
  );
}
