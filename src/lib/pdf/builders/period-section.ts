/**
 * Period section — Đại Hạn / Lưu Niên overview.
 * Period highlights: Mệnh giai đoạn, 4 hóa flying, palace shifts, LLM block.
 *
 * Caller passes kind + refYear + ageRange so we can build the title; data
 * comes from PeriodKnowledgePack.
 */
import type { MutagenKey } from "@/lib/iztro-service";
import type { PeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import type { PdfContent } from "../types";
import { buildMarkdownContent } from "./markdown";

const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc",
  quyen: "Quyền",
  khoa: "Khoa",
  ki: "Kỵ",
};

const MUTAGEN_STYLE: Record<MutagenKey, string> = {
  loc: "phiLoc",
  quyen: "phiQuyen",
  khoa: "phiKhoa",
  ki: "phiKy",
};

function periodTitle(
  kind: "decadal" | "yearly",
  refYear: number,
  ageRange?: [number, number],
  fallbackLabel?: string,
): string {
  if (kind === "decadal") {
    if (ageRange) return `Đại Hạn ${ageRange[0]}-${ageRange[1]} tuổi`;
    return `Đại Hạn ${fallbackLabel ?? ""}`.trim();
  }
  return `Lưu Niên ${refYear}`;
}

export function buildPeriodSection(
  pack: PeriodKnowledgePack,
  kind: "decadal" | "yearly",
  refYear: number,
  ageRange: [number, number] | undefined,
  llmText: string | null,
): PdfContent[] {
  const out: PdfContent[] = [];
  const title = periodTitle(kind, refYear, ageRange, pack.label);

  out.push({ text: title, style: "h1", pageBreak: "before" });

  // Meta row
  const metaParts: PdfContent[] = [];
  if (pack.ageRange) {
    metaParts.push({ text: "Tuổi: ", bold: true });
    metaParts.push(`${pack.ageRange[0]}-${pack.ageRange[1]}    `);
  }
  metaParts.push({ text: "Năm tham chiếu: ", bold: true });
  metaParts.push(`${pack.refYear}    `);
  if (pack.periodStem) {
    metaParts.push({ text: "Thiên can giai đoạn: ", bold: true });
    metaParts.push(pack.periodStem);
  }
  out.push({ text: metaParts, style: "small", margin: [0, 0, 0, 10] });

  // Mệnh giai đoạn
  if (pack.periodMingPalaceName && pack.periodMingBranch) {
    out.push({ text: "Mệnh giai đoạn", style: "h2" });
    const at = pack.shiftedPalaces.find(
      (s) => s.branch === pack.periodMingBranch,
    );
    const text: PdfContent[] = [
      "Cung Mệnh giai đoạn: ",
      { text: pack.periodMingPalaceName, bold: true },
      ` (chi ${pack.periodMingBranch}).`,
    ];
    if (at) {
      text.push(" Vị trí Bản Mệnh tại đây là ");
      text.push({ text: at.natalName, bold: true });
      text.push(" — trong giai đoạn này được đọc như trọng tâm Mệnh.");
    }
    out.push({ text, style: "body", margin: [0, 0, 0, 8] });
  }

  // Palace shifts
  const shifted = pack.shiftedPalaces.filter((s) => s.shifted);
  if (shifted.length > 0) {
    out.push({ text: "Cung dịch chuyển", style: "h2" });
    out.push({
      ul: shifted.map((s) => ({
        text: [
          "Chi ",
          { text: s.branch, bold: true },
          `: Bản Mệnh ${s.natalName} → giai đoạn `,
          { text: s.periodName, bold: true },
        ],
      })),
      style: "small",
      margin: [0, 0, 0, 10],
    });
  }

  // 4 Hóa flying
  if (pack.flyingMutagens.length > 0) {
    out.push({ text: "Tứ Hóa phi tinh của giai đoạn", style: "h2" });
    out.push({
      ul: pack.flyingMutagens.map((m) => {
        const parts: PdfContent[] = [
          { text: "Hóa ", bold: true },
          { text: MUTAGEN_VI[m.key], style: MUTAGEN_STYLE[m.key] },
          ` → ${m.starName} → nhập `,
        ];
        if (m.periodPalaceName) {
          parts.push({ text: m.periodPalaceName, bold: true });
        } else {
          parts.push({ text: "(không hiện)", italics: true });
        }
        if (m.branch) parts.push(` (chi ${m.branch})`);
        if (m.natalPalaceName && m.natalPalaceName !== m.periodPalaceName) {
          parts.push({
            text: ` [vị trí Bản Mệnh: ${m.natalPalaceName}]`,
            italics: true,
          });
        }
        return { text: parts };
      }),
      style: "body",
      margin: [0, 0, 0, 10],
    });
  }

  const { luuSao, meetings } = pack.layers;
  if (luuSao.length > 0) {
    out.push({ text: "Sao lưu của năm", style: "h2" });
    out.push({
      ul: luuSao.map((s) => ({ text: [{ text: `Lưu ${s.name}`, bold: true }, ` ở cung gốc ${s.palace} (chi ${s.branch})`] })),
      style: "small",
      margin: [0, 0, 0, 10],
    });
  }
  if (meetings.length > 0) {
    out.push({ text: "Các lớp vận gặp nhau", style: "h2" });
    out.push({
      ul: meetings.map((m) => ({ text: [{ text: `Cung gốc ${m.palace} (chi ${m.branch}): `, bold: true }, `${m.title}. ${m.detail}`] })),
      style: "body",
      margin: [0, 0, 0, 10],
    });
  }

  // LLM
  if (llmText) {
    out.push({ text: "Luận giải", style: "h2" });
    out.push(...buildMarkdownContent(llmText));
  } else {
    out.push({
      text: `Chưa có luận giải sâu cho ${title}. Chọn giai đoạn này trên lá số rồi bấm “Luận giải” để lập bản đọc mới.`,
      style: "mutedItalic",
      margin: [0, 8, 0, 4],
    });
  }

  return out;
}
