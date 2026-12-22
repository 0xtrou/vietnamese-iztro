import type { Metadata } from "next";
import { requireChartOwner } from "@/lib/auth/guards";
import { StatusPage } from "@/components/StatusPage";
import { ChartSettingsShell } from "@/components/chart-settings/ChartSettingsShellLazy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thông tin hồ sơ", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: { id: string } }) {
  const { chart, forbidden } = await requireChartOwner(params.id, `/dashboard/chart/${params.id}/thong-tin`);
  if (forbidden) {
    return (
      <StatusPage
        code={403}
        message="Chỉ chủ hồ sơ mới mở được trang này. Bạn vẫn xem được hồ sơ công khai."
        actions={[
          { label: "Xem hồ sơ", href: `/dashboard/chart/${chart.id}/tong-quan`, primary: true },
          { label: "Hồ sơ của tôi", href: "/" },
        ]}
      />
    );
  }
  return <ChartSettingsShell key={chart.id} chart={chart} isOwner page="info" />;
}
