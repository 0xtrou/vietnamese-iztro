import type { Metadata } from "next";
import { requireChartOwner } from "@/lib/auth/guards";
import { StatusPage } from "@/components/StatusPage";
import { ChartSettingsShell } from "@/components/chart-settings/ChartSettingsShellLazy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thông tin lá số", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: { id: string } }) {
  const { chart, forbidden } = await requireChartOwner(params.id, `/chart/${params.id}/thong-tin`);
  if (forbidden) {
    return (
      <StatusPage
        code={403}
        message="Chỉ chủ lá số mới mở được trang này. Bạn vẫn xem được lá số công khai."
        actions={[
          { label: "Xem lá số", href: `/chart/${chart.id}`, primary: true },
          { label: "Lá số của tôi", href: "/" },
        ]}
      />
    );
  }
  return <ChartSettingsShell key={chart.id} chart={chart} isOwner page="info" />;
}
