"use client";

import { useState } from "react";
import { pairOfYears } from "@/lib/bo-mon-keys";
import { BRANCH_PAIRS, STEM_PAIRS, caoLyScene, yearBranch, yearStem } from "@/lib/cao-ly";
import type { BoMonLibrary } from "@/lib/server/bo-mon-db";
import { BRANCHES, STEMS } from "@/lib/story-facts";
import { PairArt, YearStep } from "@/components/story/Volumes";
import { BoMonPage, Method, Reading, Sides, type BoMonProps } from "./BoMonPage";

/** Tên cổ của năm ô, để bảng vẫn đọc được khi thư viện chưa tải được. */
const SCENES = ["Phú Quý", "Bần Tiện", "Vinh Hiển", "Đạt Đạo", "Biệt Ly"];

export function CaoLyScreen({ lunarYear, others, library, ...page }: BoMonProps & {
  lunarYear: number;
  /** Hồ sơ khác giới của chủ tài khoản. */
  others: { id: string; name: string; year: number }[];
  library: BoMonLibrary;
}) {
  const male = page.input.gender === "male";
  const [year, setYear] = useState(others[0]?.year ?? lunarYear + (male ? 2 : -2));
  const [man, woman] = male ? [lunarYear, year] : [year, lunarYear];
  const [stem, branch] = [yearStem(man), yearBranch(woman)];
  const scene = caoLyScene(stem, branch);
  const read = library[`canh/${scene}`];
  const pair = library[pairOfYears(stem, branch)];
  const people = [[`Người nam, can ${STEMS[stem]}`, library[`can/${stem}`]], [`Người nữ, chi ${BRANCHES[branch]}`, library[`chi/${branch}`]]] as const;
  return (
    <BoMonPage {...page} volume="caoly" openId="ghep-tuoi"
      title={`Can ${STEMS[stem]} gặp chi ${BRANCHES[branch]}`}
      art={<PairArt stem={stem} branch={branch} />}
      lead={`Nam sinh năm ${STEMS[stem]} ${BRANCHES[yearBranch(man)]} (${man}), nữ sinh năm ${STEMS[yearStem(woman)]} ${BRANCHES[branch]} (${woman}). Người xưa lấy can của người nam và chi của người nữ.`}
      tools={
        <div className="bm-who">
          <YearStep year={year} onChange={setYear} label={`Năm sinh âm lịch của ${male ? "người nữ" : "người nam"}`} />
          {others.map((o) => (
            <button key={o.id} type="button" aria-pressed={year === o.year} onClick={() => setYear(o.year)}>{o.name}, {o.year}</button>
          ))}
        </div>
      }>
      <section id="doc-hom-nay" className="cx-section" aria-live="polite">
        <div className="cx-read">
          <div>
            <h2>{read?.essence ? read.essence[0].toUpperCase() + read.essence.slice(1) : SCENES[scene - 1]}</h2>
            <p className="cx-dim">Lời cổ của ô này là {SCENES[scene - 1]}{read?.notes?.old && `, nghĩa là ${read.notes.old}`}.</p>
          </div>
          <p className="cx-lead">{read?.description ?? "Chưa tải được phần đọc. Phần tính ở trên vẫn đúng."}</p>
        </div>
        {read && <Sides light={read.light_side!} shadow={read.shadow_side!} />}
      </section>

      {pair && (
        <section id="hai-nguoi" className="cx-section" aria-live="polite">
          <div className="cx-read">
            <div>
              <h2>{pair.essence[0].toUpperCase() + pair.essence.slice(1)}</h2>
              <p className="cx-dim">Riêng cho can {STEMS[stem]} gặp chi {BRANCHES[branch]}.</p>
            </div>
            <p className="cx-lead">{pair.description}</p>
          </div>
          <Sides light={pair.light_side!} shadow={pair.shadow_side!} />
          <div className="bm-pair">
            {people.map(([who, r]) => r && <div key={who}><p className="cx-dim">{who}</p><h3>{r.essence[0].toUpperCase() + r.essence.slice(1)}</h3><Reading entry={r} /></div>)}
          </div>
        </section>
      )}

      <section id="bang-can-chi" className="cx-section">
        <h2>Bảng can chi</h2>
        <div className="bm-scroll" tabIndex={0} role="region" aria-label="Bảng can chi đầy đủ">
          <table className="bm-table">
            <thead><tr><th scope="col">Nữ, chi năm sinh</th>{STEM_PAIRS.map((s, i) => <th key={s} scope="col" data-on={i === stem % 5 || undefined}>Nam {s}</th>)}</tr></thead>
            <tbody>
              {BRANCH_PAIRS.map((b, j) => (
                <tr key={b}>
                  <th scope="row" data-on={j === branch % 6 || undefined}>{b}</th>
                  {STEM_PAIRS.map((s, i) => {
                    const on = i === stem % 5 && j === branch % 6;
                    return <td key={s} data-on={on || undefined} aria-current={on || undefined}>{SCENES[caoLyScene(i, j) - 1]}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Method>
        <p>Năm sinh tính theo âm lịch: người sinh trước Tết thuộc năm cũ. Mười can gộp thành năm cặp, mười hai chi gộp thành sáu cặp, mỗi ô ứng với một trong năm lời cổ.</p>
        <p>Bảng này lưu truyền trong dân gian. Story đối chiếu bốn bản chép trên mạng, <a href="https://lasotuvi.com.vn/cach-xem-vo-chong-co-hop-tuoi-khong.html">trong đó có bản này</a>, và cả bốn cho cùng kết quả. Có sách in mang tên <cite>Cao Ly Đầu Hình</cite> của Đoàn Văn Đâu, nhưng Story chưa đối chiếu được với sách ấy.</p>
        <p>Bảng cổ nói về hôn nhân nam nữ nên cách tính cần một can của nam và một chi của nữ.</p>
        <p>Lời cổ được giữ như tư liệu. Phần đọc hôm nay, gồm cả 120 cặp can và chi, do Story viết, để hai người có một chuyện mà nói với nhau. Kết quả không nói hai người có nên lấy nhau hay ở được với nhau bao lâu.</p>
      </Method>
    </BoMonPage>
  );
}
