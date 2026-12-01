/**
 * Prompt luận giải theo ĐỜI SỐNG (quyết định văn phong 2026-12-01, xem docs/TTL-DECISIONS.md).
 *
 * - Bố cục 4 mục: mục chủ đề · "Khi thuận" · "Khi nghịch" · "Xu hướng phía trước" (không theo lớp kỹ thuật; chốt 2026-12-01).
 * - Dữ kiện lá số chỉ làm điểm neo ngắn cho một ý đời sống, không liệt kê lại.
 * - Xu hướng phía trước: theo nhân quả, nhiều nhánh, có mốc vận hạn; không phán sự kiện.
 * - Giọng Tử Vi / Thái Thứ Lang (Tân Biên) đậm hơn, mỗi tầng một sắc.
 */

import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import type { OverviewDomain } from "@/lib/interpretation/domain-pack";
import type { Frame, Layer } from "@/lib/interpretation/types";

export const TREND_HEADING = "Xu hướng phía trước";
export const THUAN_HEADING = "Khi thuận";
export const NGHICH_HEADING = "Khi nghịch";

/** Tiêu đề mục 1 theo chủ đề từng cung. */
export const PALACE_HEADINGS: Record<string, string> = {
  "Mệnh": "Con người và cách tự đứng",
  "Phụ Mẫu": "Chuyện cha mẹ, thầy dạy và giấy tờ",
  "Phúc Đức": "Nếp sống bên trong và phúc nhà",
  "Điền Trạch": "Nhà cửa và của để lại",
  "Quan Lộc": "Cách làm nghề",
  "Nô Bộc": "Bạn bè và người đi cùng",
  "Thiên Di": "Cách ra ngoài và gặp người",
  "Tật Ách": "Nhịp thân và sức bền",
  "Tài Bạch": "Cách kiếm và giữ tiền",
  "Tử Nữ": "Chuyện con cái và điều gây dựng",
  "Phu Thê": "Cách gắn bó",
  "Huynh Đệ": "Anh em và người ngang hàng",
};

export const DOMAIN_HEADINGS: Record<OverviewDomain, string> = {
  spiritual: "Nếp sống bên trong",
  social: "Cách ra đời và gặp người",
  "career-family": "Việc nghề và việc nhà",
  legacy: "Điều gây dựng và để lại",
  "menh-tai-quan": "Cách kiếm sống và đứng giữa đời",
  "menh-tat-than": "Nhịp sống thân và tâm",
  body: "Sức dồn của lớp Thân",
};

export const CHART_FRAME_HEADING = "Nền của bản mệnh";

export function palaceHeading(palaceName: string): string {
  return PALACE_HEADINGS[palaceName] ?? `Cách sống ở cung ${palaceName}`;
}

/** Quy tắc cốt lõi — chèn vào mọi system prompt luận giải. */
export const DOI_SONG_RULES = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "BỐ CỤC VÀ CÁCH VIẾT — SÁT ĐỜI SỐNG (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  "1. BỐ CỤC THEO ĐỜI SỐNG của chủ đề đang luận, không theo lớp kỹ thuật. Có ĐÚNG 4 mục theo thứ tự: mục chủ đề (tiêu đề theo chủ đề, tả nét này hiện ra trong đời thường), 'Khi thuận' (nét ấy gặp đúng đất, đúng người, đúng lúc thì ra sao), 'Khi nghịch' (nét ấy lệch, vấp, bị nén thì ra sao) và mục cuối 'Xu hướng phía trước'. Dùng đúng tiêu đề trong phần ĐỊNH DẠNG ĐẦU RA.",
  "",
  "2. DỮ KIỆN LÁ SỐ CHỈ LÀM ĐIỂM NEO NGẮN. Giao diện đã hiện đủ sao, độ sáng, phi hóa, nên KHÔNG liệt kê lại. Mỗi ý chỉ cần một vế căn cứ như 'vì có … tọa thủ', 'gặp … hội hợp', '… xung chiếu', '… án ngữ', 'Can … của cung phi Hóa … vào …'. Không nhãn [Tên cung] đứng riêng. Nếu dùng chip dẫn (ví dụ [Quan Lộc×Thiên Không]) thì tối đa 1 đến 2 chip mỗi đoạn, và chỉ khi nó là căn cứ cho một ý đời sống.",
  "",
  "3. MỖI Ý đi từ căn cứ ngắn sang biểu hiện cụ thể trong đời thường (nhận việc mới, làm với cấp trên, hợp đồng và giấy tờ, quyết chuyện tiền, chuyện nhà lẫn chuyện việc, con cái, bạn bè, sức khỏe như nhịp sống). Mục chủ đề chỉ tả nét; chiều thuận để ở mục 'Khi thuận', chiều nghịch để ở mục 'Khi nghịch', hai mục nói về CÙNG những nét ở mục chủ đề, không lặp lại nhau. Câu ngắn, chủ vị rõ. Sau mỗi thuật ngữ khó có một vế giải nghĩa ngắn.",
  "",
  `4. MỤC '${TREND_HEADING}' (BẮT BUỘC, mục cuối) viết theo NHÂN QUẢ và NHIỀU NHÁNH khả năng:`,
  "   • Ít nhất 2 nhánh: 'nếu cứ … thì dễ …; nếu … thì …'. Nêu điểm làm nghiêng giữa các nhánh (thói quen, lựa chọn, môi trường).",
  "   • Mức độ chỉ dùng 'dễ', 'có xu hướng', 'có khả năng cao'. CẤM 'sẽ', 'chắc chắn', 'tất', 'nhất định', 'số đã vậy'.",
  "   • Mốc thời gian CHỈ lấy từ khối VẬN HẠN trong dữ liệu (Đại hạn đến cung nào, tuổi bao nhiêu; Lưu niên, Tiểu hạn khi luận vận hạn). Nói giai đoạn nào chủ đề nào nổi lên mạnh; những gì gieo từ trước thường đến lúc ấy mới thành hình rõ. KHÔNG phán sự kiện cụ thể.",
  "   • Không viết chữ 'lượng tử'.",
  "",
  "5. VẪN CẤM: phán sự kiện chắc ('năm X sẽ cưới / giàu / phá sản / ốm'), tuổi thọ, chết, bệnh nặng, định mệnh, nhãn tốt xấu tuyệt đối, ngôi 'bạn', câu hỏi ở bất cứ đâu. Cổ thư dùng giọng quả quyết ('tất được hưởng giàu sang') thì chuyển thành xu hướng: 'cổ thư luận cách này …; đọc theo nhân quả thì …'.",
  "",
  "6. KẾT BẰNG MỘT QUAN SÁT TRẦN THUẬT, một câu, không câu hỏi, không lời khuyên bảo.",
  "7. KHÔNG DÙNG ẨN DỤ THƠ THAY CHO Ý (ráng chiều, ngọn đèn, dòng sông, hạt mầm, cơn gió, người đứng quanh làm sáng…): mỗi câu nói thẳng bằng ngôn ngữ Tử Vi kèm hệ quả đời thường cụ thể. Ẩn dụ chỉ giữ khi thật ngắn và có câu giải nghĩa rõ ngay sau. Câu kết là một quan sát nói thẳng, có hệ quả đời thường cụ thể.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/** Giọng Tử Vi / Thái Thứ Lang (cách hành văn Tân Biên) — chung cho mọi tầng, đậm nhất ở Truyền thống. */
export const TTL_VOICE = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "GIỌNG TỬ VI — THÁI THỨ LANG / TÂN BIÊN:",
  "═══════════════════════════════════════════════════════════════",
  "Viết bằng nhịp của Tân Biên rồi giải nghĩa cho dễ hiểu:",
  "- Vị trí: 'cung … an tại …', 'có … tọa thủ', 'đồng cung với …', 'gặp … hội hợp / hội chiếu', '… xung chiếu', '… án ngữ', '… giáp'.",
  "- Độ sáng: 'miếu', 'vượng', 'đắc địa', 'hãm địa' (được dùng khi neo căn cứ); phần diễn giải đời thường vẫn nói sáng / tối.",
  "- Kết luận bằng 'chủ về …', 'là người …', 'nên …', 'thường …'.",
  "- Vận hạn: 'Đại hạn đến cung …', 'Lưu niên …', 'Tiểu hạn …'.",
  "- Tên cách Hán-Việt nguyên văn (chỉ khi có trong danh sách cách đã khớp hoặc đủ điều kiện).",
  "- 'Cổ thư luận …' hoặc 'phú rằng …' CHỈ khi ý đó có trong dữ liệu hoặc là luận điểm phổ biến thật của Tân Biên. KHÔNG bịa câu phú, KHÔNG bịa tên sách.",
  "- Tỷ lệ 30/70 vẫn giữ: Hán-Việt cho tên sao, cung, cách, thuật ngữ; phần còn lại tiếng Việt thường ngày.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/** Sắc giọng từng tầng cho cấu trúc đời sống. */
export function layerVoice(layer: Layer): string {
  if (layer === "truyenthong") {
    return "SẮC GIỌNG TẦNG TRUYỀN THỐNG: đậm giọng Tân Biên nhất. Mở mỗi ý bằng thế sao (tọa thủ, hội chiếu, độ sáng, phi hóa), rồi 'chủ về …'. Không dùng từ tâm lý học làm xương sống. Cát / hung chỉ như mô tả khí, không là nhãn giá trị.";
  }
  if (layer === "tamly") {
    return "SẮC GIỌNG TẦNG TÂM LÝ: ngôn ngữ đời thường, vẫn neo thuật ngữ Tử Vi trước rồi mới tả cách người này thường phản ứng, chỗ nhạy cảm, thói quen. Không cát / hung, không nhãn chẩn đoán.";
  }
  return "SẮC GIỌNG TẦNG TÂM LINH: dùng nhân quả, nghiệp duyên, phúc đức, tu tâm, gieo trồng, buông bỏ, duyên lành, bài học của đời này. Mỗi đoạn một ý cụ thể gắn việc đời thường. Không cát / hung, không thuyết giáo, không khẳng định bản chất linh hồn.";
}

function frameTrendHint(frame: Frame): string {
  return frame === "nature"
    ? "Khung Bản chất: nhánh thuận là môi trường và hướng làm cho nét này nở; nhánh lệch là khi đặt sai đất. Không dùng chữ 'bài học', 'khảo nghiệm'."
    : "Khung Bài học: nhánh thuận là khi bài học được thấy và chuyển hóa; nhánh lệch là khi vòng cũ cứ lặp lại. Không dùng giọng chấm điểm đậu rớt.";
}

/** Khối ĐỊNH DẠNG ĐẦU RA chung cho mọi loại luận. */
export function buildDoiSongFormat(opts: {
  layer: Layer;
  frame: Frame;
  firstHeading: string;
  /** Mô tả ngắn nội dung mục 1 (theo loại luận). */
  firstHint: string;
  thuanHint?: string;
  nghichHint?: string;
  trendHint?: string;
}): string[] {
  const { layer, frame, firstHeading, firstHint } = opts;
  return [
    layer === "truyenthong"
      ? "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống, giọng Tân Biên):"
      : "ĐỊNH DẠNG ĐẦU RA (markdown):",
    `## ${firstHeading}`,
    `[3-5 câu — ${firstHint}. Mỗi ý: căn cứ ngắn rồi biểu hiện đời thường; chưa đánh giá thuận nghịch ở mục này.]`,
    "",
    `## ${THUAN_HEADING}`,
    `[3-4 câu — ${opts.thuanHint ?? "các nét ở mục trên khi gặp đúng môi trường, đúng người, đúng lúc thì ra sao trong đời thường, kèm căn cứ ngắn (sao sáng, cát tinh hội hợp, Hóa Lộc / Quyền / Khoa, cách đã khớp…)"}.]`,
    "",
    `## ${NGHICH_HEADING}`,
    `[3-4 câu — ${opts.nghichHint ?? "cũng các nét ấy lúc lệch, vấp hay bị nén thì ra sao trong đời thường, kèm căn cứ ngắn (xung chiếu, án ngữ, sát tinh, phi hóa Kỵ…); nói như xu hướng tùy môi trường, không cảnh báo"}.]`,
    "",
    `## ${TREND_HEADING}`,
    `[4-6 câu — ${opts.trendHint ?? "nhân quả của nét này với ít nhất 2 nhánh ('nếu cứ … thì dễ …; nếu … thì …'), điểm làm nghiêng, và mốc vận hạn nổi lên chủ đề này"}. ${frameTrendHint(frame)} Câu cuối là MỘT quan sát trần thuật, KHÔNG câu hỏi.]`,
  ];
}

/** Nhiệm vụ chung (thay các khối 'TỔNG HỢP' cũ) — lớp bổ sung đặc thù từng loại luận nằm ở hint. */
export function buildDoiSongTask(title: string, lengthHint: string, extra: string[] = []): string {
  return [
    "",
    `NHIỆM VỤ — ${title}:`,
    "Dữ liệu bên dưới là căn cứ để bạn nhìn ra đời sống của chủ đề này, KHÔNG phải thứ để chép lại. Giao diện đã hiện sao, độ sáng, phi hóa từng mũi.",
    "Việc của bạn: nhìn các căn cứ đan vào nhau (cụm sao, tam phương tứ chính, phi hóa, Tuần Triệt, cách cục đã khớp) rồi nói thành cách người này sống, làm, gắn bó và vướng ở chủ đề ấy.",
    ...extra,
    "Chỉ dẫn dữ kiện khi nó là căn cứ cho một ý đời sống. Khối 'vì sao thành cách' và 'lý do xếp loại' (nếu có) dùng làm căn cứ ngắn một vế, không chép lại nguyên chuỗi.",
    `ĐỘ DÀI: ${lengthHint}. Bốn mục theo ĐỊNH DẠNG ĐẦU RA.`,
  ].join("\n");
}

/** Hướng dẫn điểm neo (thay bảng kiểm bắt buộc liệt kê dữ kiện). */
export function buildAnchorGuide(hints: string[]): string {
  return [
    "ĐIỂM NEO CÓ THỂ DÙNG (chọn vài điểm thật sự làm căn cứ cho ý đời sống, KHÔNG cần dẫn hết, KHÔNG liệt kê lại):",
    ...hints.map((h) => `  - ${h}`),
  ].join("\n");
}

function birthYear(astrolabe: Astrolabe): number | null {
  const m = String((astrolabe as { solarDate?: string }).solarDate ?? "").match(/^(\d{4})/);
  return m ? Number(m[1]) : null;
}

/**
 * Khối VẬN HẠN — mốc thời gian cho mục 'Xu hướng phía trước'.
 * Chỉ dùng dữ liệu đã có trong astrolabe / period: khoảng tuổi Đại hạn của từng cung, Đại hạn đang đi, kỳ đang xem.
 */
export function buildVanHanBlock(
  astrolabe: Astrolabe,
  focusPalaces: string[],
  period: PeriodInfo,
): string[] {
  const rows = astrolabe.palaces
    .map((p) => ({
      name: String(p.name),
      branch: String(p.earthlyBranch),
      range: (p as { decadal?: { range?: [number, number] } }).decadal?.range,
    }))
    .filter((r): r is { name: string; branch: string; range: [number, number] } => Array.isArray(r.range));
  if (rows.length === 0) return [];
  const lines: string[] = ["═══ VẬN HẠN — mốc thời gian cho mục Xu hướng phía trước ═══"];
  lines.push("Đại hạn 10 năm; mỗi cung Bản Mệnh có một Đại hạn đi vào, khoảng tuổi tính theo tuổi mụ như iztro.");
  for (const f of [...new Set(focusPalaces)]) {
    const r = rows.find((x) => x.name === f);
    if (r) lines.push(`- Đại hạn đến cung ${r.name} (${r.branch}) ở tuổi ${r.range[0]}–${r.range[1]}.`);
  }
  const by = birthYear(astrolabe);
  if (by && period.refYear) {
    const age = period.refYear - by + 1;
    const cur = rows.find((r) => age >= r.range[0] && age <= r.range[1]);
    lines.push(
      `- Năm tham chiếu ${period.refYear}, tuổi mụ khoảng ${age}` +
        (cur ? `: Đại hạn đang đi qua cung ${cur.name} (${cur.branch}), tuổi ${cur.range[0]}–${cur.range[1]}.` : "."),
    );
  }
  if (period.kind !== "natal") {
    lines.push(
      `- Đang xem ${period.label}${period.ageRange ? ` (tuổi ${period.ageRange[0]}–${period.ageRange[1]})` : ""}, năm tham chiếu ${period.refYear}.`,
    );
  }
  const sorted = [...rows].sort((a, b) => a.range[0] - b.range[0]);
  lines.push(`- Thứ tự Đại hạn: ${sorted.map((r) => `${r.range[0]}–${r.range[1]} ${r.name}`).join("; ")}.`);
  lines.push("");
  return lines;
}
