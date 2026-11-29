import type { Metadata } from "next";
import { ChartSettingsShell } from "@/components/chart-settings/ChartSettingsShellLazy";

export const metadata: Metadata = { title: "Cách luận", robots: { index: false, follow: false } };

/** Cách luận khi không ở trong lá số nào (trang chủ, Nguyên tắc…). */
export default function Page() {
  return <ChartSettingsShell chart={null} isOwner={false} page="lens" />;
}
