"use client";

import { useState, type ReactNode } from "react";
import { BRANCH_GRID } from "@/components/map/map-data";
import { FEATURES, type FeatureKey } from "@/components/nav/features";
import { BRANCHES, SIGNS, STEMS, moonSign, noBreak, sunSign, type StoryFacts } from "@/lib/story-facts";
import { yearBranch, yearStem } from "@/lib/cao-ly";
import { CHILD_UNDER, ageOn, latestAdultYear } from "@/lib/tre-em";
import { withBase } from "@/lib/base-path";
import "./volumes.css";

export const VOLUME_ORDER: FeatureKey[] = ["tuvi", "hoangdao", "thanso", "canxuong", "caoly"];

/** Tranh bìa, nền trong suốt: chủ thể nằm ở 62% phía dưới, phần trên để trống cho chữ. */
export const VolumeArt = ({ name, className }: { name: FeatureKey; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={className} src={withBase(`/art/${name}.webp`)} alt="" width={720} height={1080} loading="lazy" decoding="async" />
);

const starsOfMenh = (f: StoryFacts) => (f.palaces.find((p) => p.name === "Mệnh")?.stars ?? []).map(noBreak);

/** Kết quả ngắn, hiện trên gáy sách. */
function shortFact(key: FeatureKey, f: StoryFacts): string {
  if (key === "tuvi") return starsOfMenh(f)[0] ?? "Vô chính diệu";
  if (key === "hoangdao") return sunSign(f);
  if (key === "thanso") return `Số ${f.number}`;
  if (key === "canxuong") return f.weight.total;
  return `${STEMS[f.stem]} ${BRANCHES[f.branch]}`;
}

/** Kệ năm tập: mỗi bộ môn một gáy sách, tập đang mở hiện hình và dữ kiện tính từ ngày sinh. Dùng ở trang chủ và Tổng quan. */
export function Volumes({ facts, open, onOpen, actions }: {
  facts: StoryFacts;
  open: FeatureKey;
  onOpen: (key: FeatureKey) => void;
  actions?: Partial<Record<FeatureKey, ReactNode>>;
}) {
  const [chosenYear, setOtherYear] = useState<number | null>(null);
  const child = ageOn(facts.solar) < CHILD_UNDER;
  const maxYear = latestAdultYear();
  const otherYear = chosenYear ?? clampYear(facts.solar[2] + (facts.gender === "male" ? 2 : -2), maxYear);
  const other = [yearStem(otherYear), yearBranch(otherYear)];
  const [stem, branch] = facts.gender === "male" ? [facts.stem, other[1]] : [other[0], facts.branch];

  const pages: Record<FeatureKey, { fact: string; art: ReactNode; more?: ReactNode }> = {
    tuvi: {
      fact: starsOfMenh(facts).length ? `Cung Mệnh có ${starsOfMenh(facts).join(", ")}.` : "Cung Mệnh không có chính tinh.",
      art: <PalaceArt facts={facts} />,
    },
    hoangdao: { fact: `Mặt\u00a0Trời ở ${sunSign(facts)}, Mặt\u00a0Trăng ở ${moonSign(facts)}.`, art: <SkyArt facts={facts} /> },
    thanso: { fact: `Ngày sinh cộng lại còn số ${facts.number}.`, art: <NumberArt facts={facts} /> },
    canxuong: {
      fact: `Ngày giờ sinh nặng ${facts.weight.total}.`,
      art: <ScaleArt facts={facts} />,
      more: <dl className="vol-parts">{facts.weight.parts.map((p) => <div key={p.label}><dt>{p.value}</dt><dd>{p.chi} chỉ</dd></div>)}</dl>,
    },
    caoly: child ? { fact: "Phép ghép tuổi vợ chồng, không ghép cho trẻ dưới 16 tuổi.", art: null } : {
      fact: `Can ${STEMS[stem]} gặp chi ${BRANCHES[branch]}.`,
      art: <PairArt stem={stem} branch={branch} />,
      more: <YearStep year={otherYear} onChange={setOtherYear} max={maxYear} label="Năm sinh âm lịch của người kia" />,
    },
  };

  return (
    // ph-no-capture: mọi dữ kiện đều suy ra từ ngày sinh.
    <div className="vols-box ph-no-capture">
      <div className="vols">
        {VOLUME_ORDER.map((key) => {
          const { label, desc } = FEATURES.find((x) => x.key === key)!;
          const on = open === key;
          const { fact, art, more } = pages[key];
          return (
            <section key={key} className="vol t-resize" data-vol={key} data-open={on}>
              <VolumeArt name={key} className="vol-cover" />
              <h3>
                <button type="button" className="vol-spine" aria-expanded={on} aria-controls={`vol-${key}`} onClick={() => onOpen(key)}>
                  <small>{shortFact(key, facts)}</small><b>{label}</b>
                </button>
              </h3>
              <div id={`vol-${key}`} className="vol-page" {...(!on && ({ inert: "" } as object))}>
                <div className="vol-inner">
                  <div className="vol-title"><p>{fact}</p><VolumeArt name={key} /></div>
                  <div className="vol-side">
                    {art && <div className="vol-art">{art}</div>}
                    <p>{desc}</p>
                    {more}
                    {actions?.[key] && !(child && key === "caoly") && <div className="vol-actions">{actions[key]}</div>}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const clampYear = (year: number, max: number) => Math.max(1900, Math.min(max, year));

export function YearStep({ year, onChange, label, max }: { year: number; onChange: (year: number) => void; label: string; max: number }) {
  return (
    <div className="vol-step" role="group" aria-label={label}>
      <span>Người kia sinh năm</span>
      <button type="button" aria-label="Lùi một năm" disabled={year <= 1900} onClick={() => onChange(year - 1)}>−</button>
      <output>{year}</output>
      <button type="button" aria-label="Tiến một năm" disabled={year >= max} onClick={() => onChange(year + 1)}>+</button>
    </div>
  );
}

function PalaceArt({ facts }: { facts: StoryFacts }) {
  const at = BRANCHES.indexOf(facts.palaces.find((p) => p.name === "Mệnh")!.branch);
  const linked = [4, 6, 8].map((n) => BRANCHES[(at + n) % 12]);
  const point = (b: string) => BRANCH_GRID[b].map((n) => Math.min(Math.max(n - 0.5, 0), 2)).reverse().join(",");
  return (
    <div className="art-palaces" role="img" aria-label="Mười hai cung của lá số Tử Vi">
      {facts.palaces.map((p) => (
        <span key={p.branch} data-on={p.name === "Mệnh" ? "menh" : linked.includes(p.branch) ? "linked" : undefined}
          style={{ gridRow: BRANCH_GRID[p.branch][0] + 1, gridColumn: BRANCH_GRID[p.branch][1] + 1 }}>
          <b>{p.name}</b>{p.stars.map((s) => <i key={s}>{s}</i>)}
        </span>
      ))}
      <svg viewBox="0 0 2 2" preserveAspectRatio="none">
        <polygon points={[BRANCHES[at], linked[0], linked[2]].map(point).join(" ")} />
        <polyline points={`${point(BRANCHES[at])} ${point(linked[1])}`} />
      </svg>
    </div>
  );
}

/** Vòng hoàng đạo: 0 độ ở bên trái, đi ngược chiều kim đồng hồ. Giữa vòng là pha trăng thật của ngày sinh. */
function SkyArt({ facts }: { facts: StoryFacts }) {
  const place = (deg: number, r: number) => [-Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
  const age = (facts.moon - facts.sun + 360) % 360;
  const lit = age > 180 ? 360 - age : age;
  const signs = [facts.sun, facts.moon].map((d) => Math.floor(d / 30));
  return (
    <svg className="art-sky" viewBox="-200 -200 400 400" role="img" aria-label={`Vòng hoàng đạo, Mặt Trời ở ${sunSign(facts)}, Mặt Trăng ở ${moonSign(facts)}`}>
      <circle r="196" /><circle r="152" />
      {SIGNS.map((s, i) => {
        const mid = i * 30 + 15;
        const [x, y] = place(mid, 174);
        const [[x1, y1], [x2, y2]] = [place(i * 30, 152), place(i * 30, 196)];
        return (
          <g key={s}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <text data-on={signs.includes(i) || undefined} transform={`translate(${x} ${y}) rotate(${mid < 180 ? 90 - mid : 270 - mid})`} dy="0.35em">{s}</text>
          </g>
        );
      })}
      <g className="art-orbit" style={{ transform: `rotate(${-facts.sun}deg)` }}><line x1="-62" x2="-112" /><circle className="art-sun" cx="-128" r="13" /></g>
      <g className="art-orbit" style={{ transform: `rotate(${-facts.moon}deg)` }}><line x1="-62" x2="-119" /><circle className="art-moon" cx="-128" r="8" /></g>
      <circle className="art-dark" r="50" />
      <path className="art-lit" transform={age > 180 ? "scale(-1 1)" : undefined}
        d={`M0-50A50 50 0 0 1 0 50A${Math.abs(Math.cos((lit * Math.PI) / 180)) * 50} 50 0 0 ${lit < 90 ? 0 : 1} 0-50Z`} />
    </svg>
  );
}

export function NumberArt({ facts }: { facts: Pick<StoryFacts, "solar" | "number" | "steps"> }) {
  return (
    <div className="art-number" role="img" aria-label={`Ngày ${facts.solar.join("/")} cho số ${facts.number}`}>
      <div>{facts.steps.map(([sum, total], i) => <span key={i}>{sum} = <b>{total}</b></span>)}</div>
      <strong key={facts.number}>{facts.number}</strong>
    </div>
  );
}

/** Cân đòn: bốn phần cân lượng nằm trên đĩa, quả cân đứng đúng vạch của tổng (vạch chia theo chỉ). */
function ScaleArt({ facts }: { facts: StoryFacts }) {
  const x = (chi: number) => 170 + ((chi - 20) / 55) * 290;
  let y = 262;
  return (
    <svg className="art-scale" viewBox="4 0 476 300" role="img" aria-label={`Cân đòn chỉ ${facts.weight.total}`}>
      <path className="art-cord" d="M132 4V94M66 96L18 262M66 96L114 262" />
      <path className="art-beam" d="M44 96H468" />
      {Array.from({ length: 56 }, (_, i) => i + 20).map((chi) => <circle key={chi} cx={x(chi)} cy="96" r={chi % 10 ? 1.4 : 3.4} />)}
      {[2, 3, 4, 5, 6, 7].map((n) => <text key={n} x={x(n * 10)} y="76">{n}</text>)}
      {facts.weight.parts.map((p, i) => {
        const h = p.chi * 2;
        y -= h;
        return <rect key={p.label} x="32" y={y} width="68" height={h - 2} opacity={1 - i * 0.2} />;
      })}
      <path className="art-pan" d="M8 262H124C120 284 98 292 66 292S12 284 8 262Z" />
      <g className="art-weight" style={{ transform: `translateX(${x(facts.weight.totalChi)}px)` }}>
        <path className="art-cord" d="M0 88V176" />
        <path className="art-pan" d="M-13 176H13L26 246Q0 258-26 246Z" />
      </g>
    </svg>
  );
}

export function PairArt({ stem, branch }: { stem: number; branch: number }) {
  const [cx, cy] = [62 + stem * 38, 40 + branch * 28];
  return (
    <svg className="art-pair" viewBox="0 0 430 372" role="img" aria-label={`Bảng can chi, ô ${STEMS[stem]} và ${BRANCHES[branch]}`}>
      <rect className="art-band" x="-17" y="8" width="34" height="354" rx="17" style={{ transform: `translateX(${cx}px)` }} />
      <rect className="art-band" x="0" y="-13" width="424" height="26" rx="13" style={{ transform: `translateY(${cy}px)` }} />
      {STEMS.map((s, i) => <text key={s} x={62 + i * 38} y="26" data-on={i === stem || undefined}>{s}</text>)}
      {BRANCHES.map((b, j) => <text key={b} x="22" y={44 + j * 28} data-on={j === branch || undefined}>{b}</text>)}
      {BRANCHES.map((b, j) => STEMS.map((s, i) => <circle key={s + b} cx={62 + i * 38} cy={40 + j * 28} r="2.6" />))}
      <circle className="art-meet" r="12" style={{ transform: `translate(${cx}px, ${cy}px)` }} />
    </svg>
  );
}
