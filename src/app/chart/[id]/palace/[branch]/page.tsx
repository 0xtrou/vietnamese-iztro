import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { pathWithQuery } from "@/lib/auth/next-path";
import { PalaceShell } from "./PalaceShellLazy";

export default async function PalacePage({
  params,
  searchParams,
}: {
  params: { id: string; branch: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const { chart, user } = await loadChartOrSignIn(
    params.id,
    pathWithQuery(`/chart/${params.id}/palace/${params.branch}`, searchParams),
  );
  const isOwner = user?.id === chart.user_id;
  return (
    <PalaceShell
      chart={chart}
      branch={decodeURIComponent(params.branch)}
      periodKind={searchParams.periodKind}
      refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined}
      isOwner={isOwner}
    />
  );
}
