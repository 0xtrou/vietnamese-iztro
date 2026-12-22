import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { birthInstant, parseBirthMoment, vietnamOffset } from "@/lib/birth-moment";
import { COMBO_KINDS, childSkyKeys, numberKeys, pairOfYears, skyKeys } from "@/lib/bo-mon-keys";
import { caoLyScene, yearBranch, yearStem } from "@/lib/cao-ly";
import { dignity, figures, hoangDao, placidusCusps, skyAt, type HoangDao } from "@/lib/hoang-dao";
import { addTally, birthNumbers, birthTally, karmicDebts, LINES, lifePath, lineState, nameNumber, nameNumbers, nineYearRounds, peakAt, waveLevel, personalMonth, personalYear, reduceNumber, thanSo } from "@/lib/than-so";

describe("thần số học: ví dụ in trong Balliett (1908)", () => {
  it("số họ tên và nguyên âm", () => {
    expect(nameNumber("Henry Elder")).toMatchObject({ words: [{ number: 7 }, { number: 8 }], number: 6 });
    expect(nameNumber("John Wanamaker")).toMatchObject({ words: [{ number: 2 }, { number: 6 }], number: 8 });
    expect(nameNumber("New York", "AEIOU")?.vowel).toBe(11);
    expect(nameNumber("Kentucky", "AEIOU")?.vowel).toBe(8);
  });

  it("tên Việt bỏ dấu, tên không có chữ cái thì không tính", () => {
    expect(nameNumber("Đặng Thuỳ")).toEqual(nameNumber("dang thuy"));
    expect(nameNumber("123 …")).toBeNull();
    expect(reduceNumber(29)).toBe(11);
  });
});

describe("thần số học: các module", () => {
  // Người giả định: Nguyen Van An, 16/8/1995.
  const [d, m, y] = [16, 8, 1995];
  const name = nameNumber("Nguyễn Văn An")!;
  const life = lifePath(d, m, y);

  it("số đường đời dừng ở 10, 11, 22", () => {
    expect(life).toEqual({ number: 3, steps: [["1 + 6 + 8 + 1 + 9 + 9 + 5", 39], ["3 + 9", 12], ["1 + 2", 3]] });
    expect(lifePath(1, 1, 2006).number).toBe(10);
    expect(lifePath(9, 9, 2009).number).toBe(11);
    expect(lifePath(1, 1, 1955).number).toBe(22);
  });

  it("đỉnh, thử thách và chu kỳ từ ngày sinh", () => {
    // Tháng 8, ngày 7, năm 1995 = 24 = 6. Đỉnh đầu dừng ở 36 - 3 = 33 tuổi.
    expect(birthNumbers(d, m, y)).toEqual({
      day: 7, attitude: 6,
      peaks: [{ number: 6, from: 0, to: 33 }, { number: 4, from: 33, to: 42 }, { number: 1, from: 42, to: 51 }, { number: 5, from: 51, to: null }],
      challenges: [1, 1, 0, 2],
      cycles: [{ number: 8, from: 0, to: 34 }, { number: 7, from: 34, to: 61 }, { number: 6, from: 61, to: null }],
    });
    // 27 tuổi là năm số 3, số 1 tới bảy năm sau.
    expect([personalYear(d, m, y + 27), personalYear(d, m, y + 34)]).toEqual([3, 1]);
  });

  it("đường đời 10: đỉnh đầu ở tuổi 26 theo lối Phillips", () => {
    expect(birthNumbers(1, 1, 2006).peaks.map((p) => p.to)).toEqual([26, 35, 44, null]);
    expect(birthNumbers(1, 1, 1955).peaks[0].to).toBe(32);
  });

  it("năm và tháng cá nhân đi hết vòng chín", () => {
    expect([2026, 2027, 2035].map((yy) => personalYear(d, m, yy))).toEqual([7, 8, 7]);
    expect([1, 2, 12].map((mm) => personalMonth(7, mm))).toEqual([8, 9, 1]);
  });

  it("vòng chín năm: đủ mọi năm, đổi chu kỳ đúng ở năm số 1", () => {
    const rounds = nineYearRounds(d, m, y);
    expect(rounds.flat()).toEqual(Array.from({ length: rounds.flat().length }, (_, i) => y + i));
    expect(rounds.flat().length).toBeGreaterThan(81);
    expect(nineYearRounds(1, 1, 1920, 2026).flat()).toContain(2026);
    expect(rounds.slice(1).every((r) => r.length === 9 && personalYear(d, m, r[0]) === 1)).toBe(true);
    const { cycles } = birthNumbers(d, m, y);
    expect(rounds.every((r) => new Set(r.map((yy) => peakAt(cycles, yy - y))).size === 1)).toBe(true);
  });

  it("chu kỳ vận số: vòng sau nối liền vòng trước và cao hơn", () => {
    expect(waveLevel(1, 3)).toBe(waveLevel(9, 2));
    expect(Math.min(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => waveLevel(n, 0)))).toBe(waveLevel(4, 0));
  });

  it("các số từ họ tên", () => {
    // NGUYEN 5 7 3 7 5 5, VAN 4 1 5, AN 1 5.
    expect(name.words.map((w) => w.number)).toEqual([5, 1, 6]);
    expect(nameNumbers(name, life.number, d)).toEqual({
      personality: 4, maturity: 6, mind: 4, balance: 1,
      challenges: { name: 0, vowel: 2, consonant: 0 },
      bridges: { name: 0, vowel: 5 },
      missing: [2, 6, 8, 9], passion: [5],
      given: { word: "AN", vowel: 1, name: 6, consonant: 5, tally: [1, 0, 0, 0, 1, 0, 0, 0, 0] },
    });
    expect(nameNumbers(nameNumber("Ng")!, 3, 1).challenges).toEqual({ name: 2, vowel: null, consonant: 2 });
  });

  it("số nợ gặp trên đường tính, kể cả khi hồ sơ không có tên Latinh", () => {
    expect(karmicDebts(16, 8, 1995, null)).toEqual([16]);
    expect(karmicDebts(1, 1, 2000, null)).toEqual([]);
  });

  it("biểu đồ và trục", () => {
    const birth = birthTally(d, m, y);
    expect(birth).toEqual([2, 0, 0, 0, 1, 1, 0, 1, 2]);
    expect(Object.fromEntries(LINES.map((l) => [l, lineState(birth, l)]))).toEqual({ 123: "part", 456: "part", 789: "part", 147: "part", 258: "part", 369: "part", 159: "full", 357: "part" });
    expect(lineState(birthTally(1, 1, 2000), "369")).toBe("empty");
    expect(addTally(birth, [1, 0, 0, 0, 1, 0, 0, 0, 0])).toEqual([3, 0, 0, 0, 2, 1, 0, 1, 2]);
  });
});

describe("Cao Ly Đầu Hình", () => {
  it("khớp bảng lưu truyền, đủ 5 cột và 6 hàng", () => {
    const table = [0, 1, 2, 3, 4, 5].map((b) => [0, 1, 2, 3, 4].map((s) => caoLyScene(s, b)).join(""));
    expect(table).toEqual(["32154", "21543", "15432", "54321", "43215", "32154"]);
    expect(caoLyScene(5, 6)).toBe(caoLyScene(0, 0));
  });
  it("1984 là Giáp Tý", () => expect([yearStem(1984), yearBranch(1984), yearStem(1995), yearBranch(1995)]).toEqual([0, 0, 1, 11]));
});

describe("Hoàng Đạo: bảng và lá số mẫu in trong Sepharial (1920)", () => {
  const near = (lon: number, sign: number, deg: number, tolerance = 0.75) => expect(Math.abs(lon - sign * 30 - deg)).toBeLessThan(tolerance);

  it("bảng nhà ở vĩ độ 51°32′, giờ sao 0 giờ", () => {
    const c = placidusCusps(0, 51 + 32 / 60, 23.45);
    near(c[9], 0, 0); near(c[10], 1, 9); near(c[11], 2, 22); near(c[0], 3, 26.6, 0.1); near(c[1], 4, 12); near(c[2], 5, 3);
    expect(c[3]).toBeCloseTo(180);
  });

  it("sinh 1/5/1890, 15:30 ở London", () => {
    const sky = hoangDao("1890-5-1", { timeIndex: 8, moment: { clock: "15:30", place: "London", lat: 51.53, lon: 0, offset: 0 } });
    const c = sky.cusps!;
    near(c[9], 3, 2); near(c[10], 4, 8); near(c[11], 5, 8); near(c[0], 6, 1.55, 0.3); near(c[1], 6, 26); near(c[2], 7, 26);
    const sun = sky.planets[0];
    near(sun.lon, 1, 11 + 10 / 60, 0.1);
    expect(sun.house).toBe(8);
  });

  it("chỉ biết khung giờ thì không có nhà", () => {
    const sky = hoangDao("1995-8-16", { timeIndex: 2 });
    expect(sky.cusps).toBeNull();
    expect(sky.planets).toHaveLength(10);
    expect(sky.planets.every((p) => p.house === undefined && p.lon >= 0 && p.lon < 360)).toBe(true);
  });

  it("khớp NASA JPL Horizons lúc 05:00 UTC, sai dưới 0,02 độ, và biết sao nào đi lùi", () => {
    const table: [string, number[], string[]][] = [
      ["1968-01-31T05:00Z", [310.385, 329.306, 328.762, 275.47, 346.955, 153.415, 8.049, 178.889, 236.323, 172.519], ["jupiter", "uranus", "pluto"]],
      ["2003-08-20T05:00Z", [146.784, 58.681, 173.361, 147.184, 337.23, 148.433, 99.485, 331.007, 311.369, 257.256], ["mars", "uranus", "neptune", "pluto"]],
    ];
    for (const [iso, lons, backward] of table) {
      const { planets } = skyAt(new Date(iso));
      planets.forEach((p, i) => expect(Math.abs(p.lon - lons[i]), `${iso} ${p.key}`).toBeLessThan(0.02));
      expect(planets.filter((p) => p.retrograde).map((p) => p.key)).toEqual(backward);
    }
  });

  it("giao điểm Bắc: ví dụ 47.a của Meeus", () => {
    // Meeus in F, L' của 12/4/1992 0h TD: giao điểm lên = L' - F.
    const expected = (((134.290182 - 219.889721) % 360) + 360) % 360;
    expect(Math.abs(skyAt(new Date("1992-04-12T00:00Z")).node.lon - expected)).toBeLessThan(0.05);
  });

  it("tư thế theo bảng Ptolemy", () => {
    expect([dignity("sun", 4), dignity("sun", 0), dignity("sun", 10), dignity("sun", 6), dignity("sun", 1)]).toEqual(["home", "exalted", "detriment", "fall", null]);
    expect([dignity("mercury", 5), dignity("saturn", 6), dignity("pluto", 7)]).toEqual(["home", "exalted", null]);
  });

  it("tam giác lớn, chữ T, cụm hành tinh", () => {
    const planet = (key: HoangDao["planets"][number]["key"], lon: number) => ({ key, lon, retrograde: false, dignity: null });
    const link = (a: HoangDao["planets"][number]["key"], b: HoangDao["planets"][number]["key"], angle: number) => ({ a, b, angle, off: 0 });
    expect(figures({ planets: [planet("sun", 0), planet("moon", 120), planet("mars", 240)], aspects: [link("sun", "moon", 120), link("sun", "mars", 120), link("moon", "mars", 120)] })).toEqual([{ kind: "trine", planets: ["sun", "moon", "mars"] }]);
    expect(figures({ planets: [planet("sun", 0), planet("moon", 180), planet("mars", 90)], aspects: [link("sun", "moon", 180), link("sun", "mars", 90), link("moon", "mars", 90)] })).toEqual([{ kind: "tsquare", planets: ["sun", "moon", "mars"] }]);
    expect(figures({ planets: [planet("sun", 1), planet("moon", 12), planet("mars", 28)], aspects: [] })).toEqual([{ kind: "cluster", planets: ["sun", "moon", "mars"] }]);
  });

  it("nam bán cầu: mười hai nhà vẫn đi đúng một vòng", () => {
    for (let ramc = 0; ramc < 360; ramc += 15) for (const lat of [-66, -34, 0, 21, 66]) {
      const c = placidusCusps(ramc, lat, 23.44);
      const sizes = c.map((x, i) => (c[(i + 1) % 12] - x + 360) % 360);
      expect(sizes.reduce((a, b) => a + b, 0)).toBeCloseTo(360, 5);
      expect(Math.min(...sizes)).toBeGreaterThan(0);
    }
  });
});

describe("giờ và nơi sinh", () => {
  it("múi giờ miền Nam khớp tzdb của Node", () => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "medium" });
    for (const iso of ["1915-01-01T12:00", "1943-06-01T12:00", "1945-05-01T12:00", "1946-01-01T12:00", "1950-01-01T12:00", "1957-01-01T12:00", "1968-01-31T02:00", "1975-06-12T12:00", "1975-06-14T12:00", "1995-08-16T04:00"]) {
      const local = Date.parse(`${iso}Z`);
      const shown = fmt.format(new Date(local - vietnamOffset(local, 10.8) * 3_600_000));
      const [y, m, d] = iso.slice(0, 10).split("-");
      expect(shown).toBe(`${d}/${m}/${y}, ${iso.slice(11)}:00`);
    }
  });
  it("1968: Hà Nội +7, Sài Gòn +8", () => {
    const t = Date.UTC(1968, 0, 31);
    expect([vietnamOffset(t, 21), vietnamOffset(t, 10.8)]).toEqual([7, 8]);
  });
  it("giờ đồng hồ quy ra UTC", () => {
    const moment = { clock: "06:15", place: "Hà Nội", lat: 21.02, lon: 105.84 };
    expect(birthInstant("1995-8-16", { timeIndex: 3, moment }).utc.toISOString()).toBe("1995-08-15T23:15:00.000Z");
    expect(birthInstant("1995-8-16", { timeIndex: 0 }).utc.toISOString()).toBe("1995-08-15T17:30:00.000Z");
  });
  it("chặn dữ liệu sai", () => {
    const ok = { clock: "06:15", place: " Hà Nội ", lat: 21, lon: 105, extra: 1 };
    expect(parseBirthMoment(ok)).toEqual({ clock: "06:15", place: "Hà Nội", lat: 21, lon: 105 });
    for (const bad of [null, { ...ok, clock: "24:00" }, { ...ok, lat: 80 }, { ...ok, lon: "105" }, { ...ok, place: "" }, { ...ok, offset: 20 }]) expect(typeof parseBirthMoment(bad)).toBe("string");
  });
});

describe("thư viện: mọi tổ hợp đều có bài đọc", () => {
  const rows = readFileSync("content/bo_mon.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l) as { key: string; kind: string; notes: Record<string, string> | null });
  const have = new Set(rows.map((r) => r.key));
  const lacking = (volume: string, keys: Iterable<string>) => [...new Set(keys)].filter((k) => !have.has(`${volume}/${k}`));

  it("khoá không trùng, kind ghép nào cũng có mục", () => {
    expect(have.size).toBe(rows.length);
    expect(COMBO_KINDS.filter((k) => !rows.some((r) => r.kind === k))).toEqual([]);
  });

  it("mảng đời sống: mục nào cũng đủ, không mảng nào chép lại của mục khác", () => {
    const NEED: Record<string, string[]> = {
      duong_doi: ["work", "money", "bond", "home", "strain", "try"], su_menh: ["work", "money", "try"], linh_hon: ["bond", "home", "strain", "try"], nhan_cach: ["work", "bond", "try"], thai_do: ["home", "strain", "try"],
      ngay: ["work", "money", "bond", "try"], nam: ["work", "money", "bond", "home", "strain", "try"], nam_chang: ["work", "money", "bond", "home"], nam_thang: ["try"], nhat_nguyet: ["work", "bond", "home", "strain"], sao_cung: ["try"],
      cap: ["verse", "verse_mean", "today", "money", "home", "kids", "kin", "quarrel", "try"], canh: ["money", "home", "kids", "kin", "quarrel", "try"], tre_em: ["learn", "feel", "adult"],
    };
    expect(rows.flatMap((r) => (NEED[r.kind] ?? []).filter((k) => !r.notes?.[k]).map((k) => `${r.key}.${k}`))).toEqual([]);
    // Vài cặp chi liền nhau dùng chung một câu cổ nên chung cả nghĩa.
    const texts = rows.flatMap((r) => (NEED[r.kind] ?? []).filter((k) => !k.startsWith("verse")).map((k) => r.notes![k]));
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("cao ly: 120 cặp, câu cổ đủ hai vế", () => {
    const pairs = rows.filter((r) => r.key.startsWith("caoly/cap/"));
    expect(pairs).toHaveLength(120);
    expect(pairs.filter((r) => !/^\p{Lu}[^,]+, [^,]+$/u.test(r.notes!.verse)).map((r) => r.key)).toEqual([]);
    expect(lacking("caoly", Array.from({ length: 120 }, (_, i) => pairOfYears(i % 10, Math.floor(i / 10))))).toEqual([]);
  });

  it("thần số học: ngày sinh 1930 đến 2030, cách bốn ngày", () => {
    const names = ["Nguyễn Văn An", "Trần Thị Bích Ngọc", "Lê Hoàng Phúc", "Đỗ Quỳnh Như", "Vũ Đức Huy", "Phan Kim", "Ai", "Hoàng Xuân Thịnh Vượng", "Lý Ý", "Bùi Sơn Tùng"];
    const keys = new Set<string>();
    let i = 0;
    for (let t = Date.UTC(1930, 0, 1); t < Date.UTC(2031, 0, 1); t += 4 * 86_400_000) {
      const at = new Date(t);
      const solar: [number, number, number] = [at.getUTCDate(), at.getUTCMonth() + 1, at.getUTCFullYear()];
      const { number, steps } = lifePath(...solar);
      for (const k of numberKeys(solar[0], number, steps, thanSo(solar, names[i++ % names.length]), [1, 2, 3, 4, 5, 6, 7, 8, 9])) keys.add(k);
    }
    expect(lacking("thanso", keys)).toEqual([]);
    expect(lacking("thanso", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 22].map((n) => `tre_em/${n}`))).toEqual([]);
  });

  it("hoàng đạo: 600 bầu trời, có và không có giờ sinh", () => {
    const keys = new Set<string>();
    for (let i = 0; i < 600; i++) {
      const at = new Date(Date.UTC(1930, 0, 1) + i * 61.37 * 86_400_000);
      for (const place of [undefined, { lat: 21.02, lon: 105.84 }]) {
        const sky = { ...skyAt(at, place), offset: 420 };
        for (const k of [...skyKeys(sky), ...childSkyKeys(sky)]) keys.add(k);
      }
    }
    expect(lacking("hoangdao", keys)).toEqual([]);
    const grid = [...Array(144)].map((_, i) => `nhat_nguyet/${i % 12}-${Math.floor(i / 12)}`);
    expect(lacking("hoangdao", grid)).toEqual([]);
    expect(lacking("hoangdao", [...Array(144)].map((_, i) => `nha_cung/${(i % 12) + 1}-${Math.floor(i / 12)}`))).toEqual([]);
  });
});
