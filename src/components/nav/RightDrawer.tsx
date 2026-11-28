"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { BirthInput } from "@/lib/iztro-service";
import { getChart } from "@/lib/actions/chart";
import { useDrawer, type DrawerTab } from "./drawer-context";
import { IconClose, IconLock } from "./icons";
import { LensTab } from "./LensTab";
import { ChartTab } from "./ChartTab";
import { ConnectTab } from "./ConnectTab";

export function RightDrawer({
  chart,
  isOwner,
  input,
}: {
  chart?: { id: string; name: string };
  isOwner?: boolean;
  input?: BirthInput;
}) {
  const { open, tab, openDrawer, closeDrawer } = useDrawer();
  const canOwner = !!(isOwner && chart && input);
  const [footer, setFooter] = useState<ReactNode>(null);
  const [isPublic, setIsPublic] = useState<boolean | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, closeDrawer]);

  // Trạng thái công khai/riêng tư (chỉ hiển thị).
  const chartId = chart?.id;
  useEffect(() => {
    if (!open || !canOwner || !chartId) return;
    let live = true;
    getChart(chartId).then((c) => { if (live && c) setIsPublic(c.is_public); }).catch(() => {});
    return () => { live = false; };
  }, [open, canOwner, chartId]);

  if (!open) return null;

  const active: DrawerTab = tab !== "lens" && !canOwner ? "lens" : tab;
  const tabs: { key: DrawerTab; label: string }[] = [{ key: "lens", label: "Lăng kính" }];
  if (canOwner) tabs.push({ key: "chart", label: "Lá số" }, { key: "connect", label: "Kết nối" });

  return (
    <>
      <div className="rd-backdrop" onClick={closeDrawer} aria-hidden="true" />
      <aside className="rd-panel" role="dialog" aria-modal="true" aria-label={tabs.find((t) => t.key === active)?.label}>
        <span className="rd-grip" aria-hidden="true" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 20px 8px" }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>
            {chart?.name ?? "Cách luận giải"}
          </span>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Đóng"
            style={{ width: 44, height: 44, marginRight: -8, borderRadius: 8, border: "none", background: "transparent", color: "var(--ink)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
          >
            <IconClose />
          </button>
        </div>
        <div role="tablist" aria-label="Mục" style={{ display: "flex", gap: 4, padding: "0 20px", borderBottom: "1px solid var(--line)" }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={active === t.key}
              onClick={() => openDrawer(t.key)}
              style={{
                minHeight: 44,
                padding: "0 14px",
                border: "none",
                borderBottom: `2px solid ${active === t.key ? "var(--accent)" : "transparent"}`,
                marginBottom: -1,
                background: "transparent",
                color: active === t.key ? "var(--ink)" : "var(--ink-faint)",
                fontFamily: "var(--sans)",
                fontSize: 14,
                fontWeight: active === t.key ? 600 : 400,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rd-body" style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "20px" }}>
          {active === "lens" && <LensTab />}
          {active === "chart" && canOwner && chart && input && (
            <ChartTab chartId={chart.id} input={input} isPublic={isPublic} footer={setFooter} />
          )}
          {active === "connect" && canOwner && chart && <ConnectTab chartId={chart.id} onPublic={setIsPublic} />}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px calc(12px + env(safe-area-inset-bottom))", borderTop: "1px solid var(--line)", background: "var(--paper)", minHeight: 44 }}>
          {active === "lens" && (
            <>
              <span style={{ fontSize: 12, color: "var(--ink-faint)", flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                Áp dụng cho mọi luận giải · lưu trên máy này
              </span>
              <button type="button" className="btn btn-primary" onClick={closeDrawer} style={{ whiteSpace: "nowrap", minHeight: 44, flexShrink: 0 }}>Xong</button>
            </>
          )}
          {active === "chart" && footer}
          {active === "connect" && (
            <>
              <span style={{ color: "var(--ink-soft)", display: "inline-flex" }}><IconLock /></span>
              <span style={{ fontSize: 12, color: "var(--ink-soft)", flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                Journal không bao giờ được chia sẻ
              </span>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
