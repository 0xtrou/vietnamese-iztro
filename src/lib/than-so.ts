/**
 * Thần số học. Phép tính theo Hans Decoz (worldnumerology.com); số đường đời và biểu đồ ngày sinh theo David A. Phillips;
 * số của họ tên theo L. Dow Balliett (1908). Nguồn từng phép tính và các chỗ tự chọn: ADR 0016.
 */

const digitsOf = (n: number) => [...String(n)].map(Number);
const isMaster = (n: number): boolean => n === 11 || n === 22;

/** Cộng các chữ số tới khi còn một chữ số, dừng ở 11 và 22. `steps` nhận từng phép cộng. */
export function reduceNumber(n: number, steps?: [string, number][]): number {
  while (n > 9 && !isMaster(n)) {
    const d = digitsOf(n);
    n = d.reduce((a, b) => a + b, 0);
    steps?.push([d.join(" + "), n]);
  }
  return n;
}

/** Số đường đời: cộng mọi chữ số của ngày sinh dương lịch, dừng ở 10, 11 và 22. */
export function lifePath(day: number, month: number, year: number): { number: number; steps: [string, number][] } {
  const steps: [string, number][] = [];
  let digits = [day, month, year].flatMap(digitsOf).filter(Boolean);
  for (;;) {
    const n = digits.reduce((a, b) => a + b, 0);
    steps.push([digits.join(" + "), n]);
    if (n <= 11 || n === 22) return { number: n, steps };
    digits = digitsOf(n);
  }
}

export interface NameNumber {
  words: { word: string; letters: { char: string; value: number; vowel: boolean }[]; number: number }[];
  /** Số của cả tên. */
  number: number;
  /** Chữ nào tự ra 11 hoặc 22 thì đọc thêm số ấy. */
  masters: number[];
  vowelTotal: number;
  vowel: number;
}

/**
 * A = 1 … I = 9, J = 1 … R = 9, S = 1 … Z = 8. Chữ Việt bỏ dấu, Đ tính như D. Không có chữ cái nào thì trả null.
 * `vowels`: sách gốc (tiếng Anh) chỉ kể A E I O U; tên Việt kể thêm Y vì ở đó Y luôn đọc như nguyên âm.
 */
export function nameNumber(name: string, vowels = "AEIOUY"): NameNumber | null {
  const clean = name.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toUpperCase();
  const words = (clean.match(/[A-Z]+/g) ?? []).map((word) => {
    const letters = [...word].map((char) => ({ char, value: ((char.charCodeAt(0) - 65) % 9) + 1, vowel: vowels.includes(char) }));
    return { word, letters, number: reduceNumber(letters.reduce((n, l) => n + l.value, 0)) };
  });
  if (!words.length) return null;
  const number = reduceNumber(words.reduce((n, w) => n + w.number, 0));
  const vowelTotal = words.flatMap((w) => w.letters).reduce((n, l) => n + (l.vowel ? l.value : 0), 0);
  return {
    words, number, vowelTotal, vowel: reduceNumber(vowelTotal),
    masters: [...new Set(words.map((w) => w.number))].filter((n) => isMaster(n) && n !== number),
  };
}

/** Rút về đúng một chữ số, kể cả 11 và 22. */
const single = (n: number): number => (n > 9 ? single(digitsOf(n).reduce((a, b) => a + b, 0)) : n);
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

export interface Peak { number: number; from: number; to: number | null }
export interface BirthNumbers {
  day: number;
  attitude: number;
  /** Ba chu kỳ: tháng, ngày, năm sinh. `from`, `to` là tuổi, `to` của chu kỳ cuối là null. */
  cycles: Peak[];
  /** Bốn đỉnh và bốn thử thách đi cùng. */
  peaks: Peak[];
  challenges: number[];
}

export function birthNumbers(day: number, month: number, year: number): BirthNumbers {
  const [d, m, y] = [day, month, year].map((n) => reduceNumber(n));
  const [d1, m1, y1] = [d, m, y].map(single);
  // Chu kỳ đầu dừng ở năm cá nhân số 1 đầu tiên kể từ sinh nhật 27 tuổi, chu kỳ hai dài đúng 27 năm.
  let turn = 27;
  while (personalYear(day, month, year + turn) !== 1) turn++;
  // Lối Phillips: 10 và 11 giữ nguyên khi tính tuổi, 22 tính là 4. Decoz rút cả 10 và 11 về một chữ số nên đỉnh tới muộn hơn chín năm.
  const life = lifePath(day, month, year).number;
  const first = 36 - (life === 22 ? 4 : life);
  const [p1, p2] = [reduceNumber(m + d), reduceNumber(d + y)];
  const [c1, c2] = [Math.abs(d1 - m1), Math.abs(y1 - d1)];
  return {
    day: d,
    attitude: p1,
    cycles: [{ number: m, from: 0, to: turn }, { number: d, from: turn, to: turn + 27 }, { number: y, from: turn + 27, to: null }],
    peaks: [p1, p2, reduceNumber(p1 + p2), reduceNumber(m + y)].map((number, i) => ({
      number, from: i ? first + 9 * (i - 1) : 0, to: i < 3 ? first + 9 * i : null,
    })),
    challenges: [c1, c2, Math.abs(c1 - c2), Math.abs(y1 - m1)],
  };
}

/** Năm cá nhân, 1 đến 9: tháng sinh, ngày sinh và năm đang xem. */
export const personalYear = (day: number, month: number, year: number) => single(single(day) + single(month) + single(year));
/** Tháng cá nhân: năm cá nhân cộng số của tháng. */
export const personalMonth = (yearNumber: number, month: number) => single(yearNumber + month);

/** Chu kỳ (hay đỉnh) đang đi qua ở một tuổi. */
export const peakAt = (peaks: Peak[], age: number) => peaks.findIndex(({ from, to }) => age >= from && (to === null || age < to));

/**
 * Các vòng chín năm từ năm sinh tới năm tròn 81 tuổi, hoặc tới `today` nếu người ấy lớn tuổi hơn. Vòng đầu thường khuyết vì năm sinh ít khi là năm số 1.
 * Ranh giới của ba chu kỳ đường đời luôn rơi vào năm số 1, nên mỗi vòng nằm trọn trong một chu kỳ.
 */
export function nineYearRounds(day: number, month: number, year: number, today = 0): number[][] {
  const rounds: number[][] = [];
  for (let y = year, last = false; !last; y++) {
    const n = personalYear(day, month, y);
    if (n === 1 || !rounds.length) rounds.push([]);
    rounds[rounds.length - 1].push(y);
    last = n === 9 && y >= Math.max(year + 81, today);
  }
  return rounds;
}

/** Độ cao của năm số 1 đến 9 trên đường chu kỳ vận số, theo dáng các báo cáo hiện nay hay vẽ. Năm số 9 cao hơn năm số 1 đúng một bậc nên vòng sau nối liền và cao hơn vòng trước. */
const WAVE = [3.6, 2.5, 1.5, 1.1, 1.5, 2.3, 1.5, 3, 4.6];
export const waveLevel = (yearNumber: number, round: number) => WAVE[yearNumber - 1] + round;

/** Số lần mỗi chữ số 1 đến 9 xuất hiện, chỉ số 0 là số 1. */
export type Tally = number[];
const tally = (ns: number[]): Tally => Array.from({ length: 9 }, (_, i) => ns.filter((n) => n === i + 1).length);
export const birthTally = (day: number, month: number, year: number) => tally([day, month, year].flatMap(digitsOf));
export const addTally = (a: Tally, b: Tally): Tally => a.map((n, i) => n + b[i]);

/** Tám trục trên biểu đồ 3 x 3. */
export const LINES = ["123", "456", "789", "147", "258", "369", "159", "357"] as const;
export const lineState = (t: Tally, line: string): "full" | "empty" | "part" => {
  const have = [...line].filter((c) => t[Number(c) - 1]).length;
  return have === 3 ? "full" : have === 0 ? "empty" : "part";
};

export interface NameNumbers {
  personality: number;
  maturity: number;
  mind: number;
  balance: number;
  /** Hiệu của chữ đầu và chữ cuối: cả tên, nguyên âm, phụ âm. null khi tên không có loại chữ ấy. */
  challenges: { name: number; vowel: number | null; consonant: number | null };
  /** Khoảng cách từ số đường đời tới số họ tên và tới số nguyên âm. */
  bridges: { name: number; vowel: number };
  missing: number[];
  passion: number[];
  /** Tên gọi: chữ cuối của họ tên Việt. */
  given: { word: string; vowel: number; name: number; consonant: number; tally: Tally };
}

export function nameNumbers(name: NameNumber, life: number, day: number): NameNumbers {
  const letters = name.words.flatMap((w) => w.letters);
  const of = (ls: typeof letters, vowel?: boolean) => ls.filter((l) => vowel === undefined || l.vowel === vowel).map((l) => l.value);
  const ends = (ns: number[]) => (ns.length ? Math.abs(ns[0] - ns[ns.length - 1]) : null);
  const counts = tally(of(letters));
  const given = name.words[name.words.length - 1];
  const apart = (n: number) => Math.abs(single(life) - single(n));
  return {
    personality: reduceNumber(sum(of(letters, false))),
    maturity: single(single(life) + single(name.number)),
    mind: reduceNumber(given.number + reduceNumber(day)),
    balance: single(sum(name.words.map((w) => w.letters[0].value))),
    challenges: { name: ends(of(letters))!, vowel: ends(of(letters, true)), consonant: ends(of(letters, false)) },
    bridges: { name: apart(name.number), vowel: apart(name.vowel) },
    missing: counts.flatMap((n, i) => (n ? [] : [i + 1])),
    passion: counts.flatMap((n, i) => (n === Math.max(...counts) ? [i + 1] : [])),
    given: { word: given.word, vowel: single(sum(of(given.letters, true))), name: single(given.number), consonant: single(sum(of(given.letters, false))), tally: tally(of(given.letters)) },
  };
}

const DEBTS = [13, 14, 16, 19];
/** Số nợ 13, 14, 16, 19 gặp trên đường tính năm số chính, trước bước rút gọn cuối. */
export function karmicDebts(day: number, month: number, year: number, name: NameNumber | null): number[] {
  const byWord = (vowel?: boolean) => sum(name!.words.map((w) => reduceNumber(sum(w.letters.filter((l) => vowel === undefined || l.vowel === vowel).map((l) => l.value)))));
  const totals = [day, sum([day, month, year].map((n) => reduceNumber(n))), ...(name ? [byWord(), byWord(true), byWord(false)] : [])];
  return DEBTS.filter((n) => totals.includes(n));
}

export interface ThanSo {
  birth: BirthNumbers;
  birthTally: Tally;
  name: NameNumber | null;
  names: NameNumbers | null;
  debts: number[];
}

/** Mọi module của một hồ sơ. `solar`: [ngày, tháng, năm] dương lịch. */
export function thanSo([d, m, y]: [number, number, number], fullName: string): ThanSo {
  const name = nameNumber(fullName);
  return {
    birth: birthNumbers(d, m, y), birthTally: birthTally(d, m, y), name,
    names: name && nameNumbers(name, lifePath(d, m, y).number, d),
    debts: karmicDebts(d, m, y, name),
  };
}
