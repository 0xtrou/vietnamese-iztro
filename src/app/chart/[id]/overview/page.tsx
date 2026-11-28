import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { pathWithQuery } from "@/lib/auth/next-path";
import { OverviewShell } from "./OverviewShellLazy";

export default async function OverviewPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const { chart, user } = await loadChartOrSignIn(
    params.id,
    pathWithQuery(`/chart/${params.id}/overview`, searchParams),
  );
  const isOwner = user?.id === chart.user_id;
  return (
    <OverviewShell
      chart={chart}
      periodKind={searchParams.periodKind}
      refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined}
      isOwner={isOwner}
    />
  );
}
