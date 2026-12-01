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
 *   tam_hop                                      → cung + 2 cung tam hợp (KHÔNG gồm xung chiếu; khác tam_phuong)
 *   nhi_hop                                      → cung + cung nhị hợp (lục hợp: Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi)
 *
 * branch_constraints (đều tuỳ chọn, AND với nhau):
 *   branches: string[]        chi của cung đang xét phải thuộc danh sách
 *   palace: string            tên cung đang xét (vd "Mệnh")
 *   palaces: string[]         tên cung đang xét thuộc danh sách (vd ["Mệnh", "Quan Lộc"]).
                            Giá trị đặc biệt "Thân" = cung AN THÂN (palace.isBodyPalace / earthlyBranchOfBodyPalace, xem than-cung.ts),
                            cung nào cũng được miễn đó là nơi an Thân: ["Mệnh", "Thân"] = "Mệnh hoặc Thân" (Mệnh Thân đồng cung vẫn tính một cung).
  palace: string            cũng chấp nhận "Thân" (chỉ cung an Thân)
 *   no_major: true            cung đang xét không có chính tinh (vô chính diệu)
 *   any_of: string[]          ít nhất một sao trong danh sách có mặt trong phạm vi position_type
 *   any_of_min: number        (mặc định 1) cần ít nhất ngần ấy sao khác nhau trong any_of — cho các cách đòi "phần lớn bộ"
 *   excluded_scope: string[]  không sao nào trong danh sách có mặt trong phạm vi position_type
 *   self_stars: string[]      TẤT CẢ sao trong danh sách phải TỌA THỦ trong chính cung đang xét (vd Tử Vi tọa Mệnh trong "Tử Phủ Vũ Tướng")
 *   self_any_of: string[]     ít nhất một sao trong danh sách TỌA THỦ trong chính cung đang xét ("Phủ hoặc Tướng tọa thủ, sao kia chiếu")
 *   self_any_of_brightness: string[]  nếu có: sao tọa thủ vừa tìm được còn phải có độ sáng thuộc danh sách
 *   where: {sao: vị trí}      sao phải đứng đúng vị trí tương đối so với cung đang xét:
 *                             "self" | "opposite" (xung chiếu) | "tam_hop" (2 cung tam hợp) | "giap" (2 cung kề) | "nhi_hop" (cung nhị hợp)
 *                             — cho phép mô tả "X tọa, Y Z hội" (X ở self, Y Z trong phạm vi tam phương tứ chính)
 *   not_all_where: {sao: vị trí}  loại trừ: nếu TẤT CẢ sao trong bảng cùng đứng đúng vị trí (cùng cú pháp `where`) thì cách KHÔNG thành lập
 *                             (vd kiến Không = đủ ba sao Không nhưng không phải thế "Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu")
 *   star_branches: {sao: chi[]}  sao phải đứng trong phạm vi, tại cung có chi thuộc danh sách
 *                                (vd Minh Châu xuất hải: Thái Dương ở Mão, Thái Âm ở Hợi)
 * required_stars rỗng chỉ hợp lệ khi branch_constraints có branches / palace / palaces (vd La Võng = Mệnh ở Thìn/Tuất).
 */

import { normalizeBrightness } from "@/lib/interpretation/annotations";
import { VIET_STAR_NAME } from "./viet-names";
import { THIEN_CAN, yearPillarOf } from "./viet-than-chu";

export interface CachCucRule {
  name: string;
  category: string;
  required_stars: string[] | null;
  brightness_conditions: Record<string, string | string[]> | null;
  excluded_stars: string[] | null;
  position_type: string;
  branch_constraints: BranchConstraints | null;
}

export type RelativePlace = "self" | "opposite" | "tam_hop" | "giap" | "nhi_hop";

export interface BranchConstraints {
  branches?: string[];
  palace?: string;
  palaces?: string[];
  no_major?: boolean;
  any_of?: string[];
  any_of_min?: number;
  self_stars?: string[];
  self_any_of?: string[];
  self_any_of_brightness?: string[];
  excluded_scope?: string[];
  where?: Record<string, RelativePlace>;
  not_all_where?: Record<string, RelativePlace>;
  star_branches?: Record<string, string[]>;
  year_stems?: string[];
  year_branches?: string[];
  year_yin_yang?: "duong" | "am";
  gender?: "male" | "female";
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
  /** iztro đánh dấu cung an Thân. */
  isBodyPalace?: boolean;
}

export interface AstrolabeLike {
  palaces: PalaceLike[];
  /** Chi của cung an Thân (dự phòng khi palace.isBodyPalace vắng). */
  earthlyBranchOfBodyPalace?: string;
  /** Trụ năm sinh, dạng "Canh Ngọ - Nhâm Ngọ - …" (cho year_stems / year_branches / year_yin_yang). */
  chineseDate?: unknown;
  /** "Nam" / "Nữ" (iztro vi-VN) hoặc "male" / "female". */
  gender?: string;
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
const TAM_HOP = "tam_hop";
const NHI_HOP = "nhi_hop";
const GIAP = new Set(["giap", "adjacent_palaces", "giap_menh"]);
const REQUIRED_PALACE: Record<string, string> = {
  cung_menh: "Mệnh",
  giap_menh: "Mệnh",
  cung_phu_mau: "Phụ Mẫu",
};

export const KNOWN_POSITION_TYPES = new Set([...SELF, ...TAM_PHUONG, ...GIAP, "doi_xung", TAM_HOP, NHI_HOP]);

const PLACE_OFFSETS: Record<Exclude<RelativePlace, "nhi_hop">, number[]> = { self: [0], opposite: [6], tam_hop: [4, 8], giap: [-1, 1] };

/** Chênh lệch (số cung, theo chiều Tý → Sửu …) từ chi `branch` tới chi nhị hợp của nó. */
function nhiHopOffset(branch: string): number {
  const i = BRANCHES.indexOf(branch);
  return (((1 - 2 * i) % 12) + 12) % 12;
}
const offsetsOf = (place: RelativePlace, branch: string): number[] => (place === "nhi_hop" ? [nhiHopOffset(branch)] : PLACE_OFFSETS[place]);


/** Giá trị đặc biệt trong palace / palaces: cung an Thân. */
export const THAN_TOKEN = "Thân";

/** Cung `palace` có phải cung an Thân không. */
function isBodyPalaceOf(a: AstrolabeLike, palace: PalaceLike): boolean {
  return palace.isBodyPalace === true || (!!a.earthlyBranchOfBodyPalace && a.earthlyBranchOfBodyPalace === palace.earthlyBranch);
}

/** Cung đang xét có thuộc danh sách tên cung (kể cả giá trị đặc biệt "Thân" = cung an Thân). */
function palaceNameOk(a: AstrolabeLike, palace: PalaceLike, names: string[]): boolean {
  return names.some((n) => (n === THAN_TOKEN ? isBodyPalaceOf(a, palace) : palace.name === n));
}

/** "Nam" / "Nữ" / "male" / "female" (hoa thường, có dấu hay không) → "male" | "female". */
export function normalizeGender(g: unknown): "male" | "female" | null {
  const v = String(g ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (v === "male" || v === "nam" || v === "man") return "male";
  if (v === "female" || v === "nu" || v === "woman") return "female";
  return null;
}

/** Can dương: Giáp, Bính, Mậu, Canh, Nhâm (chỉ số chẵn trong THIEN_CAN). */
export function stemYinYang(stem: string): "duong" | "am" | null {
  const i = THIEN_CAN.indexOf(stem);
  return i < 0 ? null : i % 2 === 0 ? "duong" : "am";
}

/** Các điều kiện theo chủ lá số (can chi năm sinh, giới tính). Không có dữ liệu thì điều kiện đòi nó không thoả. */
function personOk(bc: BranchConstraints, a: AstrolabeLike): boolean {
  if (!(bc.year_stems?.length || bc.year_branches?.length || bc.year_yin_yang || bc.gender)) return true;
  if (bc.gender && normalizeGender(a.gender) !== bc.gender) return false;
  if (bc.year_stems?.length || bc.year_branches?.length || bc.year_yin_yang) {
    const pillar = yearPillarOf(a);
    if (!pillar) return false;
    if (bc.year_stems?.length && !bc.year_stems.includes(pillar[0])) return false;
    if (bc.year_branches?.length && !bc.year_branches.includes(pillar[1])) return false;
    if (bc.year_yin_yang && stemYinYang(pillar[0]) !== bc.year_yin_yang) return false;
  }
  return true;
}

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

type WhereEntry = readonly [string, RelativePlace];

/** Phạm vi (các cung) mà position_type nhìn vào, cộng các cung mà `where` trỏ tới. Dùng chung cho khớp và giải thích. */
function scopeOf(rule: CachCucRule, a: AstrolabeLike, palace: PalaceLike, palaceBranch: string, where: WhereEntry[]): { scope: PalaceLike[]; isGiap: boolean } {
  const at = (offset: number) => palaceAtOffset(a, palaceBranch, offset);
  let scope: PalaceLike[];
  const isGiap = GIAP.has(rule.position_type);
  if (isGiap) scope = [palace, at(-1)!, at(1)!];
  else if (SELF.has(rule.position_type)) scope = [palace];
  else if (rule.position_type === "doi_xung") scope = [palace, at(6)!];
  else if (rule.position_type === TAM_HOP) scope = [palace, at(4)!, at(8)!];
  else if (rule.position_type === NHI_HOP) scope = [palace, at(nhiHopOffset(palaceBranch))!];
  else scope = [palace, at(6)!, at(4)!, at(8)!]; // tam phương tứ chính (mặc định cho type lạ)
  // `where` có thể trỏ ra ngoài phạm vi (vd position tam_phuong_tu_chinh nhưng sao ở "giap") — gộp thêm
  for (const [, place] of where) for (const off of offsetsOf(place, palaceBranch)) {
    const p = at(off);
    if (p && !scope.includes(p)) scope.push(p);
  }
  return { scope, isGiap };
}

/** Cách cục `rule` có thành lập tại cung `palaceBranch` không. */
export function ruleMatchesPalace(rule: CachCucRule, a: AstrolabeLike, palaceBranch: string): boolean {
  if (!ruleMatchesPalaceRaw(rule, a, palaceBranch)) return false;
  return !tuanTrietOnlyXung(rule, a, palaceBranch);
}

/**
 * Đắc cách / phản vi kỳ cách / phá cách đòi Tuần hoặc Triệt mà sao ấy chỉ có ở cung xung chiếu (không án ngữ chính cung, không ở cung
 * tam hợp) thì không tính (chủ dự án chốt 2026-12-01). Riêng đắc Tam Không vẫn tính xung chiếu.
 */
function tuanTrietOnlyXung(rule: CachCucRule, a: AstrolabeLike, palaceBranch: string): boolean {
  const type = (rule as { cach_type?: string }).cach_type;
  if (type !== "ky_cach" && type !== "phan_vi_ky_cach" && type !== "pha_cach") return false;
  // Ngoại lệ: đắc Tam Không vẫn tính Tuần, Triệt đến từ xung chiếu (chủ dự án chốt 2026-12-01).
  if (/Tam Khong/i.test(rule.name ?? "")) return false;
  const tt = (rule.required_stars ?? []).map(canonicalStarName).filter((n) => n === "Tuần" || n === "Triệt");
  if (!tt.length) return false;
  const has = (offset: number, n: string) => { const p = palaceAtOffset(a, palaceBranch, offset); return !!p && palaceStarPool(p).some((s) => s.name === n); };
  return tt.some((n) => !has(0, n) && !has(4, n) && !has(8, n) && has(6, n));
}

function ruleMatchesPalaceRaw(rule: CachCucRule, a: AstrolabeLike, palaceBranch: string): boolean {
  const required = (rule.required_stars ?? []).map(canonicalStarName);
  const bc = rule.branch_constraints ?? {};
  if (required.length === 0 && !(bc.branches?.length || bc.palace || bc.palaces?.length)) return false;
  const palace = a.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return false;

  const mustBe = REQUIRED_PALACE[rule.position_type] ?? (rule.position_type === "dac_palace" ? bc.palace : undefined);
  if (mustBe && !palaceNameOk(a, palace, [mustBe])) return false;
  if (bc.palace && !palaceNameOk(a, palace, [bc.palace])) return false;
  if (bc.palaces?.length && !palaceNameOk(a, palace, bc.palaces)) return false;
  if (!personOk(bc, a)) return false;
  if (bc.branches?.length && !bc.branches.includes(palaceBranch)) return false;
  if (bc.no_major && palace.majorStars.length > 0) return false;

  const self = palaceStarPool(palace);
  const selfNames = new Set(self.map((s) => s.name));
  if ((rule.excluded_stars ?? []).map(canonicalStarName).some((n) => selfNames.has(n))) return false;

  const at = (offset: number) => palaceAtOffset(a, palaceBranch, offset);
  const where = Object.entries(bc.where ?? {}).map(([n, place]) => [canonicalStarName(n), place] as const);

  const { scope, isGiap } = scopeOf(rule, a, palace, palaceBranch, where);
  const pool: StarSnapshot[] = scope.flatMap((p) => (p === palace ? self : palaceStarPool(p)));
  const poolNames = new Set(pool.map((s) => s.name));

  if (isGiap) {
    const left = palaceStarPool(at(-1)!);
    const right = palaceStarPool(at(1)!);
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
  } else if (!required.every((n) => poolNames.has(n))) return false;

  // where: sao phải đứng đúng chỗ
  for (const [name, place] of where) {
    const ok = offsetsOf(place, palaceBranch).some((off) => {
      const p = at(off);
      return !!p && (p === palace ? selfNames : new Set(palaceStarPool(p).map((s) => s.name))).has(name);
    });
    if (!ok) return false;
  }
  const notAll = Object.entries(bc.not_all_where ?? {}).map(([n, place]) => [canonicalStarName(n), place] as const);
  if (notAll.length) {
    const allThere = notAll.every(([name, place]) =>
      offsetsOf(place, palaceBranch).some((off) => {
        const p = at(off);
        return !!p && (p === palace ? selfNames : new Set(palaceStarPool(p).map((s) => s.name))).has(name);
      }),
    );
    if (allThere) return false;
  }
  if (bc.self_stars?.length && !bc.self_stars.map(canonicalStarName).every((n) => selfNames.has(n))) return false;
  if (bc.self_any_of?.length) {
    const want = bc.self_any_of.map(canonicalStarName);
    const okBr = bc.self_any_of_brightness;
    const found = self.some((st) => want.includes(st.name) && (!okBr?.length || okBr.includes(normalizeBrightness(st.brightness) ?? "")));
    if (!found) return false;
  }
  if (bc.any_of?.length) {
    const have = new Set(bc.any_of.map(canonicalStarName).filter((n) => poolNames.has(n))).size;
    if (have < Math.min(bc.any_of_min ?? 1, bc.any_of.length)) return false;
  }
  if (bc.excluded_scope?.length && bc.excluded_scope.map(canonicalStarName).some((n) => poolNames.has(n))) return false;
  for (const [rawName, branches] of Object.entries(bc.star_branches ?? {})) {
    const name = canonicalStarName(rawName);
    const ok = scope.some((p) => branches.includes(p.earthlyBranch) && (p === palace ? selfNames : new Set(palaceStarPool(p).map((s) => s.name))).has(name));
    if (!ok) return false;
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

// ─────────────────────────────────────────────────────────────────────────────
// Vì sao thành cách — giải thích cụ thể theo lá số cho MỘT luật ĐÃ khớp.
// Chỉ gọi sau ruleMatchesPalace (không nằm trên đường khớp nên không làm chậm).
// ─────────────────────────────────────────────────────────────────────────────

export interface RuleEvidence {
  /** Từng dữ kiện, giọng Tử Vi: cung, sao tọa thủ / chiếu từ cung nào (chi, quan hệ), độ sáng, sao không được có mặt… */
  lines: string[];
}

const BRIGHT_VI: Record<string, string> = { Miếu: "miếu địa", Vượng: "vượng địa", Đắc: "đắc địa", Bình: "bình hòa", Hãm: "hãm địa" };
const PLACE_WORD: Record<RelativePlace, string> = { self: "tọa thủ", opposite: "xung chiếu", tam_hop: "tam hợp", giap: "giáp", nhi_hop: "nhị hợp" };
const RELATION_RANK: Record<string, number> = { "tọa thủ": 0, "xung chiếu": 1, "tam hợp": 2, "nhị hợp": 3, "giáp": 4, "hội chiếu": 5 };

const listVi = (xs: string[]) => xs.join(", ");

/** Cách đọc quan hệ giữa cung `target` và cung đang xét: [quan hệ, offset theo chiều Tý → Sửu]. */
function relationOf(rule: CachCucRule, palace: PalaceLike, target: PalaceLike, hint: RelativePlace | null): { rel: string; offset: number } {
  if (target === palace) return { rel: "tọa thủ", offset: 0 };
  const offset = (BRANCHES.indexOf(target.earthlyBranch) - BRANCHES.indexOf(palace.earthlyBranch) + 12) % 12;
  const nhi = nhiHopOffset(palace.earthlyBranch);
  if (hint === "nhi_hop" || (rule.position_type === NHI_HOP && offset === nhi)) return { rel: "nhị hợp", offset };
  if (hint === "giap" || (GIAP.has(rule.position_type) && (offset === 1 || offset === 11))) return { rel: "giáp", offset };
  if (offset === 6) return { rel: "xung chiếu", offset };
  if (offset === 4 || offset === 8) return { rel: "tam hợp", offset };
  if (offset === 1 || offset === 11) return { rel: "giáp", offset };
  return { rel: "hội chiếu", offset };
}

function scopeLabel(positionType: string): string {
  if (SELF.has(positionType)) return "trong chính cung";
  if (positionType === "doi_xung") return "trong cung và cung xung chiếu";
  if (positionType === TAM_HOP) return "trong cung và hai cung tam hợp";
  if (positionType === NHI_HOP) return "trong cung và cung nhị hợp";
  if (GIAP.has(positionType)) return "trong cung và hai cung kề";
  return "trong tam phương tứ chính";
}

/**
 * Vì sao `rule` thành lập tại cung `palaceBranch` của lá số `a`. Gọi sau khi ruleMatchesPalace đã trả true.
 * Mỗi dòng là một dữ kiện cụ thể theo lá số: cung + chi + vô chính diệu; từng sao tọa thủ / chiếu từ cung nào
 * (kèm chi, quan hệ tam hợp / xung chiếu / nhị hợp / giáp) và độ sáng; độ sáng thỏa điều kiện; sao không được có mặt (Tuần, Triệt không án ngữ…).
 */
export function explainRuleMatch(rule: CachCucRule, a: AstrolabeLike, palaceBranch: string): RuleEvidence {
  const palace = a.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return { lines: [] };
  const bc = rule.branch_constraints ?? {};
  const lines: string[] = [];

  // Điều kiện cung
  const wantsThan = bc.palace === THAN_TOKEN || !!bc.palaces?.includes(THAN_TOKEN);
  // Luôn mở đầu bằng "cung <tên> (<chi>)"; cung Thân thì nói thêm cung này là nơi an Thân.
  let head = `cung ${palace.name} (${palaceBranch})`;
  if (wantsThan && isBodyPalaceOf(a, palace)) head += palace.name === "Mệnh" ? ", Thân cư Mệnh" : ", cũng là cung an Thân";
  if (bc.no_major) head += " vô chính diệu";
  lines.push(head);
  if (bc.branches?.length && bc.branches.length < 12) lines.push(`an tại ${palaceBranch}, đúng cung cách này thành (${listVi(bc.branches)})`);

  // Chủ lá số: can chi năm sinh, giới tính (mỗi điều kiện một dòng, nêu giá trị thật của lá số)
  const pillar = yearPillarOf(a);
  const sex = normalizeGender(a.gender);
  const sexWord = sex === "male" ? "nam" : sex === "female" ? "nữ" : "";
  if (pillar && bc.year_stems?.length) lines.push(`tuổi ${pillar[0]} (thiên can năm sinh), là tuổi ứng hợp của cách (${listVi(bc.year_stems)})`);
  if (pillar && bc.year_branches?.length) lines.push(`tuổi ${pillar[1]} (địa chi năm sinh), là tuổi ứng hợp của cách (${listVi(bc.year_branches)})`);
  if (pillar && bc.year_yin_yang) {
    const yy = bc.year_yin_yang === "duong" ? "dương" : "âm";
    lines.push(bc.gender ? `${yy === "dương" ? "Dương" : "Âm"} ${sexWord}: ${sexWord} mệnh, can ${pillar[0]} thuộc ${yy}` : `can năm sinh ${pillar[0]} thuộc ${yy} (cách ứng với tuổi can ${yy})`);
  } else if (bc.gender) lines.push(`${sexWord} mệnh (cách chỉ ứng với ${bc.gender === "male" ? "nam" : "nữ"} mệnh)`);

  const where = Object.entries(bc.where ?? {}).map(([n, place]) => [canonicalStarName(n), place] as const);
  const whereMap = new Map<string, RelativePlace>(where);
  const { scope } = scopeOf(rule, a, palace, palaceBranch, where);
  const self = palaceStarPool(palace);
  const poolOf = (p: PalaceLike) => (p === palace ? self : palaceStarPool(p));
  const brightnessOf = (p: PalaceLike, name: string, allowed?: string[]): string | null => {
    const hits = poolOf(p).filter((s) => s.name === name);
    const pick = allowed ? hits.find((s) => allowed.includes(normalizeBrightness(s.brightness) ?? "")) : hits[0];
    return pick ? normalizeBrightness(pick.brightness) : null;
  };

  // Sao cần nêu vị trí: required + where + self_stars + any_of/self_any_of (chỉ những sao thực sự có mặt)
  const names: string[] = [];
  const push = (n: string) => { if (!names.includes(n)) names.push(n); };
  (rule.required_stars ?? []).map(canonicalStarName).forEach(push);
  where.forEach(([n]) => push(n));
  (bc.self_stars ?? []).map(canonicalStarName).forEach(push);
  const anyOf = (bc.any_of ?? []).map(canonicalStarName);
  const selfAny = (bc.self_any_of ?? []).map(canonicalStarName);
  const present = (n: string, inSelfOnly: boolean) => (inSelfOnly ? [palace] : scope).some((p) => poolOf(p).some((s) => s.name === n));
  anyOf.filter((n) => present(n, false)).forEach(push);
  const okBr = bc.self_any_of_brightness;
  selfAny
    .filter((n) => self.some((s) => s.name === n && (!okBr?.length || okBr.includes(normalizeBrightness(s.brightness) ?? ""))))
    .forEach(push);

  const starLines: { rank: number; offset: number; order: number; text: string }[] = [];
  names.forEach((name, order) => {
    const hint = whereMap.get(name) ?? null;
    const branchesOk = bc.star_branches ? Object.entries(bc.star_branches).find(([n]) => canonicalStarName(n) === name)?.[1] : undefined;
    const selfOnly = selfAny.includes(name) && !(rule.required_stars ?? []).map(canonicalStarName).includes(name) && !anyOf.includes(name) && !hint;
    for (const p of selfOnly ? [palace] : scope) {
      if (!poolOf(p).some((s) => s.name === name)) continue;
      if (branchesOk && !branchesOk.includes(p.earthlyBranch)) continue;
      const { rel, offset } = relationOf(rule, palace, p, hint);
      if (hint && PLACE_WORD[hint] !== rel) continue; // sao đứng sai chỗ `where` đòi thì không phải dữ kiện của cách này
      const br = brightnessOf(p, name);
      const star = br ? `${name} ${BRIGHT_VI[br] ?? br.toLowerCase()}` : name;
      const an = name === "Tuần" || name === "Triệt";
      const how = p === palace ? (an ? "án ngữ cung này" : "tọa thủ") : rel === "giáp" ? `giáp từ ${p.name} (${p.earthlyBranch}, cung kề)` : rel === "nhị hợp" ? `ở ${p.name} (${p.earthlyBranch}, nhị hợp)` : `chiếu từ ${p.name} (${p.earthlyBranch}, ${rel})`;
      starLines.push({ rank: RELATION_RANK[rel] ?? 9, offset, order, text: `${star} ${how}${branchesOk ? ", đúng cung cách thành" : ""}` });
    }
  });
  starLines.sort((x, y) => x.rank - y.rank || x.offset - y.offset || x.order - y.order);
  for (const l of starLines) if (!lines.includes(l.text)) lines.push(l.text);

  // Độ sáng thỏa điều kiện (một dòng)
  const brLines: string[] = [];
  for (const [rawName, required] of Object.entries(rule.brightness_conditions ?? {})) {
    const name = canonicalStarName(rawName);
    const allowed = Array.isArray(required) ? required : [required];
    const actual = scope.map((p) => brightnessOf(p, name, allowed)).find(Boolean);
    if (actual) brLines.push(`${name} ${BRIGHT_VI[actual] ?? actual.toLowerCase()} (cách lấy ${allowed.map((x) => x.toLowerCase()).join(" hoặc ")} địa)`);
  }
  if (brLines.length) lines.push(`độ sáng hợp cách: ${brLines.join(", ")}`);

  // Sao không được có mặt
  const exc = (rule.excluded_stars ?? []).map(canonicalStarName);
  if (exc.length) lines.push(exc.every((n) => n === "Tuần" || n === "Triệt") ? `${listVi(exc)} không án ngữ cung này` : `cung không có ${listVi(exc)}`);
  const excScope = (bc.excluded_scope ?? []).map(canonicalStarName);
  if (excScope.length) lines.push(`${scopeLabel(rule.position_type)} không có ${listVi(excScope)}`);
  const notAll = Object.entries(bc.not_all_where ?? {});
  if (notAll.length) lines.push(`không phải thế ${notAll.map(([n, place]) => `${canonicalStarName(n)} ${PLACE_WORD[place]}`).join(", ")} cùng lúc`);
  return { lines };
}
