"use client";

/**
 * Trang "Vận hạn" riêng: chọn Bản mệnh / Đại hạn / Lưu niên / Tiểu hạn + năm, dải Đại hạn,
 * luận giải vận hạn (LLM — PeriodSynthesisCard, logic giữ nguyên) và lối sang Luận giải chung / Cân xương.
 * Kỳ đang chọn đồng bộ lên URL (?periodKind=&refYear=) để chia sẻ được và để mở đúng kỳ trên Lá số.
 */
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Astrolabe, BirthInput, PeriodKind, resolvePeriod } from "@/lib/iztro-service";
import { AppNav } from "./nav/AppNav";
import { TimePath } from "./map/TimePath";
import { CanXuongLinkCard, OverviewLinkCard, PeriodSynthesisCard } from "./map/PeriodCards";
import { useLayoutMode } from "./map/use-layout-mode";

export function VanHanScreen({
  astrolabe, input, chartId, isOwner, initialKind, initialYear, canXuongPreview,
}: {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  isOwner?: boolean;
  initialKind?: PeriodKind;
  initialYear?: number;
  canXuongPreview?: { totalWeight: string };
}) {
  const router = useRouter();
  const { phone } = useLayoutMode();
  const [periodKind, setPeriodKind] = useState<PeriodKind>(initialKind ?? "decadal");
  const [refYear, setRefYear] = useState<number>(initialYear ?? new Date().getFullYear());

  const refDate = useMemo(
    () => (periodKind === "natal" ? new Date() : new Date(`${refYear}-06-15`)),
    [periodKind, refYear],
  );
  const period = useMemo(() => resolvePeriod(astrolabe, periodKind, refDate), [astrolabe, periodKind, refDate]);

  // Đồng bộ kỳ lên URL (không thêm lịch sử).
  useEffect(() => {
    const url = `/chart/${chartId}/van-han?periodKind=${periodKind}&refYear=${refYear}${window.location.hash}`;
    window.history.replaceState(null, "", url);
  }, [chartId, periodKind, refYear]);

  // URL có hash (#van-han) → cuộn tới sau khi render.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => document.getElementById(decodeURIComponent(id))?.scrollIntoView({ block: "start" }), 150);
    return () => clearTimeout(t);
  }, []);

  const q = `periodKind=${periodKind}&refYear=${refYear}`;
  const subtitle = `${input.gender === "male" ? "Nam" : "Nữ"} · ${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`;

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <AppNav chart={{ id: chartId, name: input.name, subtitle }} active="vanhan" isOwner={isOwner} input={input} />

      <main style={{ maxWidth: 1440, margin: "0 auto", boxSizing: "border-box", padding: `20px clamp(16px, 3vw, 32px) 64px` }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px 16px", marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "2px 12px", minWidth: 0 }}>
            <h1 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: phone ? 24 : 28, fontWeight: 500, whiteSpace: "nowrap" }}>Vận hạn</h1>
            <span style={{ fontSize: 14, color: "var(--ink-soft)" }}>{periodKind === "natal" ? "Bản Mệnh" : period.label}</span>
          </div>
          <a
            href={`/chart/${chartId}?${q}`}
            style={{ minHeight: 44, display: "inline-flex", alignItems: "center", padding: "0 16px", borderRadius: 8, border: "1px solid var(--rule)", color: "var(--ink)", textDecoration: "none", fontSize: 14, fontWeight: 500, whiteSpace: "nowrap" }}
          >
            Xem vận hạn này trên lá số →
          </a>
        </div>

        <TimePath
          astrolabe={astrolabe}
          input={input}
          kind={periodKind}
          year={refYear}
          period={period}
          onKindChange={setPeriodKind}
          onYearChange={setRefYear}
          touch={phone}
          onSelectDecadal={(branch) => {
            const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
            const range = palace?.decadal?.range as [number, number] | undefined;
            if (!range) return;
            const midAge = Math.floor((range[0] + range[1]) / 2);
            const birthYear = parseInt(input.date.split("-")[0]);
            setRefYear(birthYear + midAge);
            setPeriodKind("decadal");
          }}
        />

        <div id="van-han" style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24, scrollMarginTop: 72 }}>
          {periodKind !== "natal" && (
            <PeriodSynthesisCard chartId={chartId} period={period} periodKind={periodKind} refYear={refYear} />
          )}
          <OverviewLinkCard
            label={periodKind === "natal" ? "Bản Mệnh" : period.label}
            onOpen={() => router.push(`/chart/${chartId}/overview?${q}`)}
          />
          <CanXuongLinkCard preview={canXuongPreview} onOpen={() => router.push(`/chart/${chartId}/can-xuong`)} />
        </div>
      </main>
    </div>
  );
}
