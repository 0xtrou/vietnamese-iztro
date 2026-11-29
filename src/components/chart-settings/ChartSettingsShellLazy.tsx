"use client";

import dynamic from "next/dynamic";

// Không SSR: các form dùng iztro-service (iztro chỉ chạy trên trình duyệt).
export const ChartSettingsShell = dynamic(() => import("./ChartSettingsShell").then((m) => m.ChartSettingsShell), {
  ssr: false,
  loading: () => <div style={{ minHeight: "60vh" }} aria-busy="true" />,
});
