"use client";

import Link from "next/link";
import { useState } from "react";
import { pairOfYears } from "@/lib/bo-mon-keys";
import { BRANCH_PAIRS, STEM_PAIRS, VERSE_SOURCES, caoLyScene, yearBranch, yearStem } from "@/lib/cao-ly";
import type { BoMonLibrary } from "@/lib/server/bo-mon-db";
import { BRANCHES, STEMS } from "@/lib/story-facts";
import { PairArt, YearStep, clampYear } from "@/components/story/Volumes";
import { BoMonPage, Method, Reading, Sides, type BoMonProps } from "./BoMonPage";

/** Tên cổ của năm ô, để bảng vẫn đọc được khi thư viện chưa tải được. */
const SCENES = ["Phú Quý", "Bần Tiện", "Vinh Hiển", "Đạt Đạo", "Biệt Ly"];
const AREAS = [["Tài lộc", "money"], ["Gia đạo", "home"], ["Con cái", "kids"], ["Nội ngoại", "kin"], ["Khi bất hoà", "quarrel"], ["Thử trong tuần", "try"]];

const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Hồ sơ trẻ em: không ghép cặp, chỉ nói vì sao và chỉ sang phần đọc hợp hơn. */
export function CaoLyChild(page: Omit<BoMonProps, "child">) {
  const base = `/dashboard/chart/${page.chartId}`;
  return (
    <BoMonPage {...page} volume="caoly" openId="ghep-tuoi" title="Cao Ly Đầu Hình" art={null}
      lead="Phép này đặt năm sinh của hai người cạnh nhau để nói chuyện vợ chồng. Hồ sơ đang mở là của trẻ dưới 16 tuổi, nên Story không ghép."
      tools={<div className="bm-who"><Link href={`${base}/hoang-dao`}>Nếp tính theo Hoàng Đạo</Link><Link href={`${base}/than-so`}>Nếp tính theo Thần số học</Link></div>}>
      {null}
    </BoMonPage>
  );
}

export function CaoLyScreen({ lunarYear, others, maxYear, library, ...page }: Omit<BoMonProps, "child"> & {
  lunarYear: number;
  /** Năm sinh muộn nhất được ghép, để không ghép với trẻ em. */
  maxYear: number;
  /** Hồ sơ khác giới của chủ tài khoản. */
  others: { id: string; name: string; year: number }[];
  library: BoMonLibrary;
}) {
  const male = page.input.gender === "male";
  const [year, setYear] = useState(others[0]?.year ?? clampYear(lunarYear + (male ? 2 : -2), maxYear));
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
          <YearStep year={year} onChange={setYear} max={maxYear} label={`Năm sinh âm lịch của ${male ? "người nữ" : "người nam"}`} />
          {others.map((o) => (
            <button key={o.id} type="button" aria-pressed={year === o.year} onClick={() => setYear(o.year)}>{o.name}, {o.year}</button>
          ))}
        </div>
      }>
      {pair?.notes?.verse && (
        <>
          <section id="loi-co" className="cx-section" aria-live="polite">
            <h2>Lời cổ của cặp này</h2>
            <blockquote className="cl-verse">
              {pair.notes.verse.split(", ").map((line, i, all) => <p key={line}>{line}{i < all.length - 1 ? "," : "."}</p>)}
            </blockquote>
            <div className="bm-pair">
              <div>
                <h3>Nghĩa của câu</h3>
                <p>{pair.notes?.verse_mean}</p>
                <p className="cx-dim">Câu cổ không rõ người viết, chép nguyên từ {VERSE_SOURCES.slice(0, 2).map((s, i) => <span key={s.url}>{i > 0 && " và "}<a href={s.url}>{s.title[0].toLowerCase() + s.title.slice(1)}</a></span>)}. Nghĩa đối chiếu với <a href={VERSE_SOURCES[2].url}>{VERSE_SOURCES[2].title}</a>.</p>
              </div>
              <div>
                <h3>Vì sao là câu này</h3>
                <p>Người xưa lấy can năm sinh của người nam, ở đây là {STEMS[stem]}, dò tới chi năm sinh của người nữ là {BRANCHES[branch]}. Mỗi can gặp mười hai chi có một bộ câu riêng.</p>
                <p>Bảng năm ô là một lối truyền khác, gọi cặp này là <a href="#doc-hom-nay">{SCENES[scene - 1]}</a>. Hai lối có chỗ nói ngược nhau. Story để cả hai cạnh nhau và không chọn bên nào đúng.</p>
              </div>
            </div>
          </section>

          <section id="doi-song" className="cx-section" aria-live="polite">
            <div className="cx-read">
              <div>
                <h2>{upper(pair.essence)}</h2>
                <p className="cx-dim">Can {STEMS[stem]} gặp chi {BRANCHES[branch]}, đọc cho hôm nay. Phần này do Story viết.</p>
              </div>
              <div className="bm-text"><p className="cx-lead">{pair.notes?.today}</p><p>{pair.description}</p></div>
            </div>
            <Sides light={pair.light_side!} shadow={pair.shadow_side!} />
            <div className="ts-three">
              {AREAS.map(([title, key]) => pair.notes?.[key] && <div key={key}><h3>{title}</h3><p>{pair.notes[key]}</p></div>)}
            </div>
            <div className="bm-pair">
              {people.map(([who, r]) => r && <div key={who}><p className="cx-dim">{who}</p><h3>{upper(r.essence)}</h3><Reading entry={r} /></div>)}
            </div>
          </section>
        </>
      )}

      <section id="doc-hom-nay" className="cx-section" aria-live="polite">
        <div className="cx-read">
          <div>
            <h2>Theo bảng năm ô: {SCENES[scene - 1]}</h2>
            <p className="cx-dim">{read ? `${upper(read.essence)}. ` : ""}Người xưa dùng tên này với nghĩa {read?.notes?.old ?? "nặng lời hơn cách đọc hôm nay"}.</p>
          </div>
          <p className="cx-lead">{read?.description ?? "Chưa tải được phần đọc. Phần tính ở trên vẫn đúng."}</p>
        </div>
        {read && <Sides light={read.light_side!} shadow={read.shadow_side!} />}
        {read && (
          <div className="ts-three">
            {AREAS.map(([title, key]) => read.notes?.[key] && <div key={key}><h3>{title}</h3><p>{read.notes[key]}</p></div>)}
          </div>
        )}
      </section>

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
        <p>Ngoài bảng năm ô còn một lối truyền khác: mỗi can của nam gặp mỗi chi của nữ có một câu Hán Việt riêng. Story chép câu theo hai bản, chỗ chép lệch thì đối chiếu với <cite>Ngọc Hạp Chính Tông</cite>. Vài cặp chi liền nhau dùng chung một câu.</p>
        <p>Lời cổ được giữ như tư liệu. Phần đọc hôm nay, gồm cả 120 cặp can và chi, do Story viết, để hai người có một chuyện mà nói với nhau. Kết quả không nói hai người có nên lấy nhau hay ở được với nhau bao lâu.</p>
      </Method>
    </BoMonPage>
  );
}
