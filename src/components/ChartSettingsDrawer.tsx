"use client";

/** Thay bằng RightDrawer (tab Lá số, nav/ChartTab.tsx). Giữ API cũ để import cũ không vỡ. */
import type { BirthInput } from "@/lib/iztro-service";
import { useDrawer } from "./nav/drawer-context";

export function ChartSettingsButton({ onClick }: { onClick?: () => void }) {
  const { openDrawer } = useDrawer();
  return (
    <button onClick={onClick ?? (() => openDrawer("chart"))} className="btn compact-action" style={{ fontSize: 13, whiteSpace: "nowrap" }}>
      Cài đặt lá số
    </button>
  );
}

export function ChartSettingsDrawer(props: { open: boolean; onClose: () => void; chartId: string; input: BirthInput }) {
  void props;
  return null;
}
