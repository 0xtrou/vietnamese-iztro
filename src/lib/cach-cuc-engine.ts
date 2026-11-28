/**
 * Cách cục engine — logic khớp THUẦN (không DB), dùng chung cho
 * server matcher (src/lib/server/cach-cuc-matcher.ts), test và script kiểm tra content.
 *
 * Pool sao của một cung gồm:
 *   - majorStars / minorStars / adjectiveStars của iztro
 *   - 4 vòng iztro lưu riêng trên palace: changsheng12 (Tràng Sinh), boshi12 (Bác Sĩ),
 *     jiangqian12 (Tướng Tinh), suiqian12 (Thái Tuế — đổi sang tên phái Việt, xem SUIQIAN_VN)
 *   - Tứ Hoá natal dưới dạng sao giả "Hóa Lộc" / "Hóa Quyền" / "Hóa Khoa" / "Hóa Kỵ"
 *
 * Tên sao trong content được chuẩn hoá về tên iztro vi-VN qua STAR_ALIASES.
 *
 * position_type:
 *   toa_thu | dong_cung | same_palace          → trong chính cung
 *   cung_menh | cung_phu_mau | dac_palace        → trong chính cung + cung phải là Mệnh / Phụ Mẫu / branch_constraints.palace
 *   doi_xung                                     → cung + cung xung chiếu
 *   tam_phuong | tu_chinh | tam_phuong_tu_chinh  → cung + xung chiếu + 2 cung tam hợp
 *   giap | adjacent_palaces | giap_menh          → sao "chủ" (nếu có) trong cung, sao còn lại ở 2 cung kề;
 *                                                  ≥2 sao kẹp thì phải có mặt ở CẢ hai bên. giap_menh: cung phải là Mệnh.
 */

import { normalizeBrightness } from "@/lib/interpretation/annotations";
import { VIET_STAR_NAME } from "./viet-names";

export interface CachCucRule {
  name: string;
  category: string;
  required_stars: string[] | null;
  brightness_conditions: Record<string, string | string[]> | null;
  excluded_stars: string[] | null;
  position_type: string;
  branch_constraints: { branches?: string[]; palace?: string } | null;
}

interface StarLike {
  name: string;
  brightness?: string;
  mutagen?: string;
}

export interface PalaceLike {
  name: string;
  earthlyBranch: string;
  majorStars: StarLike[];
  minorStars: StarLike[];
  adjectiveStars: StarLike[];
  changsheng12?: string;
  boshi12?: string;
  jiangqian12?: string;
  suiqian12?: string;
}

export interface AstrolabeLike {
  palaces: PalaceLike[];
}

/**
 * Lá số đã được đổi sang tên phái Việt ở computeAstrolabe (viet-names.ts). Alias ở đây đưa MỌI tên
 * (tên iztro cũ trong content/test cũ, tên vòng Thái Tuế bản Trung) về tên phái Việt, áp cho cả luật lẫn sao trong cung.
 */
export const STAR_ALIASES: Record<string, string> = { ...VIET_STAR_NAME };

/**
 * Vòng Thái Tuế: iztro suiqian12 (theo sách Trung) → tên phái Việt.
 * Phái Việt: Thái Tuế, Thiếu Dương, Tang Môn, Thiếu Âm, Quan Phù, Tử Phù, Tuế Phá,
 * Long Đức, Bạch Hổ, Phúc Đức, Điếu Khách, Trực Phù.
 * Chỉ đổi tên những sao trùng tên với sao ở vòng khác (Tiểu Hao, Đại Hao, Bệnh Phù, Thiên Đức)
 * hoặc khác tên hẳn — tránh khớp nhầm "Thiên Đức" (sao lẻ) với vị trí Phúc Đức của vòng Thái Tuế.
 */
export const SUIQIAN_VN: Record<string, string> = {
  "Tuế Kiện": "Thái Tuế",
  "Hối Khí": "Thiếu Dương",
  "Quán Tác": "Thiếu Âm",
  "Tiểu Hao": "Tử Phù",
  "Đại Hao": "Tuế Phá",
  "Thiên Đức": "Phúc Đức",
  "Bệnh Phù": "Trực Phù",
};

export function canonicalStarName(name: string): string {
  return STAR_ALIASES[name] ?? name;
}

function canonicalRingName(name: string): string {
  return canonicalStarName(SUIQIAN_VN[name] ?? name);
}

const MUTAGEN_VI: Record<string, string> = {
  Lộc: "Lộc", Quyền: "Quyền", Khoa: "Khoa", Kỵ: "Kỵ",
  禄: "Lộc", 权: "Quyền", 科: "Khoa", 忌: "Kỵ",
};

interface StarSnapshot {
  name: string;
  brightness: string | null;
}

export function palaceStarPool(p: PalaceLike): StarSnapshot[] {
  const out: StarSnapshot[] = [];
  for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) {
    out.push({ name: canonicalStarName(s.name), brightness: s.brightness || null });
    const m = s.mutagen ? MUTAGEN_VI[s.mutagen] : undefined;
    if (m) out.push({ name: `Hóa ${m}`, brightness: null });
  }
  if (p.changsheng12) out.push({ name: canonicalStarName(p.changsheng12), brightness: null });
  if (p.boshi12) out.push({ name: canonicalStarName(p.boshi12), brightness: null });
  if (p.jiangqian12) out.push({ name: canonicalStarName(p.jiangqian12), brightness: null });
  if (p.suiqian12) out.push({ name: canonicalRingName(p.suiqian12), brightness: null });
  return out;
}

const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

function palaceAtOffset(a: AstrolabeLike, branch: string, offset: number): PalaceLike | undefined {
  const i = BRANCHES.indexOf(branch);
  const target = BRANCHES[(i + offset + 12) % 12];
  return a.palaces.find((p) => p.earthlyBranch === target);
}

const SELF = new Set(["toa_thu", "dong_cung", "same_palace", "cung_menh", "cung_phu_mau", "dac_palace"]);
const TAM_PHUONG = new Set(["tam_phuong", "tu_chinh", "tam_phuong_tu_chinh"]);
const GIAP = new Set(["giap", "adjacent_palaces", "giap_menh"]);
const REQUIRED_PALACE: Record<string, string> = {
  cung_menh: "Mệnh",
  giap_menh: "Mệnh",
  cung_phu_mau: "Phụ Mẫu",
};

export const KNOWN_POSITION_TYPES = new Set([...SELF, ...TAM_PHUONG, ...GIAP, "doi_xung"]);

function brightnessOk(pool: StarSnapshot[], conds: CachCucRule["brightness_conditions"]): boolean {
  if (!conds) return true;
  for (const [rawName, required] of Object.entries(conds)) {
    const name = canonicalStarName(rawName);
    const allowed = Array.isArray(required) ? required : [required];
    const ok = pool.some((s) => s.name === name && allowed.includes(normalizeBrightness(s.brightness) ?? ""));
    if (!ok) return false;
  }
  return true;
}

/** Cách cục `rule` có thành lập tại cung `palaceBranch` không. */
export function ruleMatchesPalace(rule: CachCucRule, a: AstrolabeLike, palaceBranch: string): boolean {
  const required = (rule.required_stars ?? []).map(canonicalStarName);
  if (required.length === 0) return false;
  const palace = a.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return false;

  const mustBe = REQUIRED_PALACE[rule.position_type] ?? (rule.position_type === "dac_palace" ? rule.branch_constraints?.palace : undefined);
  if (mustBe && palace.name !== mustBe) return false;
  if (rule.branch_constraints?.palace && palace.name !== rule.branch_constraints.palace) return false;
  if (rule.branch_constraints?.branches?.length && !rule.branch_constraints.branches.includes(palaceBranch)) return false;

  const self = palaceStarPool(palace);
  const selfNames = new Set(self.map((s) => s.name));
  if ((rule.excluded_stars ?? []).map(canonicalStarName).some((n) => selfNames.has(n))) return false;

  let pool: StarSnapshot[];
  if (GIAP.has(rule.position_type)) {
    const left = palaceStarPool(palaceAtOffset(a, palaceBranch, -1)!);
    const right = palaceStarPool(palaceAtOffset(a, palaceBranch, 1)!);
    const leftNames = new Set(left.map((s) => s.name));
    const rightNames = new Set(right.map((s) => s.name));
    const flank = required.filter((n) => !selfNames.has(n));
    if (flank.length === 0) return false; // không có gì "kẹp" — không phải cách giáp
    if (!flank.every((n) => leftNames.has(n) || rightNames.has(n))) return false;
    if (flank.length >= 2) {
      const onLeft = flank.some((n) => leftNames.has(n));
      const onRight = flank.some((n) => rightNames.has(n));
      if (!onLeft || !onRight) return false;
    }
    pool = [...self, ...left, ...right];
  } else {
    if (SELF.has(rule.position_type)) {
      pool = self;
    } else if (rule.position_type === "doi_xung") {
      pool = [...self, ...palaceStarPool(palaceAtOffset(a, palaceBranch, 6)!)];
    } else {
      // tam phương tứ chính (mặc định cho type lạ)
      pool = [6, 4, 8].reduce((acc, off) => acc.concat(palaceStarPool(palaceAtOffset(a, palaceBranch, off)!)), [...self]);
    }
    const names = new Set(pool.map((s) => s.name));
    if (!required.every((n) => names.has(n))) return false;
  }

  return brightnessOk(pool, rule.brightness_conditions);
}

const CATEGORY_PRIORITY: Record<string, number> = {
  chinh_tinh_bo: 1,
  chinh_tinh_doi: 2,
  brightness_mod: 3,
  sat_chinh_tinh: 4,
  tai_loc: 5,
  dao_hoa: 6,
  vong_thai_tue: 7,
  vong_truong_sinh: 8,
  phu_tinh_giap: 9,
  la_vong_tuan_triet: 10,
};

export function sortByPriority<T extends { category: string; name: string }>(matches: T[]): T[] {
  return [...matches].sort((a, b) => {
    const pa = CATEGORY_PRIORITY[a.category] ?? 99;
    const pb = CATEGORY_PRIORITY[b.category] ?? 99;
    if (pa !== pb) return pa - pb;
    return a.name.localeCompare(b.name);
  });
}
