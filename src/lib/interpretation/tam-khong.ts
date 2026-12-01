import type { Astrolabe } from "../iztro-service";
import { BRANCH_ORDER, buildChartStars, starsAt } from "./chart-stars";

/**
 * Mệnh vô chính diệu đắc Tam Không — theo ĐÚNG Tân Biên (Thái Thứ Lang), chủ dự án chốt 2026-12-01.
 *
 * Căn cứ (docs/TTL-DECISIONS.md mục C):
 *  - "Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp."
 *  - Phú "Mệnh vô Chính diệu, hoan ngộ Tam Không, hựu Song Lộc, phú qúy khả kỳ", giải: "có Tuần, Triệt án ngữ và Thiên,
 *    Địa Không hội hợp, thật là rực rỡ tốt đẹp. Trong trường hợp này, nếu cung Mệnh lại có thêm Lộc Tồn, Hóa Lộc hội hợp,
 *    tất được hưởng giàu sang, nhưng chẳng được lâu bền."
 *  - Phúc Đức (6.1.61): vô chính diệu có Tuần, Triệt án ngữ, hay có Tam Không hội hợp thì luận là hưởng phúc sống lâu.
 *  - Tân Biên 2.9: "hội hợp" = gặp nhau tại cùng một cung, hay chiếu lẫn nhau (đồng cung hoặc tam phương tứ chính).
 *
 * Điều kiện (Mệnh): cung vô chính diệu, Tuần hoặc Triệt án ngữ tại cung, Thiên Không và Địa Không đều hội hợp
 * (đồng cung hoặc chiếu trong tam phương tứ chính). Địa Không ĐƯỢC TÍNH.
 * Phúc Đức: vô chính diệu, Thiên Không, Địa Không và Tuần hoặc Triệt hội hợp trong tam phương tứ chính (không đòi án ngữ).
 * Tuần/Triệt án ngữ CẶP 2 cung kề: buildChartStars đã ghi vào cả hai cung nên cung thứ hai của cặp cũng tính là thủ.
 * Luật content/cach_cuc.jsonl dùng cùng điều kiện; file này thêm chi tiết cho payload LLM.
 */

export type TamKhongKind = "menh" | "phuc_duc";

export interface TamKhongPlacement {
  star: string;
  branch: string;
  palaceName: string;
  relation: "tọa thủ" | "xung chiếu" | "tam hợp";
}

export interface TamKhongMatch {
  kind: TamKhongKind;
  palaceName: string;
  branch: string;
  /** Tuần / Triệt / Thiên Không / Địa Không đang hội hợp, kèm vị trí. */
  placements: TamKhongPlacement[];
  /** Lộc Tồn và Hóa Lộc đều hội hợp (cách Song Lộc của phú). */
  songLoc: boolean;
  songLocPlacements: TamKhongPlacement[];
}

/** Lệ thường của Tân Biên cho mọi cung vô chính diệu. */
export const TAM_KHONG_BORROW_RULE =
  "Tân Biên: cung vô chính diệu coi chính tinh xung chiếu như chính tinh tọa thủ, kể cả khi đắc Tam Không; luận thêm trung tinh, bàng tinh tọa thủ và hội hợp.";

const SPOT_RELATIONS: TamKhongPlacement["relation"][] = ["tọa thủ", "xung chiếu", "tam hợp", "tam hợp"];

function palaceOf(astrolabe: Astrolabe, branch: string) {
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch);
}

/** Cách có thành lập tại cung `palaceBranch` (theo tên cung natal) không; trả chi tiết hoặc null. */
export function detectTamKhong(astrolabe: Astrolabe, palaceBranch: string): TamKhongMatch | null {
  const palace = palaceOf(astrolabe, palaceBranch);
  if (!palace || palace.majorStars.length > 0) return null;
  const kind: TamKhongKind | null = palace.name === "Mệnh" ? "menh" : palace.name === "Phúc Đức" ? "phuc_duc" : null;
  if (!kind) return null;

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
  if (thienKhong.length === 0 || diaKhong.length === 0) return null;
  if (kind === "menh") {
    const anNgu = [...tuan, ...triet].some((p) => p.relation === "tọa thủ");
    if (!anNgu) return null;
  } else if (tuan.length + triet.length === 0) return null;

  const loc = [...where("Lộc Tồn"), ...where("Hóa Lộc")];
  const songLoc = loc.some((p) => p.star === "Lộc Tồn") && loc.some((p) => p.star === "Hóa Lộc");
  return {
    kind,
    palaceName: palace.name,
    branch: palaceBranch,
    placements: [...tuan, ...triet, ...thienKhong, ...diaKhong],
    songLoc,
    songLocPlacements: songLoc ? loc : [],
  };
}

export function tamKhongLabel(m: TamKhongMatch): string {
  if (m.kind === "phuc_duc") return "Phúc Đức vô chính diệu có Tam Không hội hợp";
  return m.songLoc ? "Mệnh vô chính diệu đắc Tam Không ngộ Song Lộc" : "Mệnh vô chính diệu đắc Tam Không";
}

/** Các dòng chi tiết đưa vào payload (evidence của special pattern và khối riêng trong prompt synthesis). */
export function describeTamKhong(m: TamKhongMatch): string[] {
  const place = (p: TamKhongPlacement) => (p.relation === "tọa thủ" ? `${p.star} tọa thủ chính cung` : `${p.star} ${p.relation} từ cung ${p.palaceName} tại ${p.branch}`);
  const lines: string[] = [];
  if (m.kind === "menh") {
    lines.push(`Mệnh tại ${m.branch} vô chính diệu, có Tuần hoặc Triệt án ngữ tại cung, Thiên Không và Địa Không hội hợp trong tam phương tứ chính: Tân Biên ghi Mệnh vô chính diệu rất cần cảnh này (đắc Tam Không).`);
  } else {
    lines.push(`Phúc Đức tại ${m.branch} vô chính diệu, Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp trong tam phương tứ chính: Tân Biên (6.1.61) luận Phúc Đức vô chính diệu có Tam Không hội hợp là hưởng phúc, sống lâu.`);
  }
  lines.push(`Các sao Không đứng ở: ${m.placements.map(place).join("; ")}.`);
  if (m.kind === "menh") {
    lines.push("Tân Biên chép phú: Mệnh vô chính diệu, hoan ngộ Tam Không, hựu Song Lộc, phú quý khả kỳ; giải là Tuần, Triệt án ngữ và Thiên, Địa Không hội hợp thì rực rỡ.");
    if (m.songLoc) {
      lines.push(`Lộc Tồn và Hóa Lộc cùng hội hợp (${m.songLocPlacements.map(place).join("; ")}): thế Song Lộc của phú. Tân Biên ghi thế này hưởng giàu sang nhưng chẳng được lâu bền; diễn đạt thành xu hướng của cách (đến theo từng giai đoạn, khó giữ nguyên), không nói trước chuyện sẽ xảy ra.`);
    }
  }
  lines.push(TAM_KHONG_BORROW_RULE);
  return lines;
}

/** Khối markdown cho prompt synthesis; rỗng nếu không cung nào khớp. `branches` là chi của các cung cần xét. */
export function buildTamKhongBlock(astrolabe: Astrolabe, branches: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of branches) {
    if (seen.has(b)) continue;
    seen.add(b);
    const m = detectTamKhong(astrolabe, b);
    if (!m) continue;
    if (out.length === 0) out.push("═══ CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG (tính từ lá số — theo Tân Biên) ═══");
    out.push(`### ${tamKhongLabel(m)}`);
    describeTamKhong(m).forEach((l) => out.push(`- ${l}`));
    out.push("");
  }
  return out;
}
