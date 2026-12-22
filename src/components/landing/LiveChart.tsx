"use client";

import { BRANCH_GRID, BRANCH_ORDER } from "@/components/map/map-data";
import { Skel } from "@/components/skeleton/Skel";
import type { Astrolabe } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { MIEN_LABEL, MIEN_VAR, mienOf, type Mien } from "@/lib/mien";
import { Reveal } from "./motion";

// Theo chiều kim đồng hồ từ góc trên trái, để phím Tab và thứ tự hiện khớp với mắt nhìn.
const RING = [...BRANCH_ORDER.slice(5), ...BRANCH_ORDER.slice(0, 5)];

export function LiveChart({ astrolabe, chartKey, example, picked, onPick }: {
  astrolabe: Astrolabe;
  chartKey: string;
  example: boolean;
  picked: string;
  onPick: (palace: string) => void;
}) {
  return (
    // ph-no-capture: lá số suy ra từ ngày sinh, không đưa vào bản ghi phiên.
    <div className="home-chart ph-no-capture">
      <div className="home-grid">
      <Reveal key={chartKey} className="home-cells" role="group" aria-label={example ? "Lá số ví dụ, 12 cung" : "Lá số của bạn, 12 cung"}>
        {RING.map((branch, i) => {
          const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
          if (!palace) return null;
          const [row, col] = BRANCH_GRID[branch];
          const mien = mienOf(palace.name);
          return (
            <button
              key={branch}
              type="button"
              className="home-cell"
              aria-pressed={palace.name === picked}
              onClick={() => onPick(palace.name)}
              style={{ gridRow: row + 1, gridColumn: col + 1, background: mien ? MIEN_VAR[mien] : undefined }}
            >
              <span className="t-stagger-line" style={{ transitionDelay: `calc(var(--stagger-stagger) * ${i})` }}>
                <strong>{palace.name}</strong>
                {palace.majorStars.map((s) => <span key={s.name} className="home-star">{s.name}</span>)}
                {palace.minorStars.length > 0 && <span className="home-minor">{palace.minorStars.map((s) => s.name).join(", ")}</span>}
                <small>{palace.heavenlyStem} {branch}</small>
              </span>
            </button>
          );
        })}
      </Reveal>
        <div className="home-center" aria-hidden="true">{picked}</div>
        <div className="home-reading" aria-live="polite">
          <PalaceReading key={picked} astrolabe={astrolabe} palaceName={picked} />
        </div>
      </div>
      <div className="home-legend">
        <span>{example ? "Lá số ví dụ: nam, 16/8/1995, giờ Dần" : "Lá số theo ngày giờ bạn nhập"}</span>
        <ul>
          {(Object.keys(MIEN_LABEL) as Mien[]).map((m) => <li key={m}><i style={{ background: MIEN_VAR[m] }} />{MIEN_LABEL[m]}</li>)}
        </ul>
      </div>
    </div>
  );
}

/** Lời đọc ngắn của một cung: nghĩa của cung và từng chính tinh trong cung, lấy từ kho tri thức. */
export function PalaceReading({ astrolabe, palaceName }: { astrolabe: Astrolabe; palaceName: string }) {
  const { index, status } = useKnowledge();
  const stars = astrolabe.palaces.find((p) => p.name === palaceName)?.majorStars ?? [];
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
      </div>
    </Reveal>
  );
}
