"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { OnboardScreen } from "@/components/OnboardScreen";
import { createChart, importLocalCharts, type ChartRow } from "@/lib/actions/chart";
import { loadCharts as loadLocalCharts, deleteChart as deleteLocalChart } from "@/lib/iztro-service";
import type { BirthInput } from "@/lib/iztro-service";

interface Props {
  userEmail: string | null;
  userId: string | null;
  dbCharts: ChartRow[];
}

export function HomeShell({ userEmail, userId, dbCharts }: Props) {
  const router = useRouter();
  const [creating, startCreate] = useTransition();
  const [migrationStatus, setMigrationStatus] = useState<
    | { kind: "idle" }
    | { kind: "migrating" }
    | { kind: "done"; imported: number }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  // Auto-migrate localStorage charts → DB on first signed-in mount
  useEffect(() => {
    if (!userId) return;
    const local = loadLocalCharts();
    if (local.length === 0) return;
    setMigrationStatus({ kind: "migrating" });
    importLocalCharts(local.map((c) => ({ id: c.id, input: c.input, createdAt: c.createdAt })))
      .then((res) => {
        setMigrationStatus({ kind: "done", imported: res.imported });
        // Clear localStorage charts after successful migration
        local.forEach((c) => deleteLocalChart(c.id));
        router.refresh();
      })
      .catch(() => setMigrationStatus({ kind: "error", message: "Chưa đưa được lá số từ trình duyệt vào tài khoản. Bạn có thể thử lại sau." }));
  }, [userId, router]);

  async function handleSubmit(input: BirthInput) {
    if (!userEmail) {
      // Not signed in — push to signin with intent to return here
      router.push("/auth/signin");
      return;
    }
    startCreate(async () => {
      const result = await createChart(input);
      if ("id" in result) {
        router.push(`/chart/${result.id}`);
      } else {
        alert(result.error ?? "Chưa an được lá số lúc này. Bạn có thể thử lại sau ít phút.");
      }
    });
  }

  return (
    <>
      {migrationStatus.kind === "done" && migrationStatus.imported > 0 && (
        <div role="status" style={{ background: "var(--paper-raised)", borderBottom: "1px solid var(--rule-soft)", borderLeft: "3px solid var(--accent)", color: "var(--ink-soft)", padding: "10px 16px", textAlign: "center", fontSize: 13 }}>
          Đã đưa {migrationStatus.imported} lá số từ trình duyệt này vào tài khoản.
        </div>
      )}
      <OnboardScreen
        onSubmit={handleSubmit}
        dbCharts={dbCharts}
        onPickDb={(id) => router.push(`/chart/${id}`)}
        signedIn={!!userEmail}
        submitting={creating}
      />
    </>
  );
}
