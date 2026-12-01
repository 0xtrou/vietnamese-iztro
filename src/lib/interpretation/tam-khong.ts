import type { Astrolabe } from "../iztro-service";
import { buildChartCenterInfo } from "../chart-center-info";
import { BRANCH_ORDER, buildChartStars, starsAt } from "./chart-stars";
import { placementLine } from "./placement";

/**
 * Vô chính diệu đắc Tam Không — chủ dự án chốt 2026-12-01 (lần 3): SƠN CHU + LYSO.VN làm chính, TÂN BIÊN bổ sung.
 *
 * Cách chính (Sơn Chu dẫn Tử Vi Chân Truyền; lyso.vn 2019, 2010):
 *  - Tam Không = Tuần, Triệt, Thiên Không. KHÔNG tính Địa Không.
 *  - ĐẮC Tam Không (Mệnh hoặc cung khác, cung vô chính diệu), một trong hai thế:
 *      (a) Tuần hoặc Triệt thủ (án ngữ tại cung), đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính (Sơn Chu, Chân Truyền);
 *      (b) một sao Không tọa thủ tại cung, hai sao Không còn lại đều chiếu từ cung TAM HỢP (lyso.vn 2010: thế tốt nhất).
 *  - KIẾN Không: đủ ba sao Không trong tam phương tứ chính mà không thỏa (a) hay (b), vd một sao Không đến từ xung chiếu.
 *  - Đắc Tam Không (cả a và b) thì không mượn chính tinh xung chiếu an vào.
 *  - Phạm vi: viết chủ yếu cho Mệnh; mở rộng sang Phúc Đức, Điền Trạch, Phu Thê; cung khác (vd Quan Lộc) là đọc mở rộng.
 * Bổ sung theo Tân Biên (docs/TTL-DECISIONS.md mục C): Mệnh vô chính diệu có Tuần hoặc Triệt án ngữ, Thiên Không và Địa Không hội hợp
 * (Địa Không được tính); ngộ Song Lộc (Lộc Tồn + Hóa Lộc); Phúc Đức vô chính diệu có Tam Không hội hợp. Tân Biên coi chính tinh xung chiếu
 * như chính tinh tọa thủ cho mọi cung vô chính diệu.
 * Tuần/Triệt án ngữ CẶP 2 cung kề: buildChartStars đã ghi vào cả hai cung nên cung thứ hai của cặp cũng tính là thủ.
 * Luật trong content/cach_cuc.jsonl dùng cùng điều kiện; file này thêm chi tiết cho payload LLM.
 */

export type MainKind = "dac" | "kien";

export interface TamKhongPlacement {
  star: string;
  branch: string;
  palaceName: string;
  relation: "tọa thủ" | "xung chiếu" | "tam hợp";
}

export interface TamKhongMain {
  kind: MainKind;
  /** Dạng của đắc Tam Không: a = Tuần/Triệt thủ (Sơn Chu); b = một Không thủ, hai Không tam hợp (lyso.vn 2010). null khi kiến Không. */
  form: "a" | "b" | null;
  /** Tuần hoặc Triệt án ngữ tại chính cung. */
  anNgu: boolean;
  /** Tuần, Triệt, Thiên Không kèm vị trí. */
  placements: TamKhongPlacement[];
}

export interface TamKhongTanBien {
  /** menh: Tuần/Triệt án ngữ + Thiên Không, Địa Không hội hợp; phuc_duc: Tuần/Triệt + Thiên Không, Địa Không hội hợp. */
  kind: "menh" | "phuc_duc";
  placements: TamKhongPlacement[];
  songLoc: boolean;
  songLocPlacements: TamKhongPlacement[];
}

export interface TamKhongMatch {
  palaceName: string;
  branch: string;
  main: TamKhongMain | null;
  tanBien: TamKhongTanBien | null;
  napAm: string | null;
  napAmElement: string | null;
}

/** Lệ chính (Sơn Chu, lyso.vn) khi đắc Tam Không. */
export const TAM_KHONG_NO_BORROW_RULE =
  "Đắc Tam Không thì KHÔNG mượn chính tinh xung chiếu an vào: đọc cung bằng chính nó, các sao ở cung xung chiếu chỉ là sao hội chiếu như mọi sao khác trong tam phương tứ chính.";
/** Lệ thường của Tân Biên. */
export const TAM_KHONG_TAN_BIEN_BORROW =
  "Theo Tân Biên, chính tinh xung chiếu được mượn an vào như chính tinh tọa thủ ở mọi cung vô chính diệu.";

const SPOT_RELATIONS: TamKhongPlacement["relation"][] = ["tọa thủ", "xung chiếu", "tam hợp", "tam hợp"];

function palaceOf(astrolabe: Astrolabe, branch: string) {
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch);
}

export function detectTamKhong(astrolabe: Astrolabe, palaceBranch: string): TamKhongMatch | null {
  const palace = palaceOf(astrolabe, palaceBranch);
  if (!palace || palace.majorStars.length > 0) return null;
  const isMenh = palace.name === "Mệnh";

  const bi = BRANCH_ORDER.indexOf(palaceBranch);
  const chart = buildChartStars(astrolabe);
  const spots = [0, 6, 4, 8].map((off, i) => ({ branch: BRANCH_ORDER[(bi + off) % 12], relation: SPOT_RELATIONS[i] }));
  const where = (star: string): TamKhongPlacement[] =>
    spots
      .filter((s) => starsAt(chart, s.branch).has(star))
      .map((s) => ({ star, branch: s.branch, palaceName: palaceOf(astrolabe, s.branch)?.name ?? "", relation: s.relation }));

  const tuan = where("Tuần");
  const triet = where("Triệt");
  const thienKhong = where("Thiên Không");
  const diaKhong = where("Địa Không");
  const anNgu = [...tuan, ...triet].some((p) => p.relation === "tọa thủ");

  let main: TamKhongMain | null = null;
  if (tuan.length && triet.length && thienKhong.length) {
    const tamHop = (ps: TamKhongPlacement[]) => ps.some((p) => p.relation === "tam hợp");
    const thuStars = [...tuan, ...triet, ...thienKhong].filter((p) => p.relation === "tọa thủ").map((p) => p.star);
    let form: "a" | "b" | null = null;
    // Đắc Tam Không vẫn tính Tuần, Triệt, Thiên Không đến từ xung chiếu (chủ dự án chốt 2026-12-01; ngoại lệ của lệ
    // "đắc cách mà Tuần Triệt chỉ xung chiếu thì không tính").
    if (anNgu) form = "a";
    else if (thuStars.includes("Thiên Không") && tamHop(tuan) && tamHop(triet)) form = "b";
    main = { kind: form ? "dac" : "kien", form, anNgu, placements: [...tuan, ...triet, ...thienKhong] };
  }

  let tanBien: TamKhongTanBien | null = null;
  if (thienKhong.length && diaKhong.length) {
    const loc = [...where("Lộc Tồn"), ...where("Hóa Lộc")];
    const songLoc = loc.some((p) => p.star === "Lộc Tồn") && loc.some((p) => p.star === "Hóa Lộc");
    if (isMenh && anNgu) {
      tanBien = { kind: "menh", placements: [...tuan, ...triet, ...thienKhong, ...diaKhong], songLoc, songLocPlacements: songLoc ? loc : [] };
    } else if (palace.name === "Phúc Đức" && tuan.length + triet.length > 0) {
      tanBien = { kind: "phuc_duc", placements: [...tuan, ...triet, ...thienKhong, ...diaKhong], songLoc: false, songLocPlacements: [] };
    }
  }
  if (!main && !tanBien) return null;

  const info = buildChartCenterInfo(astrolabe);
  return { palaceName: palace.name, branch: palaceBranch, main, tanBien, napAm: info?.menhNapAm ?? null, napAmElement: info?.menhNapAmElement ?? null };
}

export function tamKhongMainLabel(m: TamKhongMatch): string | null {
  if (!m.main) return null;
  const who = m.palaceName === "Mệnh" ? "Mệnh" : "Cung";
  if (m.main.kind === "kien") return `${who} vô chính diệu kiến Không`;
  const the = m.main.form === "a" ? "Tuần hoặc Triệt án ngữ" : "Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu";
  return `${who} vô chính diệu đắc Tam Không (${the})`;
}

export function tamKhongTanBienLabel(m: TamKhongMatch): string | null {
  if (!m.tanBien) return null;
  if (m.tanBien.kind === "phuc_duc") return "Phúc Đức vô chính diệu có Tam Không hội hợp (theo Tân Biên)";
  return m.tanBien.songLoc ? "Mệnh vô chính diệu đắc Tam Không ngộ Song Lộc (theo Tân Biên)" : "Mệnh vô chính diệu đắc Tam Không (theo Tân Biên)";
}

const RELATION_RANK: Record<TamKhongPlacement["relation"], number> = { "tọa thủ": 0, "xung chiếu": 1, "tam hợp": 2 };
const sortedPlacements = (ps: TamKhongPlacement[], from: string) => {
  const off = (b: string) => (BRANCH_ORDER.indexOf(b) - BRANCH_ORDER.indexOf(from) + 12) % 12;
  return [...ps].sort((a, b) => RELATION_RANK[a.relation] - RELATION_RANK[b.relation] || off(a.branch) - off(b.branch));
};

/**
 * Dữ kiện NGẮN, cụ thể theo lá số cho UI ("Vì sao thành cách"): cung + chi + vô chính diệu, từng sao Không tọa thủ / chiếu từ cung nào,
 * rồi dòng kết dạng nào (a, b, kiến Không / theo Tân Biên). Khác describeTamKhong (đoạn dài cho LLM).
 */
export function tamKhongEvidenceLines(m: TamKhongMatch, part: "main" | "tanBien"): string[] {
  const lines = [`cung ${m.palaceName} (${m.branch}) vô chính diệu`];
  const ps = part === "main" ? m.main?.placements : m.tanBien?.placements;
  if (!ps) return lines;
  sortedPlacements(ps, m.branch).forEach((p) => lines.push(placementLine(p)));
  if (part === "main" && m.main) {
    if (m.main.kind === "dac" && m.main.form === "a") lines.push("đủ Tam Không: Tuần hoặc Triệt án ngữ tại cung, Tuần, Triệt, Thiên Không đều có mặt trong tam phương tứ chính");
    else if (m.main.kind === "dac") lines.push("đủ Tam Không: Thiên Không tọa thủ, Tuần và Triệt tam hợp chiếu về");
    else lines.push("ba sao Không đều có mặt trong tam phương tứ chính nhưng chưa tọa thủ đúng thế: kiến Không, chưa đắc Tam Không");
  }
  if (part === "tanBien" && m.tanBien) {
    lines.push(m.tanBien.kind === "menh" ? "Tuần hoặc Triệt án ngữ cùng Thiên Không, Địa Không hội hợp (Địa Không được tính ở luật này)" : "Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp (Địa Không được tính ở luật này)");
    if (m.tanBien.songLoc) sortedPlacements(m.tanBien.songLocPlacements, m.branch).forEach((p) => lines.push(placementLine(p)));
    if (m.tanBien.songLoc) lines.push("Lộc Tồn và Hóa Lộc cùng hội hợp: Song Lộc");
  }
  return lines;
}

/** Một câu: vì sao là đắc Tam Không / kiến Không / theo Tân Biên (nguồn ghi ngắn ở đây, không chen vào câu luận). */
export function tamKhongLyDoLoai(m: TamKhongMatch, part: "main" | "tanBien"): string {
  if (part === "tanBien") {
    return m.tanBien?.kind === "phuc_duc"
      ? "Tân Biên 6.1.61: Phúc Đức vô chính diệu có Tuần, Triệt án ngữ hay có Tam Không hội hợp thì luận là hưởng phúc, sống lâu nên là phản vi kỳ cách (cung vô chính diệu vốn là thế yếu, đủ Tam Không thì cái trống được lấp và thế đảo lại thành hay)."
      : "Tân Biên ghi Mệnh vô chính diệu rất cần Tuần, Triệt án ngữ cùng Thiên Không, Địa Không hội hợp, phú gọi là hoan ngộ Tam Không nên là phản vi kỳ cách (cung vô chính diệu vốn là thế yếu, đủ Tam Không thì cái trống được lấp và thế đảo lại thành hay) (Địa Không được tính ở luật này).";
  }
  if (m.main?.kind === "kien") return "Đủ ba sao Không trong tam phương tứ chính nhưng Không tinh chưa tọa thủ đúng thế (Tuần hoặc Triệt án ngữ, hoặc Thiên Không tọa thủ với Tuần Triệt tam hợp chiếu) nên mới là kiến Không, chưa đắc Tam Không (Sơn Chu); chỉ ghi là cách.";
  if (m.main?.form === "a") return "Tuần hoặc Triệt án ngữ tại cung vô chính diệu, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính là đắc Tam Không theo Sơn Chu (Tử Vi Chân Truyền) nên là phản vi kỳ cách (cung vô chính diệu vốn là thế yếu, đủ Tam Không thì cái trống được lấp và thế đảo lại thành hay).";
  return "Một Không tinh tọa thủ, hai Không tinh kia tam hợp chiếu là thế đắc Tam Không theo lyso.vn 2010, bài ấy gọi là thế tốt nhất nên là phản vi kỳ cách (cung vô chính diệu vốn là thế yếu, đủ Tam Không thì cái trống được lấp và thế đảo lại thành hay).";
}

const placeText = (p: TamKhongPlacement) =>
  p.relation === "tọa thủ" ? `${p.star} tọa thủ chính cung` : `${p.star} ${p.relation === "tam hợp" ? "tam hợp chiếu về" : "xung chiếu"} từ cung ${p.palaceName} tại ${p.branch}`;

function napAmNote(m: TamKhongMatch): string | null {
  if (!m.napAm || !m.napAmElement) return null;
  const base = `Hành bản mệnh (nạp âm năm sinh): ${m.napAm} (${m.napAmElement}).`;
  if (m.napAmElement === "Hỏa") return `${base} Mệnh Hỏa được nói là hưởng cách này mạnh nhất, đẹp hơn Mệnh Kim; có sách nói thêm hợp Hỏa và Thổ.`;
  if (m.napAmElement === "Kim") return `${base} Mệnh Kim được nói là hưởng mạnh, kém Mệnh Hỏa một bậc.`;
  if (m.napAmElement === "Thổ") return `${base} Có sách nói cách này hợp Hỏa và Thổ; Mệnh Hỏa, Mệnh Kim được nói là hưởng mạnh hơn.`;
  return `${base} Hành bản mệnh ngoài Hỏa và Kim được nói là không hưởng cách này mấy; chỉ ghi như điều kiện phụ, không phải lý do bỏ cách.`;
}

const PATTERN_NOTE =
  "Cổ thư luận cách này phú quý theo giai đoạn, bạo phát bạo tàn, có thay đổi bất ngờ. Dẫn như lời cổ thư rồi ứng vào đời sống thành xu hướng: phát mạnh từng đợt rồi thu lại, người mang cách hay gặp những khúc rẽ lớn; không đoán trước sự kiện cụ thể.";

/** Các dòng chi tiết cho payload LLM: cách chính trước, phần bổ sung theo Tân Biên sau. Nguồn không đưa vào câu luận. */
export function describeTamKhong(m: TamKhongMatch): string[] {
  const lines: string[] = [];
  const mn = m.main;
  if (mn) {
    const where = mn.placements.map(placeText).join("; ");
    const who = m.palaceName === "Mệnh" ? "Mệnh" : `cung ${m.palaceName}`;
    const scope = m.palaceName === "Mệnh" ? "" : " Cổ thư viết cách này cho Mệnh; ở cung khác là luận rộng ra.";
    const dinhNghia = "Tam Không gồm Tuần, Triệt, Thiên Không; Địa Không không tính.";
    if (mn.kind === "dac" && mn.form === "a") {
      lines.push(`CÁCH CHÍNH, vô chính diệu đắc Tam Không (Tuần hoặc Triệt án ngữ): ${who} tại ${m.branch} không có chính tinh, Tuần hoặc Triệt án ngữ tại cung, hai sao Không còn lại hội chiếu về, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính. ${dinhNghia}${scope}`);
    } else if (mn.kind === "dac") {
      lines.push(`CÁCH CHÍNH, vô chính diệu đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu): ${who} tại ${m.branch} không có chính tinh, một Không tinh tọa thủ, hai Không tinh kia hội chiếu từ hai cung tam hợp. ${dinhNghia}${scope}`);
    } else {
      lines.push(`CÁCH CHÍNH, vô chính diệu kiến Không: ${who} tại ${m.branch} không có chính tinh, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Không tinh chưa tọa thủ đúng thế (không có Tuần hoặc Triệt án ngữ, cũng không phải Thiên Không tọa thủ với Tuần Triệt tam hợp chiếu), vd một sao Không chiếu từ xung chiếu. Đây là kiến Không, chưa phải đắc Tam Không. ${dinhNghia}${scope}`);
    }
    lines.push(`Ba sao Không đứng ở: ${where}.`);
    if (mn.kind === "dac") lines.push(TAM_KHONG_NO_BORROW_RULE);
    else lines.push("Chưa đắc Tam Không nên chưa chắc theo lệ không mượn chính tinh xung chiếu an vào (lệ ấy nói cho đắc Tam Không); đọc dè dặt và nêu cả hai cách.");
    lines.push(TAM_KHONG_TAN_BIEN_BORROW);
    if (m.palaceName === "Mệnh") {
      const nap = napAmNote(m);
      if (nap) lines.push(nap);
    }
    lines.push(PATTERN_NOTE);
  }
  const tb = m.tanBien;
  if (tb) {
    lines.push(
      tb.kind === "menh"
        ? `BỔ SUNG THEO TÂN BIÊN: Mệnh vô chính diệu có Tuần hoặc Triệt án ngữ, Thiên Không và Địa Không hội hợp. Tân Biên ghi Mệnh vô chính diệu rất cần thế này; ở luật này Địa Không được tính (khác cách chính). ${placeTextList(tb.placements)}.`
        : `BỔ SUNG THEO TÂN BIÊN: Phúc Đức vô chính diệu có Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp; Tân Biên luận Phúc Đức vô chính diệu có Tam Không hội hợp là hưởng phúc, sống lâu. ${placeTextList(tb.placements)}.`,
    );
    if (tb.songLoc) lines.push(`Lộc Tồn và Hóa Lộc cùng hội hợp (${tb.songLocPlacements.map(placeText).join("; ")}): thế Song Lộc của phú Tân Biên; sách ghi hưởng giàu sang nhưng chẳng được lâu bền, ứng vào đời sống thành xu hướng (của đến theo giai đoạn, khó giữ nguyên), không đoán trước sự kiện.`);
    if (!mn) lines.push(TAM_KHONG_TAN_BIEN_BORROW);
  }
  return lines;
}

function placeTextList(ps: TamKhongPlacement[]): string {
  return `Các sao Không đứng ở: ${ps.map(placeText).join("; ")}`;
}

/** Khối markdown cho prompt synthesis; rỗng nếu không cung nào khớp. */
export function buildTamKhongBlock(astrolabe: Astrolabe, branches: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of branches) {
    if (seen.has(b)) continue;
    seen.add(b);
    const m = detectTamKhong(astrolabe, b);
    if (!m) continue;
    if (out.length === 0) out.push("═══ CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG (tính từ lá số; cách chính trước, phần bổ sung theo Tân Biên sau) ═══");
    out.push(`### ${[tamKhongMainLabel(m), tamKhongTanBienLabel(m)].filter(Boolean).join(" · ")} — cung ${m.palaceName}`);
    describeTamKhong(m).forEach((l) => out.push(`- ${l}`));
    out.push("");
  }
  return out;
}
