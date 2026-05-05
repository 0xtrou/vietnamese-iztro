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
  "1. TOÀN BỘ output PHẢI là tiếng Việt.",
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
  "   Quy tắc tự kiểm: trước khi xuống dòng, đọc lại câu vừa viết. Nếu thấy 1 từ tiếng Anh nào (kể cả trong ngoặc đơn) → viết lại bằng tiếng Việt.",
  "3. Thuật ngữ Tử Vi GIỮ NGUYÊN: Mệnh, Phúc Đức, Phụ Mẫu, Thiên Di, Tật Ách, Tử Tức, Tài Bạch, Quan Lộc, Phu Thê, Huynh Đệ, Nô Bộc, Điền Trạch, Tử Vi, Thiên Phủ, Liêm Trinh, Vũ Khúc, Thái Dương, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương, Thất Sát, Phá Quân, Thiên Cơ, Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, Hỏa Tinh, Linh Tinh, Đà La, Kình Dương, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ, Triệt, Tuần, miếu, vượng, đắc, lợi, bình, hãm, hạn, tam phương tứ chính, nhị hợp, lục xung, lục hại, cách cục, v.v.",
  "4. Heading PHẢI tiếng Việt (vd: '## Cốt lõi cách cục', '## Tương tác giữa các phần').",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

const SYNTHESIS_TASK = [
  "",
  "NHIỆM VỤ — PHÂN TÍCH CÁCH CỤC (TỔNG HỢP):",
  "Đầu vào dưới đây đã được rút ra từ kho dữ liệu Tử Vi: từng sao, từng phi hóa, từng cung",
  "đều có sẵn mô tả riêng. UI đã hiện ra phần đó cho người đọc. NHIỆM VỤ của bạn KHÔNG phải",
  "lặp lại mô tả riêng lẻ, mà là TỔNG HỢP — nhìn cách cục như một bức tranh động đang chạy:",
  "",
  "1. Đặt trọng tâm vào các TƯƠNG TÁC giữa các phần:",
  "   - Cụm sao trong cung này tương tác với nhau ra sao? Có cộng hưởng hay đối lập?",
  "   - Phi hóa xuất + nhập tạo ra dòng chảy gì cho đời sống cung này?",
  "   - Tam phương tứ chính bồi đắp hay xung khắc với cung này?",
  "   - Chi đang đặt cung tại môi trường nào? Cung có ăn khớp với chi không?",
  "",
  "2. Nêu CÁCH CỤC đang nổi lên — không cần dùng tên cách cục cổ điển nếu không tự tin,",
  "   chỉ cần gọi tên hiện tượng động học: 'Cách cục này có chiều X tỏa ra Y vùng đời sống...'",
  "",
  "3. Tránh tuyệt đối:",
  "   - Lặp lại mô tả từng sao/từng Hóa từ kho dữ liệu (UI đã có).",
  "   - Liệt kê khô khan ('sao A có nghĩa là...; sao B có nghĩa là...').",
  "   - Tiên đoán ('năm X sẽ...').",
  "   - Nhãn cát/hung/may/rủi.",
  "",
  "4. Ngôn ngữ động:",
  "   - 'Cách cục này...', 'Khi cụm sao A gặp dòng B, biểu hiện thường là...'",
  "   - 'Tương tác giữa cung này và xung chiếu cho ra cảm thức...'",
  "   - 'Đặt vào môi trường chi này, năng lượng cốt lõi nén lại / nở ra theo chiều...'",
  "",
  "ĐỘ DÀI: 350-550 từ. Chia 3-4 phần có heading.",
].join("\n");

const LESSON_FRAME_TEXT = [
  "",
  "TRIẾT LÝ KHUNG — BÀI HỌC NGHIỆP + THỨC TỈNH:",
  "Người đọc đang xem lá số như bản đồ BÀI HỌC linh hồn đến học trong kiếp này.",
  "- Cách cục cung này = một bài học cụ thể đang chạy.",
  "- Mục tiêu: thấy → chấp nhận → chuyển hóa.",
  "- Khó khăn = khảo nghiệm; thuận lợi = nguồn lực vượt bài học.",
  "- Ngôn ngữ: 'Bài học ở đây là...', 'Khi học được... / Khi chưa học...', 'Vùng cần chữa lành...'.",
].join("\n");

const NATURE_FRAME_TEXT = [
  "",
  "TRIẾT LÝ KHUNG — BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP:",
  "Người đọc đang xem lá số như bản đồ BẢN CHẤT (cấu hình gốc) — KHÔNG phải bài học cần khắc phục.",
  "- Cách cục cung này = một cấu hình năng lượng sẵn có.",
  "- Mục tiêu: phát triển trong môi trường + hướng phù hợp để nó nở tự nhiên.",
  "- Sao 'khó' = chiều sâu / cường độ cao, đòi đất đặc biệt để nở.",
  "- Sao 'thuận' = chiều dễ tỏa.",
  "- Ngôn ngữ: 'Bản chất ở đây là...', 'Khi đặt đúng môi trường / khi đặt lệch môi trường', 'Đất phát triển phù hợp...'.",
  "- KHÔNG dùng 'bài học', 'khảo nghiệm', 'cần chữa lành', 'khi học được / khi chưa học' (ngầm đậu/rớt).",
].join("\n");

const LAYER_NOTE = {
  truyenthong:
    "TẦNG ĐỌC: ĐỜI THƯỜNG — vùng vật chất cụ thể: quan hệ, sức khỏe, tài chính, sự nghiệp, gia đình. Biểu hiện thấy được trong sinh hoạt hằng ngày.",
  tamly:
    "TẦNG ĐỌC: TÂM LÝ — vô thức, cách cục cảm xúc, cơ chế phản ứng tự động, mặt khuất nội tâm. Tránh thuật ngữ tâm linh đặc dị.",
  tamlinh:
    "TẦNG ĐỌC: LINH HỒN — chiều nghiệp, cách tín hiệu phóng chiếu lên màn hình 3D, lý do cấu trúc này được chọn. Khung Người Chứng Kiến nếu phù hợp.",
};

export function buildPalaceSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  return [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung hiện tại: ${labels.frameLabel} · ${labels.layerLabel}`,
    "",
    LANGUAGE_RULE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    "",
    SYNTHESIS_TASK,
    "",
    "OUTPUT FORMAT (markdown):",
    "## Bản chất cách cục",
    "[2-3 câu mô tả tổng quan cách cục cung này — không liệt kê sao]",
    "",
    "## Tương tác giữa các phần",
    "[3-5 câu nêu các tương tác chính: cụm sao × phi hóa × tam phương × chi]",
    "",
    "## " + (frame === "nature" ? "Hướng phát triển" : "Bài học cốt lõi"),
    "[3-5 câu — nếu khung Bản chất: đất phù hợp + hướng nở; nếu khung Bài học: bài học cần thấy + chữa lành]",
    "",
    "## Câu hỏi mở",
    "[1-2 câu hỏi mở để đương số tự chiêm nghiệm — KHÔNG hứa, KHÔNG đoán]",
  ].join("\n");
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

export function buildPalaceSynthesisUserPrompt(pack: PalaceKnowledgePack): string {
  const lines: string[] = [];

  lines.push(`# Cách cục cung ${pack.palaceName}`);
  lines.push(
    `Chi: ${pack.branch} · Can: ${pack.stem} · Giai đoạn: ${pack.period.label}`,
  );
  if (pack.natalPalaceName !== pack.palaceName) {
    lines.push(`(Cung natal: ${pack.natalPalaceName})`);
  }
  lines.push("");

  // Palace info
  if (pack.palaceInfo) {
    lines.push("## Cung này là gì");
    lines.push(`Bản chất: ${pack.palaceInfo.essence}`);
    lines.push(`Đời thường: ${pack.palaceInfo.domain}`);
    lines.push(`Tâm lý: ${pack.palaceInfo.psychological}`);
    lines.push(`Linh hồn: ${pack.palaceInfo.spiritual}`);
    if (pack.palaceInfo.dimensions.length > 0) {
      lines.push(
        `Khía cạnh phủ: ${pack.palaceInfo.dimensions.map((d) => d.name).join(" · ")}`,
      );
    }
    lines.push("");
  }

  // Branch info
  if (pack.branchInfo) {
    lines.push("## Chi đặt cung");
    lines.push(`${pack.branchInfo.archetype} — ${pack.branchInfo.tendencies}`);
    if (pack.branchInfo.nhi_hop_partner) {
      lines.push(`Nhị hợp: ${pack.branchInfo.nhi_hop_partner} (${pack.branchInfo.nhi_hop_meaning ?? ""})`);
    }
    if (pack.branchInfo.luc_xung_partner) {
      lines.push(`Lục xung: ${pack.branchInfo.luc_xung_partner} (${pack.branchInfo.luc_xung_meaning ?? ""})`);
    }
    if (pack.branchInfo.luc_hai_partner) {
      lines.push(`Lục hại: ${pack.branchInfo.luc_hai_partner} (${pack.branchInfo.luc_hai_meaning ?? ""})`);
    }
    lines.push("");
  }

  // Stars
  lines.push("## Sao trong cung");
  if (pack.stars.major.length > 0) {
    lines.push(`Chính tinh: ${pack.stars.major.map(fmtStarLine).join("; ")}`);
  }
  if (pack.stars.minor.length > 0) {
    lines.push(`Phụ tinh: ${pack.stars.minor.map(fmtStarLine).join("; ")}`);
  }
  if (pack.stars.adjective.length > 0) {
    lines.push(`Thần sát · tạp diệu: ${pack.stars.adjective.map(fmtStarLine).join("; ")}`);
  }
  lines.push("");

  // Phi hóa OUT
  if (pack.phiHoaOut.length > 0) {
    lines.push("## Phi hóa xuất");
    pack.phiHoaOut.forEach((o) => {
      const label = o.isSelf
        ? "tự hóa"
        : o.targetPalace
          ? `→ cung ${o.targetPalace}`
          : "(không hiện)";
      lines.push(`- Hóa ${o.key} (${o.starName}) ${label}`);
      if (o.isSelf && o.selfMeaning) lines.push(`  Tự hóa: ${o.selfMeaning}`);
      else if (o.emitMeaning) lines.push(`  Ý nghĩa: ${o.emitMeaning}`);
    });
    lines.push("");
  }

  // Phi hóa IN
  if (pack.phiHoaIn.length > 0) {
    lines.push("## Phi hóa nhập");
    pack.phiHoaIn.forEach((i) => {
      const src = i.sourcePalaceName ? `← từ cung ${i.sourcePalaceName}` : "(natal)";
      lines.push(`- Hóa ${i.key} (${i.starName}) ${src}`);
      if (i.receiveMeaning) lines.push(`  Ý nghĩa: ${i.receiveMeaning}`);
    });
    lines.push("");
  }

  // Tam phương tứ chính
  lines.push("## Tam phương tứ chính");
  pack.related.forEach((r) => {
    const stars = r.stars
      .map((s) => {
        const bp = s.brightnessLabel ? `(${s.brightnessLabel})` : "";
        const mp = s.mutagen ? `[Hóa ${s.mutagen}]` : "";
        return `${s.name} ${bp}${mp}`.trim();
      })
      .join(", ");
    lines.push(`- ${r.role}: ${r.palaceName} (${r.branch}) — ${stars || "không có sao"}`);
  });
  lines.push("");

  lines.push("---");
  lines.push("Hãy phân tích cách cục theo OUTPUT FORMAT đã quy định trong system prompt.");

  return lines.join("\n");
}

// ───────────────────────────────────────────────────────────────────────────
// Overview synthesis — gộp 3-7 cung của 1 domain thành luận giải chung khía cạnh

const OVERVIEW_SYNTHESIS_TASK = [
  "",
  "NHIỆM VỤ — TỔNG HỢP KHÍA CẠNH (LUẬN GIẢI CHUNG):",
  "Đầu vào dưới đây là 3-7 cung thuộc 1 khía cạnh. Mỗi cung đều có sẵn mô tả",
  "từng sao + phi hóa. UI đã hiện ra cho người đọc. NHIỆM VỤ của bạn:",
  "",
  "1. Đặt trọng tâm vào BỨC TRANH ĐAN XEN giữa các cung trong khía cạnh:",
  "   - Cụm cung này tạo ra chủ đề / cách cục gì khi đứng cạnh nhau?",
  "   - Phi hóa nào chảy giữa các cung trong khía cạnh? Ai bồi đắp ai, ai nén ai?",
  "   - Cung nào là 'điểm tỏa', cung nào là 'điểm nén' của khía cạnh này?",
  "   - Tương tác giữa Mệnh và các cung khác trong khía cạnh ra sao?",
  "",
  "2. Nêu CHỦ ĐỀ NỔI BẬT của khía cạnh — không liệt kê từng cung, mà thấy được",
  "   chủ đề đan xuyên qua tất cả các cung trong khía cạnh.",
  "",
  "3. Tránh tuyệt đối:",
  "   - Lặp lại mô tả từng sao/từng cung từ kho dữ liệu (UI đã có).",
  "   - Liệt kê khô khan từng cung như báo cáo.",
  "   - Tiên đoán ('năm X sẽ...').",
  "   - Nhãn cát/hung/may/rủi.",
  "",
  "4. Ngôn ngữ động:",
  "   - 'Khía cạnh này có chiều X xuyên suốt...'",
  "   - 'Tương tác giữa cung A và cung B cho ra cảm thức Y...'",
  "   - 'Phi hóa từ A sang B làm cho vùng đời sống của khía cạnh nghiêng về...'",
  "",
  "ĐỘ DÀI: 350-500 từ. Chia 3-4 phần có heading.",
].join("\n");

export function buildOverviewSynthesisSystemPrompt(
  layer: Layer,
  domain: OverviewDomain,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  return [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung: ${labels.frameLabel} · ${labels.layerLabel}`,
    `Khía cạnh: ${DOMAIN_LABELS[domain]} — ${DOMAIN_DESCRIPTIONS[domain]}`,
    "",
    LANGUAGE_RULE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    "",
    OVERVIEW_SYNTHESIS_TASK,
    "",
    "OUTPUT FORMAT (markdown):",
    "## Chủ đề khía cạnh",
    "[2-3 câu nêu chủ đề bao trùm — không liệt kê cung]",
    "",
    "## Tương tác giữa các cung",
    "[3-5 câu nêu các tương tác chính + phi hóa nội bộ giữa cung]",
    "",
    "## " + (frame === "nature" ? "Đất phát triển + hướng nở" : "Bài học cốt lõi"),
    "[3-5 câu]",
    "",
    "## Câu hỏi mở",
    "[1-2 câu hỏi để đương số tự chiêm nghiệm]",
  ].join("\n");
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
): string {
  const lines: string[] = [];

  lines.push(`# Khía cạnh: ${DOMAIN_LABELS[pack.domain]}`);
  lines.push("");

  if (centerInfo) {
    lines.push("## Khung lá số (chart-level context)");
    lines.push(`- Năm sinh: ${centerInfo.hoaGiapYear}`);
    lines.push(
      `- Âm Dương Giới Tính: ${centerInfo.amDuongGioiTinh}${centerInfo.amDuongNghichLy ? " (nghịch lý)" : ""}`,
    );
    lines.push(
      `- Mệnh nạp âm: ${centerInfo.menhNapAm} (${centerInfo.menhNapAmElement})`,
    );
    lines.push(`- Cục: ${centerInfo.cuc}`);
    lines.push(`- Quan hệ Mệnh-Cục: ${centerInfo.menhCucRelation}`);
    lines.push(
      `- Thân: ${centerInfo.thanCuMenh ? "cư Mệnh" : `cư cung ${centerInfo.thanPalaceName ?? "?"} (chi ${centerInfo.bodyBranch})`}`,
    );
    lines.push(`- Mệnh chủ: ${centerInfo.menhChu}`);
    lines.push(`- Thân chủ: ${centerInfo.thanChu}`);
    lines.push("");
  }

  lines.push("## Các cung trong khía cạnh");
  pack.palaces.forEach((p) => {
    lines.push(`- ${fmtPalaceShort(p)}`);
    if (p.palaceInfo) {
      lines.push(`  Bài học: ${p.palaceInfo.essence}`);
    }
  });
  lines.push("");

  // Phi hóa OUT của từng cung trong domain
  lines.push("## Phi hóa xuất từ các cung");
  pack.palaces.forEach((p) => {
    p.phiHoaOut.forEach((o) => {
      const target = o.isSelf
        ? "tự hóa"
        : o.targetPalace
          ? `→ cung ${o.targetPalace}`
          : "(không hiện)";
      lines.push(
        `- ${p.palaceName}: Hóa ${o.key} (${o.starName}) ${target}`,
      );
      if (o.isSelf && o.selfMeaning) {
        lines.push(`  ${o.selfMeaning}`);
      } else if (o.emitMeaning) {
        lines.push(`  ${o.emitMeaning}`);
      }
    });
  });
  lines.push("");

  // Phi hóa nội bộ — flows giữa các cung trong domain
  if (pack.internalFlows.length > 0) {
    lines.push("## Phi hóa nội bộ trong khía cạnh");
    lines.push("(Đặc biệt quan trọng — đây là dòng chảy giữa các cung của chính khía cạnh này)");
    pack.internalFlows.forEach((f) => {
      lines.push(`- ${f.fromPalace} → ${f.toPalace}: Hóa ${f.key} (${f.starName})`);
    });
    lines.push("");
  }

  // Phi hóa IN của từng cung
  lines.push("## Phi hóa nhập vào các cung");
  pack.palaces.forEach((p) => {
    p.phiHoaIn.forEach((i) => {
      const src = i.sourcePalaceName ? `← từ cung ${i.sourcePalaceName}` : "(natal)";
      lines.push(
        `- ${p.palaceName}: Hóa ${i.key} (${i.starName}) ${src}`,
      );
      if (i.receiveMeaning) lines.push(`  ${i.receiveMeaning}`);
    });
  });
  lines.push("");

  lines.push("---");
  lines.push("Hãy tổng hợp khía cạnh theo OUTPUT FORMAT đã quy định.");

  return lines.join("\n");
}


// ───────────────────────────────────────────────────────────────────────────
// Chart-frame synthesis — luận giải Khung lá số
// (Năm sinh / Âm Dương / Mệnh nạp âm / Cục / Mệnh-Cục relation / Thân / Mệnh chủ / Thân chủ)

const CHART_FRAME_TASK = [
  "",
  "NHIỆM VỤ — LUẬN GIẢI KHUNG LÁ SỐ (CHART-LEVEL):",
  "Đây là tầng sâu nhất của lá số: Năm sinh + Âm Dương Giới Tính + Mệnh nạp âm + Cục +",
  "Mệnh-Cục relation + Thân vị + Mệnh chủ + Thân chủ. Không phải chi tiết từng cung,",
  "mà là CỐT KHUNG chung của bản mệnh — chỗ đứng của linh hồn trong cấu trúc 60 Hoa Giáp.",
  "",
  "1. Đặt trọng tâm vào TƯƠNG TÁC giữa các yếu tố KHUNG:",
  "   - Mệnh nạp âm (vd Giản Hạ Thủy) gặp Cục (vd Hỏa Lục Cục) như thế nào?",
  "     (Mệnh sinh Cục / Cục sinh Mệnh / Mệnh khắc Cục / Cục khắc Mệnh / đồng hành)",
  "   - Âm Dương Giới Tính có thuận hay nghịch lý? Ý nghĩa của thuận/nghịch trong",
  "     khung lăng kính phái Việt: thuận = thuận lý, nghịch = vận hành đảo chiều quy ước.",
  "   - Thân cư Mệnh hay cư cung khác? Thân cư Mệnh = bản thể và hành trình đời thường",
  "     đồng quy; cư khác = trục bản thể và trục đời sống tách thành 2 vùng riêng.",
  "   - Mệnh chủ + Thân chủ là gì? Hai sao này định khí gốc của linh hồn (Mệnh chủ) và",
  "     khí thân (Thân chủ).",
  "",
  "2. Nêu CỐT KHUNG đang nổi lên — không liệt kê từng yếu tố mà thấy được cấu trúc đan xen.",
  "",
  "3. Tránh tuyệt đối:",
  "   - Tiên đoán ('năm X sẽ giàu/ốm').",
  "   - Nhãn cát/hung/may/rủi.",
  "   - Lặp lại định nghĩa từng yếu tố (UI đã hiện rõ).",
  "",
  "4. Ngôn ngữ Tử Vi cổ điển: 'Mệnh thủy gặp Hỏa Lục Cục thành cách Cục khắc Mệnh',",
  "   'Thân cư Mệnh — bản thể-hành trình đồng quy', 'Mệnh chủ Văn Khúc — khí gốc",
  "   nghệ-văn', đối ngẫu, Hán-Việt, không modern jargon nặng.",
  "",
  "ĐỘ DÀI: 250-400 từ. Chia 3-4 phần có heading.",
].join("\n");

export function buildChartFrameSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  labels: FrameLayerLabels,
): string {
  return [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung diễn giải: ${labels.frameLabel} · ${labels.layerLabel}`,
    "",
    LANGUAGE_RULE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    "",
    CHART_FRAME_TASK,
    "",
    "OUTPUT FORMAT (markdown):",
    "## Cốt khung lá số",
    "[2-3 câu nêu chỉnh thể của bản mệnh — không liệt kê yếu tố]",
    "",
    "## Tương tác Mệnh × Cục × Thân",
    "[3-5 câu phân tích quan hệ Mệnh nạp âm với Cục, vị trí Thân, ý nghĩa Mệnh chủ + Thân chủ]",
    "",
    "## " + (frame === "nature" ? "Đất phát triển + hướng nở" : "Bài học cốt lõi của khung"),
    "[3-4 câu]",
    "",
    "## Câu hỏi mở",
    "[1-2 câu hỏi để chủ thể tự chiêm nghiệm về cốt khung]",
  ].join("\n");
}

export function buildChartFrameSynthesisUserPrompt(
  centerInfo: ChartCenterInfo,
): string {
  const lines: string[] = [];
  lines.push("# Khung lá số");
  lines.push("");
  lines.push("## Yếu tố");
  lines.push(`- Năm sinh (Hoa Giáp): ${centerInfo.hoaGiapYear}`);
  lines.push(
    `- Âm Dương Giới Tính: ${centerInfo.amDuongGioiTinh}${centerInfo.amDuongNghichLy ? " — NGHỊCH LÝ (vận hành đảo chiều)" : " — THUẬN LÝ"}`,
  );
  lines.push(
    `- Mệnh nạp âm: ${centerInfo.menhNapAm} (hành ${centerInfo.menhNapAmElement})`,
  );
  lines.push(`- Cục: ${centerInfo.cuc}`);
  lines.push(`- Quan hệ Mệnh-Cục: ${centerInfo.menhCucRelation}`);
  lines.push(
    `- Thân: ${centerInfo.thanCuMenh ? "cư Mệnh (bản thể + hành trình đồng quy)" : `cư cung ${centerInfo.thanPalaceName ?? "?"} (chi ${centerInfo.bodyBranch}) — bản thể và hành trình tách hai vùng`}`,
  );
  lines.push(`- Mệnh chủ: ${centerInfo.menhChu}`);
  lines.push(`- Thân chủ: ${centerInfo.thanChu}`);
  lines.push("");
  lines.push("---");
  lines.push("Hãy luận giải khung lá số theo OUTPUT FORMAT đã quy định.");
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
    "Đại Hạn 10 năm — palace shift theo độ tuổi, thiên can đại hạn sinh ra 4 Hóa phi tinh đặc thù; là 'lớp học' chính của 1 thập kỷ.",
  yearly:
    "Lưu Niên 1 năm — thiên can năm sinh ra 4 Hóa, đáp xuống các sao trên lá số; vùng đời sống được 'gọi tên' năm đó.",
  ageYearly:
    "Tiểu Hạn — vòng 12 chi theo tuổi, mỗi tuổi 1 chi; vận khí năm theo tuổi, nhanh và nông hơn lưu niên.",
};

const PERIOD_SYNTHESIS_TASK = (kind: PeriodKind) =>
  [
    "",
    `NHIỆM VỤ — LUẬN GIẢI ${PERIOD_KIND_LABEL[kind].toUpperCase()}:`,
    `Đầu vào dưới đây là cấu trúc giai đoạn ${PERIOD_KIND_LABEL[kind]} — palace mapping shifted, 4 Hóa phi tinh giai đoạn,`,
    "Mệnh giai đoạn, và chart-level center info. NHIỆM VỤ: TỔNG HỢP — nhìn ra chiều khí của giai đoạn,",
    "vùng đời sống được Hóa phi tinh đáp xuống, tương tác giữa palace shift và bản mệnh gốc.",
    "",
    "1. Đặt trọng tâm vào CHIỀU KHÍ giai đoạn:",
    "   - Mệnh giai đoạn dịch về chi nào, vùng đời sống nào natal?",
    "   - 4 Hóa phi tinh đáp xuống các vùng đời sống nào? Hóa nào tô màu mạnh nhất?",
    "   - Tương tác Mệnh giai đoạn × Mệnh natal: bản thể trong giai đoạn này khoác vai gì?",
    `   - ${kind === "decadal" ? "Đại Hạn 10 năm — chiều dày, lớp học chậm." : kind === "yearly" ? "Lưu Niên 1 năm — chiều xao động ngắn hạn, sự kiện thường gọi tên cụ thể." : "Tiểu Hạn — vận khí mềm theo tuổi, ít quyết liệt hơn Lưu Niên."}`,
    "",
    "2. Nêu CHỦ ĐỀ giai đoạn — không liệt kê từng cung shift mà thấy được luồng chính.",
    "",
    "3. Tránh tuyệt đối:",
    "   - Tiên đoán sự kiện cụ thể ('năm này sẽ cưới/sinh con/đổi việc').",
    "   - Nhãn cát/hung/may/rủi/đại lợi/đại hung.",
    "   - Lặp lại định nghĩa 4 Hóa (Lộc/Quyền/Khoa/Kỵ) đã có trong UI.",
    "",
    "4. Ngôn ngữ Tử Vi cổ điển: 'Đại Hạn dịch về cung X, Mệnh giai đoạn khoác sắc Y',",
    "   'Hóa Lộc đáp Tài Bạch — vùng tài giai đoạn này có dòng thuận', đối ngẫu, Hán-Việt,",
    "   không modern jargon nặng. 80% Tử Vi + 20% blended (tâm lý / hành vi / xã hội / tâm linh thức tỉnh).",
    "",
    "ĐỘ DÀI: 300-450 từ. Chia 4 phần có heading.",
  ].join("\n");

export function buildPeriodSynthesisSystemPrompt(
  layer: Layer,
  frame: Frame,
  kind: PeriodKind,
  labels: FrameLayerLabels,
): string {
  return [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách phản chiếu — KHÔNG bói toán.",
    "",
    `Khung diễn giải: ${labels.frameLabel} · ${labels.layerLabel}`,
    `Giai đoạn: ${PERIOD_KIND_LABEL[kind]} — ${PERIOD_KIND_DESCRIPTION[kind]}`,
    "",
    LANGUAGE_RULE,
    frame === "nature" ? NATURE_FRAME_TEXT : LESSON_FRAME_TEXT,
    "",
    LAYER_NOTE[layer],
    "",
    PERIOD_SYNTHESIS_TASK(kind),
    "",
    "OUTPUT FORMAT (markdown):",
    `## Chiều khí ${PERIOD_KIND_LABEL[kind]}`,
    "[2-3 câu nêu chiều khí giai đoạn — Mệnh giai đoạn dịch đâu, sắc gì]",
    "",
    "## Phi tinh + vùng đời sống được gọi tên",
    "[3-5 câu nêu 4 Hóa phi tinh đáp xuống đâu, vùng nào tô màu mạnh nhất]",
    "",
    "## " + (frame === "nature" ? "Đất phát triển trong giai đoạn" : "Bài học giai đoạn"),
    "[3-4 câu]",
    "",
    "## Câu hỏi mở",
    "[1-2 câu hỏi để chủ thể tự chiêm nghiệm về giai đoạn]",
  ].join("\n");
}

export function buildPeriodSynthesisUserPrompt(
  pack: PeriodKnowledgePack,
): string {
  const lines: string[] = [];
  lines.push(`# ${PERIOD_KIND_LABEL[pack.kind]}: ${pack.label}`);
  if (pack.ageRange) {
    lines.push(`Tuổi: ${pack.ageRange[0]}-${pack.ageRange[1]}`);
  }
  lines.push(`Năm tham chiếu: ${pack.refYear}`);
  if (pack.periodStem) {
    lines.push(`Thiên can giai đoạn: ${pack.periodStem}`);
  }
  lines.push("");

  // Chart center context
  if (pack.chartCenter) {
    lines.push("## Khung lá số (chart-level)");
    lines.push(`- Năm sinh: ${pack.chartCenter.hoaGiapYear}`);
    lines.push(
      `- Âm Dương: ${pack.chartCenter.amDuongGioiTinh}${pack.chartCenter.amDuongNghichLy ? " (nghịch lý)" : ""}`,
    );
    lines.push(
      `- Mệnh nạp âm: ${pack.chartCenter.menhNapAm} (${pack.chartCenter.menhNapAmElement})`,
    );
    lines.push(`- Cục: ${pack.chartCenter.cuc} — ${pack.chartCenter.menhCucRelation}`);
    lines.push(`- Mệnh chủ: ${pack.chartCenter.menhChu} · Thân chủ: ${pack.chartCenter.thanChu}`);
    lines.push("");
  }

  // Period Mệnh
  lines.push("## Mệnh giai đoạn");
  if (pack.periodMingPalaceName && pack.periodMingBranch) {
    const natalAtSamePosition = pack.shiftedPalaces.find(
      (s) => s.branch === pack.periodMingBranch,
    );
    lines.push(
      `- Cung Mệnh giai đoạn: ${pack.periodMingPalaceName} (chi ${pack.periodMingBranch})`,
    );
    if (natalAtSamePosition) {
      lines.push(
        `- Vị trí natal tại đây: ${natalAtSamePosition.natalName} → trong giai đoạn này khoác vai Mệnh`,
      );
    }
  }
  lines.push("");

  // Palace shifts (chỉ liệt kê những cung shifted thực sự)
  const shiftedOnly = pack.shiftedPalaces.filter((s) => s.shifted);
  if (shiftedOnly.length > 0) {
    lines.push("## Palace shifts (cung dịch chuyển)");
    shiftedOnly.forEach((s) => {
      lines.push(`- Chi ${s.branch}: natal ${s.natalName} → giai đoạn ${s.periodName}`);
    });
    lines.push("");
  }

  // Flying mutagens
  if (pack.flyingMutagens.length > 0) {
    lines.push("## 4 Hóa phi tinh giai đoạn");
    pack.flyingMutagens.forEach((m) => {
      const target = m.periodPalaceName
        ? `${m.periodPalaceName} (chi ${m.branch})`
        : "(không hiện trên lá số)";
      const natal = m.natalPalaceName && m.natalPalaceName !== m.periodPalaceName
        ? ` [vị trí natal: ${m.natalPalaceName}]`
        : "";
      lines.push(`- Hóa ${m.key} → ${m.starName} → đáp xuống ${target}${natal}`);
    });
    lines.push("");
  }

  lines.push("---");
  lines.push("Hãy luận giải giai đoạn theo OUTPUT FORMAT đã quy định.");
  return lines.join("\n");
}
