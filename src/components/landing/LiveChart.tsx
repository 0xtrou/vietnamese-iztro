"use client";

import { BRANCH_GRID, BRANCH_ORDER, relationsOf } from "@/components/map/map-data";
import { Skel } from "@/components/skeleton/Skel";
import type { Astrolabe } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { MIEN_LABEL, MIEN_VAR, mienOf, type Mien } from "@/lib/mien";
import { Reveal } from "./motion";

// Theo chiều kim đồng hồ từ góc trên trái, để phím Tab và thứ tự hiện khớp với mắt nhìn.
const RING = [...BRANCH_ORDER.slice(5), ...BRANCH_ORDER.slice(0, 5)];

/** Điểm chạm của một cung lên ô giữa, tính trong khung 2×2. */
function anchor(branch: string): string {
  const [row, col] = BRANCH_GRID[branch];
  const at = (n: number) => Math.min(Math.max(n - 0.5, 0), 2);
  return `${at(col)},${at(row)}`;
}

interface GridProps {
  astrolabe: Astrolabe;
  chartKey: string;
  example: boolean;
  picked: string;
  /** Không có = chỉ để nhìn. */
  onPick?: (palace: string) => void;
  /** Chỉ tên cung, dùng làm bộ chọn nhỏ. */
  mini?: boolean;
}

/** Lá số 12 cung. Cung đang chọn được nối với cung đối và hai cung tam hợp. */
export function ChartGrid({ astrolabe, chartKey, example, picked, onPick, mini }: GridProps) {
  const pickedBranch = astrolabe.palaces.find((p) => p.name === picked)!.earthlyBranch;
  const { trine, opposite } = relationsOf(pickedBranch);
  const Cell = onPick ? "button" : "div";
  return (
    // ph-no-capture: lá số suy ra từ ngày sinh, không đưa vào bản ghi phiên.
    <div className={`home-grid ph-no-capture${mini ? " is-mini" : ""}`} aria-hidden={onPick ? undefined : true}>
      <Reveal key={chartKey} className="home-cells" role="group" aria-label={example ? "Lá số ví dụ, 12 cung" : "Lá số của bạn, 12 cung"}>
        {RING.map((branch, i) => {
          const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
          if (!palace) return null;
          const [row, col] = BRANCH_GRID[branch];
          const mien = mienOf(palace.name);
          return (
            <Cell
              key={branch}
              className="home-cell"
              data-linked={branch === opposite || trine.includes(branch) || undefined}
              data-picked={palace.name === picked || undefined}
              {...(onPick && { type: "button" as const, "aria-pressed": palace.name === picked, onClick: () => onPick(palace.name) })}
              style={{ gridRow: row + 1, gridColumn: col + 1, background: mien ? MIEN_VAR[mien] : undefined }}
            >
              <span className="t-stagger-line" style={{ transitionDelay: `calc(var(--stagger-stagger) * ${i})` }}>
                <strong>{palace.name}</strong>
                {!mini && <>
                  {palace.majorStars.map((s) => <span key={s.name} className="home-star">{s.name}</span>)}
                  {palace.minorStars.length > 0 && <span className="home-minor">{palace.minorStars.map((s) => s.name).join(", ")}</span>}
                  <small>{palace.heavenlyStem} {branch}</small>
                </>}
              </span>
            </Cell>
          );
        })}
      </Reveal>
      <div className="home-center">
        <Reveal key={pickedBranch} aria-hidden="true">
          <svg className="t-stagger-line" viewBox="0 0 2 2" preserveAspectRatio="none">
            <polygon points={[pickedBranch, ...trine].map(anchor).join(" ")} />
            <polyline points={`${anchor(pickedBranch)} ${anchor(opposite)}`} />
          </svg>
        </Reveal>
        {mini ? <strong>{picked}</strong> : (
          <p>
            <strong>{example ? "Lá số ví dụ" : "Lá số của bạn"}</strong>
            <span>{astrolabe.chineseDate.split(" - ")[0]}, {astrolabe.fiveElementsClass}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function MienLegend() {
  return (
    <ul className="home-legend">
      {(Object.keys(MIEN_LABEL) as Mien[]).map((m) => <li key={m}><i style={{ background: MIEN_VAR[m] }} />{MIEN_LABEL[m]}</li>)}
    </ul>
  );
}

/** Lời đọc ngắn của một cung: nghĩa của cung và từng chính tinh trong cung, lấy từ kho tri thức. */
export function PalaceReading({ astrolabe, palaceName }: { astrolabe: Astrolabe; palaceName: string }) {
  const { index, status } = useKnowledge();
  const palace = astrolabe.palaces.find((p) => p.name === palaceName)!;
  const { trine, opposite } = relationsOf(palace.earthlyBranch);
  const nameAt = (branch: string) => astrolabe.palaces.find((p) => p.earthlyBranch === branch)?.name;
  const stars = palace.majorStars;
  return (
    <Reveal>
      <h2 className="t-stagger-line">Cung {palaceName}</h2>
      <div className="t-stagger-line t-stagger-line--2">
        {index ? <p>{index.palaceByName.get(palaceName)?.essence}</p>
          : status === "error" ? <p>Chưa tải được lời đọc. Lá số vẫn được an đầy đủ.</p>
          : <p aria-label="Đang tải lời đọc"><Skel w="100%" /><Skel w="72%" /></p>}
        {stars.length === 0
          ? <p>Cung này không có chính tinh.</p>
          : index && <dl>{stars.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{index.starByName.get(s.name)?.archetype}</dd></div>)}</dl>}
        <p className="home-links">Nét nối trên lá số: cung đối {nameAt(opposite)}, tam hợp {trine.map(nameAt).join(" và ")}.</p>
      </div>
    </Reveal>
  );
}
