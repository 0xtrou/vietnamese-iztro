"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { OnboardScreen } from "@/components/OnboardScreen";
import { createChart, importLocalCharts, listMyCharts, type ChartRow } from "@/lib/actions/chart";
import { loadCharts as loadLocalCharts, saveChart as saveLocalChart, deleteChart as deleteLocalChart } from "@/lib/iztro-service";
import type { BirthInput } from "@/lib/iztro-service";

interface Props {
  userEmail: string | null;
  userId: string | null;
  landing?: boolean;
}

export function HomeShell({ userEmail, userId, landing }: Props) {
  const router = useRouter();
  const [creating, startCreate] = useTransition();
  // null = đang tải (OnboardScreen hiện skeleton); tải phía client sau khi mount để trang hiện ngay.
  const [dbCharts, setDbCharts] = useState<ChartRow[] | null>(landing ? [] : null);
  const [listFailed, setListFailed] = useState(false);
  const [localVersion, setLocalVersion] = useState(0);
  const reloadCharts = useCallback(() => {
    if (landing) return Promise.resolve();
    setListFailed(false);
    return listMyCharts().then(setDbCharts).catch(() => setListFailed(true));
  }, [landing]);
  useEffect(() => { void reloadCharts(); }, [reloadCharts]);
  const [migrationStatus, setMigrationStatus] = useState<
    | { kind: "idle" }
    | { kind: "done"; imported: number }
    | { kind: "error" }
  >({ kind: "idle" });

  // Đưa lá số trong trình duyệt vào tài khoản: tự chạy lần đầu sau khi đăng nhập, chạy lại khi bấm thử lại.
  const migrating = useRef(false);
  const migrate = useCallback(() => {
    const local = loadLocalCharts();
    if (landing || local.length === 0 || migrating.current) return;
    migrating.current = true;
    setMigrationStatus({ kind: "idle" });
    const charts = local.map((c) => ({ id: crypto.randomUUID(), input: c.input, createdAt: c.createdAt }));
    importLocalCharts(charts)
      .then((res) => {
        // Máy chủ báo thiếu dù không ném lỗi: giữ nguyên bản trong trình duyệt, đừng xoá.
        if (res.imported < charts.length) throw new Error("import incomplete");
        setMigrationStatus({ kind: "done", imported: res.imported });
        local.forEach((c) => deleteLocalChart(c.id));
        setLocalVersion((n) => n + 1);
        // Khách vừa nhập một lá số rồi đăng nhập: mở luôn lá số đó.
        if (charts.length === 1) router.push(`/dashboard/chart/${charts[0].id}/tong-quan`);
        else void reloadCharts();
      })
      .catch(() => setMigrationStatus({ kind: "error" }))
      .finally(() => { migrating.current = false; });
  }, [landing, reloadCharts, router]);
  useEffect(migrate, [migrate]);

  async function handleSubmit(input: BirthInput) {
    if (!userEmail) {
      // Giữ lá số trong trình duyệt; đăng nhập xong thì phần đưa vào tài khoản ở trên tự lấy lên.
      const same = JSON.stringify(input);
      if (!loadLocalCharts().some((c) => JSON.stringify(c.input) === same)) saveLocalChart(input);
      startCreate(() => router.push("/auth/signin?reason=save"));
      return;
    }
    startCreate(async () => {
      const result = await createChart(input);
      if ("id" in result) {
        router.push(`/dashboard/chart/${result.id}/tong-quan`);
      } else {
        alert(result.error ?? "Chưa an được lá số lúc này. Bạn có thể thử lại sau ít phút.");
      }
    });
  }

  return (
    <>
      {migrationStatus.kind === "done" && migrationStatus.imported > 0 && (
        <div role="status" style={{ background: "var(--paper-raised)", borderBottom: "1px solid var(--rule-soft)", color: "var(--ink-soft)", padding: "10px 16px", textAlign: "center", fontSize: 14 }}>
          Đã đưa {migrationStatus.imported} hồ sơ từ trình duyệt này vào tài khoản.
        </div>
      )}
      {migrationStatus.kind === "error" && (
        <div role="alert" style={{ background: "var(--paper-raised)", borderBottom: "1px solid var(--rule-soft)", color: "var(--crimson)", padding: "10px 16px", textAlign: "center", fontSize: 14 }}>
          Chưa đưa được hồ sơ từ trình duyệt vào tài khoản. Hồ sơ vẫn còn trong trình duyệt này.{" "}
          <button type="button" onClick={migrate} style={{ minHeight: 44, padding: "0 8px", border: "none", background: "none", color: "var(--accent)", textDecoration: "underline", font: "inherit", cursor: "pointer" }}>Thử lại</button>
        </div>
      )}
      <OnboardScreen
        onSubmit={handleSubmit}
        onPickLocal={() => (!landing ? migrate() : router.push(userId ? "/dashboard" : "/auth/signin?reason=save"))}
        dbCharts={dbCharts}
        listFailed={listFailed}
        onRetryList={() => void reloadCharts()}
        localVersion={localVersion}
        onDbDeleted={(id) => setDbCharts((cur) => (cur ? cur.filter((c) => c.id !== id) : cur))}
        signedIn={!!userEmail}
        landing={landing}
        submitting={creating}
      />
    </>
  );
}
