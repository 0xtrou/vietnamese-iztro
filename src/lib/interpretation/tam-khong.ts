import type { Astrolabe } from "../iztro-service";
import { buildChartCenterInfo } from "../chart-center-info";
import { BRANCH_ORDER, buildChartStars, starsAt } from "./chart-stars";

/**
 * Vô chính diệu đắc Tam Không — chủ dự án chốt 2026-12-01 (lần 3): SƠN CHU + LYSO.VN làm chính, TÂN BIÊN bổ sung.
 *
 * Cách chính (Sơn Chu dẫn Tử Vi Chân Truyền; lyso.vn 2019, 2010):
 *  - Tam Không = Tuần, Triệt, Thiên Không. KHÔNG tính Địa Không.
 *  - Đắc Tam Không: cung vô chính diệu có Tuần hoặc Triệt thủ (án ngữ tại cung), đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính.
 *  - Kiến Không (chỉ Mệnh): đủ ba sao Không trong tam phương tứ chính nhưng Tuần, Triệt không án ngữ tại cung.
 *  - Cung khác Mệnh: vô chính diệu đủ ba sao Không trong tam phương tứ chính (có án ngữ hay không), đọc mở rộng.
 *  - Đắc Tam Không thì không lấy chính tinh xung chiếu làm tọa thủ.
 * Bổ sung theo Tân Biên (docs/TTL-DECISIONS.md mục C): Mệnh vô chính diệu có Tuần hoặc Triệt án ngữ, Thiên Không và Địa Không hội hợp
 * (Địa Không được tính); ngộ Song Lộc (Lộc Tồn + Hóa Lộc); Phúc Đức vô chính diệu có Tam Không hội hợp. Tân Biên coi chính tinh xung chiếu
 * như chính tinh tọa thủ cho mọi cung vô chính diệu.
 * Tuần/Triệt án ngữ CẶP 2 cung kề: buildChartStars đã ghi vào cả hai cung nên cung thứ hai của cặp cũng tính là thủ.
 * Luật trong content/cach_cuc.jsonl dùng cùng điều kiện; file này thêm chi tiết cho payload LLM.
 */

export type MainKind = "dac" | "kien" | "cung";

export interface TamKhongPlacement {
  star: string;
  branch: string;
  palaceName: string;
  relation: "tọa thủ" | "xung chiếu" | "tam hợp";
}

export interface TamKhongMain {
  kind: MainKind;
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
  "Đắc Tam Không thì KHÔNG lấy chính tinh xung chiếu làm tọa thủ: đọc cung bằng chính nó, các sao ở cung xung chiếu chỉ là sao hội chiếu như mọi sao khác trong tam phương tứ chính (Sơn Chu, lyso.vn).";
/** Lệ thường của Tân Biên. */
export const TAM_KHONG_TAN_BIEN_BORROW =
  "Tân Biên thì coi chính tinh xung chiếu như chính tinh tọa thủ cho mọi cung vô chính diệu.";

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
    const kind: MainKind = isMenh ? (anNgu ? "dac" : "kien") : "cung";
    main = { kind, anNgu, placements: [...tuan, ...triet, ...thienKhong] };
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
  if (m.main.kind === "dac") return "Mệnh vô chính diệu đắc Tam Không";
  if (m.main.kind === "kien") return "Mệnh vô chính diệu kiến Không";
  return "Cung vô chính diệu gặp Tam Không";
}

export function tamKhongTanBienLabel(m: TamKhongMatch): string | null {
  if (!m.tanBien) return null;
  if (m.tanBien.kind === "phuc_duc") return "Phúc Đức vô chính diệu có Tam Không hội hợp (theo Tân Biên)";
  return m.tanBien.songLoc ? "Mệnh vô chính diệu đắc Tam Không ngộ Song Lộc (theo Tân Biên)" : "Mệnh vô chính diệu đắc Tam Không (theo Tân Biên)";
}

const placeText = (p: TamKhongPlacement) =>
  p.relation === "tọa thủ" ? `${p.star} tọa thủ chính cung` : `${p.star} ${p.relation} từ cung ${p.palaceName} tại ${p.branch}`;

function napAmNote(m: TamKhongMatch): string | null {
  if (!m.napAm || !m.napAmElement) return null;
  const base = `Hành bản mệnh (nạp âm năm sinh): ${m.napAm} (${m.napAmElement}).`;
  if (m.napAmElement === "Hỏa") return `${base} Theo lyso.vn, Mệnh Hỏa hưởng cách này mạnh nhất, đẹp hơn Mệnh Kim; một số nguồn nói thêm hợp Hỏa và Thổ.`;
  if (m.napAmElement === "Kim") return `${base} Theo lyso.vn, Mệnh Kim hưởng mạnh, kém Mệnh Hỏa một bậc.`;
  if (m.napAmElement === "Thổ") return `${base} Một số nguồn nói cách này hợp Hỏa và Thổ; lyso.vn xếp Mệnh Hỏa, Mệnh Kim hưởng mạnh hơn.`;
  return `${base} Theo lyso.vn, hành bản mệnh ngoài Hỏa và Kim không hưởng cách này mấy; chỉ ghi như điều kiện phụ, không phải lý do bỏ cách.`;
}

const PATTERN_NOTE =
  "Lời cổ thư về cách này: phú quý theo giai đoạn, bạo phát bạo tàn, có sự thay đổi bất ngờ. Chỉ dẫn như lời cổ thư và diễn đạt thành xu hướng: phát mạnh từng đợt rồi thu lại, người mang cách hay trải qua những khúc rẽ lớn; không nói trước chuyện sẽ xảy ra.";

/** Các dòng chi tiết: cách chính (Sơn Chu, lyso.vn) trước, phần bổ sung theo Tân Biên sau. */
export function describeTamKhong(m: TamKhongMatch): string[] {
  const lines: string[] = [];
  const mn = m.main;
  if (mn) {
    const where = mn.placements.map(placeText).join("; ");
    if (mn.kind === "dac") {
      lines.push(`CÁCH CHÍNH (Sơn Chu, lyso.vn): Mệnh tại ${m.branch} vô chính diệu, Tuần hoặc Triệt án ngữ tại cung, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính: đắc Tam Không. Tam Không là Tuần, Triệt, Thiên Không; Địa Không không tính.`);
    } else if (mn.kind === "kien") {
      lines.push(`CÁCH CHÍNH (Sơn Chu, lyso.vn): Mệnh tại ${m.branch} vô chính diệu, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Tuần, Triệt không án ngữ tại cung: kiến Không, chưa phải đắc Tam Không. Theo lyso.vn 2010, một sao Không thủ Mệnh, hai sao Không khác ở thế tam hợp chiếu là tốt nhất; thế này vẫn được coi là dạng đẹp. Nêu cả hai cách tính.`);
    } else {
      lines.push(`CÁCH CHÍNH, đọc mở rộng: cung ${m.palaceName} tại ${m.branch} vô chính diệu, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính${mn.anNgu ? " (Tuần hoặc Triệt án ngữ tại cung)" : " (Tuần, Triệt không án ngữ tại cung)"}. Các nguồn viết chủ yếu cho Mệnh, có mở rộng sang Phúc Đức, Điền Trạch, Phu Thê; ${m.palaceName === "Phúc Đức" || m.palaceName === "Điền Trạch" || m.palaceName === "Phu Thê" ? "cung này nằm trong phần các nguồn có mở rộng" : "cung này là đọc mở rộng, nhẹ tay hơn"}.`);
    }
    lines.push(`Ba sao Không đứng ở: ${where}.`);
    if (mn.anNgu) lines.push(TAM_KHONG_NO_BORROW_RULE);
    else lines.push("Chưa có Tuần hoặc Triệt án ngữ tại cung nên chưa chắc áp lệ không lấy chính tinh xung chiếu làm tọa thủ (lệ này nói cho đắc Tam Không); đọc dè dặt và nêu cả hai cách.");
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
        ? `BỔ SUNG THEO TÂN BIÊN: Mệnh vô chính diệu có Tuần hoặc Triệt án ngữ, Thiên Không và Địa Không hội hợp. Tân Biên ghi Mệnh vô chính diệu rất cần cảnh này; ở đây Địa Không được tính (khác cách chính). ${placeTextList(tb.placements)}.`
        : `BỔ SUNG THEO TÂN BIÊN (6.1.61): Phúc Đức vô chính diệu có Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp; Tân Biên luận Phúc Đức vô chính diệu có Tam Không hội hợp là hưởng phúc, sống lâu. ${placeTextList(tb.placements)}.`,
    );
    if (tb.songLoc) lines.push(`Lộc Tồn và Hóa Lộc cùng hội hợp (${tb.songLocPlacements.map(placeText).join("; ")}): thế Song Lộc của phú Tân Biên; sách ghi hưởng giàu sang nhưng chẳng được lâu bền, diễn đạt thành xu hướng (đến theo giai đoạn, khó giữ nguyên), không tiên đoán.`);
    if (!mn || !mn.anNgu) lines.push(TAM_KHONG_TAN_BIEN_BORROW);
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
    if (out.length === 0) out.push("═══ CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG (tính từ lá số — Sơn Chu, lyso.vn làm chính; Tân Biên bổ sung) ═══");
    out.push(`### ${[tamKhongMainLabel(m), tamKhongTanBienLabel(m)].filter(Boolean).join(" · ")} — cung ${m.palaceName}`);
    describeTamKhong(m).forEach((l) => out.push(`- ${l}`));
    out.push("");
  }
  return out;
}
