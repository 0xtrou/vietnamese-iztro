/**
 * Lá số Hoàng Đạo: vị trí các hành tinh nhìn từ tâm Trái Đất trên hoàng đạo của ngày sinh, cung Mọc, Thiên Đỉnh và
 * mười hai nhà Placidus. SERVER ONLY (astronomy-engine nặng). Nguồn và các chỗ tự chọn: ADR 0016.
 */
import { Body, Ecliptic, GeoVector, SiderealTime } from "astronomy-engine";
import { birthInstant } from "./birth-moment";
import type { BirthInput } from "./iztro-service";

export const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
export type Planet = (typeof PLANETS)[number];
const BODY: Record<Planet, Body> = {
  sun: Body.Sun, moon: Body.Moon, mercury: Body.Mercury, venus: Body.Venus, mars: Body.Mars,
  jupiter: Body.Jupiter, saturn: Body.Saturn, uranus: Body.Uranus, neptune: Body.Neptune, pluto: Body.Pluto,
};

/** Góc chiếu của sách gốc và độ lệch cho phép. Sách không ghi độ lệch, các số này là lựa chọn của Story. */
const ASPECTS: [angle: number, orb: number][] = [[0, 6], [45, 2], [60, 4], [90, 6], [120, 6], [135, 2], [180, 6]];

/** Tư thế của hành tinh theo cung: ở nhà mình, được nâng, ở nhà đối diện, bị hạ. Bảng của Ptolemy, chỉ có bảy hành tinh cổ. */
export type Dignity = "home" | "exalted" | "detriment" | "fall";
/** Hành tinh chủ của mười hai cung, từ Bạch Dương (Ptolemy, Tetrabiblos I). */
export const RULERS: Planet[] = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"];
const EXALTED: Partial<Record<Planet, number>> = { sun: 0, moon: 1, mercury: 5, venus: 11, mars: 9, jupiter: 3, saturn: 6 };

export function dignity(planet: Planet, sign: number): Dignity | null {
  const across = (sign + 6) % 12;
  if (RULERS[sign] === planet) return "home";
  if (EXALTED[planet] === sign) return "exalted";
  if (RULERS[across] === planet) return "detriment";
  return EXALTED[planet] === across ? "fall" : null;
}

/** Hình do nhiều góc ghép lại: tam giác lớn (ba góc 120), chữ T (một góc 180 và hai góc 90), cụm (từ ba hành tinh cùng cung). */
export interface Figure { kind: "trine" | "tsquare" | "cluster"; planets: Planet[] }

export function figures(sky: Pick<HoangDao, "planets" | "aspects">): Figure[] {
  const linked = (a: Planet, b: Planet, angle: number) => sky.aspects.some((x) => x.angle === angle && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));
  const keys = sky.planets.map((p) => p.key);
  const out: Figure[] = [];
  keys.forEach((a, i) => keys.slice(i + 1).forEach((b, j) => {
    if (linked(a, b, 180)) for (const c of keys) if (linked(a, c, 90) && linked(b, c, 90)) out.push({ kind: "tsquare", planets: [a, b, c] });
    if (linked(a, b, 120)) for (const c of keys.slice(i + j + 2)) if (linked(a, c, 120) && linked(b, c, 120)) out.push({ kind: "trine", planets: [a, b, c] });
  }));
  for (let sign = 0; sign < 12; sign++) {
    const planets = sky.planets.filter((p) => Math.floor(p.lon / 30) === sign).map((p) => p.key);
    if (planets.length > 2) out.push({ kind: "cluster", planets });
  }
  return out;
}

export interface HoangDao {
  /** Hoàng kinh, độ, theo thứ tự PLANETS. `house` chỉ có khi biết giờ và nơi sinh. */
  planets: { key: Planet; lon: number; house?: number; retrograde: boolean; dignity: Dignity | null }[];
  /** Giao điểm Bắc trung bình của quỹ đạo Mặt Trăng; giao điểm Nam ở phía đối diện. */
  node: { lon: number; house?: number };
  /** Mười hai đỉnh nhà, bắt đầu từ cung Mọc. Đỉnh thứ mười là Thiên Đỉnh. */
  cusps: number[] | null;
  aspects: { a: Planet; b: Planet; angle: number; off: number }[];
  /** Độ lệch UTC đã dùng, giờ. */
  offset: number;
}

const RAD = Math.PI / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;

/** Đỉnh mười hai nhà Placidus. `ramc`: giờ sao địa phương, độ; `eps`: độ nghiêng hoàng đạo. Chỉ đúng khi |lat| ≤ MAX_LATITUDE. */
export function placidusCusps(ramc: number, lat: number, eps: number): number[] {
  const [sinE, cosE, tanL] = [Math.sin(eps * RAD), Math.cos(eps * RAD), Math.tan(lat * RAD)];
  /** Điểm trên hoàng đạo có xích kinh `ra`. */
  const toEcliptic = (ra: number) => norm(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * cosE) / RAD);
  /** Đỉnh nhà chia cung bán nhật (trên đường chân trời) hoặc bán dạ (dưới) theo `part`; tính lặp tới khi đứng yên. */
  const cusp = (part: number, above: boolean) => {
    let ra = above ? ramc + part * 90 : ramc + 180 - part * 90;
    for (let i = 0; i < 60; i++) {
      const ascDiff = Math.asin((tanL * sinE * Math.sin(ra * RAD)) / cosE) / RAD;
      ra = above ? ramc + part * (90 + ascDiff) : ramc + 180 - part * (90 - ascDiff);
    }
    return toEcliptic(ra);
  };
  const mc = toEcliptic(ramc);
  const asc = norm(Math.atan2(Math.cos(ramc * RAD), -(Math.sin(ramc * RAD) * cosE + tanL * sinE)) / RAD);
  const half = [asc, cusp(2 / 3, false), cusp(1 / 3, false), norm(mc + 180)];
  const upper = [mc, cusp(1 / 3, true), cusp(2 / 3, true)];
  return [...half, norm(upper[1] + 180), norm(upper[2] + 180), ...half.slice(0, 3).map((d) => norm(d + 180)), ...upper];
}

export function houseOf(lon: number, cusps: number[]): number {
  return cusps.findIndex((c, i) => norm(lon - c) < norm(cusps[(i + 1) % 12] - c)) + 1;
}

export function skyAt(utc: Date, place?: { lat: number; lon: number }): Omit<HoangDao, "offset"> {
  const centuries = (utc.getTime() / 86_400_000 - 10957.5) / 36525;
  const eps = 23.4392911 - 0.0130042 * centuries;
  const cusps = place ? placidusCusps(norm(SiderealTime(utc) * 15 + place.lon), place.lat, eps) : null;
  const planets = PLANETS.map((key) => {
    const lonAt = (t: Date) => Ecliptic(GeoVector(BODY[key], t, true)).elon;
    const lon = lonAt(utc);
    // Đi lùi: một giờ sau hoàng kinh nhỏ hơn.
    const retrograde = norm(lonAt(new Date(utc.getTime() + 3_600_000)) - lon) > 180;
    return { key, lon, retrograde, dignity: dignity(key, Math.floor(lon / 30)), ...(cusps && { house: houseOf(lon, cusps) }) };
  });
  // Meeus, Astronomical Algorithms, chương 47: kinh độ trung bình của giao điểm lên.
  const nodeLon = norm(125.04452 - 1934.136261 * centuries + 0.0020708 * centuries ** 2);
  const node = { lon: nodeLon, ...(cusps && { house: houseOf(nodeLon, cusps) }) };
  const aspects = planets.flatMap((a, i) => planets.slice(i + 1).flatMap((b) => {
    const gap = Math.abs(norm(a.lon - b.lon + 180) - 180);
    const hit = ASPECTS.find(([angle, orb]) => Math.abs(gap - angle) <= orb);
    return hit ? [{ a: a.key, b: b.key, angle: hit[0], off: Math.abs(gap - hit[0]) }] : [];
  }));
  return { planets, node, cusps, aspects: aspects.sort((x, y) => x.off - y.off) };
}

export function hoangDao(solarDate: string, input: Pick<BirthInput, "timeIndex" | "moment">): HoangDao {
  const { utc, offset } = birthInstant(solarDate, input);
  return { ...skyAt(utc, input.moment), offset };
}
