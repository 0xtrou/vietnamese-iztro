/**
 * Phase 2 synthesis prompt builders — server-side.
 *
 * Phase 1 KnowledgePack đã có sẵn mô tả từng phần (sao, cung, Hóa, độ sáng).
 * Phase 2 LLM nhiệm vụ: TỔNG HỢP — đọc cả cách cục, nhìn ra tương tác giữa
 * các phần, nêu cách cục đang nổi lên, kết luận hướng phát triển hoặc bài học.
 *
 * KHÔNG lặp lại mô tả riêng lẻ — Phase 1 UI đã hiện ra rồi.
 */

import { buildLaiNhanPack, formatLaiNhan } from "@/lib/interpretation/lai-nhan-pack";
import type { CanXuongReading } from "@/lib/can-xuong-interpretation";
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
} from "./compact-format";
import {
  DOI_SONG_RULES,
  TTL_VOICE,
  layerVoice,
  buildDoiSongFormat,
  buildDoiSongTask,
  buildAnchorGuide,
  buildVanHanBlock,
  buildSaoLeBlock,
  CACH_LINK_HEADING,
  SAO_LE_HEADING,
  palaceHeading,
  DOMAIN_HEADINGS,
  CHART_FRAME_HEADING,
} from "./doi-song-prompt";
import {
  buildBodyPack,
  formatBodyBrief,
  formatBodyForPalace,
  formatBodyFull,
  formatPeriodBody,
} from "@/lib/interpretation/than-pack";
import type { CachCucHit, CachCucMatch } from "./cach-cuc-matcher";
import { dedupPalace } from "@/lib/cach-cuc-dedup";
import { applyDacCachBiPha } from "@/lib/cach-cuc-post";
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
  dac_cach_bi_pha: "đắc cách hạn chế",
  dac_biet: "cách đặc biệt",
  cach: "cách mô tả",
};

/** Cung trọng tâm của khung lá số: Mệnh + cung an Thân. */
function frameFocusBranches(astrolabe: Astrolabe, centerInfo: ChartCenterInfo): string[] {
  const ps = astrolabe.palaces as unknown as { name: string; earthlyBranch: string }[];
  const menh = ps.find((p) => String(p.name) === "Mệnh");
  const than = ps.find((p) => String(p.name) === centerInfo.thanPalaceName);
  return [menh, than].filter(Boolean).map((p) => String(p!.earthlyBranch));
}

/** Sao bắt buộc của các cách đã khớp, theo chi cung (cho khối SAO LẺ). */
function cachStarsAt(matches: CachCucMatch[]): (branch: string) => string[] {
  return (branch) =>
    matches
      .filter((m) => { const b = (m as Partial<CachCucHit>).branch; return !b || b === branch; })
      .flatMap((m) => m.required_stars ?? []);
}

const SIX_SECTIONS = `sáu mục: ${CACH_LINK_HEADING} · ${SAO_LE_HEADING} · chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước`;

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
    `Lá số ${scopeNote} khớp ${matches.length} cách cục dưới đây. Mục 'Liên kết cách cục' PHẢI nêu ĐỦ mọi cách dưới đây theo TÊN, kèm ý nghĩa từ kho dữ liệu, và nối chúng với nhau (trục chính, nâng, nén, phá, đảo chiều) — KHÔNG bịa cách cục ngoài danh sách.`,
  );
  lines.push(
    "Hạng: 'cách kinh điển' là cách có tên truyền thống (Tân Biên, phú); 'phối hợp phụ' là phối hợp mô tả, nhắc ngắn. Loại: 'kỳ cách' (cách đẹp); 'phản vi kỳ cách' (sao hãm hoặc sát tinh gặp điều kiện đổi chiều, đọc như thế được nâng lên, không nói là tốt hẳn); 'phá cách' (cách vốn đẹp bị Tuần, Triệt, sát tinh hoặc Hóa Kỵ làm giảm lực); 'cách mô tả' (trung tính). Dùng đúng thuật ngữ: tọa thủ, án ngữ, hội chiếu, xung chiếu, tam phương tứ chính, miếu vượng đắc hãm.",
  );
  lines.push(
    "Mỗi cách có hai dòng bằng chứng: 'Vì sao thành cách' (dữ kiện cụ thể của lá số này: cung nào, sao nào tọa thủ hay chiếu từ cung nào, độ sáng, Tuần Triệt án ngữ) và 'Lý do xếp loại' (vì sao là kỳ cách, phản vi kỳ cách hay phá cách). Khi nhắc một cách trong luận giải, dùng dữ kiện của lá số này làm CĂN CỨ NGẮN một vế cho một ý đời sống (vd 'Quan Lộc vô chính diệu mà Thiên Không tọa thủ, Triệt Tuần chiếu về nên đắc Tam Không, người này không yên trong chức phận vẽ sẵn'), KHÔNG chép lại cả chuỗi dữ kiện; với phản vi kỳ cách và phá cách nói gọn vì sao đảo chiều (sao hãm gặp Tuần hoặc Triệt trở nên sáng, sao sáng gặp Tuần hoặc Triệt bị che...). Chỉ dùng dữ kiện đã ghi, không thêm sao hay vị trí không có trong danh sách.",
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
    const merged = (cc as Partial<CachCucHit>).merged;
    if (merged?.length) lines.push(`Gồm cả (cùng một ý, đã gộp): ${merged.join("; ")}`);
    if (cc.ly_do_loai) lines.push(`Lý do xếp loại ${typeLabel}: ${cc.ly_do_loai}`);
    lines.push(`Bản chất: ${cc.description}`);
    if (cc.light_side) lines.push(`Thuận: ${cc.light_side}`);
    if (cc.shadow_side) lines.push(`Nghịch: ${cc.shadow_side}`);
    if (cc.outcome_summary) lines.push(`Tổng: ${cc.outcome_summary}`);
    lines.push("");
  });
  return lines.join("\n");
}

/** Mẫu detector tại cung `branch` sau cùng hậu xử lý với UI: đắc cách gặp Tuần/Triệt → đắc cách hạn chế, rồi gộp trùng / cách gốc vào biến thể. */
function specialsAt(astrolabe: Astrolabe, branch: string, matches: CachCucMatch[]) {
  const here = matches.filter((m) => !(m as Partial<CachCucHit>).branch || (m as Partial<CachCucHit>).branch === branch) as unknown as CachCucHit[];
  const t = applyDacCachBiPha(astrolabe, branch, here.map((m) => ({ ...m, evidence: m.evidence ?? [] })), detectSpecialPatterns(astrolabe, branch));
  return dedupPalace(t.rules, t.specials).specials;
}

type ComboCounts = { dac: number; phanvi: number; pha: number; dacpha: number; dacbiet: number; cach: number };

/**
 * Đếm số cách theo 5 loại cho prompt, cùng cách đếm với badge trên giao diện (src/components/cach-cuc/combo.ts):
 * mọi tier, mỗi cách một trạng thái cuối (Đắc cách / Phản vi kỳ cách / Phá cách / Đắc cách hạn chế / Cách).
 */
function comboCounts(astrolabe: Astrolabe, branches: string[], matches: CachCucMatch[]): ComboCounts {
  const c: ComboCounts = { dac: 0, phanvi: 0, pha: 0, dacpha: 0, dacbiet: 0, cach: 0 };
  const add = (t: string | null | undefined) => {
    if (t === "ky_cach") c.dac++;
    else if (t === "phan_vi_ky_cach") c.phanvi++;
    else if (t === "pha_cach") c.pha++;
    else if (t === "dac_cach_bi_pha") c.dacpha++;
    else if (t === "dac_biet") c.dacbiet++;
    else c.cach++;
  };
  const inScope = new Set(branches);
  for (const m of matches) {
    const b = (m as Partial<CachCucHit>).branch;
    if (!b || inScope.has(b)) add(m.cach_type);
  }
  for (const b of branches) for (const sp of specialsAt(astrolabe, b, matches)) add(sp.cachType);
  return c;
}

/**
 * Dòng tổng số cách ở khối cách cục: "Tại cung này: Đắc cách ×N · Phản vi kỳ cách ×M · Phá cách ×P · Đắc cách hạn chế ×Q · Cách ×R".
 * `label` là cụm mở đầu ("Tại cung này", "Tại các cung của khía cạnh", "Toàn lá số").
 */
function buildComboLine(astrolabe: Astrolabe, branches: string[], matches: CachCucMatch[], label: string): string[] {
  const { dac, phanvi, pha, dacpha, dacbiet, cach } = comboCounts(astrolabe, branches, matches);
  const out = [
    "═══ TÓM TẮT CÁCH CỤC (phần 1: số cách theo loại; danh sách từng cách nằm ở các khối bên dưới) ═══",
    `${label}: Đắc cách ×${dac} · Phản vi kỳ cách ×${phanvi} · Phá cách ×${pha} · Đắc cách hạn chế ×${dacpha} · Cách đặc biệt ×${dacbiet} · Cách ×${cach}`,
    "Mỗi cách chỉ có MỘT trạng thái cuối, không đọc trùng: Cách (cách gốc) · Đắc cách · Phản vi kỳ cách (cách gốc đảo chiều thành tốt) · Phá cách (cách gốc bị phá) · Đắc cách hạn chế (đắc cách gặp Tuần/Triệt án ngữ: nền đẹp vẫn còn, ánh sáng bị che bớt nên phần tốt ra chậm hoặc kín hơn; đọc theo chiều tích cực, KHÔNG gọi là phá cách, không nói 'bị phá') · Cách đặc biệt (thế riêng theo trường phái ẩn danh, không phải phân loại cổ thư; KHÔNG gọi là đắc cách hay phá cách, đọc theo mô tả của cách).",
  ];
  out.push(
    dac >= 2 || phanvi >= 2
      ? "Có nhóm Đắc cách hoặc Phản vi kỳ cách từ ×2 trở lên (combo): nói ngắn rằng nhiều cách cùng chiều chồng lên nhau, nêu 1 đến 2 cách làm căn cứ rồi chuyển sang ý đời sống; không đọc lại cả danh sách. Con số đã đếm sẵn (mỗi cách một lần theo trạng thái cuối), dùng nguyên, không tự đếm lại; 'Đắc cách' là loại kỳ cách trong danh sách."
      : "Không có nhóm Đắc cách / Phản vi kỳ cách từ ×2: không cần nêu con số, chỉ nhắc cách theo tên khi cần.",
  );
  out.push("");
  return out;
}

/**
 * Mẫu cách kinh điển do detector tính từ lá số (hãm gặp Tuần Triệt, ứng hợp tuổi, Tử Phủ Vũ Tướng, Tuần Triệt tại Tật Ách…)
 * — kèm dữ kiện cụ thể và lý do xếp loại. Bỏ: đắc Tam Không (đã có khối riêng) và mẫu trùng tên với một cách đã khớp ở kho.
 */
function buildSpecialPatternBlock(astrolabe: Astrolabe, branches: string[], matches: CachCucMatch[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of branches) {
    for (const sp of specialsAt(astrolabe, b, matches)) {
      if ((sp.tier ?? "kinh_dien") !== "kinh_dien" || sp.id.startsWith("tam-khong")) continue;
      if (matches.some((m) => (m.vi_label ?? "").startsWith(sp.name))) continue;
      const key = `${sp.id}|${sp.evidence}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (out.length === 0) {
        out.push("═══ CÁCH TÍNH TỪ LÁ SỐ (detector — kinh điển) ═══");
        out.push("Mỗi cách có 'Vì sao thành cách' (dữ kiện lá số này) và 'Lý do xếp loại'; khi nhắc cách thì dùng dữ kiện ấy làm căn cứ ngắn một vế cho ý đời sống, không chép lại.");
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
  "   • shadow / light → nghịch / thuận",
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
  "4. Tiêu đề PHẢI tiếng Việt (vd: '## Liên kết cách cục', '## Sao lẻ', '## Cách làm nghề', '## Khi thuận', '## Khi nghịch', '## Xu hướng phía trước').",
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
  "   - Tiếng Việt hiện đại ~70% — tả việc làm, cách cư xử, chuyện đời thường. Câu rõ ràng, dễ đọc.",
  "   - Modern hoá từ vựng:",
  "     • 'tinh diệu' → 'sao' / 'các sao' (cụ thể: chính tinh / phụ tinh / sát tinh)",
  "     • 'tạp diệu' → 'sao tạp' / 'sao lẻ'",
  "     • 'chính diệu' → 'chính tinh' (đã rõ + ngắn)",
  "     • 'thất thời' → 'ở vị tối' / 'không đắc thời'",
  "     • 'phận Mệnh' → 'Mệnh'",
  "     • 'cốt cách' → 'khí chất' / 'con người'",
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
  "3. KHÔNG PHÁN SỰ KIỆN: cấm 'sẽ giàu/ốm/cưới năm X', 'chắc chắn', 'tất yếu', 'sẽ thành công', 'sẽ đổ vỡ', tuổi thọ, chết, bệnh nặng, định mệnh. ĐƯỢC nói XU HƯỚNG phía trước theo nhân quả và nhiều nhánh ('nếu cứ … thì dễ …; nếu … thì …'), với mức 'dễ / có xu hướng / có khả năng cao' và mốc vận hạn lấy từ khối VẬN HẠN.",
  "",
  "4. KHÔNG NHÃN GIÁ TRỊ THẦY BÓI: cấm 'tốt/xấu/may/xui/hung dữ/phú quý/bần tiện'. Cát/hung/phát/khảo/thuận/nghịch CHỈ trong Truyền thống như mô tả khí. Tâm lý + Tâm linh: KHÔNG dùng cát/hung.",
  "",
  "5. KHÔNG KẾT BẰNG CÂU HỎI MỞ. Luận giải dừng lại bằng quan sát trần thuật / chiêm nghiệm cô đọng.",
  "   Ví dụ kết đúng:",
  "   • Truyền thống: 'Mệnh hoàn toàn dựa vào hai chính tinh gốc, không có khí phù trợ trực tiếp từ Tứ Hóa năm sinh.'",
  "   • Tâm lý: 'Người này được tin nhờ làm việc đều và giữ quan hệ lâu năm, không nhờ gây ấn tượng nhanh trước đám đông; tiếng tăm đến chậm nhưng giữ được lâu.'",
  "   • Tâm linh: 'Việc tốt làm âm thầm, không cần ai biết, vẫn tích được phúc đức và giữ được lòng tin của người quanh mình.'",
  "   Cấm kết bằng ẩn dụ tối nghĩa ('như ráng chiều có người đứng quanh làm sáng'): câu kết nói thẳng sao nào làm gì, hệ quả đời thường là gì.",
  "",
  "5b. KHÔNG DÙNG ẨN DỤ THƠ THAY CHO Ý (ráng chiều, ngọn đèn, dòng sông, hạt mầm, cơn gió, người đứng quanh làm sáng…): mỗi câu nói thẳng bằng ngôn ngữ Tử Vi kèm hệ quả đời thường cụ thể. Ẩn dụ chỉ giữ khi thật ngắn và có câu giải nghĩa rõ ngay sau. Câu kết là một quan sát nói thẳng, có hệ quả đời thường cụ thể.",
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
  "9. KHÔNG KHẲNG ĐỊNH BẢN CHẤT LINH HỒN ở Tâm linh: cấm 'bạn LÀ Linh hồn già', 'linh hồn đã chọn', 'kiếp trước'. Dùng 'cách cục này có thể đọc như bài học của đời này...', 'dấu hiệu này gợi mở rằng...'.",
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

const LESSON_FRAME_TEXT = [
  "",
  "TRIẾT LÝ KHUNG — BÀI HỌC NGHIỆP + THỨC TỈNH:",
  "Người đọc đang xem lá số như bản đồ bài học nghiệp duyên có thể quan sát trong đời sống này.",
  "- Cách cục cung này = một bài học cụ thể đang chạy.",
  "- Mục tiêu: thấy → chấp nhận → chuyển hóa.",
  "- Khó khăn = khảo nghiệm; thuận lợi = nguồn lực vượt bài học.",
  "- Ngôn ngữ: 'Bài học ở đây là...', 'Khi học được... / Khi chưa học...', 'Chỗ cần tu sửa...'.",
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
  "   - Tiếng Việt hiện đại cho: tả việc làm, cách cư xử, hiện tượng, kết luận. Câu rõ ràng, dễ đọc.",
  "   - Nhịp cổ điển nhẹ nhàng: 1-2 câu có nhịp song hành mỗi đoạn là đủ — không bắt buộc câu nào cũng đối nhịp.",
  "   - Tránh hoặc thay các từ quá cổ bằng cách diễn đạt hiện đại:",
  "     • 'tinh diệu' → 'sao' / 'các sao'",
  "     • 'chính diệu' → 'chính tinh'",
  "     • 'phụ diệu' → 'phụ tinh'",
  "     • 'tạp diệu' → 'sao tạp' / 'sao lẻ'",
  "     • 'thất thời' → 'ở vị tối' / 'không đắc thời'",
  "     • 'phận Mệnh' → 'Mệnh'",
  "     • 'cốt cách' → 'khí chất' / 'con người'",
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
  "   • Theo Tân Biên: sao sáng gặp Tuần/Triệt bị che bớt sức, sao hãm gặp Tuần/Triệt trở nên sáng hơn; Mệnh vô chính diệu rất cần Tuần, Triệt. Đắc Tam Không (Tuần, Triệt, Thiên Không; Địa Không không tính) thì KHÔNG mượn chính tinh xung chiếu an vào, đọc cung bằng chính nó; Tân Biên thì chính tinh xung chiếu được mượn an vào như chính tinh tọa thủ ở mọi cung vô chính diệu. Khi dữ liệu có khối CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG thì theo khối đó (cách chính trước, phần bổ sung theo Tân Biên sau). Cổ thư nói cách phát theo giai đoạn, bạo phát bạo tàn: chỉ dẫn như lời cổ thư và xu hướng, không tiên đoán.",
  "   • Triệt mạnh từ lúc sinh đến khoảng 30 tuổi rồi kém dần; Tuần ảnh hưởng suốt đời.",
  "",
  "6. SÁCH PHÚ — KHÔNG tự bịa câu phú hay tên sách:",
  "   - 'Phú rằng …' chỉ khi câu đó có trong dữ liệu; còn lại nói 'cổ thư luận …' khi là luận điểm phổ biến thật của Tân Biên về cách đang có",
  "   - Cổ thư quả quyết ('tất được hưởng giàu sang') thì chuyển thành xu hướng: 'cổ thư luận cách này …; đọc theo nhân quả thì …'",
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
    "TẦNG ĐỌC: TÂM LÝ — quan sát hành vi neo vào sao Tử Vi. Mỗi đoạn neo vào thuật ngữ Tử Vi TRƯỚC, rồi mới mở ra mô tả hành vi. Vô thức, phản ứng theo thói quen, lúc nghịch / lúc thuận. KHÔNG dùng cát/hung. KHÔNG dùng nhãn chẩn đoán lâm sàng. Dùng câu rào: 'thường biểu lộ thành...', 'có khuynh hướng...', 'trong những giai đoạn dài...'.",
  tamlinh:
    "TẦNG ĐỌC: TÂM LINH — tâm linh Việt quen thuộc, gần Tử Vi: nhân quả, nghiệp duyên, phúc đức, tu tâm, gieo trồng, buông bỏ, trả nợ nghĩa tình, duyên lành, bài học của đời này. Tĩnh, gần gũi, không thê lương. Mỗi đoạn một ý cụ thể gắn việc đời thường, câu ngắn. KHÔNG dùng chữ trừu tượng (tín hiệu, tần số, cộng hưởng, màn hình, người chứng kiến). KHÔNG khẳng định các mệnh đề tâm linh như sự thật; dùng 'có thể đọc như …'. KHÔNG thuyết giáo ('bạn cần buông bỏ').",
};

export function buildPalaceSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  labels: FrameLayerLabels,
  palaceName?: string,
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
    DOI_SONG_RULES,
    TTL_VOICE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    layerVoice(layer),
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push(
    "",
    buildDoiSongTask("LUẬN GIẢI MỘT CUNG THEO ĐỜI SỐNG", "900-1400 từ", [
      "Cung đang luận được nêu trong dữ liệu. Nói về đời sống của chủ đề cung ấy (công việc, tiền bạc, gắn bó, gia đình… tùy cung), không nói về cấu trúc dữ liệu.",
    ]),
    "",
  );
  lines.push(
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: palaceName ? palaceHeading(palaceName) : "[Tiêu đề theo chủ đề cung, vd Quan Lộc: 'Cách làm nghề'; Tài Bạch: 'Cách kiếm và giữ tiền'; Phu Thê: 'Cách gắn bó']",
      firstHint: "cách người này sống chủ đề của cung: thế sao tại cung làm căn cứ một vế, rồi nói thành việc đời thường",
    }),
  );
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
  if (pack.laiNhan) lines.push(...formatLaiNhan(pack.laiNhan, true));

  // Cách cục matched từ kho dữ liệu — chèn TRƯỚC citation rules để
  // LLM thấy sớm và refer theo tên trong luận giải.
  lines.push(...buildComboLine(astrolabe, [pack.branch], cachCucMatches, "Tại cung này"));
  lines.push(buildCachCucBlock(cachCucMatches, `tại cung ${pack.palaceName}`));
  lines.push(...buildTamKhongBlock(astrolabe, [pack.branch]));
  lines.push(...buildSpecialPatternBlock(astrolabe, [pack.branch], cachCucMatches));
  lines.push(...buildSaoLeBlock(astrolabe, [pack.branch], cachStarsAt(cachCucMatches), { withTamPhuong: true }));

  // Vận hạn — mốc thời gian cho mục Xu hướng phía trước
  lines.push(...buildVanHanBlock(astrolabe, [pack.natalPalaceName, pack.palaceName], period));

  // Chip dẫn + điểm neo (không còn bảng kiểm bắt buộc)
  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildAnchorGuide([
    `chính tinh trong cung ${pack.palaceName} và thế tọa thủ`,
    "cung xung chiếu và hai cung tam hợp (hội chiếu)",
    `phi hóa xuất từ ${pack.palaceName} (${pack.phiHoaOut.length} mũi) và phi hóa nhập vào cung (${pack.phiHoaIn.length} dòng) — chọn mũi nào làm căn cứ rõ nhất`,
    "Triệt, Tuần nếu án ngữ cung hoặc tam phương",
    ...(pack.trangSinh ? [`sao Tràng Sinh tại cung (${pack.trangSinh.stage}), bộ tam hợp ${pack.trangSinh.triadLabel}`] : []),
    ...(pack.than ? [`cung này chứa Thân (${pack.than.thanCuMenh ? "Thân cư Mệnh" : `Thân cư ${pack.than.palaceName}`})`] : []),
    cachCucMatches.length > 0
      ? `TẤT CẢ ${cachCucMatches.length} cách cục đã khớp và mọi mẫu cách kinh điển ở trên, liên kết trong mục '${CACH_LINK_HEADING}' (không bịa thêm)`
      : "không có cách cục có tên khớp — KHÔNG bịa cách cục",
    `mọi sao trong khối SAO LẺ, đọc trong mục '${SAO_LE_HEADING}'`,
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push(`Hãy luận giải theo ĐỊNH DẠNG ĐẦU RA đã quy định (${SIX_SECTIONS}).`);

  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// Overview synthesis — gộp 3-7 cung của 1 domain thành luận giải chung khía cạnh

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
    "   - Nếu Thân cư Mệnh: nói rõ 'Thân cư Mệnh — Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc', đọc một lớp dày thay vì hai lớp tách.",
    "   - KHÔNG nói Thân là số phận hay tuổi thọ; KHÔNG tiên đoán giai đoạn đời cụ thể.",
  ],
  "menh-tai-quan": [
    "NHIỆM VỤ RIÊNG CỦA BÀI NÀY — MỆNH – TÀI – QUAN:",
    "Bài này đọc nhóm cung Mệnh, Tài Bạch, Quan Lộc (tam hợp bản thể); Thiên Di xung chiếu Mệnh chỉ là bối cảnh tam phương tứ chính. Đọc theo thứ tự:",
    "   - Tam hợp bản thể: ba cung này đứng cạnh nhau tạo chủ đề gì (khí chất gốc đi vào chuyện kiếm sống, giữ của, vai trò làm việc).",
    "   - Tương tác sao giữa 3 cung: cụm sao nào hỗ trợ, cụm nào giằng co; cung nào là điểm tỏa, cung nào là điểm nén.",
    "   - Phi hóa qua lại giữa 3 cung (khối PHI HÓA NỘI BỘ): dòng nào bồi đắp, dòng nào nén.",
    "   - Bộ Tràng Sinh của nhóm Mệnh–Tài–Quan (khối VÒNG TRÀNG SINH nêu bộ nào ở nhóm cung này) như thế lên xuống (khởi, thịnh, thu, ẩn) của vùng này.",
    "   - Cách cục khớp ở 3 cung (khối CÁCH CỤC): chỉ nêu theo tên khi có trong danh sách.",
    "   - KHÔNG tiên đoán giàu nghèo, thăng tiến hay sự kiện nghề nghiệp cụ thể.",
  ],
  "menh-tat-than": [
    "NHIỆM VỤ RIÊNG CỦA BÀI NÀY — MỆNH – TẬT ÁCH – THÂN:",
    "Bài này đọc thể chất – tinh thần – sức bền TRONG SINH HOẠT THƯỜNG NGÀY, qua Mệnh, Tật Ách và cung chứa Thân. Đọc theo thứ tự:",
    "   - Mệnh là gốc khí chất; Tật Ách là nơi cơ thể và tâm lý mang áp lực, cách thân tâm phản ứng; Thân là nơi sức sống dồn về khi trưởng thành.",
    "   - Tương tác sao và phi hóa giữa các cung này: chỗ nào sức đều, chỗ nào dễ căng, nơi nào cần nghỉ.",
    "   - Nếu Thân cư Mệnh: bài chỉ gồm Mệnh + Tật Ách — nói rõ 'Thân cư Mệnh nên bài này chỉ đọc Mệnh và Tật Ách', không thêm cung Thân riêng.",
    "   - TUYỆT ĐỐI KHÔNG chẩn đoán bệnh, KHÔNG gọi tên bệnh hay cơ quan sẽ hỏng, KHÔNG nói về tuổi thọ, KHÔNG đưa lời khuyên y tế. Chỉ tả như chuyện sinh hoạt: lúc nào sức bền đầy, lúc nào cần giữ sức.",
    "   - Có thể nhắc nhẹ rằng nếu có lo lắng về sức khỏe thì người đọc nên hỏi bác sĩ; lá số không thay thế y khoa.",
  ],
};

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
    DOI_SONG_RULES,
    TTL_VOICE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    layerVoice(layer),
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", buildDoiSongTask("LUẬN GIẢI CHUNG MỘT KHÍA CẠNH THEO ĐỜI SỐNG", "900-1400 từ", [
    "Dữ liệu gồm 3-7 cung của khía cạnh. Nhìn các cung đan vào nhau thành MỘT chủ đề xuyên suốt (cung nào là điểm tỏa, cung nào là điểm nén), không liệt kê từng cung như báo cáo.",
  ]), "");
  const extra = DOMAIN_EXTRA_TASK[domain];
  if (extra) lines.push(...extra, "");
  else lines.push(OVERVIEW_BODY_READING_NOTE, "");
  lines.push(
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: DOMAIN_HEADINGS[domain],
      firstHint: "chủ đề xuyên các cung của khía cạnh, nói thành cách người này sống; thế sao và cung làm căn cứ một vế",
    }),
  );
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
  if (pack.laiNhan) lines.push(...formatLaiNhan(pack.laiNhan, false));
  if (pack.domain === "menh-tat-than") {
    lines.push(
      "═══ PHẠM VI BÀI ═══",
      pack.bodyPack?.thanCuMenh
        ? "Thân cư Mệnh — bài này CHỈ đọc Mệnh + Tật Ách (không có cung Thân riêng); nói rõ điều này trong bài."
        : "Bài đọc Mệnh + Tật Ách + cung chứa Thân. Tả như chuyện sinh hoạt thường ngày; KHÔNG chẩn đoán bệnh, KHÔNG nói tuổi thọ.",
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

  // Phần 1: tóm tắt số cách theo loại; phần 2: cách cục matched từ kho dữ liệu — multi-cung trong khía cạnh.
  lines.push(...buildComboLine(astrolabe, pack.palaces.map((p) => p.branch), cachCucMatches, "Tại các cung của khía cạnh"));
  lines.push(
    buildCachCucBlock(
      cachCucMatches,
      `qua ${pack.palaces.length} cung của khía cạnh ${DOMAIN_LABELS[pack.domain]}`,
    ),
  );
  lines.push(...buildTamKhongBlock(astrolabe, pack.palaces.map((p) => p.branch)));
  lines.push(...buildSpecialPatternBlock(astrolabe, pack.palaces.map((p) => p.branch), cachCucMatches));
  lines.push(...buildSaoLeBlock(astrolabe, pack.palaces.map((p) => p.branch), cachStarsAt(cachCucMatches)));

  lines.push(...buildVanHanBlock(astrolabe, pack.palaces.flatMap((p) => [p.natalPalaceName, p.palaceName]), period));

  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildAnchorGuide([
    `chính tinh và thế tọa thủ tại ${pack.palaces.length} cung của khía cạnh`,
    "Tứ Sát, Tứ Cát, Lộc Tồn nếu có trong các cung này",
    `phi hóa nội bộ (${pack.internalFlows.length} mũi tên) và phi hóa xuất từ các cung — chọn vài mũi làm căn cứ rõ nhất`,
    "Triệt, Tuần ở các cung của khía cạnh hoặc cung đối, tam hợp của chúng",
    ...(pack.bodyPack
      ? [pack.bodyPack.thanCuMenh ? "Thân cư Mệnh (Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc)" : `Thân cư ${pack.bodyPack.palaceName} và sao tại cung Thân`]
      : []),
    cachCucMatches.length > 0
      ? `TẤT CẢ ${cachCucMatches.length} cách cục đã khớp và mọi mẫu cách kinh điển ở trên, liên kết trong mục '${CACH_LINK_HEADING}' (không bịa thêm)`
      : "không có cách cục có tên khớp — KHÔNG bịa cách cục",
    `mọi sao trong khối SAO LẺ, đọc trong mục '${SAO_LE_HEADING}'`,
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push(`Hãy luận giải khía cạnh theo ĐỊNH DẠNG ĐẦU RA đã quy định (${SIX_SECTIONS}).`);

  return lines.join("\n");
}


// ───────────────────────────────────────────────────────────────────────────
// Chart-frame synthesis — luận giải Khung lá số
// (Năm sinh / Âm Dương / Mệnh nạp âm / Cục / Mệnh-Cục relation / Thân / Mệnh chủ / Thân chủ)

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
    DOI_SONG_RULES,
    TTL_VOICE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    layerVoice(layer),
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", buildDoiSongTask("LUẬN GIẢI KHUNG LÁ SỐ THEO ĐỜI SỐNG", "800-1200 từ", [
    "Khung lá số gồm năm sinh, âm dương giới tính, Mệnh nạp âm, Cục, quan hệ Mệnh – Cục, Thân vị, Mệnh chủ, Thân chủ. Đừng giảng từng yếu tố (giao diện đã hiện). Nói nền của bản mệnh thành cách người này lập thân, cách làm và lối sống: Mệnh nạp âm gặp Cục sinh hay khắc ra sao, Thân cư Mệnh hay cư cung khác thì tiền vận và hậu vận cùng một gốc hay tách hai cung, Mệnh chủ và Thân chủ định khí gốc nào. Nếu có khối LAI NHÂN CUNG và CÂN XƯƠNG thì mỗi khối góp 1-2 câu làm nền, không thay cho sao và cách cục.",
  ]), "");
  lines.push(
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: CHART_FRAME_HEADING,
      firstHint: "nền của bản mệnh nói thành cách lập thân, cách làm, lối sống; Mệnh nạp âm, Cục, Thân vị làm căn cứ một vế",
      thuanHint: "nền này khi gặp đúng môi trường thì ra sao (Mệnh Cục tương sinh, Thân đồng vùng với Mệnh, chính tinh sáng…)",
      nghichHint: "nền này lúc lệch thì vấp ở đâu trong đời thường (Cục khắc Mệnh, Thân và Mệnh tách vùng…), nói như xu hướng tùy môi trường",
    }),
  );
  return lines.join("\n");
}

const BRANCH_ORDER_ALL = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Cân xương → prompt: tham chiếu dân gian; lời thơ cổ có câu phán giàu nghèo / thọ yểu nên phải rào. */
function formatCanXuong({ result, poem, interpretation: i }: CanXuongReading): string[] {
  return [
    "═══ CÂN XƯƠNG (THAM CHIẾU DÂN GIAN) ═══",
    "(Lớp tham chiếu phụ, không thuộc lá số. Dùng tối đa 1-2 câu, gọi tên 'Cân xương' và số cân lượng, KHÔNG gắn chip. Bài ca là lời cổ: chỉ lấy tâm thế, KHÔNG nhắc lại hay diễn ý các câu phán về giàu nghèo, thọ yểu, hôn nhân, con cái, sang hèn. KHÔNG so nặng nhẹ với người khác. Trái với lá số thì theo lá số.)",
    `Tổng cân lượng: ${result.totalWeight} (${result.parts.map((p) => `${p.value} ${p.weight}`).join(" · ")})`,
    ...(poem ? [`Bài ca ${poem.gender === "female" ? "nữ" : "nam"} (nghĩa): ${poem.lines_vi.join(" / ")}`] : []),
    ...(i ? [`Quan sát: ${i.observation_text}`, `Thuận: ${i.light_side}`, `Nghịch: ${i.shadow_side}`] : []),
    "",
  ];
}

export function buildChartFrameSynthesisUserPrompt(
  centerInfo: ChartCenterInfo,
  astrolabe: Astrolabe,
  period: PeriodInfo,
  index: KnowledgeIndex | null = null,
  cachCucMatches: CachCucMatch[] = [],
  canXuong: CanXuongReading | null = null,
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
    `Thân: ${centerInfo.thanCuMenh ? "cư Mệnh (Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc)" : `cư cung ${centerInfo.thanPalaceName ?? "?"} (chi ${centerInfo.bodyBranch}) — gốc khí chất (Mệnh) và nơi dồn sức về hậu vận (Thân) tách hai cung`}`,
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

  const laiNhan = buildLaiNhanPack(astrolabe, index);
  if (laiNhan) lines.push(...formatLaiNhan(laiNhan, true));
  if (canXuong) lines.push(...formatCanXuong(canXuong));

  lines.push(...buildComboLine(astrolabe, BRANCH_ORDER_ALL, cachCucMatches, "Toàn lá số"));
  lines.push(...buildTamKhongBlock(astrolabe, BRANCH_ORDER_ALL));
  lines.push(...buildSpecialPatternBlock(astrolabe, BRANCH_ORDER_ALL, []));
  lines.push(...buildSaoLeBlock(astrolabe, frameFocusBranches(astrolabe, centerInfo), cachStarsAt(cachCucMatches)));

  lines.push(...buildVanHanBlock(astrolabe, ["Mệnh"], period));

  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildAnchorGuide([
    "Mệnh nạp âm, Cục và quan hệ Mệnh – Cục",
    `Mệnh chủ ${centerInfo.menhChu} và Thân chủ ${centerInfo.thanChu} (vị trí trong lá số nếu xuất hiện)`,
    `vị trí Thân ${centerInfo.thanCuMenh ? "(cư Mệnh)" : `(cư ${centerInfo.thanPalaceName})`}`,
    ...(laiNhan ? [`Lai Nhân cung ở ${laiNhan.name}`] : []),
    ...(canXuong ? [`Cân xương ${canXuong.result.totalWeight} (đúng một chỗ trong bài, 1-2 câu)`] : []),
    "Triệt, Tuần ở Mệnh hoặc cung tam hợp Mệnh nếu có",
    `mọi cách cục trong khối tóm tắt và mẫu cách ở trên, liên kết trong mục '${CACH_LINK_HEADING}'`,
    `sao lẻ ở Mệnh và cung an Thân (khối SAO LẺ), đọc trong mục '${SAO_LE_HEADING}'`,
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push(`Hãy luận giải khung lá số theo ĐỊNH DẠNG ĐẦU RA đã quy định (${SIX_SECTIONS}).`);
  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// Period synthesis — luận giải đại hạn / lưu niên / tiểu hạn

import type { PeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { TONE_LABEL } from "@/lib/interpretation/period-layers";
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
    DOI_SONG_RULES,
    TTL_VOICE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    layerVoice(layer),
  ];
  if (isClassical) lines.push(TRUYENTHONG_CLASSICAL_STYLE);
  lines.push("", buildDoiSongTask(`LUẬN GIẢI ${PERIOD_KIND_LABEL[kind].toUpperCase()} THEO ĐỜI SỐNG`, "800-1200 từ", [
    `Dữ liệu là cấu trúc giai đoạn ${PERIOD_KIND_LABEL[kind]}: vị trí 12 cung dịch chuyển, 4 Hóa phi tinh giai đoạn, Mệnh giai đoạn, sao lưu và chỗ các lớp vận gặp nhau (nếu có). Nói giai đoạn này chủ đề đời sống nào nổi lên (nghề, tiền, nhà, gắn bó, sức bền…), vùng nào được Hóa phi tinh gọi tên, và bản mệnh gốc khoác vai gì trong giai đoạn. ${kind === "decadal" ? "Đại hạn 10 năm: lớp học chậm, chiều dày." : kind === "yearly" ? "Lưu niên 1 năm: chiều xao động ngắn hạn, nói thành chủ đề nổi lên, KHÔNG phán sự kiện." : kind === "ageYearly" ? "Tiểu hạn theo tuổi: nhanh và nông hơn Lưu niên, nói thành chủ đề nổi lên, KHÔNG phán sự kiện." : "Bản Mệnh: nền gốc cả đời."}`,
    "Với luận vận hạn, mục 'Xu hướng phía trước' nối giai đoạn đang xem với Đại hạn kế tiếp trong khối VẬN HẠN (chủ đề nào có xu hướng nổi tiếp, nói theo xu hướng và nhiều nhánh).",
  ]), "");
  lines.push(
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: `Chủ đề nổi lên trong ${PERIOD_KIND_LABEL[kind]}`,
      firstHint: "Mệnh giai đoạn dời về cung nào và vùng đời sống nào nổi lên; Hóa phi tinh làm căn cứ một vế",
      thuanHint: "giai đoạn này thuận ở đâu (Hóa Lộc / Quyền / Khoa của giai đoạn đáp vào cung nào, vùng nào được nâng, các dòng Nâng trong khối CÁC LỚP VẬN GẶP NHAU)",
      nghichHint: "giai đoạn này nghịch ở đâu (Hóa Kỵ đáp ở đâu, cung nào bị nén, các dòng Nén và Hai chiều trong khối CÁC LỚP VẬN GẶP NHAU), nói như xu hướng",
      trendHint: "nhân quả của giai đoạn với ít nhất 2 nhánh, điểm làm nghiêng, và mốc Đại hạn kế tiếp trong khối VẬN HẠN",
    }),
  );
  return lines.join("\n");
}

function buildPeriodLayersBlock({ layers, refYear, shiftedPalaces }: PeriodKnowledgePack): string[] {
  const at = (x: { palace: string; branch: string }) => {
    const now = shiftedPalaces.find((s) => s.branch === x.branch)?.periodName;
    return `[${x.palace}|${x.branch}]${now && now !== x.palace ? ` (trong vận này là cung ${now})` : ""}`;
  };
  const lines: string[] = [];
  if (layers.luuSao.length) {
    lines.push(`═══ SAO LƯU NĂM ${refYear} ═══`);
    lines.push("Chín sao đi động theo năm (Tân Biên), tính chất như sao cố định cùng tên nhưng chỉ có sức trong năm. Tên cung là tên gốc của Bản Mệnh.");
    for (const s of layers.luuSao) lines.push(`Lưu ${s.name} tại ${at(s)}`);
    lines.push("Lưu Thái Tuế ở cung nào thì việc của cung đó được nhắc nhiều nhất trong năm. Lưu Thiên Mã ở cung nào thì có đi lại, đổi thay liên quan cung đó.");
    lines.push("Chip dẫn sao lưu: [Cung×Lưu Tên Sao], không ghi độ sáng. KHÔNG nhắc sao lưu nào ngoài chín sao này.", "");
  }
  lines.push("═══ CÁC LỚP VẬN GẶP NHAU ═══");
  if (layers.meetings.length) {
    lines.push("Chỗ vận đang xem chạm vào Hóa hoặc sao đã có sẵn trên lá số. Nâng / Nén là chiều nghiêng, không phải tốt / xấu; đọc như xu hướng.");
    for (const m of layers.meetings) lines.push(`- (${TONE_LABEL[m.tone]}) ${at(m)}: ${m.title}. ${m.detail}`);
  } else {
    lines.push("Không có chỗ nào gặp nhau. KHÔNG tự suy ra Kỵ chồng Kỵ, Lộc chồng Lộc.");
  }
  lines.push("");
  return lines;
}

export function buildPeriodSynthesisUserPrompt(
  pack: PeriodKnowledgePack,
  astrolabe: Astrolabe,
  period: PeriodInfo,
  /** Cách đã khớp tại cung Mệnh giai đoạn (chi periodMingBranch). */
  cachCucMatches: CachCucMatch[] = [],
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

  lines.push(...buildPeriodLayersBlock(pack));

  // Cách cục + sao lẻ tại cung Mệnh giai đoạn (cách của lá số gốc ở chi ấy)
  if (pack.periodMingBranch) {
    const mb = pack.periodMingBranch;
    lines.push(...buildComboLine(astrolabe, [mb], cachCucMatches, `Tại cung Mệnh giai đoạn (${mb})`));
    lines.push(buildCachCucBlock(cachCucMatches, `tại cung Mệnh giai đoạn (chi ${mb})`));
    lines.push(...buildTamKhongBlock(astrolabe, [mb]));
    lines.push(...buildSpecialPatternBlock(astrolabe, [mb], cachCucMatches));
    lines.push(...buildSaoLeBlock(astrolabe, [mb], cachStarsAt(cachCucMatches), { withTamPhuong: true }));
  }

  lines.push(...buildVanHanBlock(astrolabe, [pack.periodMingPalaceName ?? "Mệnh"], period));

  lines.push(CITATION_RULES);
  lines.push("");
  lines.push(buildAnchorGuide([
    `Mệnh giai đoạn ${pack.periodMingPalaceName ?? "?"} và cung Bản Mệnh khoác vai đó`,
    "4 Hóa phi tinh giai đoạn: chọn Hóa nổi nhất làm căn cứ (đáp xuống đâu, sao nào mang)",
    "vài cung dịch chuyển quan trọng và chính tinh tại các vùng đáp Hóa",
    `mọi cách cục tại cung Mệnh giai đoạn, liên kết trong mục '${CACH_LINK_HEADING}'`,
    `sao lẻ tại cung Mệnh giai đoạn (khối SAO LẺ), đọc trong mục '${SAO_LE_HEADING}'`,
    "mọi dòng trong khối CÁC LỚP VẬN GẶP NHAU: đây là chỗ nặng ký nhất của vận, nêu đủ và nói rõ lớp nào gặp lớp nào",
    ...(pack.layers.luuSao.length ? [`Lưu Thái Tuế và các sao lưu trong khối SAO LƯU, đọc trong mục '${SAO_LE_HEADING}'`] : []),
  ]));
  lines.push("");
  lines.push(ANTI_FABRICATION);
  lines.push("");
  lines.push("---");
  lines.push(`Hãy luận giải ${PERIOD_KIND_LABEL[pack.kind].toLowerCase()} theo ĐỊNH DẠNG ĐẦU RA đã quy định (${SIX_SECTIONS}).`);
  return lines.join("\n");
}
