import type { Metadata } from "next";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { ChartSettingsShell } from "@/components/chart-settings/ChartSettingsShellLazy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cách luận", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}/cach-luan`);
  return <ChartSettingsShell key={chart.id} chart={chart} isOwner={user?.id === chart.user_id} page="lens" />;
}
