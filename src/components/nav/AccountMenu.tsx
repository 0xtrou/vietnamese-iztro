"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { useSignOut } from "@/lib/auth/use-sign-out";
import { MenuDivider, MenuPanel, menuItemStyle, useDismiss } from "./popover";
import { ThemeIcon, themeLabel, useTheme } from "./ThemeButton";
import { withBase } from "@/lib/base-path";

/** infoHref: có khi đang ở lá số của chính mình (lối tắt tới Thông tin lá số). Kết nối agent luôn trỏ về tab tài khoản. */
export function AccountMenu({ infoHref, compact }: { infoHref?: string; compact?: boolean }) {
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const { signOut, pending: signingOut } = useSignOut();
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const { theme, cycle } = useTheme();
  const size = compact ? 44 : 40;

  if (isPending) {
    return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, background: "var(--paper-deep)", flexShrink: 0 }} />;
  }

  const user = session?.user;
  if (!user) {
    return (
      <Link
        href="/auth/signin"
        style={{
          height: size,
          padding: "0 14px",
          borderRadius: 8,
          border: "1px solid var(--rule)",
          color: "var(--ink)",
          textDecoration: "none",
          fontSize: 14,
          display: "inline-flex",
          alignItems: "center",
          whiteSpace: "nowrap",
          flexShrink: 0,
        }}
      >
        Đăng nhập
      </Link>
    );
  }

  const label = user.name || user.email || "?";
  const initial = label.trim().charAt(0).toUpperCase();

  return (
    <div ref={ref} style={{ position: "relative", display: "flex", flexShrink: 0 }}>
      <button
        type="button"
        aria-label="Tài khoản"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{
          width: size,
          height: size,
          borderRadius: 999,
          border: "none",
          background: "var(--accent)",
          color: "#FFF8EE",
          fontFamily: "var(--sans)",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          padding: 0,
          overflow: "hidden",
        }}
      >
        {user.image && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={withBase(user.image)} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={() => setImgFailed(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          initial
        )}
      </button>
      {open && (
        <MenuPanel align="right" width={260}>
          <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ overflowWrap: "anywhere", minWidth: 0, fontSize: 14, fontWeight: 500 }}>{user.name || "Tài khoản"}</span>
            <span style={{ overflowWrap: "anywhere", minWidth: 0, fontSize: 12, color: "var(--ink-faint)" }}>{user.email}</span>
          </div>
          <Link href="/dashboard" role="menuitem" className="nav-item" style={menuItemStyle}>Hồ sơ của tôi</Link>
          <Link href="/dashboard/tai-khoan" role="menuitem" className="nav-item" style={menuItemStyle}>Tài khoản</Link>
          {infoHref && <Link href={infoHref} role="menuitem" className="nav-item" style={menuItemStyle}>Thông tin hồ sơ</Link>}
          <Link href="/dashboard/tai-khoan/ket-noi" role="menuitem" className="nav-item" style={menuItemStyle}>Kết nối agent</Link>
          <Link href="/science" role="menuitem" className="nav-item" style={menuItemStyle}>Nguyên tắc phản chiếu</Link>
          <button type="button" role="menuitem" className="nav-item nav-m-only" style={menuItemStyle} onClick={cycle}>
            <span style={{ flexGrow: 1, textAlign: "left" }}>Giao diện: {themeLabel(theme)}</span>
            <ThemeIcon theme={theme} />
          </button>
          <MenuDivider />
          <button type="button" role="menuitem" className="nav-item" disabled={signingOut} aria-busy={signingOut || undefined} onClick={signOut} style={{ ...menuItemStyle, color: "var(--ink-soft)" }}>
            {signingOut && <span className="spinner" aria-hidden="true" />}
            {signingOut ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </MenuPanel>
      )}
    </div>
  );
}
