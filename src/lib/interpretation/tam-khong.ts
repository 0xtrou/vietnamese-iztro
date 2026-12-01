import type { Astrolabe } from "../iztro-service";
import { buildChartCenterInfo } from "../chart-center-info";
import { BRANCH_ORDER, buildChartStars, starsAt } from "./chart-stars";

/**
 * Cách "Vô chính diệu đắc Tam Không" và "Kiến Không" — phát hiện thuần từ lá số (không cần DB).
 *
 * Tam Không = Tuần (Tuần Không), Triệt (Triệt Không), Thiên Không. KHÔNG tính Địa Không
 * (Sơn Chu dẫn Tử Vi Chân Truyền; lyso.vn). Xem docs/TTL-DECISIONS.md mục C.
 *
 *  - Đắc Tam Không: cung vô chính diệu có Tuần hoặc Triệt THỦ (án ngữ tại cung), đủ cả ba sao Không trong tam phương tứ chính.
 *  - Kiến Không: cung vô chính diệu đủ ba sao Không trong tam phương tứ chính nhưng Tuần và Triệt đều KHÔNG ở chính cung.
 *
 * Phạm vi: cách viết chủ yếu cho Mệnh; mở rộng sang Phúc Đức, Điền Trạch, Phu Thê (chỉ thế Đắc Tam Không).
 * Luật tương ứng trong content/cach_cuc.jsonl dùng cùng điều kiện; file này thêm chi tiết (sao nào thủ, sao nào chiếu từ cung nào)
 * cho payload LLM. Tuần/Triệt án ngữ CẶP 2 cung kề: buildChartStars đã ghi vào cả hai cung nên cung thứ hai của cặp cũng tính là thủ.
 */

export const TAM_KHONG_STARS = ["Tuần", "Triệt", "Thiên Không"] as const;
export const TAM_KHONG_PALACES = ["Mệnh", "Phúc Đức", "Điền Trạch", "Phu Thê"] as const;

export type TamKhongKind = "dac" | "kien";

export interface TamKhongPlacement {
  star: string;
  branch: string;
  palaceName: string;
  /** "tọa thủ" (tại chính cung) | "xung chiếu" | "tam hợp" */
  relation: "tọa thủ" | "xung chiếu" | "tam hợp";
}

export interface TamKhongMatch {
  kind: TamKhongKind;
  palaceName: string;
  branch: string;
  /** Sao Không đứng tại chính cung. */
  thu: string[];
  /** Cả ba sao Không với vị trí, theo thứ tự Tuần, Triệt, Thiên Không. */
  placements: TamKhongPlacement[];
  napAm: string | null;
  napAmElement: string | null;
}

/** Hướng dẫn đọc đi kèm — đưa nguyên văn vào payload LLM. */
export const TAM_KHONG_READING_RULE =
  "Cung này đã đắc Tam Không (hoặc kiến Không): KHÔNG mượn chính tinh xung chiếu an vào cung làm thủ (khác lệ thường của Mệnh vô chính diệu, nơi Tân Biên coi chính tinh xung chiếu như chính tinh tọa thủ). Đọc cung bằng chính nó: các sao ở cung xung chiếu chỉ là sao hội chiếu như mọi sao khác trong tam phương tứ chính.";

const BALANCE_NOTE =
  "Lời cân bằng của cụ Thiên Lương (cohoc.net): thực tế có Mệnh vô chính diệu không đắc Không vẫn khá, có Mệnh đắc Tam Không lại kém; đắc Tam Không không phải điều kiện đủ.";

const PATTERN_NOTE =
  "Lời cổ thư về cách này: phú quý khả kỳ nhưng thường theo giai đoạn, bạo phát bạo tàn, có sự thay đổi bất ngờ (Tân Biên chép \"phú qúy khả kỳ\", và khi lại có Lộc Tồn, Hóa Lộc hội hợp thì \"hưởng giàu sang, nhưng chẳng được lâu bền\"). Chỉ dẫn như lời cổ thư và diễn đạt thành xu hướng: phát mạnh từng đợt rồi thu lại, hay trải qua những khúc rẽ lớn; không nói trước chuyện sẽ xảy ra.";

function palaceOf(astrolabe: Astrolabe, branch: string) {
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch);
}

/** Cách `kind` có thành lập tại cung `palaceBranch` (theo tên cung natal) không; trả chi tiết hoặc null. */
export function detectTamKhong(astrolabe: Astrolabe, palaceBranch: string): TamKhongMatch | null {
  const palace = palaceOf(astrolabe, palaceBranch);
  if (!palace) return null;
  if (!(TAM_KHONG_PALACES as readonly string[]).includes(palace.name)) return null;
  if (palace.majorStars.length > 0) return null;

  const bi = BRANCH_ORDER.indexOf(palaceBranch);
  const chart = buildChartStars(astrolabe);
  const spots: { branch: string; relation: TamKhongPlacement["relation"] }[] = [
    { branch: palaceBranch, relation: "tọa thủ" },
    { branch: BRANCH_ORDER[(bi + 6) % 12], relation: "xung chiếu" },
    { branch: BRANCH_ORDER[(bi + 4) % 12], relation: "tam hợp" },
    { branch: BRANCH_ORDER[(bi + 8) % 12], relation: "tam hợp" },
  ];

  const placements: TamKhongPlacement[] = [];
  for (const star of TAM_KHONG_STARS) {
    const spot = spots.find((s) => starsAt(chart, s.branch).has(star));
    if (!spot) return null; // thiếu một sao Không trong tam phương tứ chính
    placements.push({ star, branch: spot.branch, palaceName: palaceOf(astrolabe, spot.branch)?.name ?? "", relation: spot.relation });
  }

  const thu = placements.filter((p) => p.relation === "tọa thủ").map((p) => p.star);
  const tuanTrietThu = thu.some((s) => s === "Tuần" || s === "Triệt");
  const kind: TamKhongKind = tuanTrietThu ? "dac" : "kien";
  if (kind === "kien" && palace.name !== "Mệnh") return null;

  const info = buildChartCenterInfo(astrolabe);
  return {
    kind,
    palaceName: palace.name,
    branch: palaceBranch,
    thu,
    placements,
    napAm: info?.menhNapAm ?? null,
    napAmElement: info?.menhNapAmElement ?? null,
  };
}

export function tamKhongLabel(m: TamKhongMatch): string {
  if (m.kind === "kien") return "Mệnh vô chính diệu kiến Không";
  return m.palaceName === "Mệnh" ? "Mệnh vô chính diệu đắc Tam Không" : `${m.palaceName} vô chính diệu đắc Tam Không`;
}

function napAmNote(m: TamKhongMatch): string | null {
  if (!m.napAm || !m.napAmElement) return null;
  const base = `Hành bản mệnh (nạp âm năm sinh): ${m.napAm} (${m.napAmElement}).`;
  if (m.napAmElement === "Hỏa") return `${base} Theo lyso.vn, Mệnh Hỏa hưởng cách này mạnh nhất, đẹp hơn Mệnh Kim; một số nguồn nói thêm hợp Hỏa và Thổ.`;
  if (m.napAmElement === "Kim") return `${base} Theo lyso.vn, Mệnh Kim hưởng mạnh, kém Mệnh Hỏa một bậc.`;
  if (m.napAmElement === "Thổ") return `${base} Một số nguồn nói cách này hợp Hỏa và Thổ; lyso.vn xếp Mệnh Hỏa, Mệnh Kim hưởng mạnh hơn.`;
  return `${base} Theo lyso.vn, hành bản mệnh ngoài Hỏa và Kim không hưởng cách này mấy; chỉ ghi như điều kiện phụ, không phải lý do bỏ cách.`;
}

/** Các dòng chi tiết đưa vào payload (evidence của special pattern và khối riêng trong prompt synthesis). */
export function describeTamKhong(m: TamKhongMatch): string[] {
  const place = (p: TamKhongPlacement) =>
    p.relation === "tọa thủ" ? `${p.star} tọa thủ chính cung` : `${p.star} ${p.relation} từ cung ${p.palaceName} tại ${p.branch}`;
  const lines: string[] = [];
  lines.push(
    m.kind === "dac"
      ? `Cung ${m.palaceName} tại ${m.branch} vô chính diệu, ${m.thu.filter((s) => s !== "Thiên Không").join(" và ")} án ngữ tại cung, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính: đắc Tam Không.`
      : `Cung Mệnh tại ${m.branch} vô chính diệu, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Tuần và Triệt không án ngữ tại cung${m.thu.length ? ` (${m.thu.join(", ")} tọa thủ)` : ""}: kiến Không, không phải đắc Tam Không.`,
  );
  lines.push(`Ba sao Không đứng ở: ${m.placements.map(place).join("; ")}.`);
  lines.push("Tam Không tính Tuần, Triệt, Thiên Không; Địa Không không tính (Sơn Chu, Tử Vi Chân Truyền).");
  const nap = napAmNote(m);
  if (nap) lines.push(nap);
  if (m.palaceName !== "Mệnh") lines.push(`Cách này vốn được viết cho cung Mệnh; các nguồn mở rộng sang Phúc Đức, Điền Trạch, Phu Thê, luận ${m.palaceName} theo cùng lệ nhưng nhẹ tay hơn.`);
  if (m.kind === "kien") lines.push("Một cách đọc khác (lyso.vn): Mệnh vô chính diệu có một sao Không thủ, hai sao Không khác ở thế tam hợp chiếu là tốt nhất (không quy định sao nào thủ); theo cách này thế kiến Không vẫn được coi là dạng đẹp. Nêu cả hai cách tính.");
  lines.push(TAM_KHONG_READING_RULE);
  lines.push(PATTERN_NOTE);
  lines.push(BALANCE_NOTE);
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
    if (out.length === 0) out.push("═══ CÁCH TAM KHÔNG (tính từ lá số — bắt buộc theo) ═══");
    out.push(`### ${tamKhongLabel(m)}`);
    describeTamKhong(m).forEach((l) => out.push(`- ${l}`));
    out.push("");
  }
  return out;
}
