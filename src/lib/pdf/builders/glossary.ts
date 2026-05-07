/**
 * Glossary appendix — 14 chính tinh, Tứ Hóa, Độ sáng, thuật ngữ nền.
 * Sources from KnowledgeIndex (built from Supabase dump).
 */
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import type { PdfContent, PdfTableCell } from "../types";
import { PALETTE } from "../styles";

const GLOSSARY_LAYOUT = {
  hLineColor: () => PALETTE.ruleSoft,
  vLineColor: () => PALETTE.ruleSoft,
  hLineWidth: () => 0.5,
  vLineWidth: () => 0.5,
  paddingTop: () => 5,
  paddingBottom: () => 5,
  paddingLeft: () => 6,
  paddingRight: () => 6,
};

function termRow(term: string, body: PdfContent): PdfTableCell[] {
  return [
    { text: term, style: { bold: true, fontSize: 10.5, color: PALETTE.accent } },
    body,
  ];
}

export function buildGlossary(index: KnowledgeIndex): PdfContent[] {
  const out: PdfContent[] = [];

  out.push({ text: "Phụ lục — thuật ngữ", style: "h1", pageBreak: "before" });

  // Chính tinh
  const stars = Array.from(index.starByName.values())
    .filter((s) => s.category === "major")
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));

  if (stars.length > 0) {
    out.push({ text: "14 chính tinh", style: "h2" });
    const rows: PdfTableCell[][] = stars.map((s) => {
      const stack: PdfContent[] = [
        { text: s.archetype, style: { italics: true }, margin: [0, 0, 0, 2] },
      ];
      if (s.description) {
        stack.push({ text: s.description, style: "body", margin: [0, 0, 0, 2] });
      }
      if (s.light_side) {
        stack.push({
          text: [
            { text: "Mặt sáng: ", bold: true, color: PALETTE.phiLoc },
            s.light_side,
          ],
          style: "small",
          margin: [0, 0, 0, 2],
        });
      }
      if (s.shadow_side) {
        stack.push({
          text: [
            { text: "Mặt khuất: ", bold: true, color: PALETTE.phiKy },
            s.shadow_side,
          ],
          style: "small",
        });
      }
      return termRow(s.name, { stack });
    });
    out.push({
      table: { widths: [80, "*"], body: rows },
      layout: GLOSSARY_LAYOUT,
      margin: [0, 0, 0, 12],
    });
  }

  // Tứ Hóa
  const mutagens = Array.from(index.mutagenByKey.values());
  if (mutagens.length > 0) {
    out.push({ text: "Tứ Hóa", style: "h2" });
    const rows: PdfTableCell[][] = mutagens.map((m) => {
      const stack: PdfContent[] = [
        { text: m.description, style: { italics: true }, margin: [0, 0, 0, 2] },
      ];
      if (m.outgoing_meaning) {
        stack.push({
          text: [{ text: "Phi xuất: ", bold: true }, m.outgoing_meaning],
          style: "small",
          margin: [0, 0, 0, 2],
        });
      }
      if (m.landing_meaning) {
        stack.push({
          text: [{ text: "Phi nhập: ", bold: true }, m.landing_meaning],
          style: "small",
          margin: [0, 0, 0, 2],
        });
      }
      if (m.self_meaning) {
        stack.push({
          text: [{ text: "Tự hóa: ", bold: true }, m.self_meaning],
          style: "small",
        });
      }
      return termRow(`Hóa ${m.vi_label}`, { stack });
    });
    out.push({
      table: { widths: [80, "*"], body: rows },
      layout: GLOSSARY_LAYOUT,
      margin: [0, 0, 0, 12],
    });
  }

  // Độ sáng
  const brightness = Array.from(index.brightnessByKey.values()).sort(
    (a, b) => (b.energy_level ?? 0) - (a.energy_level ?? 0),
  );
  if (brightness.length > 0) {
    out.push({
      text: "Độ sáng (miếu — vượng — đắc — bình — hãm)",
      style: "h2",
    });
    const rows: PdfTableCell[][] = brightness.map((b) => {
      const stack: PdfContent[] = [
        { text: b.description, style: { italics: true }, margin: [0, 0, 0, 2] },
      ];
      if (b.meaning) {
        stack.push({ text: b.meaning, style: "body" });
      }
      return termRow(b.vi_label, { stack });
    });
    out.push({
      table: { widths: [80, "*"], body: rows },
      layout: GLOSSARY_LAYOUT,
      margin: [0, 0, 0, 12],
    });
  }

  // Thuật ngữ nền — static
  out.push({ text: "Thuật ngữ nền", style: "h2" });
  const vietRows: PdfTableCell[][] = [
    termRow("Triệt", {
      text: "Cánh cửa đột ngột đóng lại để mở hướng khác. Trong cách đọc của ứng dụng, Triệt được nhìn như một cặp 2 cung kề: Triệt Lộ và Không Vong.",
      style: "body",
    }),
    termRow("Tuần", {
      text: "Giai đoạn lửng để chiêm nghiệm trước khi định hình. Trong cách đọc của ứng dụng, Tuần làm chậm khí ở 2 cung kề.",
      style: "body",
    }),
    termRow("Tam phương tứ chính", {
      text: "Cách cục 4 cung: cung tự, cung đối (cách 6) và 2 cung tam hợp (cách 4 và cách 8). Khí thuận, khí nghịch của một cung cần nhìn đủ cả bốn điểm.",
      style: "body",
    }),
    termRow("Phi hóa", {
      text: "Phi hóa là bốn Hóa Lộc, Quyền, Khoa, Kỵ xuất phát từ thiên can rồi nhập vào sao tương ứng trong lá số, tạo mạch liên hệ giữa các cung.",
      style: "body",
    }),
  ];
  out.push({
    table: { widths: [80, "*"], body: vietRows },
    layout: GLOSSARY_LAYOUT,
  });

  return out;
}
