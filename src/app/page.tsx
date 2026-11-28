import { listMyCharts } from "@/lib/actions/chart";
import { getSessionUser } from "@/lib/auth/server";
import { HomeShell } from "./HomeShellLazy";

export const dynamic = "force-dynamic"; // session-aware

export default async function Page() {
  const user = await getSessionUser();
  const charts = user ? await listMyCharts() : [];
  return (
    <HomeShell
      userEmail={user?.email ?? null}
      userId={user?.id ?? null}
      dbCharts={charts}
    />
  );
}
