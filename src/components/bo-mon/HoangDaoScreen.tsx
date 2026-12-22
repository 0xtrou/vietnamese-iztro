"use client";

import Link from "next/link";
import type { Figure, HoangDao, Planet } from "@/lib/hoang-dao";
import type { BoMonLibrary } from "@/lib/server/bo-mon-db";
import { PLANET_NAME, childSkyKeys, houseSignKeys, pairKey, signsOf as signIndexes, sunMoonKeys } from "@/lib/bo-mon-keys";
import { SIGNS } from "@/lib/story-facts";
import { BoMonPage, ChildReading, LifeAreas, Method, Reading, Sides, type BoMonProps } from "./BoMonPage";
import { MomentForm, gmt } from "./MomentForm";
import { GLYPH, WheelArt } from "./WheelArt";

const ELEMENTS = ["lua", "dat", "khi", "nuoc"];
const MODES = ["dong", "tinh", "chuyen"];
/** Mảng đời sống: khoá ghi chú và nhà ứng với nó. */
const AREAS = [["Sự nghiệp", "work", 10], ["Tài chính", "money", 2], ["Tình cảm", "bond", 7], ["Gia đình", "home", 4], ["Khi căng thẳng", "strain", 12]] as const;
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const signOf = (lon: number) => Math.floor(lon / 30);
const degree = (lon: number) => {
  const minutes = Math.floor((lon % 30) * 60);
  return `${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, "0")}′`;
};

export function HoangDaoScreen({ sky, figures, rulers, library, child, ...page }: BoMonProps & {
  sky: HoangDao;
  figures: Figure[];
  /** Hành tinh chủ của mười hai cung. */
  rulers: Planet[];
  library: BoMonLibrary;
}) {
  const exact = !!sky.cusps;
  const signsOf = (key: Planet, lon: number) => signIndexes(sky, key, lon).map((i) => SIGNS[i]);
  const sunMoon = sunMoonKeys(sky).map((k) => library[k]).filter(Boolean);
  const cung = (name: string) => library[`cung/${SIGNS.indexOf(name)}`];
  const at = Object.fromEntries(sky.planets.map((p) => [p.key, p])) as Record<Planet, HoangDao["planets"][number]>;
  const asc = sky.cusps && SIGNS[signOf(sky.cusps[0])];
  const mc = sky.cusps && SIGNS[signOf(sky.cusps[9])];
  const count = (kind: "element" | "constitution", key: string) => sky.planets.filter((p) => library[`cung/${signOf(p.lon)}`]?.notes?.[kind] === key).length;
  const balance = [["element", "nguyen_to", ELEMENTS], ["constitution", "the", MODES]] as const;
  /** "Sao Kim, đứng ở Kim Ngưu, nhà 9". */
  const where = (key: Planet) => `${PLANET_NAME[key]}, đứng ở ${SIGNS[signOf(at[key].lon)]}, nhà ${at[key].house}`;
  const rulerOf = (house: number) => rulers[signOf(sky.cusps![house - 1])];
  const houseSigns = houseSignKeys(sky).map((k) => library[k]);
  const half = (houses: number[]) => sky.planets.filter((p) => houses.includes(p.house!)).length;
  const up = half([7, 8, 9, 10, 11, 12]);
  const east = half([10, 11, 12, 1, 2, 3]);
  const sides = [[up >= sky.planets.length / 2 ? "up" : "down", up], [east >= sky.planets.length / 2 ? "east" : "west", east]] as const;
  const nodeSign = SIGNS[signOf(sky.node.lon)];
  const groups = [
    ["Góc thuận", [60, 120]], ["Góc căng", [45, 90, 135, 180]], ["Đứng cùng một chỗ", [0]],
  ] as [string, number[]][];

  const cards = [
    { title: "Mặt Trời", role: "Chỗ đứng và lòng tự trọng", signs: signsOf("sun", at.sun.lon), note: "sun" },
    { title: "Mặt Trăng", role: "Cảm xúc và thói quen", signs: signsOf("moon", at.moon.lon), note: "moon" },
    { title: "Cung Mọc", role: "Dáng vẻ khi gặp người khác", signs: asc ? [asc] : [], note: "asc" },
  ];

  return (
    <BoMonPage {...page} volume="hoangdao" openId="ban-do-sao"
      title={`Mặt Trời ở ${cards[0].signs.join(" hoặc ")}`}
      art={<WheelArt sky={sky} names={PLANET_NAME} />}
      lead={asc
        ? `Mặt Trăng ở ${cards[1].signs[0]}, cung Mọc là ${asc}, Thiên Đỉnh ở ${mc}. Vòng ngoài là mười hai cung hoàng đạo, bên trái là chân trời phía đông lúc chào đời.`
        : `Mặt Trăng ở ${cards[1].signs.join(" hoặc ")}. Vị trí tính cho giữa khung giờ sinh. Cung Mọc và mười hai nhà cần giờ đồng hồ và nơi sinh.`}
      tools={!exact && page.isOwner && <div className="bm-who"><Link href="#gio-sinh">Thêm giờ và nơi sinh</Link></div>}>
      {child ? <ChildReading entries={childSkyKeys(sky).map((k) => library[k])} /> : <>
      <section id="ba-diem-chinh" className="cx-section">
        <h2>Ba điểm đọc đầu tiên</h2>
        <div className="bm-cards">
          {cards.map((c) => (
            <article key={c.title}>
              <p className="cx-dim">{c.title}. {c.role}.</p>
              <h3>{c.signs.length ? c.signs.join(" hoặc ") : "Chưa rõ"}</h3>
              {c.signs.map((s) => cung(s) && <p key={s}>{c.signs.length > 1 && <b>{s}: </b>}{cung(s).notes?.[c.note]}</p>)}
              {!c.signs.length && <p>Cung Mọc đổi khoảng hai tiếng một lần nên cần giờ đồng hồ và nơi sinh.</p>}
            </article>
          ))}
        </div>
        {sunMoon.map((r) => (
          <div key={r.key} className="bm-blend">
            <div className="cx-read">
              <div><h3>{upper(r.essence)}</h3><p className="cx-dim">{r.title}</p></div>
              <p className="cx-lead">{r.description}</p>
            </div>
            <Sides light={r.light_side!} shadow={r.shadow_side!} />
          </div>
        ))}
        {asc && (
          <p className="bm-gap"><b>Chủ tinh lá số.</b> Cung Mọc {asc} do {PLANET_NAME[rulerOf(1)]} làm chủ tinh. Hành tinh này là {where(rulerOf(1)).split(", ").slice(1).join(", ")}, nên {library[`nha/${at[rulerOf(1)].house}`]?.essence} là nơi người này hay tìm thấy mình.</p>
        )}
      </section>

        <section id="doi-song" className="cx-section">
          <h2>Trong đời sống</h2>
          <p className="bm-gap">Câu mở đầu mỗi mảng đọc từ Mặt Trời và Mặt Trăng, sau đó là phần của từng hành tinh{exact ? " và của nhà ứng với mảng ấy" : ""}. Chỗ các hành tinh nói ngược nhau thường là chỗ người này thấy mình khó xử. Các cảnh kể ra là ví dụ để soi, không phải chuyện chắc đã xảy ra.</p>
          <LifeAreas areas={AREAS.map(([title, key, house]) => ({
            title,
            lead: sunMoon.flatMap((r) => r.notes?.[key] ?? []),
            items: [
              ...(exact && houseSigns[house - 1] ? [{ who: `${houseSigns[house - 1].title}, chủ tinh là ${where(rulerOf(house))}`, text: houseSigns[house - 1].description }] : []),
              ...sky.planets.flatMap((p) => signsOf(p.key, p.lon).map((s) => ({ who: `${PLANET_NAME[p.key]} ở ${s}`, text: library[`sao_cung/${p.key}/${SIGNS.indexOf(s)}`]?.notes?.[key] }))),
            ],
          }))} />
        </section>

      <section id="hanh-tinh" className="cx-section">
        <h2>Mười hành tinh</h2>
        <ul className="bm-rows">
          {sky.planets.map(({ key, lon, house, retrograde, dignity }) => {
            const p = library[`hanh_tinh/${key}`];
            const signs = signsOf(key, lon);
            const inside = house && library[`sao_nha/${key}/${house}`];
            // Chưa biết giờ mà hành tinh đứng sát ranh giới thì chưa chắc cung, nên không nói thế mạnh yếu.
            const states = [signs.length === 1 && dignity, retrograde && "retrograde"].flatMap((k) => (k && library[`tu_the/${k}`]) || []);
            return (
              <li key={key}>
                <div>
                  <h3><span aria-hidden="true">{GLYPH[key]}</span>{PLANET_NAME[key]}</h3>
                  <p className="cx-dim">{p && `${upper(p.essence)}. `}{signs.join(" hoặc ")}{exact && ` ${degree(lon)}, nhà ${house}`}{states.map((s) => `, ${s.title.toLowerCase()}`)}</p>
                </div>
                <div className="bm-read">
                  {signs.map((s) => ({ s, r: library[`sao_cung/${key}/${SIGNS.indexOf(s)}`] })).map(({ s, r }) => r && <div key={s}><h4>Ở {s}: {r.essence}</h4><Reading entry={r} /></div>)}
                </div>
                <div className="bm-read">
                  {inside ? <div><h4>Ở nhà {house}: {inside.essence}</h4><Reading entry={inside} /></div> : p && <p className="cx-dim">{p.description}</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="bm-pair">
          {["home", "exalted", "detriment", "fall", "retrograde"].filter((k) => sky.planets.some((p) => p.dignity === k || (k === "retrograde" && p.retrograde))).map((k) => library[`tu_the/${k}`]).filter(Boolean).map((s) => (
            <div key={s.key}><h3>{s.title}</h3><p>{s.description}</p></div>
          ))}
        </div>
      </section>

      <section id="giao-diem" className="cx-section">
        <h2>La Hầu và Kế Đô</h2>
        <div className="bm-pair">
          <div>
            <h3>La Hầu (Nút Bắc) ở {nodeSign}{sky.node.house && `, nhà ${sky.node.house}`}</h3>
            <p>Phía nên đi tới: {cung(nodeSign)?.notes?.node}.</p>
          </div>
          <div>
            <h3>Kế Đô (Nút Nam) ở {SIGNS[(signOf(sky.node.lon) + 6) % 12]}{sky.node.house && `, nhà ${((sky.node.house + 5) % 12) + 1}`}</h3>
            <p>Phía đã quen: {cung(SIGNS[(signOf(sky.node.lon) + 6) % 12])?.essence}. Dùng được ngay, nhưng ở mãi thì ít lớn thêm.</p>
          </div>
        </div>
        <p className="bm-gap">Đây là hai điểm đường đi của Mặt Trăng cắt hoàng đạo, còn gọi là La Hầu và Kế Đô. Chúng luôn đối nhau.</p>
      </section>

      <section id="can-bang" className="cx-section">
        <h2>Phần nào đậm, phần nào nhạt</h2>
        <div className="bm-pair">
          {balance.map(([kind, table, keys]) => {
            const counts = keys.map((k) => count(kind, k));
            const most = Math.max(...counts);
            return (
              <div key={kind}>
                <dl className="bm-count">
                  {keys.map((k, i) => (
                    <div key={k}>
                      <dt>{library[`${table}/${k}`]?.title}</dt>
                      <dd><span aria-hidden="true">{Array.from({ length: sky.planets.length }, (_, n) => <i key={n} data-on={n < counts[i] || undefined} />)}</span>{counts[i]}</dd>
                    </div>
                  ))}
                </dl>
                {most > 0 && keys.filter((_, i) => counts[i] === most).map((k) => <p key={k}>{library[`${table}/${k}`]?.description}</p>)}
              </div>
            );
          })}
          {exact && sides.map(([k, n]) => {
            const side = library[`phia/${k}`];
            return side && <div key={k}><h3>{side.title}: {Math.max(n, sky.planets.length - n)} trên {sky.planets.length}</h3><p>{upper(side.essence)}. {n * 2 === sky.planets.length ? "Hai phía bằng nhau, nên nét này nhẹ." : side.description}</p></div>;
          })}
        </div>
      </section>

      <section id="muoi-hai-nha" className="cx-section">
        <h2>Mười hai nhà</h2>
        {sky.cusps ? (
          <ol className="bm-houses">
            {sky.cusps.map((lon, i) => {
              const h = library[`nha/${i + 1}`];
              const inside = sky.planets.filter((p) => p.house === i + 1).map((p) => PLANET_NAME[p.key]);
              return (
                <li key={i} data-on={inside.length > 0 || undefined}>
                  <p className="cx-dim">Nhà {i + 1}, đỉnh nhà ở {SIGNS[signOf(lon)]} {degree(lon)}</p>
                  {h && <h3>{h.essence[0].toUpperCase() + h.essence.slice(1)}</h3>}
                  {h && <p>{h.description}</p>}
                  {houseSigns[i] && <><p><b>{upper(houseSigns[i].essence)}.</b></p><Reading entry={houseSigns[i]} /></>}
                  {inside.length > 0 && <p><b>{inside.join(", ")}</b></p>}
                  <p className="cx-dim">Chủ tinh: {where(rulerOf(i + 1))}.</p>
                </li>
              );
            })}
          </ol>
        ) : <p className="bm-gap">Mười hai nhà chia bầu trời theo chân trời nơi sinh, nên chỉ tính được khi có giờ đồng hồ và nơi sinh.</p>}
      </section>

      <section id="goc-chieu" className="cx-section">
        <h2>Góc chiếu</h2>
        {figures.length > 0 && (
          <div className="bm-pair">
            {figures.map((f, i) => {
              const h = library[`hinh/${f.kind}`];
              return h && (
                <div key={i}>
                  <h3>{h.title}</h3>
                  <p className="cx-dim">{f.planets.map((k) => PLANET_NAME[k]).join(", ")}{f.kind === "cluster" ? `, cùng ở ${SIGNS[signOf(at[f.planets[0]].lon)]}` : f.kind === "tsquare" ? `, đỉnh ở ${PLANET_NAME[f.planets[2]]}` : ""}</p>
                  <p>{h.description}</p>
                </div>
              );
            })}
          </div>
        )}
        {groups.map(([title, angles]) => {
          const list = sky.aspects.filter((x) => angles.includes(x.angle));
          if (!list.length) return null;
          return (
            <div key={title} className="bm-aspects">
              <h3>{title}</h3>
              <ul>
                {list.map(({ a, b, angle, off }) => {
                  const g = library[`goc/${angle}`];
                  // Sao đi chậm hơn đặt giọng cho góc chiếu.
                  const slow = library[`hanh_tinh/${b}`];
                  const pair = library[pairKey(a, b, angle)];
                  return (
                    <li key={a + b}>
                      <b>{PLANET_NAME[a]} và {PLANET_NAME[b]}</b>
                      <span className="cx-dim">{g?.title ?? "Góc"} {angle}°, lệch {off.toFixed(1).replace(".", ",")}°</span>
                      {pair ? <><h4>{upper(pair.essence)}</h4><Reading entry={pair} /></> : g && <p>{g.essence[0].toUpperCase() + g.essence.slice(1)}. {angle === 0 ? g.description : (angles[0] === 60 ? slow?.light_side : slow?.shadow_side)}</p>}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        {!sky.aspects.length && <p className="bm-gap">Không có hai hành tinh nào đứng ở góc sách gốc có kể tới.</p>}
      </section>

      </>}

      {page.isOwner && <MomentForm key={JSON.stringify(page.input.moment)} chartId={page.chartId} input={page.input} offset={sky.offset} />}

      <Method>
        <p>Theo Sepharial, <cite>Astrology: How to Make and Read Your Own Horoscope</cite> (bản 1920), <a href="https://www.gutenberg.org/ebooks/46963">Project Gutenberg số 46963</a>. Nghĩa của từng cung, từng nhà, từng hành tinh và góc chiếu được viết lại bằng tiếng Việt từ sách này.</p>
        <p>Hành tinh trong từng cung, từng nhà và từng cặp hành tinh theo Max Heindel và Augusta Foss Heindel, <cite>The Message of the Stars</cite> (1918), <a href="https://archive.org/details/messageofstarses00heiniala">bản số hoá ở Internet Archive</a>. Mặt Trời ghép với Mặt Trăng theo Alan Leo, <cite>Astrology for All</cite> (1899), <a href="https://archive.org/details/astrologyforall00leogoog">cùng thư viện</a>. Lời theo từng mặt đời sống lấy thêm ý từ Evangeline Adams, <cite>Astrology: Your Place Among the Stars</cite> (1930), <a href="https://archive.org/details/astrologyyourpla007413mbp">bản số hoá ở Internet Archive</a>, và Alan Leo, <cite>The Key to Your Own Nativity</cite>, <a href="https://archive.org/details/in.ernet.dli.2015.128062">cùng thư viện</a>. Story lấy ý chính của sách, bỏ phần đoán bệnh tật và sự kiện, ví dụ đời thường là của Story.</p>
        <p>Các sách này ra trước khi tìm thấy Sao Diêm Vương, nên lời đọc của sao này, của La Hầu, Kế Đô và của các hình ghép là do Story viết theo cách hiểu phổ biến hiện nay.</p>
        <p>Vị trí nhìn từ tâm Trái Đất, trên hoàng đạo của ngày sinh, tính bằng Astronomy Engine và đã đối chiếu với dữ liệu NASA JPL Horizons, sai dưới 0,02 độ. La Hầu, Kế Đô là vị trí trung bình. Mười hai nhà chia theo Placidus như bảng trong sách. Bảng nhà và lá số mẫu in trong sách được dùng để kiểm lại phép tính.</p>
        <p>Chủ tinh của từng cung và bốn mức Chủ quản, Vượng, Tù, Suy theo Ptolemy, <cite>Tetrabiblos</cite>, <a href="https://www.gutenberg.org/ebooks/70850">bản dịch Ashmand ở Project Gutenberg</a>. Cách này chỉ dùng bảy hành tinh nhìn thấy bằng mắt, nên Bọ Cạp thuộc Sao Hỏa, Bảo Bình thuộc Sao Thổ, Song Ngư thuộc Sao Mộc.</p>
        <p>Hai hành tinh được kể là có góc nếu sai không quá 6° so với góc 0, 90, 120, 180 độ, 4° với góc 60 độ, 2° với góc 45 và 135 độ. Sách không ghi độ lệch, đây là lựa chọn của Story.</p>
        <p>{exact
          ? `Giờ sinh ${page.input.moment!.clock} ở ${page.input.moment!.place} được hiểu theo giờ ${gmt(sky.offset)}. Sinh ở Việt Nam thì múi giờ theo lịch sử đổi giờ của từng miền.`
          : "Chưa có giờ đồng hồ nên lấy giữa khung giờ sinh, giờ GMT+7. Mặt Trăng có thể lệch chừng nửa độ."} Toạ độ tỉnh thành lấy từ GeoNames (CC BY 4.0).</p>
        <p>Các mô tả nói về khuynh hướng để tự quan sát, không phải lời đoán trước.</p>
      </Method>
    </BoMonPage>
  );
}
