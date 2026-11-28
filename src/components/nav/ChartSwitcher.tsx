"use client";

import { useCallback, useState } from "react";
import { listMyCharts, type ChartRow } from "@/lib/actions/chart";
import { IconChevronDown, IconPlus } from "./icons";
import { MenuDivider, MenuPanel, ellipsis, menuItemStyle, useDismiss } from "./popover";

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
        aria-label="Đổi lá số"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        style={{
          height: compact ? 44 : 40,
          maxWidth: compact ? "100%" : 240,
          width: compact ? undefined : "100%",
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
        <span style={{ ...ellipsis, fontSize: 14, fontWeight: 500 }}>{chart.name}</span>
        {chart.subtitle && (
          <span className="nav-hide-md" style={{ fontSize: 12, color: "var(--ink-faint)", whiteSpace: "nowrap", flexShrink: 0 }}>
            {chart.subtitle}
          </span>
        )}
        <IconChevronDown />
      </button>
      {open && (
        <MenuPanel width={300}>
          {charts === null && <div style={{ ...menuItemStyle, color: "var(--ink-faint)", cursor: "default" }}>Đang tải…</div>}
          {charts?.length === 0 && (
            <div style={{ ...menuItemStyle, color: "var(--ink-faint)", cursor: "default" }}>Chưa có lá số nào của bạn</div>
          )}
          {charts?.map((c) => (
            <a
              key={c.id}
              href={`/chart/${c.id}`}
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
              <span style={{ ...ellipsis, flexGrow: 1 }}>{c.name}</span>
              <span style={{ fontSize: 12, color: "var(--ink-faint)", whiteSpace: "nowrap", flexShrink: 0 }}>{meta(c.input)}</span>
            </a>
          ))}
          <MenuDivider />
          <a href="/" role="menuitem" className="nav-item" style={{ ...menuItemStyle, color: "var(--accent)", fontWeight: 500 }}>
            <IconPlus />
            An lá số mới
          </a>
        </MenuPanel>
      )}
    </div>
  );
}
