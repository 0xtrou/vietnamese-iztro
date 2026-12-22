import { numberKeys, pairKey, pairOfYears, signsOf, skyKeys, sunMoonKeys } from "@/lib/bo-mon-keys";
import { caoLyScene, yearBranch, yearStem } from "@/lib/cao-ly";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { RULERS, figures, hoangDao } from "@/lib/hoang-dao";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { BRANCHES, SIGNS, STEMS, storyFacts } from "@/lib/story-facts";
import { LINES, lineState, nineYearRounds, peakAt, personalMonth, personalYear, thanSo, waveLevel } from "@/lib/than-so";
import { loadBoMon, type BoMonLibrary, type Discipline } from "./bo-mon-db";

export const DISCIPLINES: readonly Discipline[] = ["hoangdao", "thanso", "caoly"];

const pick = (library: BoMonLibrary, key: string) => {
  const r = library[key];
  return r ? { title: r.title, essence: r.essence, description: r.description, light: r.light_side, shadow: r.shadow_side, notes: r.notes } : null;
};
const round = (n: number) => Math.round(n * 100) / 100;
const position = (lon: number) => ({ sign: SIGNS[Math.floor(lon / 30)], degree: round(lon % 30) });

/** Dữ kiện + phần đọc của một bộ môn cho agent (tool get_discipline). */
export async function exportDiscipline(input: BirthInput, name: string, discipline: Discipline, partnerYear?: number): Promise<unknown> {
  if (discipline === "caoly") {
    const own = calculateCanXuongFromBirthInput(input).lunar.year;
    const [man, woman] = input.gender === "male" ? [own, partnerYear!] : [partnerYear!, own];
    const [stem, branch] = [yearStem(man), yearBranch(woman)];
    const keys = { pair: pairOfYears(stem, branch), man: `can/${stem}`, woman: `chi/${branch}` };
    const library = await loadBoMon(discipline, Object.values(keys));
    return { manLunarYear: man, womanLunarYear: woman, stem: STEMS[stem], branch: BRANCHES[branch], reading: pick(library, `canh/${caoLyScene(stem, branch)}`), pair: pick(library, keys.pair), man: pick(library, keys.man), woman: pick(library, keys.woman) };
  }
  const astrolabe = computeAstrolabe(input);
  if (discipline === "thanso") {
    const { solar, number, steps } = storyFacts(astrolabe, input);
    const [d, m, y] = solar;
    const profile = thanSo(solar, name);
    const { birth, birthTally, name: words, names, debts } = profile;
    const now = new Date(Date.now() + 7 * 3_600_000);
    const year = now.getUTCFullYear();
    const thisYear = personalYear(d, m, year);
    const month = personalMonth(thisYear, now.getUTCMonth() + 1);
    const rounds = nineYearRounds(d, m, y, year);
    const stage = peakAt(birth.cycles, Math.max(0, year - y));
    const combos = numberKeys(d, number, steps, profile, []).concat(`nam_thang/${thisYear}-${month}`, `nam_chang/${thisYear}-${stage + 1}`);
    const library = await loadBoMon(discipline, combos);
    const numbers = {
      duong_doi: number, thai_do: birth.attitude, nang_luc: birth.day,
      ...(words && names && {
        su_menh: words.number, linh_hon: words.vowel, nhan_cach: names.personality, truong_thanh: names.maturity, tu_duy: names.mind, vuot_kho: names.balance,
        tiep_can: { dong_luc: names.given.vowel, nang_luc: names.given.name, thai_do: names.given.consonant },
      }),
    };
    const used = [number, birth.attitude, birth.day, ...birth.peaks.map((p) => p.number), ...birth.cycles.map((c) => c.number), ...(words && names ? [words.number, words.vowel, ...words.masters, names.personality, names.maturity, names.mind, names.balance] : [])];
    return {
      solarDate: solar.join("/"), numbers, steps: steps.map(([sum, total]) => `${sum} = ${total}`),
      cycles: birth.cycles, peaks: birth.peaks.map((p, i) => ({ ...p, challenge: birth.challenges[i] })),
      personalYear: { year, number: thisYear, month: now.getUTCMonth() + 1, monthNumber: month, reading: pick(library, `nam/${thisYear}`) },
      nineYearCycle: {
        round: rounds.findIndex((r) => r.includes(year)) + 1, stage: ["gieo", "lớn lên", "gặt"][stage], peak: peakAt(birth.peaks, Math.max(0, year - y)) + 1,
        reading: pick(library, `nam_chang/${thisYear}-${stage + 1}`),
        rounds: rounds.map((r) => ({ from: r[0], to: r[r.length - 1] })), sameNumberYears: rounds.flat().filter((yy) => yy !== year && personalYear(d, m, yy) === thisYear),
        wave: rounds.flatMap((r, i) => r.map((yy) => ({ year: yy, number: personalYear(d, m, yy), round: i + 1, level: round(waveLevel(personalYear(d, m, yy), i)) }))).filter((w) => Math.abs(w.year - year) <= 5),
      },
      birthChart: { counts: birthTally, lines: Object.fromEntries(LINES.map((l) => [l, lineState(birthTally, l)])) },
      name: words && names && { words: words.words.map((w) => `${w.word}: ${w.number}`), alsoRead: words.masters, challenges: names.challenges, bridges: names.bridges, missing: names.missing, passion: names.passion },
      debts,
      combined: combos.flatMap((k) => pick(library, k) ?? []),
      readings: Object.fromEntries([...new Set(used)].map((n) => [n, pick(library, `so/${n}`)])),
      how: Object.fromEntries(Object.entries(library).filter(([k]) => k.startsWith("chi_so/")).map(([k, r]) => [k.slice(7), `${r.title}: ${r.description}`])),
      more: "combined là lời đọc riêng của từng chỉ số, của cặp đường đời và sứ mệnh, và của tháng này. nineYearCycle là chu kỳ chín năm: vòng, chặng, lời đọc năm nay ở chặng ấy và những năm cùng số để nhìn lại; wave là đường sóng mười một năm quanh năm nay, level chỉ là độ cao để vẽ, không phải điểm số. Trong readings, notes có lời đọc theo từng vai trò của con số (birth = đường đời, name = sứ mệnh, vowel = linh hồn…). Tra thử thách, trục, năm, số nợ bằng lookup_knowledge kind=than_so.",
    };
  }
  const sky = hoangDao(String(astrolabe.solarDate), input);
  const library = await loadBoMon(discipline, skyKeys(sky));
  const title = (key: string) => library[`hanh_tinh/${key}`]?.title ?? key;
  return {
    precise: !!sky.cusps,
    note: sky.cusps ? `Giờ ${input.moment!.clock}, ${input.moment!.place}, GMT${sky.offset >= 0 ? "+" : ""}${round(sky.offset)}` : "Chỉ biết khung giờ sinh: tính ở giữa khung giờ, GMT+7. Mặt Trăng có thể lệch chừng nửa độ. Chưa có cung Mọc và mười hai nhà.",
    planets: sky.planets.map((p) => ({ planet: title(p.key), ...position(p.lon), house: p.house ?? null, retrograde: p.retrograde, dignity: p.dignity,
      inSign: signsOf(sky, p.key, p.lon).map((s) => pick(library, `sao_cung/${p.key}/${s}`)), inHouse: p.house ? pick(library, `sao_nha/${p.key}/${p.house}`) : null })),
    sunWithMoon: sunMoonKeys(sky).map((k) => pick(library, k)),
    ascendant: sky.cusps && position(sky.cusps[0]),
    midheaven: sky.cusps && position(sky.cusps[9]),
    northNode: { ...position(sky.node.lon), house: sky.node.house ?? null, about: library[`cung/${Math.floor(sky.node.lon / 30)}`]?.notes?.node ?? null },
    figures: figures(sky).map((f) => ({ kind: f.kind, planets: f.planets.map(title), about: library[`hinh/${f.kind}`]?.description ?? null })),
    houses: sky.cusps?.map((lon, i) => ({ house: i + 1, ...position(lon), ruler: title(RULERS[Math.floor(lon / 30)]), about: library[`nha/${i + 1}`]?.essence ?? null })) ?? null,
    aspects: sky.aspects.map((x) => ({ a: title(x.a), b: title(x.b), angle: x.angle, off: round(x.off), about: library[`goc/${x.angle}`]?.essence ?? null, reading: pick(library, pairKey(x.a, x.b, x.angle)) })),
    readings: {
      sun: library[`cung/${Math.floor(sky.planets[0].lon / 30)}`]?.notes?.sun ?? null,
      moon: library[`cung/${Math.floor(sky.planets[1].lon / 30)}`]?.notes?.moon ?? null,
      ascendant: (sky.cusps && library[`cung/${Math.floor(sky.cusps[0] / 30)}`]?.notes?.asc) ?? null,
    },
    more: "Tra từng hành tinh, cung, nhà, góc chiếu bằng lookup_knowledge kind=hoang_dao.",
  };
}
