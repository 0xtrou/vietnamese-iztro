import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { loadCanXuongInterpretation } from "@/lib/server/can-xuong-db";
import { CanXuongShell } from "./CanXuongShell";

export default async function CanXuongPage({
  params,
}: {
  params: { id: string };
}) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}/can-xuong`);

  const result = calculateCanXuongFromBirthInput(chart.input);
  const interpretation = await loadCanXuongInterpretation(result.totalChi, result.version);

  return <CanXuongShell chart={chart} result={result} interpretation={interpretation} isOwner={user?.id === chart.user_id} />;
}
