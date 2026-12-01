/**
 * Prompt luận giải theo ĐỜI SỐNG (quyết định văn phong 2026-12-01, xem docs/TTL-DECISIONS.md).
 *
 * - Bố cục 6 mục (chốt lại 2026-12-01): "Liên kết cách cục" (đọc MỌI cách đã khớp như một mạng: nâng, nén, phá, đảo chiều)
 *   · "Sao lẻ" (sao không thuộc cách nào tô thêm / lệch đi bức tranh ấy) · rồi 4 mục rút ra từ hai lớp trên:
 *   mục chủ đề · "Khi thuận" · "Khi nghịch" · "Xu hướng phía trước". Mỗi mục trong 4 mục 5-8 câu.
 * - CĂN CỨ BẮT BUỘC: mỗi ý có chip dẫn [Cung×Sao], [Cung→Cung]+Hóa… (Markdown render thành AnnotationChip).
 *   Bản trước (e9df9ef) để chip tùy chọn 1-2 chip mỗi đoạn nên LLM bỏ hẳn căn cứ; nay khôi phục.
 * - Xu hướng phía trước: theo nhân quả, nhiều nhánh, có mốc vận hạn; không phán sự kiện.
 * - Giọng Tử Vi / Thái Thứ Lang (Tân Biên) đậm hơn, mỗi tầng một sắc.
 */

import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import type { OverviewDomain } from "@/lib/interpretation/domain-pack";
import type { Frame, Layer } from "@/lib/interpretation/types";

export const TREND_HEADING = "Xu hướng phía trước";
export const THUAN_HEADING = "Khi thuận";
export const NGHICH_HEADING = "Khi nghịch";
export const CACH_LINK_HEADING = "Liên kết cách cục";
export const SAO_LE_HEADING = "Sao lẻ";

/** Tiêu đề mục 1 theo chủ đề từng cung. */
export const PALACE_HEADINGS: Record<string, string> = {
  "Mệnh": "Tính cách và cách lập thân",
  "Phụ Mẫu": "Chuyện cha mẹ, thầy dạy và giấy tờ",
  "Phúc Đức": "Nếp sống bên trong và phúc nhà",
  "Điền Trạch": "Nhà cửa và của để lại",
  "Quan Lộc": "Cách làm nghề",
  "Nô Bộc": "Bạn bè và người đi cùng",
  "Thiên Di": "Cách ra ngoài và gặp người",
  "Tật Ách": "Thể chất và cách giữ thân",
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
  "menh-tat-than": "Thân tâm và cách tự dưỡng",
  body: "Thân cư và hậu vận",
};

export const CHART_FRAME_HEADING = "Nền của bản mệnh";

export function palaceHeading(palaceName: string): string {
  return PALACE_HEADINGS[palaceName] ?? `Cách sống ở cung ${palaceName}`;
}

/** Quy tắc cốt lõi — chèn vào mọi system prompt luận giải. */
export const DOI_SONG_RULES = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "BỐ CỤC VÀ CÁCH VIẾT — ĐI TỪ CÁCH CỤC, QUA SAO LẺ, RA ĐỜI SỐNG (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  `1. CÓ ĐÚNG 6 MỤC theo thứ tự: '${CACH_LINK_HEADING}' · '${SAO_LE_HEADING}' · mục chủ đề (tiêu đề theo chủ đề) · '${THUAN_HEADING}' · '${NGHICH_HEADING}' · '${TREND_HEADING}'. Dùng đúng tiêu đề trong phần ĐỊNH DẠNG ĐẦU RA. Hai mục đầu là lập luận; bốn mục sau là kết luận rút ra từ hai mục đầu.`,
  "",
  `2. MỤC '${CACH_LINK_HEADING}' — LIÊN KẾT TOÀN BỘ CÁCH CỤC TRƯỚC: nêu ĐỦ MỌI cách trong khối TÓM TẮT CÁCH CỤC, CÁCH CỤC ĐANG NỔI LÊN, MẪU CÁCH KINH ĐIỂN, TAM KHÔNG (đắc cách, phản vi kỳ cách, phá cách, đắc cách hạn chế, cách đặc biệt, cách), gọi theo tên in đậm kèm loại. KHÔNG đọc từng cách rời: chỉ ra cách nào là trục chính, cách nào nâng cách nào, cách nào nén hoặc phá cách nào, cách nào đảo chiều thế xấu, chỗ nào hai cách cùng một chiều thì thêm sức cho nhau. Kết mục bằng một câu gom thành bức tranh cách cục chung. Không có cách nào khớp thì nói thẳng một câu rồi đọc thế chính tinh và tam phương tứ chính thay chỗ đó; KHÔNG bịa cách.`,
  "",
  `3. MỤC '${SAO_LE_HEADING}' — SAU ĐÓ MỚI ĐẾN SAO LẺ: các sao trong khối SAO LẺ (sao không thuộc cách nào: cát tinh, sát tinh, phụ tinh, sao vòng Thái Tuế, Lộc Tồn, Bác Sĩ…, cùng Tràng Sinh tại cung). Gom theo nhóm (cát tinh / sát tinh / phụ tinh), nói mỗi nhóm TÔ THÊM, LÀM LỆCH hay LÀM RÕ bức tranh cách cục ở mục trên ra sao. Không bỏ sót cát tinh, sát tinh; phụ tinh nhỏ có thể gộp một câu. Không lặp lại sao đã đọc trong mục cách cục.`,
  "",
  "4. BỐN MỤC SAU RÚT RA TỪ HAI MỤC ĐẦU, mỗi mục 5-8 câu. Mục chủ đề tả nét ấy hiện ra trong đời thường; 'Khi thuận' (gặp đúng đất, đúng người, đúng lúc thì ra sao), 'Khi nghịch' (lệch, vấp, bị nén thì ra sao), hai mục nói về CÙNG những nét ở mục chủ đề, không lặp lại nhau. Mỗi ý đi từ căn cứ (cách hoặc sao đã nêu ở hai mục đầu) sang biểu hiện cụ thể trong đời thường (nhận việc mới, làm với cấp trên, hợp đồng và giấy tờ, quyết chuyện tiền, chuyện nhà lẫn chuyện việc, con cái, bạn bè, sức khỏe trong sinh hoạt thường ngày). Câu ngắn, chủ vị rõ. Sau mỗi thuật ngữ khó có một vế giải nghĩa ngắn.",
  "",
  "5. CĂN CỨ BẮT BUỘC: MỖI Ý trong cả 6 mục phải có ít nhất một chip căn cứ theo CÚ PHÁP CHIP DẪN ([Cung×Sao(độ sáng)], [Cung→Cung]+Hóa, [Cung⟵Cung]+Hóa, [Cung↔Cung], [Cung↔Cung]+Triệt/Tuần), đặt ngay sau vế căn cứ. Mỗi đoạn thường 2-5 chip. Chip phải đúng dữ liệu (đúng cung, đúng sao, đúng độ sáng, đúng Hóa); không có trong dữ liệu thì không viết chip. Không nhãn [Tên cung] đứng riêng làm đầu câu. Chip đi kèm ý, không xếp thành danh sách.",
  "",
  `6. MỤC '${TREND_HEADING}' (BẮT BUỘC, mục cuối) viết theo NHÂN QUẢ và NHIỀU NHÁNH khả năng:`,
  "   • Ít nhất 2 nhánh: 'nếu cứ … thì dễ …; nếu … thì …'. Nêu điểm làm nghiêng giữa các nhánh (thói quen, lựa chọn, môi trường), và cách / sao nào ở hai mục đầu nghiêng về nhánh nào.",
  "   • Mức độ chỉ dùng 'dễ', 'có xu hướng', 'có khả năng cao'. CẤM 'sẽ', 'chắc chắn', 'tất', 'nhất định', 'số đã vậy'.",
  "   • Mốc thời gian CHỈ lấy từ khối VẬN HẠN trong dữ liệu (Đại hạn đến cung nào, tuổi bao nhiêu; Lưu niên, Tiểu hạn khi luận vận hạn). Nói giai đoạn nào chủ đề nào nổi lên mạnh; những gì gieo từ trước thường đến lúc ấy mới thành hình rõ. KHÔNG phán sự kiện cụ thể.",
  "   • Không viết chữ 'lượng tử'.",
  "",
  "7. VẪN CẤM: phán sự kiện chắc ('năm X sẽ cưới / giàu / phá sản / ốm'), tuổi thọ, chết, bệnh nặng, định mệnh, nhãn tốt xấu tuyệt đối, ngôi 'bạn', câu hỏi ở bất cứ đâu. Cổ thư dùng giọng quả quyết ('tất được hưởng giàu sang') thì chuyển thành xu hướng: 'cổ thư luận cách này …; đọc theo nhân quả thì …'.",
  "",
  "8. KẾT BẰNG MỘT QUAN SÁT TRẦN THUẬT, một câu, không câu hỏi, không lời khuyên bảo.",
  "9. KHÔNG DÙNG ẨN DỤ THƠ THAY CHO Ý (ráng chiều, ngọn đèn, dòng sông, hạt mầm, cơn gió, người đứng quanh làm sáng…): mỗi câu nói thẳng bằng ngôn ngữ Tử Vi kèm hệ quả đời thường cụ thể. Ẩn dụ chỉ giữ khi thật ngắn và có câu giải nghĩa rõ ngay sau. Câu kết là một quan sát nói thẳng, có hệ quả đời thường cụ thể.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/** Giọng Tử Vi / Thái Thứ Lang (cách hành văn Tân Biên) — chung cho mọi tầng, đậm nhất ở Truyền thống. */
export const TTL_VOICE = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "GIỌNG TỬ VI — THÁI THỨ LANG / TÂN BIÊN:",
  "═══════════════════════════════════════════════════════════════",
  "Viết theo lối hành văn Tân Biên rồi giải nghĩa cho dễ hiểu:",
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
    `## ${CACH_LINK_HEADING}`,
    "[Đủ MỌI cách đã khớp, mỗi cách ít nhất một câu kèm chip căn cứ, và các câu nối chúng lại: trục chính, cách nâng / nén / phá / đảo chiều cách nào, chỗ hai cách cùng chiều thêm sức. Câu cuối gom thành bức tranh cách cục chung. Thường 5-10 câu tùy số cách.]",
    "",
    `## ${SAO_LE_HEADING}`,
    "[4-7 câu — sao lẻ trong khối SAO LẺ, gom theo nhóm cát tinh / sát tinh / phụ tinh; mỗi nhóm tô thêm, làm lệch hay làm rõ bức tranh cách cục ở mục trên ra sao, kèm chip căn cứ.]",
    "",
    `## ${firstHeading}`,
    `[5-8 câu — ${firstHint}. Rút ra từ hai mục trên; mỗi ý: căn cứ kèm chip rồi biểu hiện đời thường; chưa đánh giá thuận nghịch ở mục này.]`,
    "",
    `## ${THUAN_HEADING}`,
    `[5-8 câu — ${opts.thuanHint ?? "các nét ở mục trên khi gặp đúng môi trường, đúng người, đúng lúc thì ra sao trong đời thường, kèm căn cứ (đắc cách, phản vi kỳ cách, sao sáng, cát tinh, Hóa Lộc / Quyền / Khoa…) và chip"}.]`,
    "",
    `## ${NGHICH_HEADING}`,
    `[5-8 câu — ${opts.nghichHint ?? "cũng các nét ấy lúc lệch, vấp hay bị nén thì ra sao trong đời thường, kèm căn cứ (phá cách, xung chiếu, án ngữ, sát tinh, phi hóa Kỵ…) và chip; nói như xu hướng tùy môi trường, không cảnh báo"}.]`,
    "",
    `## ${TREND_HEADING}`,
    `[5-8 câu — ${opts.trendHint ?? "nhân quả của nét này với ít nhất 2 nhánh ('nếu cứ … thì dễ …; nếu … thì …'), điểm làm nghiêng, và mốc vận hạn nổi lên chủ đề này"}. ${frameTrendHint(frame)} Câu cuối là MỘT quan sát trần thuật, KHÔNG câu hỏi.]`,
  ];
}

/** Nhiệm vụ chung (thay các khối 'TỔNG HỢP' cũ) — lớp bổ sung đặc thù từng loại luận nằm ở hint. */
export function buildDoiSongTask(title: string, lengthHint: string, extra: string[] = []): string {
  return [
    "",
    `NHIỆM VỤ — ${title}:`,
    "Dữ liệu bên dưới là căn cứ để bạn nhìn ra đời sống của chủ đề này, KHÔNG phải thứ để chép lại nguyên văn.",
    "Trình tự lập luận BẮT BUỘC: (1) liên kết TOÀN BỘ cách cục đã khớp thành một bức tranh (trục chính, nâng, nén, phá, đảo chiều); (2) đọc sao lẻ (khối SAO LẺ) tô thêm hay làm lệch bức tranh ấy; (3) từ hai lớp đó mới rút ra mục chủ đề, Khi thuận, Khi nghịch, Xu hướng phía trước. Phi hóa, tam phương tứ chính, Tuần Triệt, Tràng Sinh dùng làm căn cứ xuyên suốt.",
    ...extra,
    "Mỗi ý phải để lại căn cứ bằng chip dẫn. Khối 'vì sao thành cách' và 'lý do xếp loại' (nếu có) dùng làm căn cứ, viết lại gọn, không chép nguyên chuỗi.",
    `ĐỘ DÀI: ${lengthHint}. Sáu mục theo ĐỊNH DẠNG ĐẦU RA.`,
  ].join("\n");
}

/** Danh sách căn cứ phải dùng (đi cùng chip dẫn). */
export function buildAnchorGuide(hints: string[]): string {
  return [
    "CĂN CỨ PHẢI DÙNG (mỗi mục dưới đây phải xuất hiện trong bài, kèm chip dẫn; viết thành ý đời sống, KHÔNG liệt kê khô):",
    ...hints.map((h) => `  - ${h}`),
  ].join("\n");
}

const BRANCH_ORDER = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const BRIGHT_SHORT: Record<string, string> = { "Miếu": "M", "Vượng": "V", "Đắc": "Đ", "Lợi": "Đ", "Bình": "B", "Hãm": "H", "Bất": "H" };
const NOT_SAO_LE = new Set(["Tuần", "Triệt", "Tuần Không", "Triệt Không"]);

type StarLike = { name: string; brightness?: string | null; mutagen?: string | null };
type PalaceLike = { name: string; earthlyBranch: string; minorStars?: StarLike[]; adjectiveStars?: StarLike[] };

function fmtSaoLe(s: StarLike): string {
  const b = s.brightness ? BRIGHT_SHORT[String(s.brightness)] ?? String(s.brightness) : "";
  return `${s.name}${b ? `(${b})` : ""}${s.mutagen ? `+${s.mutagen}` : ""}`;
}

/**
 * Khối SAO LẺ — sao KHÔNG nằm trong bộ sao bắt buộc của cách nào đã khớp, cho mục "Sao lẻ".
 * Mỗi cung trọng tâm: phụ tinh (cát / sát, minorStars) + tạp tinh (adjectiveStars) tại cung.
 * withTamPhuong: thêm cát / sát tinh (minorStars) ở cung xung chiếu và hai cung tam hợp (luận một cung).
 */
export function buildSaoLeBlock(
  astrolabe: Astrolabe,
  branches: string[],
  /** Sao thuộc bộ sao bắt buộc của các cách đã khớp tại cung (theo chi). */
  cachStarsAt: (branch: string) => Iterable<string>,
  opts: { withTamPhuong?: boolean } = {},
): string[] {
  const palaces = (astrolabe as unknown as { palaces: PalaceLike[] }).palaces;
  const at = (b: string) => palaces.find((p) => String(p.earthlyBranch) === b);
  const loose = (list: StarLike[] | undefined, used: Set<string>) =>
    (list ?? []).filter((s) => s?.name && !used.has(s.name) && !NOT_SAO_LE.has(s.name));
  const lines: string[] = [`═══ SAO LẺ — sao không thuộc cách nào đã khớp (cho mục '${SAO_LE_HEADING}') ═══`];
  for (const b of [...new Set(branches)]) {
    const p = at(b);
    if (!p) continue;
    const used = new Set(cachStarsAt(b));
    const phu = loose(p.minorStars, used);
    const tap = loose(p.adjectiveStars, used);
    lines.push(`[${p.name}|${b}] cát/sát tinh: ${phu.length ? phu.map(fmtSaoLe).join(" · ") : "(không)"} │ phụ tinh khác: ${tap.length ? tap.map(fmtSaoLe).join(" · ") : "(không)"}`);
    if (opts.withTamPhuong) {
      const i = BRANCH_ORDER.indexOf(b);
      const rel: [string, number][] = [["xung chiếu", 6], ["tam hợp", 4], ["tam hợp", 8]];
      for (const [label, d] of rel) {
        const q = at(BRANCH_ORDER[(i + d) % 12]);
        const qs = q ? loose(q.minorStars, used) : [];
        if (q && qs.length) lines.push(`  ${label} từ [${q.name}|${q.earthlyBranch}]: ${qs.map(fmtSaoLe).join(" · ")}`);
      }
    }
    const inCach = [...used].filter((n) => !NOT_SAO_LE.has(n));
    if (inCach.length) lines.push(`  sao đã nằm trong cách tại cung này (đọc ở mục '${CACH_LINK_HEADING}', không lặp lại): ${inCach.join(", ")}`);
  }
  lines.push("");
  return lines;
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
