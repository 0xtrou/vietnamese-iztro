"use client";

import { chartNavInfo } from "@/components/detail/DetailBar";

import Link from "next/link";
/**
 * Trang "Vận hạn" riêng: chọn Bản mệnh / Đại hạn / Lưu niên / Tiểu hạn + năm, dải Đại hạn,
 * luận giải vận hạn (LLM — PeriodSynthesisCard, logic giữ nguyên) và lối sang Luận giải chung / Cân xương.
 * Kỳ đang chọn đồng bộ lên URL (?periodKind=&refYear=) để chia sẻ được và để mở đúng kỳ trên Lá số.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Astrolabe, BirthInput, MUTAGEN_LABELS, PeriodKind, resolvePeriod, resolvePhiHoa } from "@/lib/iztro-service";
import { AppNav } from "./nav/AppNav";
import { TimePath } from "./map/TimePath";
import { PeriodSynthesisCard } from "./map/PeriodCards";
import { useLayoutMode } from "./map/use-layout-mode";
import { Section } from "@/components/agent/agent-ui";
import { withBase } from "@/lib/base-path";
import { HOA_VAR } from "@/lib/mien";
import { TONE_LABEL, buildPeriodLayers } from "@/lib/interpretation/period-layers";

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
  // Lúc vừa mở thì không ghi: replaceState chen vào server action đang chạy làm Next tải lại trang, menu đang mở bị đóng.
  const inUrl = useRef(`${periodKind}|${refYear}`);
  useEffect(() => {
    if (inUrl.current === `${periodKind}|${refYear}`) return;
    inUrl.current = `${periodKind}|${refYear}`;
    const url = `/dashboard/chart/${chartId}/van-han?periodKind=${periodKind}&refYear=${refYear}${window.location.hash}`;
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
  const layers = useMemo(() => buildPeriodLayers(astrolabe, period), [astrolabe, period]);

  return (
    <>
      <AppNav chart={chartNavInfo(chartId, input)} active="vanhan" isOwner={isOwner} input={input} />

      <main className="pg">
        <header className="pg-head pg-head-row">
          <div style={{ display: "grid", gap: 12 }}>
            <h1>Vận hạn</h1>
            <p style={{ maxWidth: "62ch", fontSize: 17, color: "var(--ink-soft)" }}>Chọn một chặng để xem vận đang đi qua cung nào.</p>
          </div>
          <div className="pg-actions">
            {periodKind !== "natal" && <a href="#bai-luan" className="btn btn-ghost" style={{ textDecoration: "none" }}>Tới bài luận</a>}
            <Link href={`/dashboard/chart/${chartId}?${q}`} className="btn btn-ghost" style={{ textDecoration: "none" }}>Xem trên lá số</Link>
          </div>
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
          {periodKind !== "natal" && (
            <Section
              title="Các lớp vận gặp nhau"
              desc="Chỗ vận này chạm vào Hóa hoặc sao đã có sẵn trên lá số. Từ đây trở xuống, cung gọi theo tên gốc của Bản Mệnh."
            >
              {layers.meetings.length ? (
                <ul className="pg-list pg-meet">
                  {layers.meetings.map((m) => (
                    <li key={m.branch + m.title} className="pg-item">
                      <span>
                        <span><b>Cung {m.palace}</b> <span className="pg-badge" data-tone={m.tone}>{TONE_LABEL[m.tone]}</span></span>
                        <span>{m.title}</span>
                        <span className="pg-dim">{m.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pg-dim">Vận này không chạm vào Hóa hay sao cùng loại nào đã có sẵn. Các lớp vận đi tách nhau.</p>
              )}
            </Section>
          )}
          {layers.luuSao.length > 0 && (
            <Section title={`Sao lưu năm ${refYear}`} desc="Chín sao đi động theo từng năm. Lưu Thái Tuế ở cung nào thì việc của cung đó được nhắc nhiều nhất trong năm.">
              <dl className="pg-facts pg-facts-3">
                {layers.luuSao.map((s) => (
                  <div key={s.name}>
                    <dt>Lưu {s.name}</dt>
                    <dd>{s.palace}<small>tại {s.branch}</small></dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}
          {periodKind !== "natal" && <div id="bai-luan" style={{ scrollMarginTop: 24, marginBottom: 34 }}><PeriodSynthesisCard chartId={chartId} period={period} periodKind={periodKind} refYear={refYear} /></div>}
          {isOwner && periodKind !== "natal" && (
            <Section title="Điều bạn quan sát" desc="Ghi lại lúc này, vài tháng sau đọc lại để so với bài luận.">
              <Link href={`/dashboard/chart/${chartId}/nhat-ky?van=${encodeURIComponent(period.label)}`} className="btn btn-ghost" style={{ textDecoration: "none", justifySelf: "start" }}>Ghi vào nhật ký</Link>
            </Section>
          )}
        </div></div>
      </main>
    </>
  );
}
