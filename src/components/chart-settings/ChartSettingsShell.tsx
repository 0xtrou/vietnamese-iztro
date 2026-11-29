"use client";

/**
 * Khung chung cho 3 trang thiết lập của lá số (thay drawer cũ):
 *   /chart/<id>/cach-luan · /chart/<id>/thong-tin (chủ) · /chart/<id>/ket-noi (chủ)
 * và /cach-luan khi không ở trong một lá số.
 */
import type { ChartRow } from "@/lib/actions/chart";
import { AppNav, type AppNavTab } from "@/components/nav/AppNav";
import { IconLock } from "@/components/nav/icons";
import { LensSettings } from "./LensSettings";
import { ChartInfoSettings } from "./ChartInfoSettings";
import { ConnectSettings } from "./ConnectSettings";

export type SettingsPage = Extract<AppNavTab, "lens" | "info" | "connect">;

const TITLE: Record<SettingsPage, { title: string; sub: string }> = {
  lens: { title: "Cách luận", sub: "Tầng luận và khung luận áp dụng cho mọi luận giải · lưu trên máy này" },
  info: { title: "Thông tin lá số", sub: "Thông tin sinh, cách an sao, chia sẻ" },
  connect: { title: "Kết nối", sub: "Agent đọc và sửa lá số qua MCP" },
};

export function ChartSettingsShell({ chart, isOwner, page }: { chart: ChartRow | null; isOwner: boolean; page: SettingsPage }) {
  const t = TITLE[page];
  const subtitle = chart ? `${chart.input.gender === "female" ? "Nữ" : "Nam"} · ${chart.input.date}` : undefined;
  return (
    <>
      <AppNav
        chart={chart ? { id: chart.id, name: chart.name, subtitle } : undefined}
        active={page}
        isOwner={isOwner}
        input={chart?.input}
      />
      <main style={{ maxWidth: 680, margin: "0 auto", padding: "28px 16px 48px", boxSizing: "border-box", color: "var(--ink)", fontFamily: "var(--sans)" }}>
        <header style={{ marginBottom: 22 }}>
          <h1 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 28, fontWeight: 500 }}>{t.title}</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--ink-faint)", lineHeight: 1.45 }}>{t.sub}</p>
        </header>
        {page === "lens" && <LensSettings />}
        {page === "info" && chart && <ChartInfoSettings chartId={chart.id} input={chart.input} isPublic={chart.is_public} />}
        {page === "connect" && chart && (
          <>
            <ConnectSettings chartId={chart.id} />
            <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "28px 0 0", fontSize: 12, color: "var(--ink-soft)" }}>
              <span style={{ display: "inline-flex" }}><IconLock /></span>
              Nhật ký quan sát không bao giờ được chia sẻ với agent.
            </p>
          </>
        )}
      </main>
    </>
  );
}
