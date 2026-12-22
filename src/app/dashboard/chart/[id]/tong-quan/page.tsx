import type { Metadata } from "next";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import { storyFacts } from "@/lib/story-facts";
import { ProfileScreen } from "@/components/ProfileScreen";

export const metadata: Metadata = { title: "Tổng quan", robots: { index: false, follow: false } };

/** Trang mở ra khi chọn một hồ sơ. Lá số được tính ở máy chủ, trình duyệt chỉ nhận dữ kiện của năm tập. */
export default async function Page({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}/tong-quan`);
  const astrolabe = computeAstrolabe(chart.input);
  const now = resolvePeriod(astrolabe, "decadal", new Date()).ageRange?.[0];
  const birthYear = Number(String(astrolabe.solarDate).split("-")[0]);
  const decades = astrolabe.palaces
    .map((p) => ({ palace: String(p.name), range: p.decadal.range as [number, number] }))
    .sort((a, b) => a.range[0] - b.range[0])
    .map(({ palace, range: [from, to] }) => ({ palace, from, to, year: birthYear + from - 1, now: from === now }));
  return (
    <ProfileScreen key={chart.id} chartId={chart.id} input={chart.input} isOwner={user?.id === chart.user_id} facts={storyFacts(astrolabe, chart.input)} decades={decades} />
  );
}
