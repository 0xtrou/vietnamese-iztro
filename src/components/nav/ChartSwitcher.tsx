"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { listMyCharts, type ChartRow } from "@/lib/actions/chart";
import { IconChevronDown, IconPlus } from "./icons";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { MenuDivider, MenuPanel, menuItemStyle, useDismiss } from "./popover";

function meta(c: ChartRow["input"]): string {
  const year = c.date?.split("-")[0] ?? "";
  return `${c.gender === "female" ? "Nữ" : "Nam"} · ${year}`;
}

export function ChartSwitcher({
  chart,
  compact,
}: {
  chart: { id: string; name: string; subtitle?: string };
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [charts, setCharts] = useState<ChartRow[] | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && charts === null) {
      listMyCharts().then(setCharts).catch(() => setCharts([]));
    }
  }

  return (
    <div ref={ref} style={{ position: "relative", minWidth: 0, display: "flex" }}>
      <button
        type="button"
        aria-label="Đổi hồ sơ"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        style={{
          minHeight: compact ? 44 : 40,
          maxWidth: compact ? "100%" : 560,
          minWidth: 0,
          padding: "0 12px",
          borderRadius: 8,
          border: "1px solid var(--rule)",
          background: "transparent",
          font: "inherit",
          color: "var(--ink)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
        }}
      >
        {/* Tên lá số không cắt "…": hiện đủ, chật thì xuống tối đa 2 dòng. */}
        <span style={{ fontSize: compact ? 13 : 14, fontWeight: 500, lineHeight: 1.25, textAlign: "left", minWidth: 0, overflowWrap: "anywhere", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{chart.name}</span>
        {chart.subtitle && (
          <span className="nav-hide-md" style={{ fontSize: 12, color: "var(--ink-faint)", whiteSpace: "nowrap", flexShrink: 0 }}>
            {chart.subtitle}
          </span>
        )}
        <IconChevronDown />
      </button>
      {open && (
        <MenuPanel width={300}>
          {charts === null && (
            <SkelRegion label="Đang tải danh sách hồ sơ">
              {[0, 1].map((i) => (
                <div key={i} style={{ ...menuItemStyle, minHeight: 48, cursor: "default" }}>
                  <Skel w="55%" h={14} />
                  <Skel w={52} h={12} style={{ marginLeft: "auto", flexShrink: 0 }} />
                </div>
              ))}
            </SkelRegion>
          )}
          {charts?.length === 0 && (
            <div style={{ ...menuItemStyle, color: "var(--ink-soft)", cursor: "default" }}>Bạn chưa có hồ sơ nào.</div>
          )}
          {charts?.map((c) => (
            <Link
              key={c.id}
              href={`/dashboard/chart/${c.id}/tong-quan`}
              role="menuitem"
              className="nav-item"
              aria-current={c.id === chart.id ? "true" : undefined}
              style={{
                ...menuItemStyle,
                minHeight: 48,
                background: c.id === chart.id ? "var(--paper-deep)" : "transparent",
                fontWeight: c.id === chart.id ? 500 : 400,
              }}
            >
              <span style={{ flexGrow: 1, minWidth: 0, overflowWrap: "anywhere", lineHeight: 1.3 }}>{c.name}</span>
              <span style={{ fontSize: 12, color: "var(--ink-faint)", whiteSpace: "nowrap", flexShrink: 0 }}>{meta(c.input)}</span>
            </Link>
          ))}
          <MenuDivider />
          <div style={{ padding: "6px 8px 4px" }}>
            <Link
              href="/dashboard"
              role="menuitem"
              data-cta
              style={{
                minHeight: 44, borderRadius: 8, background: "var(--accent)", color: "#FFF8EE", fontWeight: 500, fontSize: 14,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6, textDecoration: "none",
              }}
            >
              <IconPlus />
              {charts && charts.length === 0 ? "Tạo hồ sơ đầu tiên" : "Tạo hồ sơ mới"}
            </Link>
          </div>
        </MenuPanel>
      )}
    </div>
  );
}
