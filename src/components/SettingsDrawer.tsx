"use client";

/** Thay bằng RightDrawer (tab Lăng kính). Giữ API cũ để import cũ không vỡ. */
import { useDrawer } from "./nav/drawer-context";

export function SettingsDrawer(_: { open: boolean; onClose: () => void }) {
  void _;
  return null;
}

export function SettingsButton({ onClick }: { onClick?: () => void }) {
  const { openDrawer } = useDrawer();
  return (
    <button
      onClick={onClick ?? (() => openDrawer("lens"))}
      aria-label="Cách luận giải"
      className="compact-action"
      style={{ background: "transparent", border: "1px solid var(--line)", borderRadius: 6, padding: "6px 10px", color: "var(--ink-2)", cursor: "pointer", whiteSpace: "nowrap" }}
    >
      Cách luận
    </button>
  );
}
