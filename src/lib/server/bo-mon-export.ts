import { PLANET_NAME, childSkyKeys, houseSignKeys, numberKeys, pairKey, pairOfYears, signsOf, skyKeys, sunMoonKeys } from "@/lib/bo-mon-keys";
import { VERSE_SOURCES, caoLyScene, yearBranch, yearStem } from "@/lib/cao-ly";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { RULERS, figures, hoangDao } from "@/lib/hoang-dao";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { BRANCHES, SIGNS, STEMS, storyFacts } from "@/lib/story-facts";
import { LINES, lineState, nineYearRounds, peakAt, personalMonth, personalYear, thanSo, waveLevel } from "@/lib/than-so";
import { ageOf, CHILD_UNDER } from "@/lib/tre-em";
import { loadBoMon, type BoMonLibrary, type Discipline } from "./bo-mon-db";

export const DISCIPLINES: readonly Discipline[] = ["hoangdao", "thanso", "caoly"];

const pick = (library: BoMonLibrary, key: string) => {
  const r = library[key];
  return r ? { title: r.title, essence: r.essence, description: r.description, light: r.light_side, shadow: r.shadow_side, notes: r.notes } : null;
};
const round = (n: number) => Math.round(n * 100) / 100;
const position = (lon: number) => ({ sign: SIGNS[Math.floor(lon / 30)], degree: round(lon % 30) });

const CHILD_NOTE = `Hồ sơ của trẻ dưới ${CHILD_UNDER} tuổi: chỉ có lời đọc cho người lớn trong nhà (child.readings), theo skill tre-em. Các lời đọc viết cho người lớn không được đưa ra.`;

/** Dữ kiện + phần đọc của một bộ môn cho agent (tool get_discipline). */
export async function exportDiscipline(input: BirthInput, name: string, discipline: Discipline, partnerYear?: number): Promise<unknown> {
  if (discipline === "caoly") {
    const own = calculateCanXuongFromBirthInput(input).lunar.year;
    const [man, woman] = input.gender === "male" ? [own, partnerYear!] : [partnerYear!, own];
    const [stem, branch] = [yearStem(man), yearBranch(woman)];
    const keys = { pair: pairOfYears(stem, branch), man: `can/${stem}`, woman: `chi/${branch}` };
    const library = await loadBoMon(discipline, Object.values(keys));
    return { manLunarYear: man, womanLunarYear: woman, stem: STEMS[stem], branch: BRANCHES[branch], reading: pick(library, `canh/${caoLyScene(stem, branch)}`), pair: pick(library, keys.pair), verseSources: VERSE_SOURCES, man: pick(library, keys.man), woman: pick(library, keys.woman),
      more: "pair.notes.verse là câu cổ nguyên văn của riêng cặp này, verse_mean là nghĩa, today và các mảng còn lại do Story viết. reading là ô trong bảng năm ô, một lối truyền khác, có khi nói ngược với câu cổ: nêu cả hai." };
  }
  const astrolabe = computeAstrolabe(input);
  const age = ageOf(input);
  const child = age < CHILD_UNDER;
  /** Hồ sơ trẻ em: chỉ dữ kiện và lời đọc cho trẻ. */
  const forChild = async (keys: string[], facts: object) => {
    const library = await loadBoMon(discipline, keys, true);
    return { child: { age, note: CHILD_NOTE, readings: keys.map((k) => pick(library, k)) }, ...facts };
  };
  if (discipline === "thanso") {
    const { solar, number, steps } = storyFacts(astrolabe, input);
    const [d, m, y] = solar;
    const howSummed = steps.map(([sum, total]) => `${sum} = ${total}`);
    if (child) return forChild([`tre_em/${number}`], { solarDate: solar.join("/"), numbers: { duong_doi: number }, steps: howSummed });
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
      solarDate: solar.join("/"), numbers, steps: howSummed,
      cycles: birth.cycles, peaks: birth.peaks.map((p, i) => ({ ...p, challenge: birth.challenges[i] })),
      personalYear: { year, number: thisYear, month: now.getUTCMonth() + 1, monthNumber: month, reading: pick(library, `nam/${thisYear}`) },
      nineYearCycle: {
        round: rounds.findIndex((r) => r.includes(year)) + 1, stage: ["chu kỳ đầu", "chu kỳ giữa", "chu kỳ cuối"][stage], peak: peakAt(birth.peaks, Math.max(0, year - y)) + 1,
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
      more: "combined là lời đọc riêng của từng chỉ số, của cặp đường đời và sứ mệnh, và của tháng này; notes của từng mục là lời theo mảng đời sống (work, money, bond, home, strain) và một việc nhỏ để thử (try). nineYearCycle là chu kỳ chín năm: vòng, chặng, lời đọc năm nay ở chặng ấy và những năm cùng số để nhìn lại; wave là đường sóng mười một năm quanh năm nay, level chỉ là độ cao để vẽ, không phải điểm số. Trong readings, notes có lời đọc theo từng vai trò của con số (birth = đường đời, name = sứ mệnh, vowel = linh hồn…). Tra thử thách, trục, năm cá nhân, nợ nghiệp bằng lookup_knowledge kind=than_so.",
    };
  }
  const sky = hoangDao(String(astrolabe.solarDate), input);
  const precise = !!sky.cusps;
  const note = sky.cusps ? `Giờ ${input.moment!.clock}, ${input.moment!.place}, GMT${sky.offset >= 0 ? "+" : ""}${round(sky.offset)}` : "Chỉ biết khung giờ sinh: tính ở giữa khung giờ, GMT+7. Mặt Trăng có thể lệch chừng nửa độ. Chưa có cung Mọc và mười hai nhà.";
  if (child) return forChild(childSkyKeys(sky), { precise, note, planets: sky.planets.map((p) => ({ planet: PLANET_NAME[p.key], ...position(p.lon) })) });
  const library = await loadBoMon(discipline, skyKeys(sky));
  const houseReadings = houseSignKeys(sky).map((k) => pick(library, k));
  return {
    precise, note,
    planets: sky.planets.map((p) => ({ planet: PLANET_NAME[p.key], ...position(p.lon), house: p.house ?? null, retrograde: p.retrograde, dignity: p.dignity,
      inSign: signsOf(sky, p.key, p.lon).map((s) => pick(library, `sao_cung/${p.key}/${s}`)), inHouse: p.house ? pick(library, `sao_nha/${p.key}/${p.house}`) : null })),
    sunWithMoon: sunMoonKeys(sky).flatMap((k) => pick(library, k) ?? []),
    ascendant: sky.cusps && position(sky.cusps[0]),
    midheaven: sky.cusps && position(sky.cusps[9]),
    northNode: { ...position(sky.node.lon), house: sky.node.house ?? null, about: library[`cung/${Math.floor(sky.node.lon / 30)}`]?.notes?.node ?? null },
    figures: figures(sky).map((f) => ({ kind: f.kind, planets: f.planets.map((k) => PLANET_NAME[k]), about: library[`hinh/${f.kind}`]?.description ?? null })),
    houses: sky.cusps?.map((lon, i) => ({ house: i + 1, ...position(lon), ruler: PLANET_NAME[RULERS[Math.floor(lon / 30)]], about: library[`nha/${i + 1}`]?.essence ?? null, reading: houseReadings[i] })) ?? null,
    aspects: sky.aspects.map((x) => ({ a: PLANET_NAME[x.a], b: PLANET_NAME[x.b], angle: x.angle, off: round(x.off), about: library[`goc/${x.angle}`]?.essence ?? null, reading: pick(library, pairKey(x.a, x.b, x.angle)) })),
    readings: {
      sun: library[`cung/${Math.floor(sky.planets[0].lon / 30)}`]?.notes?.sun ?? null,
      moon: library[`cung/${Math.floor(sky.planets[1].lon / 30)}`]?.notes?.moon ?? null,
      ascendant: (sky.cusps && library[`cung/${Math.floor(sky.cusps[0] / 30)}`]?.notes?.asc) ?? null,
    },
    more: "notes trong inSign và sunWithMoon là lời theo mảng đời sống: work, money, bond, home, strain, và try là một việc nhỏ để thử. Tra từng hành tinh, cung, nhà, góc chiếu bằng lookup_knowledge kind=hoang_dao.",
  };
}
