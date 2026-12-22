"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { BoMonLibrary } from "@/lib/server/bo-mon-db";
import { LINES, addTally, lineState, nineYearRounds, peakAt, waveLevel, personalMonth, personalYear, type Peak, type Tally, type ThanSo } from "@/lib/than-so";
import type { StoryFacts } from "@/lib/story-facts";
import { NumberArt } from "@/components/story/Volumes";
import { compoundOf } from "@/lib/bo-mon-keys";
import { BoMonPage, ChildReading, LifeAreas, Method, Reading, Sides, type BoMonProps } from "./BoMonPage";

const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const STAGES = ["Chu kỳ đầu", "Chu kỳ giữa", "Chu kỳ cuối"];
const AREAS = [["Sự nghiệp", "work"], ["Tài chính", "money"], ["Tình cảm", "bond"], ["Gia đình", "home"]];
const ages = ({ from, to }: Peak) => (to === null ? `Từ ${from} tuổi` : from === 0 ? `Tới ${to} tuổi` : `${from} đến ${to} tuổi`);

export function ThanSoScreen({ facts, profile, today, library, child, ...page }: BoMonProps & {
  facts: Pick<StoryFacts, "solar" | "number" | "steps">;
  profile: ThanSo;
  today: { year: number; month: number };
  library: BoMonLibrary;
}) {
  const [d, m, y] = facts.solar;
  const { birth, name, names, debts } = profile;
  const [year, setYear] = useState(Math.max(today.year, y));
  const [month, setMonth] = useState(today.month);
  const yearsRef = useRef<HTMLDivElement>(null);
  const monthsRef = useRef<HTMLDivElement>(null);
  // Màn hẹp: dải năm, tháng cuộn sẵn tới ô đang chọn.
  useEffect(() => {
    for (const { current: strip } of [yearsRef, monthsRef]) {
      const on = strip?.querySelector<HTMLElement>("[aria-pressed=true]");
      if (strip && on) strip.scrollLeft += on.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - on.offsetWidth) / 2;
    }
  }, []);
  const so = (n: number) => library[`so/${n}`];
  const note = (n: number, k: string) => so(n)?.notes?.[k];
  const chiSo = (id: string) => library[`chi_so/${id}`];
  const life = so(facts.number);
  const road = library[`duong_doi/${facts.number}`];
  const compound = compoundOf(facts.steps);
  const whole = compound && library[`so_ghep/${compound}`];
  const both = name && library[`ghep/${facts.number}-${name.number}`];
  const yearNumber = personalYear(d, m, year);
  const monthNumber = personalMonth(yearNumber, month);
  const nam = library[`nam/${yearNumber}`];
  const inMonth = library[`nam_thang/${yearNumber}-${monthNumber}`];
  const age = today.year - y;
  const isNow = ({ from, to }: Peak) => age >= from && (to === null || age < to);
  const rounds = nineYearRounds(d, m, y, today.year);
  const round = rounds.findIndex((r) => r.includes(year));
  const stage = peakAt(birth.cycles, year - y);
  const peak = peakAt(birth.peaks, year - y);
  const inStage = library[`nam_chang/${yearNumber}-${stage + 1}`];
  // Năm nay đứng giữa; chọn năm xa hơn thì dời khung tới năm ấy.
  const middle = Math.abs(year - today.year) > 5 ? year : today.year;
  const sameYears = rounds.flat().filter((yy) => yy !== year && personalYear(d, m, yy) === yearNumber);

  /** Một chỉ số: số lớn, tên và cách tính, lời đọc. */
  const row = (id: string, n: ReactNode, reading: ReactNode) => {
    const c = chiSo(id);
    return (
      <li key={id} id={`so-${id.replace(/_/g, "-")}`}>
        <strong>{n}</strong>
        <div><h3>{c?.title}</h3><p className="cx-dim">{c && upper(c.essence)}. {c?.description}</p></div>
        <div className="ts-say">{reading}</div>
      </li>
    );
  };
  /** Lời đọc riêng của con số trong vai trò ấy; thư viện thiếu thì dùng ghi chú ngắn của con số. */
  const read = (n: number, k: string, id: string) => {
    if (!n) return <p>Tên này không có {id === "linh_hon" ? "nguyên âm" : "phụ âm"} nên không ra con số.</p>;
    const r = library[`${id}/${n}`];
    return r ? <><p className="cx-lead">{upper(r.essence)}.</p><Reading entry={r} /></> : <p><b>Số {n}.</b> {note(n, k)}</p>;
  };
  const head = (id: string) => <><h3>{chiSo(id)?.title}</h3><p className="cx-dim">{chiSo(id)?.description}</p></>;

  const tiles: [string, string, ReactNode][] = [
    ["duong_doi", "duong-doi", facts.number],
    ["nam", "nam-thang", personalYear(d, m, today.year)],
    ...(name && names ? [
      ["su_menh", "so-su-menh", name.number], ["linh_hon", "so-linh-hon", name.vowel],
      ["nhan_cach", "so-nhan-cach", names.personality], ["truong_thanh", "so-truong-thanh", names.maturity],
    ] as [string, string, ReactNode][] : []),
    ["thai_do", "so-thai-do", birth.attitude], ["nang_luc", "so-nang-luc", birth.day],
    ...(names ? [["vuot_kho", "so-vuot-kho", names.balance], ["tu_duy", "so-tu-duy", names.mind]] as [string, string, ReactNode][] : []),
  ];

  const roles: [string, BoMonLibrary[string] | undefined][] = [
    [`Đường đời ${facts.number}`, road],
    ...(name && names ? [[`Sứ mệnh ${name.number}`, library[`su_menh/${name.number}`]], [`Linh hồn ${name.vowel}`, library[`linh_hon/${name.vowel}`]], [`Nhân cách ${names.personality}`, library[`nhan_cach/${names.personality}`]]] as [string, BoMonLibrary[string] | undefined][] : []),
    [`Thái độ ${birth.attitude}`, library[`thai_do/${birth.attitude}`]],
    [`Sinh ngày ${d}`, library[`ngay/${d}`]],
  ];
  const said = (key: string) => roles.map(([who, r]) => ({ who, text: r?.notes?.[key] }));

  return (
    <BoMonPage {...page} volume="thanso" openId="so-ngay-sinh"
      title={`Số đường đời ${facts.number}`}
      art={<NumberArt facts={facts} />}
      lead={child ? "Cộng các chữ số của ngày sinh rồi rút gọn. Họ tên và từng năm chưa đọc cho trẻ." : life && `Số ${facts.number}: ${life.essence}.`}>
      {child ? <ChildReading entries={[library[`tre_em/${facts.number}`]]} /> : <>
      <section id="tong-hop" className="cx-section">
        <h2>Các chỉ số của hồ sơ</h2>
        <ul className="ts-tiles">
          {tiles.map(([id, href, n]) => (
            <li key={id}><a className="ts-tile" href={`#${href}`}><strong>{n}</strong><b>{id === "nam" ? `Năm ${today.year}` : chiSo(id)?.title}</b><span>{chiSo(id)?.essence}</span></a></li>
          ))}
        </ul>
        {!name && <p className="bm-gap">Tên trong hồ sơ không có chữ cái Latinh nào, nên các số tính từ họ tên chưa có.</p>}
      </section>

        <section id="doi-song" className="cx-section">
          <h2>Trong đời sống</h2>
          <p className="bm-gap">Cùng một mặt của đời sống, mỗi con số nói một phần. Chỗ hai số nói giống nhau là nét đậm, chỗ nói ngược là nơi người này hay lưỡng lự. Các cảnh kể ra là ví dụ để soi, không phải chuyện chắc đã xảy ra.</p>
          {both && (
            <div className="bm-blend">
              <div className="cx-read">
                <div><h3>{upper(both.essence)}</h3><p className="cx-dim">Đường đời {facts.number} đi cùng sứ mệnh {name.number}.</p></div>
                <p className="cx-lead">{both.description}</p>
              </div>
              <Sides light={both.light_side!} shadow={both.shadow_side!} />
            </div>
          )}
          <LifeAreas areas={[...AREAS, ["Khi căng thẳng", "strain"]].map(([title, key]) => ({ title, items: said(key) }))} />
          {road?.notes?.try && <p className="bm-try"><b>Thử trong tuần.</b> {road.notes.try}</p>}
        </section>

      <section id="duong-doi" className="cx-section">
        <h2>Đường đời</h2>
        {life && (
          <>
            <div className="cx-read">
              <div>{head("duong_doi")}</div>
              <div className="bm-text"><p className="cx-lead">{(road ?? life).description}</p><p>{life.notes?.birth}</p></div>
            </div>
            <Sides light={(road ?? life).light_side!} shadow={(road ?? life).shadow_side!} />
            {whole && (
              <div className="bm-blend">
                <div className="cx-read">
                  <div><h3>Số ghép {compound}</h3><p className="cx-dim">Tổng các chữ số của ngày sinh trước khi rút gọn về {facts.number}. {upper(whole.essence)}.</p></div>
                  <div className="bm-text"><Reading entry={whole} lead /></div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <section id="chu-ky" className="cx-section">
        <h2>Chu kỳ vận số</h2>
        <p className="bm-gap">Năm cá nhân đi từ 1 tới 9 rồi mở vòng mới. Đoạn đi lên là lúc chuyện bên ngoài mở ra nhiều, đoạn đi xuống là lúc hợp để quay vào trong mà học và củng cố. Chọn một năm để đọc.</p>
        <Wave life={rounds.flat()} middle={middle} level={(yy) => waveLevel(personalYear(d, m, yy), rounds.findIndex((r) => r.includes(yy)))} number={(yy) => personalYear(d, m, yy)} year={year} today={today.year} onPick={setYear} />
        <div className="ts-life">
          <div className="ts-rounds" role="group" aria-label="Chọn năm trong đời">
            <h3>Cả đời, mỗi hàng một vòng chín năm</h3>
            {rounds.map((r, i) => {
              const s = peakAt(birth.cycles, r[0] - y);
              const opens = !i || s !== peakAt(birth.cycles, rounds[i - 1][0] - y);
              return (
                <div key={r[0]} className="ts-round" data-stage={s + 1}>
                  {opens && <p><b>{STAGES[s]}</b>, số {birth.cycles[s].number}</p>}
                  <div>
                    {r.map((yy) => {
                      const n = personalYear(d, m, yy);
                      const turn = birth.peaks.findIndex((p) => p.from > 0 && p.from === yy - y);
                      return (
                        <button key={yy} type="button" style={{ gridColumn: n }} aria-pressed={yy === year} data-now={yy === today.year || undefined} onClick={() => setYear(yy)}
                          aria-label={`${yy}, ${yy - y} tuổi, năm số ${n}${yy === today.year ? ", năm nay" : ""}${turn > 0 ? `, sang đỉnh ${turn + 1}` : ""}`}>
                          <strong>{n}</strong><span>{yy}</span>{turn > 0 && <i aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <ul className="ts-key"><li data-now>Năm nay</li><li><i />Năm sang đỉnh mới</li></ul>
          </div>
          <div className="ts-when" aria-live="polite">
            <p className="cx-dim">Vòng thứ {round + 1}, {STAGES[stage].toLowerCase()}</p>
            <h3>{year}, {year === y ? "năm sinh" : `${year - y} tuổi`}: năm số {yearNumber}</h3>
            {inStage && <><p className="cx-lead">{upper(inStage.essence)}.</p><Reading key={inStage.key} entry={inStage} />{AREAS.map(([title, key]) => inStage.notes?.[key] && <p key={key}><b>{title}.</b> {inStage.notes[key]}</p>)}</>}
            <p>Đang ở đỉnh {peak + 1}, số {birth.peaks[peak].number}, cùng thử thách {birth.challenges[peak]}.</p>
            {sameYears.length > 0 && (
              <div>
                <p className="cx-dim">Những năm khác cũng mang số {yearNumber}. Nhớ lại điều đã xảy ra ở các năm trước giúp thấy khuôn mẫu của riêng mình.</p>
                <div className="ts-same">{sameYears.map((yy) => <button key={yy} type="button" onClick={() => setYear(yy)}>{yy}<span>{yy === y ? "năm sinh" : `${yy - y} tuổi`}</span></button>)}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="nam-thang" className="cx-section">
        <h2>Năm và tháng cá nhân</h2>
        <div ref={yearsRef} className="ts-strip" role="group" aria-label="Chọn năm trong vòng">
          {rounds[round].map((yy) => (
            <button key={yy} type="button" aria-pressed={yy === year} onClick={() => setYear(yy)}><strong>{personalYear(d, m, yy)}</strong><span>{yy}</span></button>
          ))}
        </div>
        {nam && (
          <div aria-live="polite">
            <div className="cx-read">
              <div><h3>{year}: năm số {yearNumber}</h3><p className="cx-dim">{upper(nam.essence)}</p></div>
              <div className="bm-text"><p className="cx-lead">{nam.description}</p></div>
            </div>
              <div className="ts-three">
                {[...AREAS, ["Khi căng thẳng", "strain"], ["Thử trong tuần", "try"]].map(([title, key]) => nam.notes?.[key] && <div key={key}><h3>{title}</h3><p>{nam.notes[key]}</p></div>)}
              </div>
            <Sides light={nam.light_side!} shadow={nam.shadow_side!} />
          </div>
        )}
        <div ref={monthsRef} className="ts-strip ts-months" role="group" aria-label={`Chọn tháng của năm ${year}`}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((mm) => (
            <button key={mm} type="button" aria-pressed={mm === month} onClick={() => setMonth(mm)}><strong>{personalMonth(yearNumber, mm)}</strong><span>Tháng {mm}</span></button>
          ))}
        </div>
        <div className="ts-month" aria-live="polite">
          <h3>Tháng {month}/{year}, số {monthNumber}{inMonth && `: ${inMonth.essence}`}</h3>
          {inMonth ? <Reading key={inMonth.key} entry={inMonth} /> : <p>{library[`nam/${monthNumber}`]?.notes?.month}</p>}
        </div>
      </section>

      <section id="kim-tu-thap" className="cx-section">
        <h2>Ba chu kỳ và bốn đỉnh cao</h2>
        <div className="ts-intro">{head("chu_ky")}</div>
        <ol className="ts-three">
          {birth.cycles.map((c, i) => (
            <li key={i} data-on={isNow(c) || undefined}>
              <p className="cx-dim">{ages(c)}{isNow(c) && ", đang ở đây"}</p>
              <h3>{STAGES[i]}: số {c.number}</h3>
              {library[`chu_ky/${i + 1}-${c.number}`] ? <Reading entry={library[`chu_ky/${i + 1}-${c.number}`]} /> : <p>{note(c.number, "cycle")}</p>}
            </li>
          ))}
        </ol>
        <div className="ts-pyramid">
          <Pyramid solar={facts.solar} birth={birth} now={birth.peaks.findIndex(isNow)} />
          <div className="ts-intro">{head("kim_tu_thap")}</div>
        </div>
        <ol className="bm-rows">
          {birth.peaks.map((p, i) => {
            const t = library[`thu_thach/${birth.challenges[i]}`];
            return (
              <li key={i} data-on={isNow(p) || undefined}>
                <div><h3>Đỉnh cao {i + 1}</h3><p className="cx-dim ts-flush">{ages(p)}{isNow(p) && ", đang ở đây"}</p></div>
                <p><b>Số {p.number}.</b> {note(p.number, "peak")}</p>
                {t && <p><b>Thử thách {birth.challenges[i]}, {t.essence}.</b> {birth.challenges.indexOf(birth.challenges[i]) === i ? t.description : "Vẫn là bài học đã gặp ở đỉnh trước."}</p>}
              </li>
            );
          })}
        </ol>
      </section>

      <section id="su-menh" className="cx-section">
        <h2>Sứ mệnh</h2>
        {name && names ? (
          <>
            <div className="bm-words" role="img" aria-label={name.words.map((w) => `${w.word} ${w.number}`).join(", ")}>
              {name.words.map((w, i) => (
                <div key={i} className="bm-word">
                  <div>{w.letters.map((l, j) => <span key={j} data-vowel={l.vowel || undefined}><b>{l.char}</b><i>{l.value}</i></span>)}</div>
                  <strong>{w.number}</strong>
                </div>
              ))}
            </div>
            <p className="cx-dim">Ô đậm là nguyên âm.</p>
            <ul className="ts-rows">
              {row("su_menh", name.number, <>{read(name.number, "name", "su_menh")}{name.masters.map((n) => <p key={n}>Trong tên có chữ tự ra số {n}, nên đọc thêm số {n}: {so(n)?.essence}.</p>)}</>)}
              {row("linh_hon", name.vowel, read(name.vowel, "vowel", "linh_hon"))}
              {row("nhan_cach", names.personality, read(names.personality, "person", "nhan_cach"))}
              {row("truong_thanh", names.maturity, read(names.maturity, "mature", "truong_thanh"))}
              {row("tuong_quan", `${names.bridges.name} · ${names.bridges.vowel}`, ([["sứ mệnh", names.bridges.name], ["linh hồn", names.bridges.vowel]] as const).map(([k, n]) => {
                const b = library[`cau/${n}`];
                return b && <p key={k}><b>Đường đời với {k}: {n}, {b.essence}.</b> {b.description}</p>;
              }))}
              {row("thu_thach", [names.challenges.name, names.challenges.vowel, names.challenges.consonant].filter((n) => n !== null).join("\u00a0· "), ([["Sứ mệnh", names.challenges.name], ["Linh hồn", names.challenges.vowel], ["Nhân cách", names.challenges.consonant]] as const).map(([k, n]) => {
                const t = n !== null && library[`thu_thach/${n}`];
                return t && <p key={k}><b>{k}: {n}, {t.essence}.</b> {t.description}</p>;
              }))}
              {row("so_thieu", names.missing.join("\u00a0· ") || "Đủ", names.missing.length ? names.missing.map((n) => <div key={n}><p><b>Số {n}.</b> {!library[`so_thieu/${n}`] && note(n, "missing")}</p>{library[`so_thieu/${n}`] && <Reading entry={library[`so_thieu/${n}`]} />}</div>) : <p>Họ tên có đủ các số từ 1 đến 9.</p>)}
              {row("dam_me", names.passion.join("\u00a0· "), names.passion.map((n) => <div key={n}>{read(n, "passion", "dam_me")}</div>))}
              {row("no", debts.join("\u00a0· ") || "Không", debts.length ? debts.map((n) => <p key={n}><b>Số {n}, {library[`no/${n}`]?.essence}.</b> {library[`no/${n}`]?.description}</p>) : <p>Năm số chính không đi qua số nào trong bốn số này.</p>)}
            </ul>
          </>
        ) : <p className="bm-gap">Phần này tính từ họ tên. Tên trong hồ sơ chưa có chữ cái Latinh nào.</p>}
      </section>

      <section id="nang-luc" className="cx-section">
        <h2>Năng lực</h2>
        <div className="ts-charts">
          <Chart title="Ngày sinh" tally={profile.birthTally} />
          {names && <Chart title={`Tên gọi ${upper(names.given.word.toLowerCase())}`} tally={names.given.tally} />}
          {names && <Chart title="Tổng hợp" tally={addTally(profile.birthTally, names.given.tally)} />}
          <div className="ts-intro">{head("bieu_do")}{names && <p className="cx-dim">{chiSo("bieu_do_ten")?.description}</p>}</div>
        </div>
        <Lines tally={profile.birthTally} full={names && addTally(profile.birthTally, names.given.tally)} library={library} />
        <ul className="ts-counts">
          {profile.birthTally.map((n, i) => n > 0 && <li key={i}><strong>{String(i + 1).repeat(n)}</strong><p>{note(i + 1, n === 1 ? "one" : n === 2 ? "two" : "many")}</p></li>)}
        </ul>
        <ul className="ts-rows">
          {row("thai_do", birth.attitude, read(birth.attitude, "attitude", "thai_do"))}
          {row("nang_luc", birth.day, library[`ngay/${d}`] ? <><p className="cx-lead">Sinh ngày {d}: {library[`ngay/${d}`].essence}.</p><Reading entry={library[`ngay/${d}`]} />{[0, 3, 4].includes(d % 9) && <p className="cx-dim">Phần này theo sách của Cheiro. Ông gắn số 3 với kỷ luật, số 4 với phản biện, số 9 với tinh thần chiến đấu, khác nghĩa của các số này ở các chỉ số khác.</p>}</> : read(birth.day, "day", "ngay"))}
          {names && row("vuot_kho", names.balance, read(names.balance, "balance", "can_bang"))}
          {names && row("tu_duy", names.mind, read(names.mind, "mind", "tu_duy"))}
          {names && row("tiep_can", `${names.given.vowel} · ${names.given.name} · ${names.given.consonant}`, ([["Động lực", names.given.vowel], ["Năng lực", names.given.name], ["Thái độ", names.given.consonant]] as const).map(([k, n]) => note(n, "approach") && <p key={k}><b>{k}, số {n}:</b> {note(n, "approach")}.</p>))}
        </ul>
      </section>

      </>}

      <Method>
        <p>Phép tính theo cách Hans Decoz công bố ở <a href="https://www.worldnumerology.com/">World Numerology</a>. Số đường đời, tuổi của các đỉnh, biểu đồ ngày sinh và các trục theo lối thường gắn với tên David A. Phillips. Story chưa đọc trực tiếp sách của ông, phép tính được kiểm bằng một báo cáo mẫu. Bảng chữ cái và nghĩa gốc của các con số theo L. Dow Balliett, <cite>The Philosophy of Numbers</cite> (1908), <a href="https://archive.org/details/philosophyofnumb00ball">bản số hoá ở Internet Archive</a>. Ngày sinh và số trước khi rút gọn đọc theo Cheiro, <cite>Cheiro's Book of Numbers</cite>, <a href="https://archive.org/details/in.ernet.dli.2015.70770">cùng thư viện</a>. Lời theo từng mặt đời sống lấy thêm ý từ Clifford W. Cheasley, <cite>What&apos;s in Your Name</cite> (1916), <a href="https://archive.org/details/whatsinyourname00cheaiala">bản số hoá</a>, và Ariel Yvon Taylor, <cite>Numerology Made Plain</cite> (1926), <a href="https://archive.org/details/numerologymadepl00tayl_0">bản số hoá</a>.</p>
        <p>Các sách này nói về từng con số. Chỗ ghép hai số, ghép năm với tháng và đọc một số ở nhiều vai trò phần lớn do Story viết, dựa trên nghĩa của từng số.</p>
        <p>Chữ cái mang số theo thứ tự: A đến I là 1 đến 9, J đến R là 1 đến 9, S đến Z là 1 đến 8. Tên Việt bỏ dấu trước khi tính, Đ tính như D. Y được tính là nguyên âm vì trong tiếng Việt Y luôn đọc như I.</p>
        <p>Người Việt viết tên gọi ở cuối, nên tư duy lý trí và chỉ số tiếp cận lấy chữ cuối cùng. Trang nào lấy chữ đầu tiên thì cho kết quả khác.</p>
        <p>Các sách không thống nhất về chỗ dừng khi rút gọn. Ở đây số đường đời giữ 10, 11 và 22; các số khác giữ 11 và 22; năm, tháng, thử thách, số trưởng thành, chỉ số cân bằng và chỉ số tiếp cận rút về một chữ số. Thử thách của họ tên và cách tách ba phần của chỉ số tiếp cận là lối dùng phổ biến hiện nay, Story chưa tìm được sách gốc.</p>
        <p>Dáng lên xuống của chu kỳ vận số theo cách các báo cáo thần số học hiện nay hay vẽ. Story chưa tìm được sách gốc cho dáng này, nên nó là hình gợi ý, không phải phép đo năm tốt hay năm xấu.</p>
        <p>Đây là một cách nhìn lại mình, không phải phép đo tính cách.</p>
      </Method>
    </BoMonPage>
  );
}

/** Đường sóng mười một năm. Mỗi cột là một nút; đường vẽ bằng SVG kéo giãn theo khung, số và chấm là HTML nên không méo. */
function Wave({ life, middle, level, number, year, today, onPick }: {
  life: number[]; middle: number; level: (y: number) => number; number: (y: number) => number; year: number; today: number; onPick: (y: number) => void;
}) {
  const years = life.filter((yy) => Math.abs(yy - middle) <= 5);
  const ls = years.map(level);
  const [min, max] = [Math.min(...ls), Math.max(...ls)];
  const top = (l: number) => 82 - ((l - min) / (max - min || 1)) * 58;
  // Thêm một năm ở mỗi đầu để đường chạy ra tới mép khung.
  const pts = life.filter((yy) => Math.abs(yy - middle) <= 6).map((yy) => [yy - years[0] + 0.5, top(level(yy))]);
  const at = (i: number) => pts[Math.min(pts.length - 1, Math.max(0, i))];
  // Catmull-Rom sang Bézier: đường đi qua đúng từng điểm.
  const path = pts.slice(1).reduce((s, [x, y], i) => {
    const [a, b, c] = [at(i - 1), at(i), at(i + 2)];
    return `${s}C${b[0] + (x - a[0]) / 6} ${b[1] + (y - a[1]) / 6} ${x - (c[0] - b[0]) / 6} ${y - (c[1] - b[1]) / 6} ${x} ${y}`;
  }, `M${pts[0].join(" ")}`);
  return (
    <div className="ts-wave" role="group" aria-label="Chu kỳ vận số, chọn năm" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>
      <svg viewBox={`0 0 ${years.length} 100`} preserveAspectRatio="none" aria-hidden="true"><path d={path} /></svg>
      {years.map((yy, i) => (
        <button key={yy} type="button" style={{ gridColumn: i + 1 }} aria-pressed={yy === year} data-now={yy === today || undefined} aria-label={`${yy}, năm số ${number(yy)}${yy === today ? ", năm nay" : ""}`} onClick={() => onPick(yy)}>
          <span><strong style={{ top: `${top(ls[i])}%` }}>{number(yy)}</strong><i style={{ top: `${top(ls[i])}%` }} /></span>
          <b><span>{String(yy).slice(0, 2)}</span>{String(yy).slice(2)}</b>
        </button>
      ))}
    </div>
  );
}

/** Tháng, ngày, năm sinh ở đáy; bốn đỉnh ở trên, bốn thử thách ở dưới. */
function Pyramid({ solar: [d, m, y], birth, now }: { solar: StoryFacts["solar"]; birth: ThanSo["birth"]; now: number }) {
  const base = birth.cycles.map((c, i) => [70 + i * 110, 190, c.number, [`Tháng ${m}`, `Ngày ${d}`, `${y}`][i]] as const);
  const peaks = [[125, 122], [235, 122], [180, 64], [180, 14]] as const;
  const lows = [[125, 262], [235, 262], [180, 316], [180, 366]] as const;
  const dot = ([x, cy]: readonly [number, number], n: number, key: string, on?: boolean) => (
    <g key={key} data-on={on || undefined}><circle cx={x} cy={cy + 6} r="21" /><text x={x} y={cy + 7} dy="0.35em">{n}</text></g>
  );
  return (
    <svg className="ts-art" viewBox="0 -10 360 412" role="img"
      aria-label={`Bốn đỉnh ${birth.peaks.map((p) => p.number).join(", ")}; bốn thử thách ${birth.challenges.join(", ")}`}>
      <path d="M70 196 125 128 180 196 235 128 290 196M125 128 180 70 235 128M70 196C70 80 120 20 180 20S290 80 290 196" />
      <path className="ts-low" d="M70 196 125 268 180 196 235 268 290 196M125 268 180 322 235 268M70 196C70 312 120 372 180 372S290 312 290 196" />
      {base.map(([x, cy, n, label], i) => <g key={i} className="ts-base"><circle cx={x} cy={cy + 6} r="25" /><text x={x} y={cy + 7} dy="0.35em">{n}</text><title>{label}</title></g>)}
      {birth.peaks.map((p, i) => dot(peaks[i], p.number, `p${i}`, i === now))}
      <g className="ts-low">{birth.challenges.map((n, i) => dot(lows[i], n, `c${i}`))}</g>
    </svg>
  );
}

/** Chín ô theo lối Phillips: hàng trên 3 6 9, hàng dưới 1 4 7. */
function Chart({ title, tally }: { title: string; tally: Tally }) {
  return (
    <figure className="ts-chart">
      <div role="img" aria-label={`${title}: ${tally.flatMap((n, i) => (n ? [String(i + 1).repeat(n)] : [])).join(", ")}`}>
        {[3, 6, 9, 2, 5, 8, 1, 4, 7].map((n) => <span key={n} data-empty={!tally[n - 1] || undefined} data-long={tally[n - 1] > 3 || undefined}>{String(n).repeat(tally[n - 1] || 1)}</span>)}
      </div>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

function Lines({ tally, full, library }: { tally: Tally; full: Tally | null; library: BoMonLibrary }) {
  const list = LINES.map((line) => ({ line, state: lineState(tally, line), t: library[`truc/${line}`] })).filter((x) => x.t && x.state !== "part");
  const added = full ? LINES.filter((line) => lineState(tally, line) !== "full" && lineState(full, line) === "full") : [];
  return (
    <>
      <ul className="bm-rows">
        {list.map(({ line, state, t }) => (
          <li key={line}>
            <div><h3>{t.title}</h3><p className="cx-dim ts-flush">{[...line].join(", ")}: {state === "full" ? "đủ cả ba" : "trống cả ba"}</p></div>
            <p>{state === "full" ? t.light_side : t.shadow_side}</p>
            <p className="cx-dim">{t.description}</p>
          </li>
        ))}
      </ul>
      {!list.length && <p className="bm-gap">Trong ngày sinh không có trục nào đủ cả ba số hoặc trống cả ba số.</p>}
      {added.length > 0 && <p className="bm-gap">Cộng thêm tên gọi thì đủ thêm {added.map((l) => library[`truc/${l}`]?.title.toLowerCase()).filter(Boolean).join(", ")}.</p>}
    </>
  );
}
