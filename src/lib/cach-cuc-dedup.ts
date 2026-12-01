/**
 * Gộp cách cục trùng lặp trong MỘT cung — hàm THUẦN, dùng chung client (useCachCuc) + server (matcher, chart-export, route).
 *
 * Chạy sau khi đã khớp luật (kho content/cach_cuc.jsonl) + detector (special-patterns / bien-cach / tam-khong) cho một cung.
 * Cách bị thay KHÔNG mất hẳn: tên (và dòng dữ kiện, nếu entry bật mergeEvidence) được gộp vào `merged` của cách giữ lại.
 *
 * Ba tầng, theo thứ tự ưu tiên:
 *   1. SUPERSEDES — bảng khai báo tay: cách cụ thể / kinh điển thay cách tổng quát (rà từ toàn kho + 600 lá số ngẫu nhiên).
 *   2. Cùng tập sao yêu cầu + cùng loại (cach_type): giữ cách tier cao hơn; cùng tier thì giữ cách đòi nhiều điều kiện hơn
 *      (độ sáng chặt hơn tính là cụ thể hơn). Cách mô tả trung tính ("X đồng cung") nhường cách cùng tập sao có chiều rõ ("X sáng").
 *   3. Tập sao của cách A ⊋ tập sao của cách B, cùng loại + tier A không thấp hơn B, và (cùng nhóm category hoặc là kỳ cách /
 *      phản vi kỳ cách): A thay B
 *      (vd "Tang Tuế Điếu Tuần" thay "Tang Tuế Điếu hội Mệnh", "Đào Hồng + Triệt" thay "Đào Hồng").
 * Một cách chỉ bị thay khi cách thay nó THỰC SỰ khớp tại cung đó (cả hai đều có mặt).
 */
import type { CachTier, CachTypeKey } from "./cach-cuc-types";
import { canonicalStarName } from "./cach-cuc-engine";

export interface DedupItem {
  /** "rule" = hàng luật trong kho (id = name); "special" = detector (id = id của mẫu). */
  kind: "rule" | "special";
  id: string;
  /** Nhãn hiển thị (vi_label của luật / name của mẫu). */
  name: string;
  tier: CachTier;
  cachType: CachTypeKey;
  category?: string;
  /** Mọi sao mà luật nhắc tới (required_stars, any_of, self_any_of, self_stars, where, star_branches), đã chuẩn hóa tên; chỉ luật mới có. */
  stars?: string[];
  /** Các sao PHẢI có mặt (required_stars, self_stars, where): chỉ phần này mới "bao" được cách khác. */
  must?: string[];
  /** position_type của luật (phạm vi nhìn: tọa thủ, đồng cung, tam phương…). */
  pos?: string;
  /** Độ sáng luật đòi, theo sao (đã chuẩn hóa tên, giá trị: các mức được phép). */
  bright?: Record<string, string[]>;
  specificity?: number;
}

type Ref = string | ((it: DedupItem) => boolean);

interface Supersede {
  keep: Ref;
  drop: Ref[];
  /** Nối các dòng dữ kiện của cách bị thay vào cách giữ lại (bỏ dòng đã có). */
  mergeEvidence?: boolean;
  why: string;
}

const r = (name: string) => `r:${name}`;
const s = (id: string) => `s:${id}`;
const starts = (kind: "rule" | "special", prefix: string): Ref => (it) => it.kind === kind && it.name.startsWith(prefix);

/** Luật đắc Tam Không (phản vi kỳ cách). */
const TAM_KHONG_RULES = new Set([
  "Menh VCD Dac Tam Khong", "Menh VCD Dac Tam Khong Tam Hop", "Cung VCD Dac Tam Khong", "Cung VCD Dac Tam Khong Tam Hop",
  "Menh VCD Dac Tam Khong TB", "Menh VCD Dac Tam Khong Song Loc TB", "Phuc Duc VCD Tam Khong TB",
]);
/** Luật vô chính diệu có Tuần/Triệt án ngữ — gộp vào đắc Tam Không khi cùng cung. */
const VCD_TUAN_TRIET: Ref[] = [
  "Menh VCD Tuan Triet An Ngu", "Menh VCD Tu Mo Tuan Triet", "Dien Trach VCD Tuan Triet An Ngu TB", "Quan Tai VCD Tuan Triet",
  "Tat Ach VCD Tuan Triet An Ngu", "Cung VCD Tuan Triet An Ngu",
].map((n) => `r:${n}`);

/**
 * Bảng khai báo tay (cách giữ → các cách bị thay). Tên luật = cột `name` trong content/cach_cuc.jsonl,
 * mẫu detector = `id`. Thêm cặp mới ở đây khi phát hiện hai thẻ cùng nói một chuyện.
 */
export const SUPERSEDES: Supersede[] = [
  // Tam Minh cứu Nhật/Nguyệt hãm (Hãm + đủ Đào Hồng Hỷ) ⊃ "hãm gặp Đào/Hồng/Hỷ (một hoặc hai sao)", bộ Đào Hồng Hỷ, "hãm gặp nhiều sao sáng" của chính sao đó.
  { keep: r("Tam Minh Cuu Nhat Ham"), drop: [r("Nhat Ham Dao Hong Hy"), r("Đào Hồng Hỉ"), (it) => it.kind === "special" && it.id === "ham-nhieu-sao-sang" && it.name.startsWith("Thái Dương")], why: "Tam Minh cứu Nhật hãm là dạng đủ ba sao của cách hãm gặp Đào Hồng Hỷ" },
  { keep: r("Tam Minh Cuu Nguyet Ham"), drop: [r("Nguyet Ham Dao Hong Hy"), r("Đào Hồng Hỉ"), (it) => it.kind === "special" && it.id === "ham-nhieu-sao-sang" && it.name.startsWith("Thái Âm")], why: "Tam Minh cứu Nguyệt hãm là dạng đủ ba sao của cách hãm gặp Đào Hồng Hỷ" },
  // Chính tinh hãm gặp Tuần/Triệt (detector, liệt kê đủ các sao hãm) ⊃ từng luật "X Hãm + Tuần/Triệt".
  {
    keep: s("tuan-triet-ham-sang"),
    drop: [(it) => it.kind === "rule" && it.cachType === "phan_vi_ky_cach" && it.category === "brightness_mod" && /\bHam \+? ?(Tuan|Triet)$/.test(it.id)],
    why: "detector đã liệt kê mọi chính tinh hãm tại cung gặp Tuần/Triệt; luật từng sao chỉ là một phần của nó",
  },
  // Đào Không Sát: dạng có Tuần / Triệt ⊃ dạng thường ⊃ Đào Hoa Kiếp Sát (thiếu Thiên Không).
  { keep: r("dao_khong_sat_triet"), drop: [r("dao_khong_sat_hoi_menh"), r("dao_hoa_kiep_sat_giap_menh")], why: "Đào Không Sát có Triệt là dạng cụ thể của Đào Không Sát hội Mệnh" },
  { keep: r("dao_khong_sat_triet"), drop: [r("dao_khong_sat_tuan")], why: "cùng thế Đào Không Sát gặp Tuần hoặc Triệt án ngữ (Triệt giữ vì là dạng phản vi kỳ cách)" },
  { keep: r("dao_khong_sat_tuan"), drop: [r("dao_khong_sat_hoi_menh"), r("dao_hoa_kiep_sat_giap_menh")], why: "Đào Không Sát có Tuần là dạng cụ thể của Đào Không Sát hội Mệnh" },
  { keep: r("dao_khong_sat_hoi_menh"), drop: [r("dao_hoa_kiep_sat_giap_menh")], why: "Đào Hoa Kiếp Sát là Đào Không Sát thiếu Thiên Không" },
  // Mệnh vô chính diệu có Tuần/Triệt án ngữ ⊃ Tuần/Triệt án ngữ Mệnh ⊃ Đức tinh Tuần Triệt, "Triệt ở cung Mệnh" (detector).
  { keep: s("tu-phu-vu-tuong"), drop: [r("Tu Phu Vu Tuong")], why: "cùng thế Tử Vi tọa thủ gặp Phủ, Vũ, Tướng; detector xét mọi cung và gọi đủ khi có Liêm Trinh" },
  { keep: r("tue_ho_phu_hoi_menh"), drop: [r("tue_ho_phu_triet")], why: "Tuế Hổ Phù gặp Triệt: thẻ đắc vòng Thái Tuế tự mang phần Tuần/Triệt (đắc cách hạn chế khi án ngữ Mệnh)" },
  // Đắc Tam Không (phản vi kỳ cách) ⊃ vô chính diệu có Tuần/Triệt án ngữ (phản vi kỳ cách): một thẻ (chốt 2026-12-01).
  { keep: (it) => it.kind === "rule" && TAM_KHONG_RULES.has(it.id), drop: VCD_TUAN_TRIET, why: "đắc Tam Không là dạng đủ ba sao Không của vô chính diệu có Tuần/Triệt án ngữ" },
  { keep: (it) => it.kind === "special" && /^tam-khong-(dac|cung-dac|tan-bien)$/.test(it.id), drop: VCD_TUAN_TRIET, why: "đắc Tam Không là dạng đủ ba sao Không của vô chính diệu có Tuần/Triệt án ngữ" },
  { keep: r("Menh VCD Tu Mo Tuan Triet"), drop: [r("Menh VCD Tuan Triet An Ngu")], why: "Mệnh vô chính diệu Tứ Mộ có Tuần Triệt là dạng cụ thể của Mệnh vô chính diệu có Tuần Triệt" },
  { keep: r("Menh VCD Tuan Triet An Ngu"), drop: [r("Tuan An Ngu Menh"), r("Triet An Ngu Menh")], why: "Mệnh vô chính diệu có Tuần/Triệt là dạng cụ thể của Tuần/Triệt án ngữ Mệnh" },
  { keep: r("Tuan An Ngu Menh"), drop: [r("duc_tinh_tuan_triet")], why: "Đức tinh Tuần Triệt chỉ là Tuần án ngữ Mệnh nhìn từ sao Đức" },
  { keep: r("Triet An Ngu Menh"), drop: [r("duc_tinh_tuan_triet"), s("triet-o-menh")], why: "Triệt ở cung Mệnh và Triệt án ngữ Mệnh là một thế" },
  // Trục La Võng (detector) trùng luật La Võng tại Thìn Tuất.
  { keep: r("La Vong Tai Thin Tuat"), drop: [s("la-vong")], why: "cùng một thế La Võng" },
  // Bộ Sát Phá Tham hội Mệnh (detector) bị luật chi tiết hơn bao trùm.
  // Bộ Phủ Tướng (tam hợp): thẻ triều viên (sáng, có sao tọa thủ) hoặc thẻ Tử Phủ Vũ Tướng gộp vào.
  { keep: r("Phu Tuong Trieu Vien"), drop: [r("Phu Tuong Tam Hop")], why: "Phủ Tướng triều viên là bộ Phủ Tướng có sao tọa thủ sáng" },
  { keep: s("tu-phu-vu-tuong"), drop: [r("Phu Tuong Tam Hop"), r("Phu Tuong Trieu Vien"), r("Tu Phu Trieu Vien"), r("Tu Phu Vu Tuong Mieu Hoi Menh")], why: "vòng Tử Vũ Phủ Tướng Liêm chỉ ghi một thẻ, đã gồm Phủ Tướng, Tử Phủ và dạng sáng" },
  { keep: r("Nhat Nguyet Chieu Hu Khong Tuan Triet"), drop: [r("Nhat Nguyet Chieu Hu Khong"), r("Nhat Nguyet Chieu Hu Khong Cung Khac")], why: "Nhật Nguyệt chiếu hư không có thêm Tuần/Triệt án ngữ là dạng cụ thể" },
  { keep: r("Nhat Nguyet Chieu Hu Khong Cung Khac"), drop: [r("Nhat Nguyet Chieu Hu Khong")], why: "cùng thế Nhật Nguyệt chiếu hư không, bản ghi riêng cho Phúc, Quan, Tài, Điền" },
  { keep: r("Nhat Nguyet Tinh Minh"), drop: [r("Nhat Nguyet Mieu Chieu Menh")], why: "cùng thế Nhật Nguyệt sáng cùng vòng tam hợp" },
  { keep: r("Tu Vu Sat Pha Liem Tham"), drop: [r("Sat Pha Tham Liem"), r("Sat Pha Tham Tam Hop"), r("Sat Pha Tham Liem Mieu Hoi Menh"), r("Tử Vi gặp Sát Phá Lang"), s("sat-pha-tham-hoi-menh")], why: "vòng Tử Vũ Liêm Sát Phá Tham chỉ ghi một thẻ, đã gồm Sát Phá Tham, Sát Phá Tham Liêm và dạng sáng" },
  { keep: r("Sat Pha Tham Liem"), drop: [s("sat-pha-tham-hoi-menh"), r("Sat Pha Tham Tam Hop")], why: "Sát Phá Tham Liêm là Sát Phá Tham có thêm Liêm" },
  { keep: r("Sat Pha Tham Tam Hop"), drop: [s("sat-pha-tham-hoi-menh")], why: "cùng bộ Sát Phá Tham" },
  { keep: r("Tử Vi gặp Sát Phá Lang"), drop: [s("sat-pha-tham-hoi-menh")], why: "Tử Vi gặp Sát Phá Lang bao trùm bộ Sát Phá Tham" },
  // Nhóm Hóa / Kỵ.
  { keep: r("Tam hóa liên châu"), drop: [r("Khoa Quyền Lộc tại Mệnh")], why: "cùng ba Hóa Lộc Quyền Khoa hội tam phương" },
  { keep: r("Hóa Lộc gặp Triệt"), drop: [r("Triet Cat Hoa Loc")], why: "cùng Hóa Lộc bị Triệt cắt" },
  { keep: r("Ky Nhap Nhat Nguyet Suu Mui"), drop: [r("Hoa Ky Dac Dia")], why: "Kỵ nhập Nhật Nguyệt Sửu Mùi là dạng cụ thể của Hóa Kỵ đắc địa" },
  // Phá Quân + Kình Đà: hai luật cùng ba sao.
  { keep: r("Phá Quân Kình Đà"), drop: [r("Pha Quan Ham + Kinh Da")], why: "cùng Phá Quân + Kình + Đà" },
  // Tật Ách: dạng vô chính diệu cụ thể hơn dạng thường.
  { keep: r("Tat Ach VCD Tuan Triet An Ngu"), drop: [r("Tat Ach Tuan Triet An Ngu"), s("tuan-triet-o-tat")], why: "Tật Ách vô chính diệu có Tuần/Triệt là dạng cụ thể của Tuần/Triệt án ngữ Tật Ách" },
  // Tử Vi + Thất Sát Hỏa Linh ≈ Tử Sát đồng cung giữ nguyên (khác nội dung) — không gộp.
  // Cách gốc → biến thể mà quy tắc chung theo bộ sao không nhận ra (mỗi cách chỉ hiện một lần theo trạng thái cuối, chốt 2026-12-01).
  { keep: r("Cu Mon Ham Hoa Loc"), drop: [r("Thien Dong Ham + Hoa Loc"), r("Dong Cu Dong Cung")], why: "Đồng Cự đồng cung gặp Hóa Lộc là một cách gốc (Đồng Cự) chuyển thành phản vi kỳ cách, không tách hai thẻ Cự, Đồng" },
  { keep: r("Thien Dong Ham + Hoa Loc"), drop: [r("Dong Cu Dong Cung")], why: "Đồng Cự đồng cung gặp Hóa Lộc chuyển thành phản vi kỳ cách" },
  { keep: s("tuan-triet-ham-sang"), drop: [r("Tuan An Ngu Menh"), r("Triet An Ngu Menh")], why: "Tuần/Triệt án ngữ Mệnh có chính tinh hãm: cách gốc chuyển thành phản vi kỳ cách" },
  { keep: s("tuan-triet-mieu-che"), drop: [r("Tuan An Ngu Menh"), r("Triet An Ngu Menh")], why: "Tuần/Triệt án ngữ Mệnh có chính tinh sáng: cách gốc chuyển thành phá cách" },
];

const tierRank = (t: CachTier) => (t === "kinh_dien" ? 1 : 0);
const keyOf = (it: DedupItem) => `${it.kind === "rule" ? "r" : "s"}:${it.id}`;
const refMatches = (ref: Ref, it: DedupItem) => (typeof ref === "string" ? ref === keyOf(it) : ref(it));

/** Số điều kiện mà luật đòi (ràng buộc cung / chi / độ sáng / loại trừ): nhiều hơn = cụ thể hơn. */
export function ruleSpecificity(rule: { branch_constraints: object | null; brightness_conditions: object | null; excluded_stars: string[] | null }): number {
  const bcObj = rule.branch_constraints as Record<string, unknown> | null;
  const bc = bcObj ? Object.keys(bcObj).filter((k) => bcObj[k] != null).length : 0;
  // Độ sáng càng chặt (ít mức được phép) càng cụ thể: {Vượng} chặt hơn {Miếu, Vượng, Đắc}.
  const brObj = rule.brightness_conditions as Record<string, string | string[]> | null;
  const br = brObj ? Object.values(brObj).reduce((n, v) => n + 1 + (5 - (Array.isArray(v) ? v.length : 1)) / 10, 0) : 0;
  return bc + br + (rule.excluded_stars?.length ? 1 : 0);
}

export function canonicalStars(names: string[] | null | undefined): string[] {
  return [...new Set((names ?? []).map(canonicalStarName))];
}

interface RuleShape {
  required_stars: string[] | null;
  branch_constraints: object | null;
  brightness_conditions: object | null;
}

/** Mọi sao mà luật nhắc tới: hai luật chỉ so sánh được khi nội dung sao của cách bị thay nằm trọn trong cách thay. */
export function ruleContent(rule: RuleShape): string[] {
  const bc = (rule.branch_constraints ?? {}) as {
    any_of?: string[]; self_any_of?: string[]; self_stars?: string[]; where?: Record<string, unknown>; star_branches?: Record<string, unknown>;
  };
  return canonicalStars([
    ...(rule.required_stars ?? []), ...(bc.any_of ?? []), ...(bc.self_any_of ?? []), ...(bc.self_stars ?? []),
    ...Object.keys(bc.where ?? {}), ...Object.keys(bc.star_branches ?? {}),
  ]);
}

/** Các sao luật BẮT BUỘC có (không tính any_of / self_any_of: "một trong" không bao được cách đòi đủ cả hai). */
export function ruleMust(rule: RuleShape): string[] {
  const bc = (rule.branch_constraints ?? {}) as { self_stars?: string[]; where?: Record<string, unknown> };
  return canonicalStars([...(rule.required_stars ?? []), ...(bc.self_stars ?? []), ...Object.keys(bc.where ?? {})]);
}

const SELF_POS = new Set(["toa_thu", "dong_cung", "same_palace", "cung_menh", "cung_phu_mau", "dac_palace"]);
const GIAP_POS = new Set(["giap", "adjacent_palaces", "giap_menh"]);

/** A khớp (đúng phạm vi) thì B cũng đúng phạm vi: cùng phạm vi, hoặc A đòi sao ngay trong cung (mọi phạm vi khác đều gồm cung đang xét) trừ B là thế giáp. */
function posImplies(a: DedupItem, b: DedupItem): boolean {
  if (a.pos === b.pos) return true;
  return !!a.pos && !!b.pos && SELF_POS.has(a.pos) && !GIAP_POS.has(b.pos);
}

export function ruleBrightness(rule: RuleShape): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries((rule.brightness_conditions ?? {}) as Record<string, string | string[]>)) out[canonicalStarName(k)] = Array.isArray(v) ? v : [v];
  return out;
}

/** A đòi độ sáng chặt bằng hoặc hơn B ở mọi sao B đòi (A khớp thì phần độ sáng của B cũng khớp). */
function brightImplies(a: DedupItem, b: DedupItem): boolean {
  for (const [star, allowed] of Object.entries(b.bright ?? {})) {
    const mine = a.bright?.[star];
    if (!mine || !mine.every((x) => allowed.includes(x))) return false;
  }
  return true;
}

export interface DedupResult {
  /** key (r:<id> / s:<id>) của cách bị thay → key của cách giữ lại (đã lần theo chuỗi tới cách cuối). */
  replacedBy: Map<string, string>;
  /** key của cách giữ lại → các cách bị thay (theo thứ tự). */
  absorbed: Map<string, DedupItem[]>;
  /** key của cách bị thay → entry bảng đòi gộp dữ kiện. */
  mergeEvidence: Set<string>;
}

export function resolveDuplicates(items: DedupItem[]): DedupResult {
  const edge = new Map<string, string>(); // drop → keep
  const mergeEv = new Set<string>();

  // 1. bảng khai báo tay
  for (const e of SUPERSEDES) {
    const keeps = items.filter((it) => refMatches(e.keep, it));
    if (!keeps.length) continue;
    for (const k of keeps) {
      for (const it of items) {
        if (it === k || edge.has(keyOf(it))) continue;
        if (e.drop.some((d) => refMatches(d, it))) {
          edge.set(keyOf(it), keyOf(k));
          if (e.mergeEvidence) mergeEv.add(keyOf(it));
        }
      }
    }
  }

  // Thêm cạnh b → a nếu không tạo vòng (bảng khai báo tay luôn thắng quy tắc chung).
  const link = (b: DedupItem, a: DedupItem) => {
    let x = keyOf(a);
    const seen = new Set<string>();
    while (edge.has(x) && !seen.has(x)) { seen.add(x); x = edge.get(x)!; }
    if (x === keyOf(b)) return;
    edge.set(keyOf(b), keyOf(a));
  };

  // 2 + 3. quy tắc chung giữa các luật có sao: nội dung sao + độ sáng của B phải nằm trọn trong A (A khớp thì B không nói thêm gì).
  const rules = items.filter((it) => it.kind === "rule" && it.must && it.must.length > 0 && it.stars && it.stars.length > 0);
  for (const a of rules) {
    for (const b of rules) {
      if (a === b || edge.has(keyOf(b))) continue;
      const A = new Set(a.must), B = new Set(b.stars);
      if (![...B].every((x) => A.has(x)) || !brightImplies(a, b) || !posImplies(a, b)) continue; // nội dung B ⊆ phần bắt buộc của A, cùng phạm vi
      if ([...A].every((x) => B.has(x))) {
        // Cùng nội dung: cách mô tả trung tính ("X đồng cung") nhường cách có điều kiện chặt hơn và có chiều rõ ("X sáng").
        if (b.cachType === "cach" && a.cachType !== "cach" && tierRank(a.tier) >= tierRank(b.tier) && (a.specificity ?? 0) > (b.specificity ?? 0)) { link(b, a); continue; }
        if (a.cachType !== b.cachType) continue;
        const better = tierRank(a.tier) > tierRank(b.tier) || (tierRank(a.tier) === tierRank(b.tier) && (a.specificity ?? 0) > (b.specificity ?? 0));
        if (better) link(b, a);
      } else if (a.cachType === b.cachType && tierRank(a.tier) >= tierRank(b.tier) && ((a.category && a.category === b.category) || a.cachType === "ky_cach" || a.cachType === "phan_vi_ky_cach")) {
        link(b, a);
      }
    }
  }

  // 4. Cách gốc → biến thể (chủ dự án chốt 2026-12-01: mỗi cách chỉ hiện một lần theo trạng thái cuối).
  //    Cách mô tả (cach) gộp vào cách đã có chiều (đắc / phản vi / phá / đắc cách hạn chế) khi bộ sao bắt buộc của cách gốc
  //    nằm trọn trong bộ sao bắt buộc của biến thể, cùng phạm vi. Phá cách cùng bộ sao gộp vào "đắc cách hạn chế" (một thẻ).
  const withStars = items.filter((it) => it.must && it.must.length > 0);
  const absorbs = (a: DedupItem, b: DedupItem) =>
    (b.cachType === "cach" && a.cachType !== "cach") || (b.cachType === "pha_cach" && a.cachType === "dac_cach_bi_pha");
  for (const a of withStars) {
    for (const b of withStars) {
      if (a === b || edge.has(keyOf(b)) || !absorbs(a, b)) continue;
      const A = new Set(a.must);
      if (!b.must!.every((x) => A.has(x)) || !posImplies(a, b)) continue;
      link(b, a);
    }
  }

  // resolve chuỗi (chống vòng): lần theo cạnh tới cách không bị thay.
  const replacedBy = new Map<string, string>();
  for (const [drop] of edge) {
    let cur = edge.get(drop)!;
    const seen = new Set([drop]);
    while (edge.has(cur) && !seen.has(cur)) { seen.add(cur); cur = edge.get(cur)!; }
    if (cur !== drop && !seen.has(cur)) replacedBy.set(drop, cur);
  }

  const byKey = new Map(items.map((it) => [keyOf(it), it]));
  const absorbed = new Map<string, DedupItem[]>();
  for (const [drop, keep] of replacedBy) {
    const it = byKey.get(drop);
    if (!it) continue;
    const list = absorbed.get(keep) ?? [];
    list.push(it);
    absorbed.set(keep, list);
  }
  return { replacedBy, absorbed, mergeEvidence: mergeEv };
}

export { keyOf as dedupKeyOf };

export interface RuleHitLike {
  name: string;
  vi_label: string;
  category: string;
  position_type: string;
  tier: CachTier;
  cach_type: CachTypeKey;
  required_stars: string[];
  branch_constraints: object | null;
  brightness_conditions: object | null;
  excluded_stars: string[] | null;
  evidence: string[];
  merged?: string[];
}

export interface SpecialLike {
  id: string;
  name: string;
  stars?: string[];
  tier?: CachTier;
  cachType?: CachTypeKey;
  evidence: string;
  evidenceLines?: string[];
  merged?: string[];
}

/**
 * Áp dedup cho một cung. Trả về danh sách luật + mẫu đặc biệt đã lọc, `merged` (+ evidence nếu entry bật) đã gộp.
 * Giữ nguyên thứ tự đầu vào. Cách "tên mẫu là tiền tố nhãn luật" (hành vi cũ của route cach-cuc) vẫn được áp dụng.
 */
export function dedupPalace<R extends RuleHitLike, S extends SpecialLike>(rules: R[], specials: S[]): { rules: R[]; specials: S[] } {
  // Hành vi cũ: mẫu đặc biệt trùng tên với một luật đã khớp (vd "Cung vô chính diệu đắc Tam Không") → bỏ mẫu.
  const specialsKept = specials.filter((sp) => !rules.some((c) => (c.vi_label ?? "").startsWith(sp.name)));

  const items: DedupItem[] = [
    ...rules.map((c): DedupItem => ({
      kind: "rule", id: c.name, name: c.vi_label || c.name, tier: c.tier, cachType: c.cach_type, category: c.category,
      stars: ruleContent(c), must: ruleMust(c), pos: c.position_type, bright: ruleBrightness(c), specificity: ruleSpecificity(c),
    })),
    ...specialsKept.map((sp): DedupItem => ({
      kind: "special", id: sp.id, name: sp.name, tier: sp.tier ?? "kinh_dien", cachType: sp.cachType ?? "cach",
      ...(sp.stars?.length ? { must: canonicalStars(sp.stars), stars: canonicalStars(sp.stars), pos: "toa_thu" } : {}),
    })),
  ];
  const { replacedBy, absorbed, mergeEvidence } = resolveDuplicates(items);
  if (replacedBy.size === 0) return { rules, specials: specialsKept };

  const uniq = (xs: string[]) => [...new Set(xs)];
  const evidenceOfRule = new Map(rules.map((c) => [`r:${c.name}`, c.evidence]));
  const evidenceOfSpecial = new Map(specialsKept.map((sp) => [`s:${sp.id}`, sp.evidenceLines?.length ? sp.evidenceLines : sp.evidence ? [sp.evidence] : []]));
  // Cách giữ lại nhận tier cao nhất của các cách nó gộp (cách gốc kinh điển gộp vào biến thể vẫn hiện trên lá số).
  const promote = (keep: string, tier: CachTier): CachTier =>
    tier === "kinh_dien" || (absorbed.get(keep) ?? []).some((x) => x.tier === "kinh_dien") ? "kinh_dien" : tier;
  const mergedInfo = (keep: string) => {
    const list = absorbed.get(keep) ?? [];
    const names = uniq(list.map((x) => x.name));
    const extra = list.filter((x) => mergeEvidence.has(keyOf(x))).flatMap((x) => (evidenceOfRule.get(keyOf(x)) ?? evidenceOfSpecial.get(keyOf(x)) ?? []));
    return { names, extra };
  };

  const outRules = rules
    .filter((c) => !replacedBy.has(`r:${c.name}`))
    .map((c) => {
      const { names, extra } = mergedInfo(`r:${c.name}`);
      if (!names.length) return c;
      const own = new Set(c.evidence);
      return { ...c, tier: promote(`r:${c.name}`, c.tier), merged: uniq([...(c.merged ?? []), ...names]), evidence: [...c.evidence, ...extra.filter((l) => !own.has(l))] } as R;
    });
  const outSpecials = specialsKept
    .filter((sp) => !replacedBy.has(`s:${sp.id}`))
    .map((sp) => {
      const { names, extra } = mergedInfo(`s:${sp.id}`);
      if (!names.length) return sp;
      const lines = sp.evidenceLines?.length ? sp.evidenceLines : sp.evidence ? [sp.evidence] : [];
      const own = new Set(lines);
      return { ...sp, tier: promote(`s:${sp.id}`, sp.tier ?? "kinh_dien"), merged: uniq([...(sp.merged ?? []), ...names]), evidenceLines: [...lines, ...extra.filter((l) => !own.has(l))] } as S;
    });
  return { rules: outRules, specials: outSpecials };
}
