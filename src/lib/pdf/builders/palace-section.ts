/**
 * Palace deep-dive section — meta, palace info, branch info, stars,
 * phi hóa xuất/nhập, tam phương tứ chính, Tuần/Triệt, LLM block.
 *
 * One palace = one section, starts on a new page.
 */
import type { MutagenKey } from "@/lib/iztro-service";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import type { PdfContent, PdfTableCell } from "../types";
import { PALETTE } from "../styles";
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

const KV_LAYOUT = {
  hLineColor: () => PALETTE.ruleSoft,
  vLineColor: () => PALETTE.ruleSoft,
  hLineWidth: () => 0.5,
  vLineWidth: () => 0.5,
  paddingTop: () => 3,
  paddingBottom: () => 3,
  paddingLeft: () => 6,
  paddingRight: () => 6,
};

function mutagenTag(key: MutagenKey): PdfContent {
  return { text: MUTAGEN_VI[key], style: MUTAGEN_STYLE[key] };
}

function kvCells(k: string, v: string): PdfTableCell[] {
  return [
    { text: k, style: "kvKey" },
    { text: v, style: "kvValue" },
  ];
}

function buildStarsBlock(pack: PalaceKnowledgePack): PdfContent[] {
  const out: PdfContent[] = [];

  // Major stars — full info
  if (pack.stars.major.length > 0) {
    out.push({ text: "Chính tinh", style: "h3" });
    pack.stars.major.forEach((s) => {
      const headLine: PdfContent[] = [
        { text: s.name, style: { bold: true, fontSize: 12 } },
      ];
      if (s.brightnessLabel) {
        headLine.push({ text: ` (${s.brightnessLabel})`, style: "muted" });
      }
      if (s.natalMutagen) {
        headLine.push(" ");
        headLine.push({
          text: `+${MUTAGEN_VI[s.natalMutagen]}`,
          style: MUTAGEN_STYLE[s.natalMutagen],
        });
      }
      out.push({ text: headLine, margin: [0, 4, 0, 2] });
      if (s.info?.archetype) {
        out.push({
          text: [
            { text: s.info.archetype, italics: true },
            s.info.description ? ` — ${s.info.description}` : "",
          ],
          style: "body",
          margin: [0, 0, 0, 2],
        });
      }
      if (s.info?.light_side) {
        out.push({
          text: [{ text: "Mặt sáng: ", bold: true, color: PALETTE.phiLoc }, s.info.light_side],
          style: "small",
          margin: [0, 0, 0, 2],
        });
      }
      if (s.info?.shadow_side) {
        out.push({
          text: [{ text: "Mặt khuất: ", bold: true, color: PALETTE.phiKy }, s.info.shadow_side],
          style: "small",
          margin: [0, 0, 0, 2],
        });
      }
      if (s.brightness?.meaning) {
        out.push({
          text: [{ text: "Độ sáng: ", italics: true }, s.brightness.meaning],
          style: "muted",
          margin: [0, 0, 0, 4],
        });
      }
    });
  }

  // Minor stars — compact
  if (pack.stars.minor.length > 0) {
    out.push({ text: "Phụ tinh", style: "h3" });
    const minorParts: PdfContent[] = [];
    pack.stars.minor.forEach((s, i) => {
      if (i > 0) minorParts.push(" · ");
      minorParts.push({ text: s.name, bold: true });
      if (s.brightnessLabel) minorParts.push(` (${s.brightnessLabel})`);
      if (s.natalMutagen) {
        minorParts.push(" ");
        minorParts.push({
          text: `+${MUTAGEN_VI[s.natalMutagen]}`,
          style: MUTAGEN_STYLE[s.natalMutagen],
        });
      }
      if (s.info?.archetype) {
        minorParts.push({ text: ` — ${s.info.archetype}`, color: PALETTE.inkSoft });
      }
    });
    out.push({ text: minorParts, style: "body", margin: [0, 0, 0, 6] });
  }

  // Adjective stars — compact muted
  if (pack.stars.adjective.length > 0) {
    out.push({ text: "Thần sát · tạp diệu · vòng sao", style: "h3" });
    const adjParts = pack.stars.adjective
      .map((s) => s.name + (s.brightnessLabel ? ` (${s.brightnessLabel})` : ""))
      .join(" · ");
    out.push({ text: adjParts, style: "muted", margin: [0, 0, 0, 6] });
  }

  return out;
}

function buildPhiHoaBlock(pack: PalaceKnowledgePack): PdfContent[] {
  const out: PdfContent[] = [];
  if (pack.phiHoaOut.length > 0) {
    out.push({ text: "Phi hóa xuất", style: "h2" });
    pack.phiHoaOut.forEach((o) => {
      const head: PdfContent[] = [
        "Hóa ",
        mutagenTag(o.key),
        ` (${o.starName}) `,
        o.isSelf
          ? { text: "tự hóa", italics: true }
          : o.targetPalace
            ? { text: `→ cung ${o.targetPalace}`, bold: true }
            : { text: "(không hiện)", italics: true },
      ];
      out.push({ text: head, style: "body", margin: [0, 4, 0, 2] });
      const body = o.isSelf && o.selfMeaning ? o.selfMeaning : o.emitMeaning;
      if (body) {
        out.push(...buildMarkdownContent(body));
      } else {
        out.push({
          text: "(chưa có nội dung trong kho)",
          style: "mutedItalic",
          margin: [0, 0, 0, 4],
        });
      }
    });
  }

  if (pack.phiHoaIn.length > 0) {
    out.push({ text: "Phi hóa nhập", style: "h2" });
    pack.phiHoaIn.forEach((p) => {
      const head: PdfContent[] = [
        "Hóa ",
        mutagenTag(p.key),
        ` (${p.starName}) `,
        p.sourcePalaceName
          ? { text: `← từ cung ${p.sourcePalaceName}`, bold: true }
          : { text: "(hóa năm sinh)", italics: true },
      ];
      out.push({ text: head, style: "body", margin: [0, 4, 0, 2] });
      if (p.receiveMeaning) {
        out.push(...buildMarkdownContent(p.receiveMeaning));
      } else {
        out.push({
          text: "(chưa có nội dung)",
          style: "mutedItalic",
          margin: [0, 0, 0, 4],
        });
      }
    });
  }
  return out;
}

function buildRelatedBlock(pack: PalaceKnowledgePack): PdfContent[] {
  const out: PdfContent[] = [];
  if (pack.related.length === 0) return out;
  const roleLabels: Record<string, string> = {
    self: "Cung đang đọc",
    opposite: "Đối cung",
    "trine-3": "Tam hợp thứ nhất",
    "trine-9": "Tam hợp thứ hai",
  };
  out.push({ text: "Tam phương tứ chính", style: "h2" });
  pack.related.forEach((r) => {
    const starsLabel =
      r.stars.length === 0
        ? "(không có sao)"
        : r.stars
            .map(
              (s) =>
                s.name +
                (s.brightnessLabel ? ` (${s.brightnessLabel})` : "") +
                (s.mutagen ? ` +${MUTAGEN_VI[s.mutagen]}` : ""),
            )
            .join(" · ");
    out.push({
      text: [
        { text: `${roleLabels[r.role] ?? r.role}: `, bold: true },
        `${r.palaceName} (${r.branch}) — ${starsLabel}`,
      ],
      style: "body",
      margin: [0, 0, 0, 3],
    });
  });
  return out;
}

function buildLlmBlock(title: string, llmText: string | null): PdfContent[] {
  if (!llmText) {
    return [
      {
        text: `Chưa có luận giải sâu cho ${title}. Mở “Luận giải chung” hoặc vào trực tiếp cung này để lập bản đọc mới.`,
        style: "mutedItalic",
        margin: [0, 8, 0, 4],
      },
    ];
  }
  return [
    { text: "Luận giải", style: "h2" },
    ...buildMarkdownContent(llmText),
  ];
}

export function buildPalaceSection(
  pack: PalaceKnowledgePack,
  llmText: string | null,
): PdfContent[] {
  const out: PdfContent[] = [];

  // H2 title (palace name) with branch tag — pageBreak before
  out.push({
    text: [
      { text: pack.palaceName, style: "h1" },
      { text: `  · chi ${pack.branch}`, style: "muted" },
    ],
    pageBreak: "before",
    margin: [0, 0, 0, 4],
  });

  // Meta row
  const metaParts: PdfContent[] = [
    { text: "Can: ", bold: true },
    pack.stem,
    "    ",
    { text: "Giai đoạn: ", bold: true },
    pack.period.label,
  ];
  if (pack.natalPalaceName !== pack.palaceName) {
    metaParts.push("    ");
    metaParts.push({ text: "Cung Bản Mệnh: ", bold: true });
    metaParts.push(pack.natalPalaceName);
  }
  out.push({ text: metaParts, style: "small", margin: [0, 0, 0, 10] });

  // Palace info from DB
  if (pack.palaceInfo) {
    out.push({ text: `Cung ${pack.palaceName} là gì`, style: "h2" });
    const rows: PdfTableCell[][] = [
      kvCells("Bản chất", pack.palaceInfo.essence),
      kvCells("Đời thường", pack.palaceInfo.domain),
      kvCells("Tâm lý", pack.palaceInfo.psychological),
      kvCells("Nghiệp duyên", pack.palaceInfo.spiritual),
    ];
    out.push({
      table: { widths: ["auto", "*"], body: rows },
      layout: KV_LAYOUT,
      margin: [0, 0, 0, 8],
    });
    if (pack.palaceInfo.dimensions.length > 0) {
      const dimText = pack.palaceInfo.dimensions
        .map((d) => d.name + (d.note ? ` (${d.note})` : ""))
        .join(" · ");
      out.push({
        text: [{ text: "Các khía cạnh phủ: ", bold: true }, dimText],
        style: "small",
        margin: [0, 0, 0, 8],
      });
    }
  }

  // Branch info
  if (pack.branchInfo) {
    out.push({ text: `Chi ${pack.branch} đặt cung`, style: "h2" });
    out.push({
      text: [
        { text: pack.branchInfo.archetype, bold: true },
        ` — ${pack.branchInfo.tendencies}`,
      ],
      style: "body",
      margin: [0, 0, 0, 4],
    });
    const branchRows: PdfTableCell[][] = [];
    if (pack.branchInfo.ngu_hanh) {
      branchRows.push(
        kvCells(
          "Ngũ hành",
          pack.branchInfo.ngu_hanh +
            (pack.branchInfo.yang_yin ? ` (${pack.branchInfo.yang_yin})` : ""),
        ),
      );
    }
    if (pack.branchInfo.season) branchRows.push(kvCells("Mùa", pack.branchInfo.season));
    if (pack.branchInfo.nhi_hop_partner) {
      branchRows.push(
        kvCells(
          "Nhị hợp",
          `${pack.branchInfo.nhi_hop_partner} — ${pack.branchInfo.nhi_hop_meaning ?? ""}`,
        ),
      );
    }
    if (pack.branchInfo.luc_xung_partner) {
      branchRows.push(
        kvCells(
          "Lục xung",
          `${pack.branchInfo.luc_xung_partner} — ${pack.branchInfo.luc_xung_meaning ?? ""}`,
        ),
      );
    }
    if (pack.branchInfo.luc_hai_partner) {
      branchRows.push(
        kvCells(
          "Lục hại",
          `${pack.branchInfo.luc_hai_partner} — ${pack.branchInfo.luc_hai_meaning ?? ""}`,
        ),
      );
    }
    if (branchRows.length > 0) {
      out.push({
        table: { widths: ["auto", "*"], body: branchRows },
        layout: KV_LAYOUT,
        margin: [0, 0, 0, 8],
      });
    }
  }

  // Stars
  out.push({ text: "Sao trong cung", style: "h2" });
  out.push(...buildStarsBlock(pack));

  // Phi hóa
  out.push(...buildPhiHoaBlock(pack));

  // Tuần / Triệt
  if (pack.trietTuan.info.length > 0) {
    out.push({ text: "Tuần · Triệt", style: "h2" });
    pack.trietTuan.info.forEach((t) => {
      const text: PdfContent[] = [
        { text: t.kind, bold: true },
      ];
      if (t.partnerBranch) text.push(` — cặp với chi ${t.partnerBranch}`);
      if (t.row?.archetype) {
        text.push(": ");
        text.push({ text: t.row.archetype, italics: true });
        if (t.row.description) text.push(` — ${t.row.description}`);
      }
      out.push({ text, style: "body", margin: [0, 0, 0, 3] });
    });
  }

  // Tam phương tứ chính
  out.push(...buildRelatedBlock(pack));

  // LLM
  out.push(...buildLlmBlock(`cung ${pack.palaceName}`, llmText));

  return out;
}
