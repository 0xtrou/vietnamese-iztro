"use client";

import { chartNavInfo } from "@/components/detail/DetailBar";

import Link from "next/link";
/**
 * Trang "Vận hạn" riêng: chọn Bản mệnh / Đại hạn / Lưu niên / Tiểu hạn + năm, dải Đại hạn,
 * luận giải vận hạn (LLM — PeriodSynthesisCard, logic giữ nguyên) và lối sang Luận giải chung / Cân xương.
 * Kỳ đang chọn đồng bộ lên URL (?periodKind=&refYear=) để chia sẻ được và để mở đúng kỳ trên Lá số.
 */
import { useEffect, useMemo, useState } from "react";
import { Astrolabe, BirthInput, MUTAGEN_LABELS, PeriodKind, resolvePeriod, resolvePhiHoa } from "@/lib/iztro-service";
import { AppNav } from "./nav/AppNav";
import { TimePath } from "./map/TimePath";
import { PeriodSynthesisCard } from "./map/PeriodCards";
import { useLayoutMode } from "./map/use-layout-mode";
import { Section } from "@/components/agent/agent-ui";
import { withBase } from "@/lib/base-path";
import { HOA_VAR } from "@/lib/mien";

export function VanHanScreen({
  astrolabe, input, chartId, isOwner, initialKind, initialYear,
}: {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  isOwner?: boolean;
  initialKind?: PeriodKind;
  initialYear?: number;
}) {
  const { desktop } = useLayoutMode();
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
    window.history.replaceState(null, "", withBase(url));
  }, [chartId, periodKind, refYear]);

  // URL có hash (#van-han) → cuộn tới sau khi render.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => document.getElementById(decodeURIComponent(id))?.scrollIntoView({ block: "start" }), 150);
    return () => clearTimeout(t);
  }, []);

  const year = periodKind === "natal" ? new Date().getFullYear() : refYear;
  const q = `periodKind=${periodKind}&refYear=${refYear}`;

  const hoa = resolvePhiHoa(astrolabe, period);

  return (
    <>
      <AppNav chart={chartNavInfo(chartId, input)} active="vanhan" isOwner={isOwner} input={input} />

      <main className="pg">
        <header className="pg-head pg-head-row">
          <div style={{ display: "grid", gap: 12 }}>
            <h1>Vận hạn</h1>
            <p style={{ maxWidth: "62ch", fontSize: 17, color: "var(--ink-soft)" }}>Chọn một chặng để xem vận đang đi qua cung nào.</p>
          </div>
          <Link href={`/chart/${chartId}?${q}`} className="btn btn-ghost" style={{ textDecoration: "none" }}>Xem trên lá số</Link>
        </header>

        <TimePath
          astrolabe={astrolabe}
          input={input}
          kind={periodKind}
          year={refYear}
          period={period}
          onKindChange={setPeriodKind}
          onYearChange={setRefYear}
          touch={!desktop}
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

        <div id="van-han" style={{ marginTop: 40, scrollMarginTop: 72 }}><div id="van-han-panel" role="tabpanel">
          <Section
            title={periodKind === "natal" ? "Bản Mệnh" : period.label}
            desc={`${periodKind === "natal" ? "Hôm nay" : "Năm"} ${year}, ${year - parseInt(input.date.split("-")[0]) + 1} tuổi${period.startBranch ? `. Mệnh vận hạn tại ${period.startBranch}. Tên cung bên cạnh gọi theo vận này.` : "."}`}
          >
            <dl className="pg-facts">
              {hoa.map((h) => (
                <div key={h.key}>
                  <dt style={{ color: HOA_VAR[h.key] }}>Hóa {MUTAGEN_LABELS[h.key]}</dt>
                  <dd>{h.starName}<small>{h.palaceName ? `cung ${h.palaceName}` : "không rõ cung"}</small></dd>
                </div>
              ))}
            </dl>
            {periodKind === "natal" && <p className="pg-dim">Chọn Đại hạn, Lưu niên hoặc Tiểu hạn để xem luận giải vận hạn.</p>}
          </Section>
          {periodKind !== "natal" && <PeriodSynthesisCard chartId={chartId} period={period} periodKind={periodKind} refYear={refYear} />}
        </div></div>
      </main>
    </>
  );
}
