"use client";

import { chartNavInfo } from "@/components/detail/DetailBar";

/**
 * Khung chung cho các trang riêng của lá số (thay drawer cũ):
 *   /dashboard/chart/<id>/cach-luan · /dashboard/chart/<id>/thong-tin (chủ) · /dashboard/chart/<id>/ket-noi (chủ) · /dashboard/chart/<id>/nhat-ky (chủ)
 */
import type { ChartRow } from "@/lib/actions/chart";
import { AppNav, type AppNavTab } from "@/components/nav/AppNav";
import { LensSettings } from "./LensSettings";
import { ChartInfoSettings } from "./ChartInfoSettings";
import { ConnectSettings } from "./ConnectSettings";
import { JournalSettings } from "./JournalSettings";

export type SettingsPage = Extract<AppNavTab, "lens" | "info" | "connect" | "journal">;

const TITLE: Record<SettingsPage, { title: string; sub: string }> = {
  lens: { title: "Cách luận", sub: "Tầng luận và khung luận riêng cho hồ sơ này, áp dụng cho mọi luận giải của nó." },
  info: { title: "Thông tin hồ sơ", sub: "Thông tin sinh dùng chung cho mọi bộ môn, cách an sao và ai được xem hồ sơ." },
  connect: { title: "Kết nối", sub: "Agent đọc và sửa hồ sơ này qua MCP." },
  journal: { title: "Nhật ký", sub: "Ghi lại điều bạn quan sát được ở mình, rồi đọc lại sau vài tháng." },
};

export function ChartSettingsShell({ chart, isOwner, page }: { chart: ChartRow; isOwner: boolean; page: SettingsPage }) {
  const t = TITLE[page];
  return (
    <>
      <AppNav
        chart={chartNavInfo(chart.id, chart.input)}
        active={page}
        isOwner={isOwner}
        input={chart.input}
      />
      <main className="pg">
        <header className="pg-head">
          <h1>{t.title}</h1>
          <p>{t.sub}</p>
        </header>
        {page === "lens" && <LensSettings isOwner={isOwner} />}
        {page === "info" && <ChartInfoSettings chartId={chart.id} input={chart.input} isPublic={chart.is_public} />}
        {page === "journal" && <JournalSettings chartId={chart.id} chartName={chart.input.name} />}
        {page === "connect" && <ConnectSettings chartId={chart.id} />}
      </main>
    </>
  );
}
