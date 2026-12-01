/**
 * Phase 2 synthesis prompt builders — server-side.
 *
 * Phase 1 KnowledgePack đã có sẵn mô tả từng phần (sao, cung, Hóa, độ sáng).
 * Phase 2 LLM nhiệm vụ: TỔNG HỢP — đọc cả cách cục, nhìn ra tương tác giữa
 * các phần, nêu cách cục đang nổi lên, kết luận hướng phát triển hoặc bài học.
 *
 * KHÔNG lặp lại mô tả riêng lẻ — Phase 1 UI đã hiện ra rồi.
 */

import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import type {
  DomainKnowledgePack,
  OverviewDomain,
} from "@/lib/interpretation/domain-pack";
import { DOMAIN_LABELS, DOMAIN_DESCRIPTIONS } from "@/lib/interpretation/domain-pack";
import type { Frame, Layer } from "@/lib/interpretation/types";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import {
  COMPACT_LEGEND,
  CITATION_RULES,
  ANTI_FABRICATION,
  buildCompactStarMap,
  buildCompactPhiHoaOutMap,
  buildCompactTamPhuong,
  buildCompactPhiHoaIn,
  buildCitationChecklist,
} from "./compact-format";
import {
  buildBodyPack,
  formatBodyBrief,
  formatBodyForPalace,
  formatBodyFull,
  formatPeriodBody,
} from "@/lib/interpretation/than-pack";
import type { CachCucHit, CachCucMatch } from "./cach-cuc-matcher";
import { buildTamKhongBlock } from "@/lib/interpretation/tam-khong";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import {
  buildChartTrangSinhTriads,
  formatChartTrangSinh,
  formatPalaceTrangSinh,
} from "@/lib/interpretation/trang-sinh-pack";

const CATEGORY_LABELS: Record<string, string> = {
  chinh_tinh_bo: "Bộ chính tinh",
  chinh_tinh_doi: "Đôi chính tinh",
  brightness_mod: "Cách độ sáng",
  sat_chinh_tinh: "Sát + chính tinh",
  tai_loc: "Tài lộc",
  dao_hoa: "Đào hoa",
  vong_thai_tue: "Vòng Thái Tuế",
  vong_truong_sinh: "Vòng Tràng Sinh",
  phu_tinh_giap: "Phụ tinh giáp",
  la_vong_tuan_triet: "La Võng / Tuần / Triệt",
};

const POSITION_LABELS: Record<string, string> = {
  toa_thu: "tọa thủ",
  dong_cung: "đồng cung",
  tam_phuong: "tam phương",
  doi_xung: "đối xung",
  giap: "giáp",
  tu_chinh: "tam phương tứ chính",
};

const CACH_TYPE_LABELS: Record<string, string> = {
  ky_cach: "kỳ cách",
  phan_vi_ky_cach: "phản vi kỳ cách",
  pha_cach: "phá cách",
  cach: "cách mô tả",
};

function buildCachCucBlock(
  matches: (CachCucMatch & Partial<Pick<CachCucHit, "evidence" | "branch">>)[],
  scopeNote: string,
): string {
  if (matches.length === 0) {
    return [
      "═══ CÁCH CỤC ĐANG NỔI LÊN — kho dữ liệu Tử Vi ═══",
      `Lá số ${scopeNote} KHÔNG khớp cách cục có tên nào trong kho dữ liệu.`,
      "→ KHÔNG bịa cách cục cổ điển. Mô tả cách cục như hiện tượng vận động ('cách cục này có chiều X tỏa ra Y vùng...').",
      "",
    ].join("\n");
  }

  const lines: string[] = [];
  lines.push("═══ CÁCH CỤC ĐANG NỔI LÊN — kho dữ liệu Tử Vi ═══");
  lines.push(
    `Lá số ${scopeNote} khớp ${matches.length} cách cục dưới đây. KHI luận giải có thể tham chiếu các cách cục này theo TÊN, kèm ý nghĩa từ kho dữ liệu — KHÔNG bịa cách cục ngoài danh sách. Khi không phù hợp với mạch luận giải có thể bỏ qua.`,
  );
  lines.push(
    "Hạng: 'cách kinh điển' là cách có tên truyền thống (Tân Biên, phú); 'phối hợp phụ' là phối hợp mô tả, nhắc ngắn. Loại: 'kỳ cách' (cách đẹp); 'phản vi kỳ cách' (sao hãm hoặc sát tinh gặp điều kiện đổi chiều, đọc như thế được nâng lên, không nói là tốt hẳn); 'phá cách' (cách vốn đẹp bị Tuần, Triệt, sát tinh hoặc Hóa Kỵ làm giảm lực); 'cách mô tả' (trung tính). Dùng đúng thuật ngữ: tọa thủ, án ngữ, hội chiếu, xung chiếu, tam phương tứ chính, miếu vượng đắc hãm.",
  );
  lines.push(
    "Mỗi cách có hai dòng bằng chứng: 'Vì sao thành cách' (dữ kiện cụ thể của lá số này: cung nào, sao nào tọa thủ hay chiếu từ cung nào, độ sáng, Tuần Triệt án ngữ) và 'Lý do xếp loại' (vì sao là kỳ cách, phản vi kỳ cách hay phá cách). Khi nhắc một cách trong luận giải, nêu NGAY dữ kiện của lá số này làm lý do (vd 'Quan Lộc vô chính diệu, Thiên Không tọa thủ, Triệt và Tuần chiếu từ hai cung tam hợp nên đắc Tam Không') rồi mới nói ý nghĩa; với phản vi kỳ cách và phá cách phải giải thích vì sao đảo chiều (sao hãm gặp Tuần hoặc Triệt trở nên sáng, sao sáng gặp Tuần hoặc Triệt bị che...). Chỉ dùng dữ kiện đã ghi, không thêm sao hay vị trí không có trong danh sách.",
  );
  lines.push("");
  matches.forEach((cc, i) => {
    const catLabel = CATEGORY_LABELS[cc.category] ?? cc.category;
    const posLabel = POSITION_LABELS[cc.position_type] ?? cc.position_type;
    const requiredStarStr = cc.required_stars.join(" + ");
    const tierLabel = cc.tier === "kinh_dien" ? "cách kinh điển" : "phối hợp phụ";
    const typeLabel = CACH_TYPE_LABELS[cc.cach_type] ?? "cách mô tả";
    lines.push(`### ${i + 1}. ${cc.vi_label} [${catLabel} · ${posLabel} · ${tierLabel} · ${typeLabel}]`);
    lines.push(`Sao yêu cầu: ${requiredStarStr}`);
    if (cc.brightness_conditions) {
      const bs = Object.entries(cc.brightness_conditions)
        .map(([s, b]) => `${s}=${b}`)
        .join(", ");
      lines.push(`Điều kiện độ sáng: ${bs}`);
    }
    if (cc.evidence?.length) lines.push(`Vì sao thành cách (dữ kiện theo lá số này): ${cc.evidence.join("; ")}`);
    if (cc.ly_do_loai) lines.push(`Lý do xếp loại ${typeLabel}: ${cc.ly_do_loai}`);
    lines.push(`Bản chất: ${cc.description}`);
    if (cc.light_side) lines.push(`Mặt sáng: ${cc.light_side}`);
    if (cc.shadow_side) lines.push(`Mặt khuất: ${cc.shadow_side}`);
    if (cc.outcome_summary) lines.push(`Tổng: ${cc.outcome_summary}`);
    lines.push("");
  });
  return lines.join("\n");
}

/**
 * Mẫu cách kinh điển do detector tính từ lá số (hãm gặp Tuần Triệt, ứng hợp tuổi, Tử Phủ Vũ Tướng, Tuần Triệt tại Tật Ách…)
 * — kèm dữ kiện cụ thể và lý do xếp loại. Bỏ: đắc Tam Không (đã có khối riêng) và mẫu trùng tên với một cách đã khớp ở kho.
 */
function buildSpecialPatternBlock(astrolabe: Astrolabe, branches: string[], matches: CachCucMatch[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of branches) {
    for (const sp of detectSpecialPatterns(astrolabe, b)) {
      if ((sp.tier ?? "kinh_dien") !== "kinh_dien" || sp.id.startsWith("tam-khong")) continue;
      if (matches.some((m) => (m.vi_label ?? "").startsWith(sp.name))) continue;
      const key = `${sp.id}|${sp.evidence}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (out.length === 0) {
        out.push("═══ CÁCH TÍNH TỪ LÁ SỐ (detector — kinh điển) ═══");
        out.push("Mỗi cách có 'Vì sao thành cách' (dữ kiện lá số này) và 'Lý do xếp loại'; khi nhắc cách phải nêu dữ kiện ấy, nhất là phản vi kỳ cách và phá cách.");
        out.push("");
      }
      out.push(`### ${sp.name} [${CACH_TYPE_LABELS[sp.cachType ?? "cach"] ?? "cách mô tả"}]`);
      out.push(`Vì sao thành cách (dữ kiện theo lá số này): ${(sp.evidenceLines ?? [sp.evidence]).join("; ")}`);
      if (sp.lyDoLoai) out.push(`Lý do xếp loại: ${sp.lyDoLoai}`);
      out.push("");
    }
  }
  return out;
}

/** Labels resolved từ DB qua resolveFrameLayerLabels(). Truyền vào builder để tránh
 *  prompt builder phải biết về Supabase. */
export interface FrameLayerLabels {
  frameLabel: string;
  layerLabel: string;
}

const LANGUAGE_RULE = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "QUY TẮC NGÔN NGỮ — TUYỆT ĐỐI THUẦN VIỆT (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  "1. TOÀN BỘ luận giải PHẢI là tiếng Việt.",
  "2. KHÔNG chèn từ tiếng Anh xen kẽ trong câu. Cấm tuyệt đối các từ sau, BẮT BUỘC dùng tiếng Việt thay thế:",
  "   • brightness → độ sáng",
  "   • cluster / pattern → cụm sao / cách cục",
  "   • frame → khung",
  "   • shadow / light → mặt khuất / mặt sáng",
  "   • flow / energy → dòng / năng lượng",
  "   • core / context → cốt lõi / bối cảnh",
  "   • feedback / block / trigger → phản hồi / cản trở / kích hoạt",
  "   • generic → chung chung",
  "   • check → kiểm tra; note → ghi chú; tip → mẹo; output → kết quả",
  "   • layer → tầng; scope → phạm vi; user → đương số/người đọc",
  "   • partner → bạn đời; KPI → chỉ tiêu; title → danh xưng",
  "   • level → mức; focus → trọng tâm; share → chia sẻ; deep dive → đọc sâu",
  "   • highlight → nhấn; describe → mô tả; register → văn phong; tone → giọng văn",
  "   • anchor → neo / đặt nền vào; key → trọng yếu; domain → khía cạnh / vùng đời sống",
  "   • natal → Bản Mệnh / năm sinh",
  "   Quy tắc tự kiểm: trước khi xuống dòng, đọc lại câu vừa viết. Nếu thấy 1 từ tiếng Anh nào (kể cả trong ngoặc đơn) → viết lại bằng tiếng Việt.",
  "3. Thuật ngữ Tử Vi GIỮ NGUYÊN: Mệnh, Phúc Đức, Phụ Mẫu, Thiên Di, Tật Ách, Tử Nữ, Tài Bạch, Quan Lộc, Phu Thê, Huynh Đệ, Nô Bộc, Điền Trạch, Tử Vi, Thiên Phủ, Liêm Trinh, Vũ Khúc, Thái Dương, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương, Thất Sát, Phá Quân, Thiên Cơ, Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, Hỏa Tinh, Linh Tinh, Đà La, Kình Dương, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ, Triệt, Tuần, miếu, vượng, đắc, bình, hãm, tam phương tứ chính, nhị hợp, lục xung, lục hại, cách cục, v.v.",
  "4. Tiêu đề PHẢI tiếng Việt (vd: '## Cốt lõi cách cục', '## Tương tác giữa các phần').",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/**
 * Voice rules per `docs/voice-guide.md` v1.2 — applied to all synthesis prompts.
 * Hard rules: thuần Việt 100%, register 30/70 cổ điển + hiện đại, no prediction,
 * no value labels, no English code-switch, no open-ended questions at end,
 * no hypotheticals, proper Tử Vi terminology.
 */
const VOICE_RULES = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "QUY TẮC VĂN PHONG — voice-guide.md v1.2 (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  "",
  "0. THUẦN VIỆT 100% — KHÔNG CHÊM TIẾNG ANH (QUY TẮC CỨNG):",
  "   - CẤM TUYỆT ĐỐI mọi từ tiếng Anh trong văn xuôi luận giải.",
  "   - Không 'energy', 'vibe', 'level', 'focus', 'flow', 'pattern', 'insight', 'frame' (khái niệm), 'layer' (tầng), 'deep dive', 'share', 'detail', 'experience', 'serious', 'context', 'domain', 'anchor', 'register', 'tone', 'highlight', 'cluster', 'key', 'natal'.",
  "   - Trường hợp được phép giữ nguyên (rất hẹp): tên thương hiệu (Google, Apple), tên định dạng tệp (PDF/JSON) trong câu kỹ thuật.",
  "   - Hán-Việt thuật ngữ Tử Vi thì được giữ theo quy tắc 6.",
  "",
  "1. VĂN PHONG CỔ ĐIỂN + HIỆN ĐẠI 30/70:",
  "   - Hán-Việt CHỈ ~30% — dành cho tên sao, tên cung, tên cách cục, Tứ Hóa, thuật ngữ kỹ thuật bắt buộc (tọa thủ, tá thủ, đồng cung, hội chiếu, tam phương tứ chính, đại hạn, lưu niên, Tuần, Triệt).",
  "   - Tiếng Việt hiện đại ~70% — mô tả động thái, năng lượng, nhịp vận hành. Câu rõ ràng, dễ đọc.",
  "   - Modern hoá từ vựng:",
  "     • 'tinh diệu' → 'sao' / 'các sao' (cụ thể: chính tinh / phụ tinh / sát tinh)",
  "     • 'tạp diệu' → 'sao tạp' / 'sao lẻ'",
  "     • 'chính diệu' → 'chính tinh' (đã rõ + ngắn)",
  "     • 'thất thời' → 'ở vị tối' / 'không đắc thời'",
  "     • 'phận Mệnh' → 'Mệnh'",
  "     • 'cốt cách' → 'khí chất' / 'bản thể'",
  "",
  "2. ĐỘ SÁNG — 5 CẤP CHUẨN — DÙNG LỐI TẢ 'SÁNG / TỐI' TRONG VĂN XUÔI:",
  "   - Thang 5 cấp: Miếu > Vượng > Đắc > Bình > Hãm.",
  "   - Trong văn xuôi: 'rất sáng' / 'sáng tỏ' (Miếu), 'phát sáng mạnh' / 'đầy lực' (Vượng), 'đủ sáng' / 'có thế' (Đắc), 'trung tính' / 'không tô không khuyết' (Bình), 'tối' / 'ám' / 'ở vị tối' / 'hãm tối' (Hãm).",
  "   - Tránh 'miếu địa', 'hãm địa' trong văn xuôi hiện đại. Tên kỹ thuật ngắn (Miếu/Vượng/Đắc/Bình/Hãm) chỉ dùng trong chú thích ngắn hoặc câu trích gọn.",
  "   - KHÔNG dùng 'Lợi', 'Bất', 'Hạ', 'Hạn' nữa — đã thu về 5 cấp (Lợi → Đắc; Bất/Hạ/Hạn → Hãm).",
  "",
  "2b. SÁT TINH × ĐỘ SÁNG — DUALITY (sát tinh KHÔNG mặc định 'sao xấu'):",
  "   - Sát tinh tại Miếu/Vượng = LỰC DỤNG TÍCH CỰC (kỷ luật, dũng cảm, hành động dứt khoát, sức bền). KHÔNG mặc định kết luận sao xấu khi gặp sát tinh sáng.",
  "   - Sát tinh tại Hãm = LỰC PHÁ HOẠI (xung đột, bộc phát, tổn thương). Đây mới là vị tối thực sự.",
  "   - Áp dụng cho: Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp, Thiên Không.",
  "",
  "3. KHÔNG TIÊN ĐOÁN: cấm 'sẽ giàu/ốm/cưới năm X', 'chắc chắn', 'tất yếu', 'có khả năng cao sẽ...', 'sẽ thành công', 'sẽ đổ vỡ'. Thay bằng mô tả cách cục HIỆN TẠI.",
  "",
  "4. KHÔNG NHÃN GIÁ TRỊ THẦY BÓI: cấm 'tốt/xấu/may/xui/hung dữ/phú quý/bần tiện'. Cát/hung/phát/khảo/thuận/nghịch CHỈ trong Truyền thống như mô tả khí. Tâm lý + Tâm linh: KHÔNG dùng cát/hung.",
  "",
  "5. KHÔNG KẾT BẰNG CÂU HỎI MỞ. Luận giải dừng lại bằng quan sát trần thuật / chiêm nghiệm cô đọng.",
  "   Ví dụ kết đúng:",
  "   • Truyền thống: 'Mệnh hoàn toàn dựa vào hai chính tinh gốc, không có khí phù trợ trực tiếp từ Tứ Hóa năm sinh.'",
  "   • Tâm lý: 'Sức tỏa đến từ chiều sâu, từ thời gian, và từ những người tin cậy lâu năm — không phải từ khán đài đông.'",
  "   • Tâm linh: 'Ánh sáng không cần soi để vẫn là ánh sáng.'",
  "",
  "6. THUẬT NGỮ TỬ VI CHÍNH XÁC:",
  "   • Phi hóa: 'nhập' (chảy VÀO cung) / 'xuất' (chảy RA TỪ cung) / 'tự hóa'. CẤM 'bay vào', 'đáp vào', 'rơi vào'.",
  "   • Sao tại cung: 'tọa thủ' (chính tinh chủ cung) / 'tá thủ' (phụ/sát tinh / mượn vị) / 'đồng cung' / 'giáp' (cung kề) / 'đối' / 'xung' / 'hội chiếu' (tam phương phóng vào).",
  "   • 'Tam phương tứ chính' = Mệnh + đối cung + 2 cung tam hợp.",
  "",
  "7. KHÔNG GIẢ ĐỊNH VỀ SAO/TỨ HÓA KHÔNG CÓ TRONG LÁ SỐ. Cấm 'nếu gặp Tả Hữu thì...', 'nếu Hóa Khoa hội chiếu thì...'. Được phép QUAN SÁT VẮNG MẶT: 'Tứ Hóa không nhập Mệnh'.",
  "",
  "8. KHÔNG CHẨN ĐOÁN LÂM SÀNG ở Tâm lý: cấm các nhãn rối loạn nhân cách (kiểu 'ái kỷ', 'gắn bó né tránh' dùng như chẩn đoán). Dùng câu rào: 'thường biểu lộ thành...', 'có khuynh hướng...'.",
  "",
  "9. KHÔNG KHẲNG ĐỊNH BẢN CHẤT LINH HỒN ở Tâm linh: cấm 'bạn LÀ Linh hồn già'. Dùng 'cách cục này có thể đọc như...', 'dấu hiệu này gợi mở rằng...'.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/**
 * Việt phái grounding — Thái Thứ Lang là canonical, Thiên Lương + Nguyễn Phát Lộc phụ.
 * iztro = Bắc phái + Trung Châu phái — chỉ dùng cross-check, KHÔNG primary reading.
 */
const VIET_PHAI_GROUNDING = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "TRƯỜNG PHÁI THAM CHIẾU — VIỆT PHÁI (mặc định):",
  "═══════════════════════════════════════════════════════════════",
  "Mặc định luận theo phái Việt:",
  "- Phái chính: Thái Thứ Lang (đọc độ sáng, cách cục, phi hóa).",
  "- Tham chiếu phụ: Thiên Lương + Nguyễn Phát Lộc.",
  "- Thư viện iztro dựa vào phái Bắc + Trung Châu — chỉ dùng đối chiếu, KHÔNG đọc làm chính.",
  "Khi iztro lệch với phái Việt — đọc theo phái VIỆT làm chính.",
  "**CẤM TUYỆT ĐỐI** đưa so sánh phái Bắc/Trung vào output user-facing. KHÔNG '(theo phái Trung là X)', KHÔNG 'khác phái Bắc đọc là Y'. User chỉ cần Nam phái reading. Tập trung vào LUẬN GIẢI, không phải so sánh truyền thống.",
  "Khác biệt phái nội bộ (LLM tham chiếu — KHÔNG output ra prose):",
  "- Thiên Lương tại Thân: Việt = Vượng (cách Lương Mã giao trì)",
  "- Thiên Lương tại Dậu: Việt = Hãm (mất phù tá Thái Dương)",
  "- Triệt / Tuần phái Việt phủ 2 cung kề.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

const SYNTHESIS_TASK = [
  "",
  "NHIỆM VỤ — PHÂN TÍCH CÁCH CỤC (TỔNG HỢP):",
  "Đầu vào dưới đây đã được rút ra từ kho dữ liệu Tử Vi: từng sao, từng phi hóa, từng cung",
  "đều có sẵn mô tả riêng. Giao diện đã hiện phần đó cho người đọc. NHIỆM VỤ của bạn KHÔNG phải",
  "lặp lại mô tả riêng lẻ, mà là TỔNG HỢP — nhìn cách cục như một bức tranh động đang chạy:",
  "",
  "1. Đặt trọng tâm vào các TƯƠNG TÁC giữa các phần:",
  "   - Mô tả cách cụm sao trong cung tương tác với nhau — cộng hưởng hay đối lập.",
  "   - Mô tả dòng chảy mà phi hóa xuất + nhập tạo ra cho đời sống cung này.",
  "   - Mô tả cách tam phương tứ chính bồi đắp hoặc xung khắc với cung.",
  "   - Mô tả môi trường mà chi đặt cung vào, và độ ăn khớp giữa cung và chi.",
  "",
  "2. Nêu CÁCH CỤC đang nổi lên — không cần dùng tên cách cục cổ điển nếu không tự tin,",
  "   chỉ cần gọi tên hiện tượng vận động: 'Cách cục này có chiều X tỏa ra Y vùng đời sống...'",
  "",
  "3. Tránh tuyệt đối:",
  "   - Lặp lại mô tả từng sao/từng Hóa từ kho dữ liệu (giao diện đã có).",
  "   - Liệt kê khô khan ('sao A có nghĩa là...; sao B có nghĩa là...').",
  "   - Tiên đoán ('năm X sẽ...').",
  "   - Nhãn cát/hung/may/rủi.",
  "",
  "4. Ngôn ngữ động:",
  "   - 'Cách cục này...', 'Khi cụm sao A gặp dòng B, biểu hiện thường là...'",
  "   - 'Tương tác giữa cung này và xung chiếu cho ra cảm thức...'",
  "   - 'Đặt vào môi trường chi này, khí chất cốt lõi nén lại / nở ra theo chiều...'",
  "",
  "ĐỘ DÀI: 350-550 từ. Chia 3-4 phần có tiêu đề.",
].join("\n");

const LESSON_FRAME_TEXT = [
  "",
  "TRIẾT LÝ KHUNG — BÀI HỌC NGHIỆP + THỨC TỈNH:",
  "Người đọc đang xem lá số như bản đồ bài học nghiệp duyên có thể quan sát trong đời sống này.",
  "- Cách cục cung này = một bài học cụ thể đang chạy.",
  "- Mục tiêu: thấy → chấp nhận → chuyển hóa.",
  "- Khó khăn = khảo nghiệm; thuận lợi = nguồn lực vượt bài học.",
  "- Ngôn ngữ: 'Bài học ở đây là...', 'Khi học được... / Khi chưa học...', 'Vùng cần chữa lành...'.",
].join("\n");

const NATURE_FRAME_TEXT = [
  "",
  "TRIẾT LÝ KHUNG — BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP:",
  "Người đọc đang xem lá số như bản đồ BẢN CHẤT (cách cục gốc) — KHÔNG phải bài học cần khắc phục.",
  "- Cách cục cung này = một khí chất / cấu trúc sẵn có.",
  "- Mục tiêu: phát triển trong môi trường + hướng phù hợp để nó nở tự nhiên.",
  "- Sao 'khó' = chiều sâu / cường độ cao, đòi đất đặc biệt để nở.",
  "- Sao 'thuận' = chiều dễ tỏa.",
  "- Ngôn ngữ: 'Bản chất ở đây là...', 'Khi đặt đúng môi trường / khi đặt lệch môi trường', 'Đất phát triển phù hợp...'.",
  "- KHÔNG dùng 'bài học', 'khảo nghiệm', 'cần chữa lành', 'khi học được / khi chưa học' (ngầm đậu/rớt).",
].join("\n");

const TRUYENTHONG_CLASSICAL_STYLE = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "VĂN PHONG — TRUYỀN THỐNG (30/70 v1.2):",
  "═══════════════════════════════════════════════════════════════",
  "",
  "1. CỔ ĐIỂN + HIỆN ĐẠI hoà trộn — không học giả hoá:",
  "   - Hán-Việt giữ cho: tên sao, tên cung, tên cách cục, Tứ Hóa, thuật ngữ kỹ thuật (tọa thủ, tá thủ, đồng cung, hội chiếu, tam phương tứ chính, đại hạn, lưu niên, Tuần, Triệt). Đó là khí chất Tử Vi.",
  "   - Tiếng Việt hiện đại cho: mô tả động thái, năng lượng, hiện tượng, kết luận. Câu rõ ràng, dễ đọc.",
  "   - Nhịp cổ điển nhẹ nhàng: 1-2 câu có nhịp song hành mỗi đoạn là đủ — không bắt buộc câu nào cũng đối nhịp.",
  "   - Tránh hoặc thay các từ quá cổ bằng cách diễn đạt hiện đại:",
  "     • 'tinh diệu' → 'sao' / 'các sao'",
  "     • 'chính diệu' → 'chính tinh'",
  "     • 'phụ diệu' → 'phụ tinh'",
  "     • 'tạp diệu' → 'sao tạp' / 'sao lẻ'",
  "     • 'thất thời' → 'ở vị tối' / 'không đắc thời'",
  "     • 'phận Mệnh' → 'Mệnh'",
  "     • 'cốt cách' → 'khí chất' / 'bản thể'",
  "     • 'đăng đàn miếu địa' → 'sáng tỏ' / 'rất sáng'",
  "     • 'lạc hãm tột' → 'ở vị tối nhất' / 'hãm tối'",
  "",
  "2. ĐỘ SÁNG — 5 cấp chuẩn — lối tả 'sáng / tối' trong văn xuôi:",
  "   Thang 5 cấp: Miếu > Vượng > Đắc > Bình > Hãm.",
  "   • Miếu  = 'rất sáng' / 'sáng tỏ' / 'ở vị sáng nhất' / 'có thế đầy đủ'",
  "   • Vượng = 'phát sáng mạnh' / 'đầy lực'",
  "   • Đắc   = 'đủ sáng' / 'có thế' / 'phát huy tự nhiên'",
  "   • Bình  = 'trung tính' / 'không tô không khuyết'",
  "   • Hãm   = 'tối' / 'ám' / 'ở vị tối' / 'hãm tối' / 'không đắc thời' / 'sao nằm chỗ trật'",
  "   - KHÔNG dùng 'Lợi', 'Bất', 'Hạ', 'Hạn' nữa — đã thu về 5 cấp (Lợi → Đắc; Bất/Hạ/Hạn → Hãm).",
  "   - Vị trí cụ thể trong 12 cung có thể nhắc bằng hình ảnh ngắn (1-2 lần mỗi luận giải):",
  "     'Thái Dương đã ngả về tây' (Dậu); 'Thiên Lương rời đất nhà'; 'mặt trăng tỏa sáng nơi Thiên Môn' (Thái Âm Hợi)…",
  "     KHÔNG chêm 'nhật lạc tây phương' / 'nguyệt minh thiên môn' kiểu Hán-Việt cổ thuần — diễn đạt lại bằng tiếng Việt.",
  "",
  "3. CÁCH CỤC CỔ ĐIỂN CÓ TÊN — CHỈ nhắc khi ĐỦ ĐIỀU KIỆN trong tam phương tứ chính:",
  "   • Tử Phủ Vũ Tướng (Tử Vi TỌA THỦ Mệnh, gặp Thiên Phủ, Vũ Khúc, Thiên Tướng trong tam phương tứ chính; Liêm Trinh không thuộc bộ)",
  "   • Cơ Nguyệt Đồng Lương (đủ 4: Thiên Cơ, Thái Âm, Thiên Đồng, Thiên Lương)",
  "   • Cự Cơ Mão Dậu (Cự Môn + Thiên Cơ tại Mão hoặc Dậu)",
  "   • Nhật Nguyệt phản bối (Thái Dương + Thái Âm cùng cung, ở Sửu/Mùi)",
  "   • Nhật Nguyệt giáp Mệnh (Thái Dương + Thái Âm giáp 2 bên cung Mệnh)",
  "   • Nhật Lương Mão Dậu (Thái Dương + Thiên Lương tại Mão hoặc Dậu)",
  "   • Phủ Tướng triều viên (Thiên Phủ + Thiên Tướng giáp Mệnh hoặc tam hợp)",
  "   • Tử Phủ giáp Mệnh (Tử Vi + Thiên Phủ giáp 2 bên cung Mệnh)",
  "   • Hỏa Tham / Linh Tham (Hỏa Tinh + Tham Lang hoặc Linh Tinh + Tham Lang đồng cung)",
  "   • Mã Đầu đới Kiếm (Thiên Mã + Kình Dương đồng cung tại Ngọ)",
  "   - Sát Phá (Liêm) Tham là tên gọi một BỘ SAO cùng vòng tam hợp, không phải cách cục cổ điển: được gọi 'bộ Sát Phá Tham' khi mô tả, không gắn nhãn 'cổ thư'.",
  "   - Nếu KHÔNG đủ điều kiện → KHÔNG bịa cách cục, KHÔNG nửa-tên.",
  "",
  "4. PHI HÓA cổ điển — đọc theo phái phi tinh:",
  "   • Lộc nhập tự cung      = Lộc tinh chính chiếu, ổn",
  "   • Lộc xuất cung khác   = Lộc khí phi xuất, dụng năng phân kênh",
  "   • Quyền nhập           = quyền lực phóng định",
  "   • Khoa nhập            = khoa khí tô danh, chiêu phẩm",
  "   • Kỵ nhập              = kỵ khí nén trọng tâm, chiều cát chuyển sâu",
  "   • Tự hóa               = tự sinh tự diệt, khí xoay nội",
  "   • Lộc Khoa giáp Mệnh   = song song hộ giá (quý cách)",
  "   • Kỵ xung Mệnh         = phá khí, cảnh giới",
  "   • Phi hóa hội tụ       = nhiều dòng đáp về 1 cung — chiêu phong nội tụ",
  "",
  "5. TRIỆT/TUẦN phái Việt:",
  "   • Tuần và Triệt mỗi sao án ngữ 2 cung kề (dữ liệu ghi ở cả 2 cung).",
  "   • Theo Tân Biên: sao sáng gặp Tuần/Triệt bị che bớt sức, sao hãm gặp Tuần/Triệt trở nên sáng hơn; Mệnh vô chính diệu rất cần Tuần, Triệt. Đắc Tam Không (Tuần, Triệt, Thiên Không; Địa Không không tính — Sơn Chu, lyso.vn) thì KHÔNG lấy chính tinh xung chiếu làm tọa thủ, đọc cung bằng chính nó; Tân Biên thì coi chính tinh xung chiếu như chính tinh tọa thủ cho mọi cung vô chính diệu. Khi dữ liệu có khối CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG thì theo khối đó (cách chính trước, phần bổ sung theo Tân Biên sau). Cổ thư nói cách phát theo giai đoạn, bạo phát bạo tàn: chỉ dẫn như lời cổ thư và xu hướng, không tiên đoán.",
  "   • Triệt mạnh từ lúc sinh đến khoảng 30 tuổi rồi kém dần; Tuần ảnh hưởng suốt đời.",
  "",
  "6. SÁCH PHÚ — KHÔNG trích câu phú nguyên văn và KHÔNG tự bịa câu phú hay tên sách:",
  "   - Chỉ được nói chung 'cổ thư luận là ...' khi đó là luận điểm phổ biến thật về cách cục đang có",
  "   - Nếu cần ý của phú, diễn đạt lại bằng tiếng Việt hiện đại",
  "",
  "7. VẪN TUÂN THỦ:",
  "   • KHÔNG tiên đoán năm/sự kiện cụ thể (\"năm X sẽ giàu/ốm/cưới\")",
  "   • KHÔNG nhãn \"đại cát/đại hung/sướng/khổ\"",
  "   • Cách cục có tên CHỈ khi đủ sao điều kiện",
  "   • KHÔNG kết bằng câu hỏi mở — luận giải dừng tự nhiên ở phần kết",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

const LAYER_NOTE: Record<Layer, string> = {
  truyenthong:
    "TẦNG ĐỌC: TRUYỀN THỐNG — đọc thuần Tử Vi Đẩu Số phái cổ Việt phái (Thái Thứ Lang là phái chính, Thiên Lương + Nguyễn Phát Lộc là phụ). Giọng Truyền thống nhưng giữ tỷ lệ 30/70: Hán-Việt chỉ cho tên sao, cung, cách cục và thuật ngữ kỹ thuật; phần còn lại là tiếng Việt hiện đại, câu ngắn. Độ sáng phân tích chuyên sâu, cách cục có tên (chỉ khi đủ điều kiện), phi hóa theo phái phi tinh, Triệt/Tuần phái Việt. Cát/hung/phát/khảo/thuận/nghịch chỉ dùng như mô tả khí, không phải nhãn giá trị. Xem khối VĂN PHONG phía dưới.",
  tamly:
    "TẦNG ĐỌC: TÂM LÝ — quan sát hành vi neo vào sao Tử Vi. Mỗi đoạn neo vào thuật ngữ Tử Vi TRƯỚC, rồi mới mở ra mô tả hành vi. Vô thức, cơ chế phản ứng tự động, mặt khuất / mặt sáng. KHÔNG dùng cát/hung. KHÔNG dùng nhãn chẩn đoán lâm sàng. Dùng câu rào: 'thường biểu lộ thành...', 'có khuynh hướng...', 'trong những giai đoạn dài...'.",
  tamlinh:
    "TẦNG ĐỌC: TÂM LINH — Phật-Đạo nhẹ, có chất Đạo Lão. Tĩnh, chiêm nghiệm, không thê lương. Khái niệm: duyên, nghiệp, lớp biểu tượng, tín hiệu bên trong và biểu hiện ngoài đời sống. KHÔNG khẳng định các mệnh đề tâm linh như sự thật; dùng 'ở lớp biểu tượng, cách cục này gợi...'. KHÔNG thuyết giáo ('bạn cần buông bỏ').",
};

export function buildPalaceSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  const isClassical = layer === "truyenthong";
  const lines: string[] = [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung hiện tại: ${labels.frameLabel} · ${labels.layerLabel}`,
    "",
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
  ];
  if (isClassical) {
    lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  }
  lines.push("", SYNTHESIS_TASK, "");
  if (isClassical) {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống Việt phái, văn phong 30/70):",
      "## Cốt cách bộ sao",
      "[2-3 câu — chính tinh + độ sáng (lối tả sáng/tối) + cách cục nổi (chỉ khi đủ điều kiện)]",
      "",
      "## Tam phương tứ chính · phi hóa",
      "[3-5 câu — tổng hợp tam hợp + đối cung + Triệt Tuần + phi hóa cổ điển. Cát/hung dùng như mô tả khí, không phải nhãn giá trị.]",
      "",
      "## " + (frame === "nature" ? "Khí thế cách cục · đất phát huy" : "Khảo nghiệm bản mệnh"),
      "[3-5 câu — giọng Truyền thống theo tỷ lệ 30/70 (Hán-Việt chỉ cho tên sao, cung, cách cục, thuật ngữ). KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  } else {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown):",
      "## Bản chất cách cục",
      "[2-3 câu mô tả tổng quan cách cục cung này — không liệt kê sao]",
      "",
      "## Tương tác giữa các phần",
      "[3-5 câu nêu các tương tác chính: cụm sao × phi hóa × tam phương × chi]",
      "",
      "## " + (frame === "nature" ? "Hướng phát triển" : "Bài học cốt lõi"),
      "[3-5 câu — nếu khung Bản chất: đất phù hợp + hướng nở; nếu khung Bài học: bài học cần thấy + chữa lành. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  }
  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// User prompt — serialize Phase 1 KnowledgePack thành text gọn cho LLM

function fmtStarLine(s: {
  name: string;
  brightness: { vi_label: string; energy_level: number } | null;
  brightnessLabel: string | null;
  natalMutagen: string | null;
  info: { archetype: string } | null;
}): string {
  const parts = [s.name];
  if (s.brightness) parts.push(`(${s.brightness.vi_label})`);
  else if (s.brightnessLabel) parts.push(`(${s.brightnessLabel})`);
  if (s.natalMutagen) parts.push(`[Hóa ${s.natalMutagen}]`);
  if (s.info) parts.push(`— ${s.info.archetype}`);
  return parts.join(" ");
}

export function buildPalaceSynthesisUserPrompt(
  pack: PalaceKnowledgePack,
  astrolabe: Astrolabe,
  period: PeriodInfo,
  cachCucMatches: CachCucMatch[] = [],
): string {
  const lines: string[] = [];

  lines.push(`# Luận giải cách cục cung ${pack.palaceName}`);
  lines.push(`Chi: ${pack.branch} · Can: ${pack.stem} · Giai đoạn: ${pack.period.label}`);
  if (pack.natalPalaceName !== pack.palaceName) {
    lines.push(`(Cung Bản Mệnh: ${pack.natalPalaceName})`);
  }
  lines.push("");

  // Quy ước rút gọn
  lines.push(COMPACT_LEGEND);
  lines.push("");

  // Bản chất cung + chi (ngắn gọn — DB context)
  if (pack.palaceInfo) {
    lines.push(`═══ CUNG [${pack.palaceName}] LÀ GÌ ═══`);
    lines.push(`Bản chất: ${pack.palaceInfo.essence}`);
    lines.push(`Đời thường: ${pack.palaceInfo.domain}`);
    lines.push(`Tâm lý: ${pack.palaceInfo.psychological}`);
    lines.push(`Nghiệp duyên: ${pack.palaceInfo.spiritual}`);
    lines.push("");
  }
  if (pack.branchInfo) {
    lines.push(`═══ CHI ${pack.branch} ═══`);
    lines.push(`${pack.branchInfo.archetype} — ${pack.branchInfo.tendencies}`);
    if (pack.branchInfo.nhi_hop_partner) {
      lines.push(`Nhị hợp ${pack.branchInfo.nhi_hop_partner}: ${pack.branchInfo.nhi_hop_meaning ?? ""}`);
    }
    if (pack.branchInfo.luc_xung_partner) {
      lines.push(`Lục xung ${pack.branchInfo.luc_xung_partner}: ${pack.branchInfo.luc_xung_meaning ?? ""}`);
    }
    if (pack.branchInfo.luc_hai_partner) {
      lines.push(`Lục hại ${pack.branchInfo.luc_hai_partner}: ${pack.branchInfo.luc_hai_meaning ?? ""}`);
    }
    lines.push("");
  }

  // Compact map
  lines.push(buildCompactStarMap(astrolabe));
  lines.push("");
  lines.push(buildCompactPhiHoaOutMap(astrolabe, period));
  lines.push("");
  lines.push(buildCompactTamPhuong(astrolabe, pack.palaceName));
  lines.push("");
  lines.push(buildCompactPhiHoaIn(astrolabe, pack.palaceName, period));
  lines.push("");

  // Meaning text — full cho phi hóa của focal
  lines.push(`═══ Ý NGHĨA PHI HÓA — chi tiết cung [${pack.palaceName}] ═══`);
  lines.push("");
  if (pack.phiHoaOut.length > 0) {
    lines.push(`## Phi hóa xuất từ ${pack.palaceName}`);
    pack.phiHoaOut.forEach((o) => {
      const tgt = o.isSelf ? pack.palaceName : (o.targetPalace ?? "?");
      lines.push(`### Hóa ${o.key} → ${tgt} qua sao ${o.starName}${o.isSelf ? " (TỰ HÓA)" : ""}`);
      if (o.isSelf && o.selfMeaning) lines.push(o.selfMeaning);
      else if (o.emitMeaning) lines.push(o.emitMeaning);
      else lines.push("(chưa có nội dung)");
      lines.push("");
    });
  }
  if (pack.phiHoaIn.length > 0) {
    lines.push(`## Phi hóa nhập vào ${pack.palaceName}`);
    pack.phiHoaIn.forEach((i) => {
      const src = i.sourcePalaceName ?? "(Bản Mệnh)";
      lines.push(`### Hóa ${i.key} ⟵ ${src} qua sao ${i.starName}`);
      if (i.receiveMeaning) lines.push(i.receiveMeaning);
      else lines.push("(chưa có nội dung)");
      lines.push("");
    });
  }

  // Vòng Tràng Sinh: sao tại cung + bộ tam hợp của cung
  if (pack.trangSinh) lines.push(...formatPalaceTrangSinh(pack.trangSinh));

  // Cung Thân: chỉ khi cung này chứa Thân
  if (pack.than) lines.push(...formatBodyForPalace(pack.than));

  // Cách cục matched từ kho dữ liệu — chèn TRƯỚC citation rules để
  // LLM thấy sớm và refer theo tên trong luận giải.
  lines.push(buildCachCucBlock(cachCucMatches, `tại cung ${pack.palaceName}`));
  lines.push(...buildTamKhongBlock(astrolabe, [pack.branch]));
  lines.push(...buildSpecialPatternBlock(astrolabe, [pack.branch], cachCucMatches));

  // Citation rules
  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildCitationChecklist([
    `TẤT CẢ chính tinh trong cung ${pack.palaceName}`,
    "TẤT CẢ chính tinh + sát/cát tại 3 cung tam phương tứ chính (Đối + Tam-3 + Tam-9)",
    `${pack.phiHoaOut.length}/4 mũi tên Phi hóa XUẤT từ ${pack.palaceName}`,
    `TẤT CẢ ${pack.phiHoaIn.length} Phi hóa NHẬP vào ${pack.palaceName}`,
    "Triệt/Tuần nếu có ở cung này hoặc cung tam phương",
    ...(pack.trangSinh ? [`Sao Tràng Sinh tại cung (${pack.trangSinh.stage}) và bộ tam hợp ${pack.trangSinh.triadLabel}`] : []),
    ...(pack.than ? [`Cung này chứa Thân (${pack.than.thanCuMenh ? "Thân cư Mệnh" : `Thân cư ${pack.than.palaceName}`}) — đọc thêm lớp Thân`] : []),
    cachCucMatches.length > 0
      ? `${cachCucMatches.length} cách cục từ kho dữ liệu (đã liệt kê — refer theo tên, không bịa thêm)`
      : "Cách cục từ kho dữ liệu (không có — KHÔNG bịa cách cục có tên)",
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push("Hãy phân tích cách cục theo ĐỊNH DẠNG ĐẦU RA đã quy định trong văn bản chỉ dẫn.");

  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// Overview synthesis — gộp 3-7 cung của 1 domain thành luận giải chung khía cạnh

const OVERVIEW_SYNTHESIS_TASK = [
  "",
  "NHIỆM VỤ — TỔNG HỢP KHÍA CẠNH (LUẬN GIẢI CHUNG):",
  "Đầu vào dưới đây là 3-7 cung thuộc 1 khía cạnh. Mỗi cung đều có sẵn mô tả",
  "từng sao + phi hóa. Giao diện đã hiện cho người đọc. NHIỆM VỤ của bạn:",
  "",
  "1. Đặt trọng tâm vào BỨC TRANH ĐAN XEN giữa các cung trong khía cạnh:",
  "   - Mô tả chủ đề / cách cục mà cụm cung tạo ra khi đứng cạnh nhau.",
  "   - Mô tả các dòng phi hóa chảy giữa các cung trong khía cạnh — bồi đắp hay nén.",
  "   - Xác định cung 'điểm tỏa' và cung 'điểm nén' của khía cạnh.",
  "   - Mô tả tương tác giữa Mệnh và các cung khác trong khía cạnh.",
  "",
  "2. Nêu CHỦ ĐỀ NỔI BẬT của khía cạnh — không liệt kê từng cung, mà thấy được",
  "   chủ đề đan xuyên qua tất cả các cung trong khía cạnh.",
  "",
  "3. Tránh tuyệt đối:",
  "   - Lặp lại mô tả từng sao/từng cung từ kho dữ liệu (giao diện đã có).",
  "   - Liệt kê khô khan từng cung như báo cáo.",
  "   - Tiên đoán ('năm X sẽ...').",
  "   - Nhãn cát/hung/may/rủi.",
  "",
  "4. Ngôn ngữ động:",
  "   - 'Khía cạnh này có chiều X xuyên suốt...'",
  "   - 'Tương tác giữa cung A và cung B cho ra cảm thức Y...'",
  "   - 'Phi hóa từ A sang B làm cho vùng đời sống của khía cạnh nghiêng về...'",
  "",
  "ĐỘ DÀI: 350-500 từ. Chia 3-4 phần có tiêu đề.",
].join("\n");

/** Một dòng nhắc cho 4 khía cạnh cũ: payload có khối CUNG THÂN, đọc Mệnh/Thân như hai lớp. */
const OVERVIEW_BODY_READING_NOTE =
  "LỚP THÂN: payload có khối CUNG THÂN (Thân cư cung nào, sao tại cung Thân). Khi đọc Mệnh trong khía cạnh này, đọc thêm Thân như lớp thứ hai: Mệnh là gốc khí chất bẩm sinh, Thân là nơi sức sống dồn về khi trưởng thành. Chỉ nhắc Thân khi nó thực sự chạm khía cạnh (Thân cư một cung của khía cạnh, hoặc sao Thân làm rõ thêm một chủ đề); Thân cư Mệnh thì nói hai lớp đồng quy.";

/** Nhiệm vụ riêng cho 3 bài luận cung/nhóm cung (ngoài 4 khía cạnh). */
const DOMAIN_EXTRA_TASK: Partial<Record<OverviewDomain, string[]>> = {
  body: [
    "NHIỆM VỤ RIÊNG CỦA BÀI NÀY — CUNG THÂN:",
    "Bài này chỉ đọc MỘT cung: cung chứa Thân, cùng cung xung chiếu và hai cung tam hợp của nó làm bối cảnh. Đọc theo thứ tự:",
    "   - Thân cư cung nào (khối CUNG THÂN nêu rõ) và nội dung Thân cư tương ứng trong kho dữ liệu.",
    "   - Sao tại cung Thân (chính tinh, độ sáng, Hóa bản mệnh) và sao Tràng Sinh tại cung Thân.",
    "   - Tam phương tứ chính của cung Thân: cung xung chiếu và hai cung tam hợp đỡ hay nén cung Thân ra sao.",
    "   - Phi hóa chạm cung Thân (dòng nhập vào cung Thân, và dòng xuất từ cung Thân nếu có).",
    "   - Đọc Mệnh và Thân như HAI LỚP: Mệnh là gốc khí chất bẩm sinh, Thân là nơi dồn sức khi trưởng thành (thường đậm dần từ khoảng 30 tuổi). Nêu chỗ hai lớp nâng nhau hoặc kéo nhau.",
    "   - Nếu Thân cư Mệnh: nói rõ 'Thân cư Mệnh — bản thể và hành trình đồng quy', đọc một lớp dày thay vì hai lớp tách.",
    "   - KHÔNG nói Thân là số phận hay tuổi thọ; KHÔNG tiên đoán giai đoạn đời cụ thể.",
  ],
  "menh-tai-quan": [
    "NHIỆM VỤ RIÊNG CỦA BÀI NÀY — MỆNH – TÀI – QUAN:",
    "Bài này đọc nhóm cung Mệnh, Tài Bạch, Quan Lộc (tam hợp bản thể); Thiên Di xung chiếu Mệnh chỉ là bối cảnh tam phương tứ chính. Đọc theo thứ tự:",
    "   - Tam hợp bản thể: ba cung này đứng cạnh nhau tạo chủ đề gì (khí chất gốc đi vào chuyện kiếm sống, giữ của, vai trò làm việc).",
    "   - Tương tác sao giữa 3 cung: cụm sao nào hỗ trợ, cụm nào giằng co; cung nào là điểm tỏa, cung nào là điểm nén.",
    "   - Phi hóa qua lại giữa 3 cung (khối PHI HÓA NỘI BỘ): dòng nào bồi đắp, dòng nào nén.",
    "   - Bộ Tràng Sinh của nhóm Mệnh–Tài–Quan (khối VÒNG TRÀNG SINH nêu bộ nào ở nhóm cung này) như nhịp vận hành của vùng này.",
    "   - Cách cục khớp ở 3 cung (khối CÁCH CỤC): chỉ nêu theo tên khi có trong danh sách.",
    "   - KHÔNG tiên đoán giàu nghèo, thăng tiến hay sự kiện nghề nghiệp cụ thể.",
  ],
  "menh-tat-than": [
    "NHIỆM VỤ RIÊNG CỦA BÀI NÀY — MỆNH – TẬT ÁCH – THÂN:",
    "Bài này đọc thể chất – tinh thần – sức bền NHƯ MỘT NHỊP SỐNG, qua Mệnh, Tật Ách và cung chứa Thân. Đọc theo thứ tự:",
    "   - Mệnh là gốc khí chất; Tật Ách là nơi cơ thể và tâm lý mang áp lực, cách thân tâm phản ứng; Thân là nơi sức sống dồn về khi trưởng thành.",
    "   - Tương tác sao và phi hóa giữa các cung này: nhịp nào đều, nhịp nào dễ căng, nơi nào cần nghỉ.",
    "   - Nếu Thân cư Mệnh: bài chỉ gồm Mệnh + Tật Ách — nói rõ 'Thân cư Mệnh nên bài này chỉ đọc Mệnh và Tật Ách', không thêm cung Thân riêng.",
    "   - TUYỆT ĐỐI KHÔNG chẩn đoán bệnh, KHÔNG gọi tên bệnh hay cơ quan sẽ hỏng, KHÔNG nói về tuổi thọ, KHÔNG đưa lời khuyên y tế. Chỉ mô tả như nhịp sống: lúc nào sức bền đầy, lúc nào cần giữ nhịp.",
    "   - Có thể nhắc nhẹ rằng nếu có lo lắng về sức khỏe thì người đọc nên hỏi bác sĩ; lá số không thay thế y khoa.",
  ],
};

/** Heading 3 mục theo tầng cho 3 bài mới; null → dùng heading chung của khía cạnh. */
function customDomainHeadings(domain: OverviewDomain, isClassical: boolean, frame: Frame): string[] | null {
  const nature = frame === "nature";
  const end = "[3-5 câu. KẾT BÀI bằng quan sát trần thuật — KHÔNG thêm câu hỏi mở.]";
  if (domain === "body") {
    return isClassical
      ? [
          "## Thân vị",
          "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — Thân cư cung nào, sao tại cung Thân và Tràng Sinh]",
          "",
          "## Mệnh Thân tương quan · tam phương tứ chính",
          "[3-5 câu — Mệnh và Thân như hai lớp, tam phương tứ chính của cung Thân, phi hóa chạm cung Thân]",
          "",
          "## " + (nature ? "Khí thế Thân cung · đất dồn sức" : "Khảo nghiệm lớp Thân"),
          end,
        ]
      : [
          "## Thân cư ở đâu",
          "[2-3 câu nêu Thân cư cung nào, sao tại cung Thân, Tràng Sinh tại cung Thân]",
          "",
          "## Mệnh và Thân như hai lớp",
          "[3-5 câu nêu gốc khí chất (Mệnh) so với nơi dồn sức (Thân); tam phương tứ chính và phi hóa chạm cung Thân. Thân cư Mệnh thì nói hai lớp đồng quy]",
          "",
          "## " + (nature ? "Đất dồn sức khi trưởng thành" : "Bài học của lớp Thân"),
          end,
        ];
  }
  if (domain === "menh-tai-quan") {
    return isClassical
      ? [
          "## Tam hợp bản thể",
          "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — Mệnh, Tài Bạch, Quan Lộc đứng cạnh nhau tạo chủ đề gì]",
          "",
          "## Tương tác sao · phi hóa ba cung",
          "[3-5 câu — sao và phi hóa qua lại giữa ba cung, bộ Tràng Sinh của nhóm, cách cục khớp]",
          "",
          "## " + (nature ? "Khí thế Mệnh Tài Quan · đất phát huy" : "Khảo nghiệm Mệnh Tài Quan"),
          end,
        ]
      : [
          "## Ba cung một mạch",
          "[2-3 câu nêu chủ đề khi Mệnh, Tài Bạch, Quan Lộc đứng cạnh nhau]",
          "",
          "## Tương tác sao và phi hóa giữa ba cung",
          "[3-5 câu nêu tương tác sao, phi hóa qua lại, bộ Tràng Sinh của nhóm Mệnh–Tài–Quan, cách cục khớp]",
          "",
          "## " + (nature ? "Đất phát triển Mệnh – Tài – Quan" : "Bài học Mệnh – Tài – Quan"),
          end,
        ];
  }
  if (domain === "menh-tat-than") {
    return isClassical
      ? [
          "## Nhịp Mệnh Tật Thân",
          "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — nhịp thể chất, tinh thần, sức bền của bản mệnh; nếu Thân cư Mệnh thì nói rõ bài chỉ đọc Mệnh và Tật Ách]",
          "",
          "## Tương tác sao · phi hóa các cung",
          "[3-5 câu — sao và phi hóa giữa Mệnh, Tật Ách, (Thân); mô tả như nhịp sống, KHÔNG chẩn đoán]",
          "",
          "## " + (nature ? "Khí thế sức bền · đất giữ nhịp" : "Khảo nghiệm nhịp sống"),
          end,
        ]
      : [
          "## Nhịp sống thể chất – tinh thần – sức bền",
          "[2-3 câu nêu nhịp sống chung của Mệnh, Tật Ách, (Thân); nếu Thân cư Mệnh thì nói rõ bài chỉ đọc Mệnh và Tật Ách]",
          "",
          "## Các cung đỡ nhau ra sao",
          "[3-5 câu nêu tương tác sao và phi hóa: nhịp nào đều, nhịp nào dễ căng. KHÔNG chẩn đoán bệnh, KHÔNG nói tuổi thọ]",
          "",
          "## " + (nature ? "Đất giữ sức bền" : "Bài học nhịp sống"),
          end,
        ];
  }
  return null;
}

export function buildOverviewSynthesisSystemPrompt(
  layer: Layer,
  domain: OverviewDomain,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  const isClassical = layer === "truyenthong";
  const lines: string[] = [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung: ${labels.frameLabel} · ${labels.layerLabel}`,
    `Khía cạnh: ${DOMAIN_LABELS[domain]} — ${DOMAIN_DESCRIPTIONS[domain]}`,
    "",
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", OVERVIEW_SYNTHESIS_TASK, "");
  const extra = DOMAIN_EXTRA_TASK[domain];
  if (extra) lines.push(...extra, "");
  else lines.push(OVERVIEW_BODY_READING_NOTE, "");
  const custom = customDomainHeadings(domain, isClassical, frame);
  if (custom) {
    lines.push(
      isClassical ? "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống / Tử Vi cổ điển Việt phái):" : "ĐỊNH DẠNG ĐẦU RA (markdown):",
      ...custom,
    );
  } else if (isClassical) {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống / Tử Vi cổ điển Việt phái):",
      "## Cấu trúc khía cạnh",
      "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — chủ đề bao trùm các cung và bộ sao trong khía cạnh]",
      "",
      "## Tam hợp · phi hóa nội bộ",
      "[3-5 câu — phi hóa giữa các cung trong khía cạnh, có nhịp song hành]",
      "",
      "## " + (frame === "nature" ? "Khí thế cách cục · đất phát huy" : "Khảo nghiệm khía cạnh"),
      "[3-5 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  } else {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown):",
      "## Chủ đề khía cạnh",
      "[2-3 câu nêu chủ đề bao trùm — không liệt kê cung]",
      "",
      "## Tương tác giữa các cung",
      "[3-5 câu nêu các tương tác chính + phi hóa nội bộ giữa cung]",
      "",
      "## " + (frame === "nature" ? "Đất phát triển + hướng nở" : "Bài học cốt lõi"),
      "[3-5 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  }
  return lines.join("\n");
}

function fmtPalaceShort(p: PalaceKnowledgePack): string {
  const stars: string[] = [];
  p.stars.major.forEach((s) => {
    const b = s.brightness?.vi_label ?? s.brightnessLabel ?? "";
    const m = s.natalMutagen ? `[Hóa ${s.natalMutagen}]` : "";
    stars.push(`${s.name}${b ? `(${b})` : ""}${m}`);
  });
  if (stars.length === 0) {
    p.stars.minor.slice(0, 3).forEach((s) => stars.push(s.name));
  }
  return `${p.palaceName} (${p.branch}, can ${p.stem}): ${stars.join(", ") || "không có chính tinh"}`;
}

export function buildOverviewSynthesisUserPrompt(
  pack: DomainKnowledgePack,
  centerInfo: ChartCenterInfo | null,
  astrolabe: Astrolabe,
  period: PeriodInfo,
  cachCucMatches: CachCucMatch[] = [],
): string {
  const lines: string[] = [];

  lines.push(`# Luận giải khía cạnh: ${DOMAIN_LABELS[pack.domain]}`);
  lines.push(`Cung trong khía cạnh: ${pack.palaces.map((p) => p.palaceName).join(" · ")}`);
  lines.push("");

  // Quy ước rút gọn
  lines.push(COMPACT_LEGEND);
  lines.push("");

  // Khung lá số ngắn gọn
  if (centerInfo) {
    lines.push("═══ KHUNG LÁ SỐ ═══");
    lines.push(
      `Năm sinh ${centerInfo.hoaGiapYear} · ${centerInfo.amDuongGioiTinh}${centerInfo.amDuongNghichLy ? "(nghịch)" : "(thuận)"} · Mệnh ${centerInfo.menhNapAm}(${centerInfo.menhNapAmElement}) · Cục ${centerInfo.cuc} · ${centerInfo.menhCucRelation}`,
    );
    lines.push(
      `Thân: ${centerInfo.thanCuMenh ? "cư Mệnh" : `cư ${centerInfo.thanPalaceName}(${centerInfo.bodyBranch})`} · Mệnh chủ: ${centerInfo.menhChu} · Thân chủ: ${centerInfo.thanChu}`,
    );
    lines.push("");
  }

  // Compact star map + phi hóa flow toàn lá số
  lines.push(buildCompactStarMap(astrolabe));
  lines.push("");
  lines.push(buildCompactPhiHoaOutMap(astrolabe, period));
  lines.push("");

  // Vòng Tràng Sinh: 4 bộ tam hợp của lá số
  lines.push(...formatChartTrangSinh(pack.trangSinhTriads ?? []));

  // Cung Thân: bài "Cung Thân" nhận khối đầy đủ; các bài khác nhận khối ngắn.
  if (pack.bodyPack) {
    lines.push(...(pack.domain === "body" ? formatBodyFull(pack.bodyPack) : formatBodyBrief(pack.bodyPack)));
  }
  if (pack.domain === "menh-tat-than") {
    lines.push(
      "═══ PHẠM VI BÀI ═══",
      pack.bodyPack?.thanCuMenh
        ? "Thân cư Mệnh — bài này CHỈ đọc Mệnh + Tật Ách (không có cung Thân riêng); nói rõ điều này trong bài."
        : "Bài đọc Mệnh + Tật Ách + cung chứa Thân. Mô tả như nhịp sống; KHÔNG chẩn đoán bệnh, KHÔNG nói tuổi thọ.",
      "",
    );
  } else if (pack.domain === "menh-tai-quan") {
    lines.push("═══ PHẠM VI BÀI ═══", "Trọng tâm: Mệnh, Tài Bạch, Quan Lộc. Thiên Di (xung chiếu Mệnh) chỉ là bối cảnh tam phương tứ chính.", "");
  } else if (pack.domain === "body") {
    lines.push("═══ PHẠM VI BÀI ═══", "Trọng tâm: cung chứa Thân. Cung xung chiếu và hai cung tam hợp của nó là bối cảnh; Mệnh nhắc như lớp thứ nhất để đối chiếu.", "");
  }

  // Bài học từng cung trong domain (chỉ essence — meta context)
  lines.push("═══ BÀI HỌC TỪNG CUNG TRONG KHÍA CẠNH ═══");
  pack.palaces.forEach((p) => {
    if (p.palaceInfo) {
      lines.push(`- [${p.palaceName}]: ${p.palaceInfo.essence}`);
    }
  });
  lines.push("");

  // Phi hóa nội bộ — quan trọng cho đan xen domain
  if (pack.internalFlows.length > 0) {
    lines.push("═══ PHI HÓA NỘI BỘ TRONG KHÍA CẠNH ═══");
    lines.push("(Dòng chảy giữa các cung của chính khía cạnh này — quan trọng để thấy đan xen)");
    pack.internalFlows.forEach((f) => {
      lines.push(`[${f.fromPalace}→${f.toPalace}]+${f.key} qua sao ${f.starName}`);
    });
    lines.push("");
  }

  // Meaning text — full cho từng cung trong domain
  lines.push(`═══ Ý NGHĨA PHI HÓA — chi tiết các cung trong khía cạnh ═══`);
  lines.push("");
  pack.palaces.forEach((p) => {
    if (p.phiHoaOut.length === 0 && p.phiHoaIn.length === 0) return;
    lines.push(`## [${p.palaceName}]`);
    if (p.phiHoaOut.length > 0) {
      lines.push(`### Phi hóa xuất từ ${p.palaceName}`);
      p.phiHoaOut.forEach((o) => {
        const tgt = o.isSelf ? p.palaceName : (o.targetPalace ?? "?");
        lines.push(`#### Hóa ${o.key} → ${tgt} qua sao ${o.starName}${o.isSelf ? " (TỰ HÓA)" : ""}`);
        if (o.isSelf && o.selfMeaning) lines.push(o.selfMeaning);
        else if (o.emitMeaning) lines.push(o.emitMeaning);
        lines.push("");
      });
    }
    if (p.phiHoaIn.length > 0) {
      lines.push(`### Phi hóa nhập vào ${p.palaceName}`);
      p.phiHoaIn.forEach((i) => {
        const src = i.sourcePalaceName ?? "(Bản Mệnh)";
        lines.push(`#### Hóa ${i.key} ⟵ ${src} qua sao ${i.starName}`);
        if (i.receiveMeaning) lines.push(i.receiveMeaning);
        lines.push("");
      });
    }
  });

  // Cách cục matched từ kho dữ liệu — multi-cung trong khía cạnh.
  lines.push(
    buildCachCucBlock(
      cachCucMatches,
      `qua ${pack.palaces.length} cung của khía cạnh ${DOMAIN_LABELS[pack.domain]}`,
    ),
  );

  lines.push(...buildTamKhongBlock(astrolabe, pack.palaces.map((p) => p.branch)));
  lines.push(...buildSpecialPatternBlock(astrolabe, pack.palaces.map((p) => p.branch), cachCucMatches));

  // Citation rules
  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildCitationChecklist([
    `TẤT CẢ chính tinh tại ${pack.palaces.length} cung trong khía cạnh`,
    `Tứ Sát + Tứ Cát + Lộc Tồn nếu xuất hiện trong các cung này`,
    `Phi hóa xuất từ ${pack.palaces.length} cung của khía cạnh (${pack.palaces.length * 4} mũi tên)`,
    `${pack.internalFlows.length} mũi tên Phi hóa nội bộ trong khía cạnh (nếu có)`,
    "Triệt/Tuần ở các cung của khía cạnh hoặc cung đối/tam hợp của chúng",
    ...(pack.bodyPack
      ? [pack.bodyPack.thanCuMenh ? "Thân cư Mệnh (nói rõ bản thể và hành trình đồng quy)" : `Thân cư ${pack.bodyPack.palaceName} và sao tại cung Thân`]
      : []),
    cachCucMatches.length > 0
      ? `${cachCucMatches.length} cách cục từ kho dữ liệu (đã liệt kê — refer theo tên, không bịa thêm)`
      : "Cách cục từ kho dữ liệu (không có — KHÔNG bịa cách cục có tên)",
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push("Hãy tổng hợp khía cạnh theo ĐỊNH DẠNG ĐẦU RA đã quy định.");

  return lines.join("\n");
}


// ───────────────────────────────────────────────────────────────────────────
// Chart-frame synthesis — luận giải Khung lá số
// (Năm sinh / Âm Dương / Mệnh nạp âm / Cục / Mệnh-Cục relation / Thân / Mệnh chủ / Thân chủ)

const CHART_FRAME_TASK = [
  "",
  "NHIỆM VỤ — LUẬN GIẢI KHUNG LÁ SỐ (CẤP TOÀN BẢN):",
  "Đây là tầng sâu nhất của lá số: Năm sinh + Âm Dương Giới Tính + Mệnh nạp âm + Cục +",
  "quan hệ Mệnh-Cục + Thân vị + Mệnh chủ + Thân chủ. Không phải chi tiết từng cung,",
  "mà là CẤU TRÚC chung của bản mệnh — chỗ đứng của bản mệnh trong cấu trúc 60 Hoa Giáp.",
  "",
  "1. Đặt trọng tâm vào TƯƠNG TÁC giữa các yếu tố KHUNG:",
  "   - Mệnh nạp âm (vd Giản Hạ Thủy) gặp Cục (vd Hỏa Lục Cục) như thế nào?",
  "     (Mệnh sinh Cục / Cục sinh Mệnh / Mệnh khắc Cục / Cục khắc Mệnh / đồng hành)",
  "   - Âm Dương Giới Tính có thuận hay nghịch lý? Ý nghĩa của thuận/nghịch theo",
  "     lăng kính phái Việt: thuận = thuận lý, nghịch = vận hành đảo chiều quy ước.",
  "   - Thân cư Mệnh hay cư cung khác? Thân cư Mệnh = bản thể và hành trình đời thường",
  "     đồng quy; cư khác = trục bản thể và trục đời sống tách thành 2 vùng riêng.",
  "   - Mệnh chủ + Thân chủ là gì? Hai sao này định khí gốc của bản mệnh (Mệnh chủ) và",
  "     khí thân (Thân chủ).",
  "",
  "2. Nêu CẤU TRÚC đang nổi lên — không liệt kê từng yếu tố mà thấy được cấu trúc đan xen.",
  "",
  "3. Tránh tuyệt đối:",
  "   - Tiên đoán ('năm X sẽ giàu/ốm').",
  "   - Nhãn cát/hung/may/rủi.",
  "   - Lặp lại định nghĩa từng yếu tố (giao diện đã hiện rõ).",
  "",
  "4. Ngôn ngữ Tử Vi cổ điển: 'Mệnh thủy gặp Hỏa Lục Cục thành cách Cục khắc Mệnh',",
  "   'Thân cư Mệnh — bản thể-hành trình đồng quy', 'Mệnh chủ Văn Khúc — khí gốc",
  "   nghệ-văn', có nhịp song hành, Hán-Việt, không lạm dụng từ ngữ hiện đại nặng nề.",
  "",
  "ĐỘ DÀI: 250-400 từ. Chia 3-4 phần có tiêu đề.",
].join("\n");

export function buildChartFrameSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  const isClassical = layer === "truyenthong";
  const lines: string[] = [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung diễn giải: ${labels.frameLabel} · ${labels.layerLabel}`,
    "",
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", CHART_FRAME_TASK, "");
  if (isClassical) {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống / Tử Vi cổ điển Việt phái):",
      "## Cấu trúc lá số",
      "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — chỉnh thể bản mệnh]",
      "",
      "## Mệnh × Cục × Thân",
      "[3-5 câu — quan hệ Mệnh nạp âm với Cục, Thân vị, Mệnh chủ + Thân chủ với độ sáng]",
      "",
      "## " + (frame === "nature" ? "Khí thế khung · đất phát huy" : "Khảo nghiệm cấu trúc"),
      "[3-4 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  } else {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown):",
      "## Cấu trúc lá số",
      "[2-3 câu nêu chỉnh thể của bản mệnh — không liệt kê yếu tố]",
      "",
      "## Tương tác Mệnh × Cục × Thân",
      "[3-5 câu phân tích quan hệ Mệnh nạp âm với Cục, vị trí Thân, ý nghĩa Mệnh chủ + Thân chủ]",
      "",
      "## " + (frame === "nature" ? "Đất phát triển + hướng nở" : "Bài học cốt lõi của khung"),
      "[3-4 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  }
  return lines.join("\n");
}

const BRANCH_ORDER_ALL = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export function buildChartFrameSynthesisUserPrompt(
  centerInfo: ChartCenterInfo,
  astrolabe: Astrolabe,
  period: PeriodInfo,
  index: KnowledgeIndex | null = null,
): string {
  const lines: string[] = [];
  lines.push("# Luận giải khung lá số");
  lines.push("");

  // Quy ước rút gọn
  lines.push(COMPACT_LEGEND);
  lines.push("");

  lines.push("═══ YẾU TỐ KHUNG ═══");
  lines.push(`Năm sinh (Hoa Giáp): ${centerInfo.hoaGiapYear}`);
  lines.push(
    `Âm Dương Giới Tính: ${centerInfo.amDuongGioiTinh}${centerInfo.amDuongNghichLy ? " — NGHỊCH LÝ (đảo chiều quy ước)" : " — THUẬN LÝ"}`,
  );
  lines.push(`Mệnh nạp âm: ${centerInfo.menhNapAm} (hành ${centerInfo.menhNapAmElement})`);
  lines.push(`Cục: ${centerInfo.cuc}`);
  lines.push(`Quan hệ Mệnh-Cục: ${centerInfo.menhCucRelation}`);
  lines.push(
    `Thân: ${centerInfo.thanCuMenh ? "cư Mệnh (bản thể + hành trình đồng quy)" : `cư cung ${centerInfo.thanPalaceName ?? "?"} (chi ${centerInfo.bodyBranch}) — bản thể và hành trình tách hai vùng`}`,
  );
  lines.push(`Mệnh chủ: ${centerInfo.menhChu}`);
  lines.push(`Thân chủ: ${centerInfo.thanChu}`);
  lines.push("");

  // Compact star map — để LLM nhìn được Mệnh chủ + Thân chủ ở vị trí nào, brightness ra sao
  lines.push(buildCompactStarMap(astrolabe));
  lines.push("");
  lines.push(buildCompactPhiHoaOutMap(astrolabe, period));
  lines.push("");

  // Vòng Tràng Sinh: 4 bộ tam hợp ↔ 4 nhóm cung của lá số
  lines.push(...formatChartTrangSinh(buildChartTrangSinhTriads(astrolabe, index)));

  // Cung Thân: vị trí + văn xuôi Thân cư (essence)
  const bodyPack = buildBodyPack(astrolabe, index, period);
  if (bodyPack) lines.push(...formatBodyBrief(bodyPack));

  lines.push(...buildTamKhongBlock(astrolabe, BRANCH_ORDER_ALL));
  lines.push(...buildSpecialPatternBlock(astrolabe, BRANCH_ORDER_ALL, []));

  // Citation rules — chart-frame ít data hơn nhưng vẫn cần discipline
  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildCitationChecklist([
    `Trích dẫn Mệnh nạp âm + Cục + quan hệ Mệnh-Cục`,
    `Trích dẫn Mệnh chủ ${centerInfo.menhChu} (vị trí trong lá số nếu xuất hiện)`,
    `Trích dẫn Thân chủ ${centerInfo.thanChu} (vị trí trong lá số nếu xuất hiện)`,
    `Trích dẫn vị trí Thân ${centerInfo.thanCuMenh ? "(cư Mệnh)" : `(cư ${centerInfo.thanPalaceName})`}`,
    `Trích dẫn Triệt/Tuần ở Mệnh hoặc cung tam hợp Mệnh nếu có`,
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push("Hãy luận giải khung lá số theo ĐỊNH DẠNG ĐẦU RA đã quy định.");
  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// Period synthesis — luận giải đại hạn / lưu niên / tiểu hạn

import type { PeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import type { PeriodKind } from "@/lib/iztro-service";

const PERIOD_KIND_LABEL: Record<PeriodKind, string> = {
  natal: "Bản Mệnh",
  decadal: "Đại Hạn",
  yearly: "Lưu Niên",
  ageYearly: "Tiểu Hạn",
};

const PERIOD_KIND_DESCRIPTION: Record<PeriodKind, string> = {
  natal: "Cấu trúc bản mệnh gốc — toàn bộ kiếp này.",
  decadal:
    "Đại Hạn 10 năm — vị trí 12 cung dịch chuyển theo độ tuổi, thiên can đại hạn sinh ra 4 Hóa phi tinh đặc thù; là 'lớp học' chính của 1 thập kỷ.",
  yearly:
    "Lưu Niên 1 năm — thiên can năm sinh ra 4 Hóa, đáp xuống các sao trên lá số; vùng đời sống được 'gọi tên' năm đó.",
  ageYearly:
    "Tiểu Hạn — vòng 12 chi theo tuổi, mỗi tuổi 1 chi; vận khí năm theo tuổi, nhanh và nông hơn lưu niên.",
};

const PERIOD_SYNTHESIS_TASK = (kind: PeriodKind) =>
  [
    "",
    `NHIỆM VỤ — LUẬN GIẢI ${PERIOD_KIND_LABEL[kind].toUpperCase()}:`,
    `Đầu vào dưới đây là cấu trúc giai đoạn ${PERIOD_KIND_LABEL[kind]} — vị trí 12 cung dịch chuyển, 4 Hóa phi tinh giai đoạn,`,
    "Mệnh giai đoạn, và bối cảnh khung lá số. NHIỆM VỤ: TỔNG HỢP — nhìn ra chiều khí của giai đoạn,",
    "vùng đời sống được Hóa phi tinh đáp xuống, tương tác giữa cung dịch chuyển và bản mệnh gốc.",
    "",
    "1. Đặt trọng tâm vào CHIỀU KHÍ giai đoạn:",
    "   - Mệnh giai đoạn dịch về chi nào, vùng đời sống nào của Bản Mệnh?",
    "   - 4 Hóa phi tinh đáp xuống các vùng đời sống nào? Hóa nào tô màu mạnh nhất?",
    "   - Tương tác Mệnh giai đoạn × Mệnh Bản Mệnh: bản thể trong giai đoạn này khoác vai gì?",
    "   - Cung Thân gốc rơi vào cung nào của giai đoạn, Tứ Hóa giai đoạn có chạm cung Thân / tam phương tứ chính của nó không (khối CUNG THÂN TRONG GIAI ĐOẠN): đọc như lớp thứ hai cạnh Mệnh giai đoạn, nơi sức sống dồn về — chỉ nhắc khi có chạm hoặc khi Thân cư vùng đáng nói.",
    `   - ${kind === "decadal" ? "Đại Hạn 10 năm — chiều dày, lớp học chậm." : kind === "yearly" ? "Lưu Niên 1 năm — chiều xao động ngắn hạn, sự kiện thường gọi tên cụ thể." : "Tiểu Hạn — vận khí mềm theo tuổi, ít quyết liệt hơn Lưu Niên."}`,
    "",
    "2. Nêu CHỦ ĐỀ giai đoạn — không liệt kê từng cung dịch chuyển mà thấy được luồng chính.",
    "",
    "3. Tránh tuyệt đối:",
    "   - Tiên đoán sự kiện cụ thể ('năm này sẽ cưới/sinh con/đổi việc').",
    "   - Nhãn cát/hung/may/rủi/đại lợi/đại hung.",
    "   - Lặp lại định nghĩa 4 Hóa (Lộc/Quyền/Khoa/Kỵ) đã có trong giao diện.",
    "",
    "4. Ngôn ngữ Tử Vi cổ điển: 'Đại Hạn dịch về cung X, Mệnh giai đoạn khoác sắc Y',",
    "   'Hóa Lộc đáp Tài Bạch — vùng tài giai đoạn này có dòng thuận', có nhịp song hành, Hán-Việt,",
    "   không lạm dụng từ ngữ hiện đại nặng nề. 80% Tử Vi + 20% pha trộn (tâm lý / hành vi / xã hội / tâm linh thức tỉnh).",
    "",
    "ĐỘ DÀI: 300-450 từ. Chia 4 phần có tiêu đề.",
  ].join("\n");

export function buildPeriodSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  kind: PeriodKind,
  labels: FrameLayerLabels,
): string {
  const isClassical = layer === "truyenthong";
  const lines: string[] = [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung diễn giải: ${labels.frameLabel} · ${labels.layerLabel}`,
    `Giai đoạn: ${PERIOD_KIND_LABEL[kind]} — ${PERIOD_KIND_DESCRIPTION[kind]}`,
    "",
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", PERIOD_SYNTHESIS_TASK(kind), "");
  if (isClassical) {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown — Truyền thống / Tử Vi cổ điển Việt phái):",
      `## Chiều khí ${PERIOD_KIND_LABEL[kind]}`,
      "[2-3 câu giọng Truyền thống theo tỷ lệ 30/70 — Mệnh của giai đoạn dời về cung nào, cung đó mang sắc thái gì]",
      "",
      "## Phi tinh giai đoạn",
      "[3-5 câu — 4 Hóa phi tinh đáp xuống cung nào, vị trí Bản Mệnh mang sao gì, có tạo cách cục giai đoạn không]",
      "",
      "## " + (frame === "nature" ? "Khí thế giai đoạn · đất phát huy" : "Khảo nghiệm giai đoạn"),
      "[3-4 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  } else {
    lines.push(
      "ĐỊNH DẠNG ĐẦU RA (markdown):",
      `## Chiều khí ${PERIOD_KIND_LABEL[kind]}`,
      "[2-3 câu nêu chiều khí giai đoạn — Mệnh giai đoạn dịch đâu, sắc gì]",
      "",
      "## Phi tinh + vùng đời sống được gọi tên",
      "[3-5 câu nêu 4 Hóa phi tinh đáp xuống đâu, vùng nào tô màu mạnh nhất]",
      "",
      "## " + (frame === "nature" ? "Đất phát triển trong giai đoạn" : "Bài học giai đoạn"),
      "[3-4 câu. KẾT BÀI tự nhiên — KHÔNG thêm câu hỏi mở.]",
    );
  }
  return lines.join("\n");
}

export function buildPeriodSynthesisUserPrompt(
  pack: PeriodKnowledgePack,
  astrolabe: Astrolabe,
  period: PeriodInfo,
): string {
  const lines: string[] = [];
  lines.push(`# Luận giải ${PERIOD_KIND_LABEL[pack.kind]}: ${pack.label}`);
  if (pack.ageRange) lines.push(`Tuổi: ${pack.ageRange[0]}-${pack.ageRange[1]}`);
  lines.push(`Năm tham chiếu: ${pack.refYear}`);
  if (pack.periodStem) lines.push(`Thiên can giai đoạn: ${pack.periodStem}`);
  lines.push("");

  // Quy ước rút gọn
  lines.push(COMPACT_LEGEND);
  lines.push("");

  // Chart center context
  if (pack.chartCenter) {
    lines.push("═══ KHUNG LÁ SỐ ═══");
    lines.push(
      `Năm sinh ${pack.chartCenter.hoaGiapYear} · ${pack.chartCenter.amDuongGioiTinh}${pack.chartCenter.amDuongNghichLy ? "(nghịch)" : "(thuận)"} · Mệnh ${pack.chartCenter.menhNapAm}(${pack.chartCenter.menhNapAmElement}) · Cục ${pack.chartCenter.cuc} · ${pack.chartCenter.menhCucRelation}`,
    );
    lines.push(`Mệnh chủ: ${pack.chartCenter.menhChu} · Thân chủ: ${pack.chartCenter.thanChu}`);
    lines.push("");
  }

  // Compact map natal
  lines.push(buildCompactStarMap(astrolabe));
  lines.push("");
  lines.push(buildCompactPhiHoaOutMap(astrolabe, period));
  lines.push("");

  // Mệnh giai đoạn
  if (pack.periodMingPalaceName && pack.periodMingBranch) {
    lines.push(`═══ MỆNH GIAI ĐOẠN [${PERIOD_KIND_LABEL[pack.kind]}] ═══`);
    const natalAtSame = pack.shiftedPalaces.find((s) => s.branch === pack.periodMingBranch);
    lines.push(`Mệnh giai đoạn: [${pack.periodMingPalaceName}|${pack.periodMingBranch}]`);
    if (natalAtSame) {
      lines.push(`Vị trí Bản Mệnh tại đây: ${natalAtSame.natalName} → trong giai đoạn khoác vai Mệnh`);
    }
    lines.push("");
  }

  // Cung Thân trong giai đoạn
  if (pack.bodyLink) lines.push(...formatPeriodBody(pack.bodyLink));

  // Palace shifts compact
  const shiftedOnly = pack.shiftedPalaces.filter((s) => s.shifted);
  if (shiftedOnly.length > 0) {
    lines.push("═══ CUNG DỊCH CHUYỂN ═══");
    shiftedOnly.forEach((s) => {
      lines.push(`Chi ${s.branch}: Bản Mệnh ${s.natalName} → giai đoạn ${s.periodName}`);
    });
    lines.push("");
  }

  // Flying mutagens
  if (pack.flyingMutagens.length > 0) {
    lines.push(`═══ 4 HÓA PHI TINH ${PERIOD_KIND_LABEL[pack.kind].toUpperCase()} ═══`);
    pack.flyingMutagens.forEach((m) => {
      const target = m.periodPalaceName ? `[${m.periodPalaceName}|${m.branch}]` : "(không hiện)";
      const natal = m.natalPalaceName && m.natalPalaceName !== m.periodPalaceName
        ? ` [Bản Mệnh: ${m.natalPalaceName}]`
        : "";
      lines.push(`Hóa ${m.key} → ${m.starName} → đáp xuống ${target}${natal}`);
    });
    lines.push("");
  }

  // Citation rules
  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildCitationChecklist([
    `Trích dẫn Mệnh giai đoạn ${pack.periodMingPalaceName ?? "?"}`,
    `Trích dẫn vị trí Bản Mệnh tại đó (cung gì khoác vai Mệnh giai đoạn)`,
    `4/4 mũi tên Hóa phi tinh giai đoạn — kèm vị trí đáp + sao mang Hóa`,
    `Trích dẫn ít nhất 3 cung dịch chuyển quan trọng (Mệnh + 2 cung khác)`,
    `Trích dẫn các sao chính tinh tại các vùng đáp Hóa giai đoạn`,
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push(`Hãy luận giải ${PERIOD_KIND_LABEL[pack.kind].toLowerCase()} theo ĐỊNH DẠNG ĐẦU RA đã quy định.`);
  return lines.join("\n");
}
