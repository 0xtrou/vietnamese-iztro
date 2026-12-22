"use client";

import { chartNavInfo } from "@/components/detail/DetailBar";

/**
 * Khung chung cho 3 trang thiết lập của lá số (thay drawer cũ):
 *   /chart/<id>/cach-luan · /chart/<id>/thong-tin (chủ) · /chart/<id>/ket-noi (chủ)
 */
import type { ChartRow } from "@/lib/actions/chart";
import { AppNav, type AppNavTab } from "@/components/nav/AppNav";
import { LensSettings } from "./LensSettings";
import { ChartInfoSettings } from "./ChartInfoSettings";
import { ConnectSettings } from "./ConnectSettings";

export type SettingsPage = Extract<AppNavTab, "lens" | "info" | "connect">;

const TITLE: Record<SettingsPage, { title: string; sub: string }> = {
  lens: { title: "Cách luận", sub: "Tầng luận và khung luận riêng cho lá số này, áp dụng cho mọi luận giải của nó." },
  info: { title: "Thông tin lá số", sub: "Thông tin sinh, cách an sao và ai được xem lá số." },
  connect: { title: "Kết nối", sub: "Agent đọc và sửa lá số này qua MCP." },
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
        {page === "connect" && <ConnectSettings chartId={chart.id} />}
      </main>
    </>
  );
}
