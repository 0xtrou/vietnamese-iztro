/**
 * Domain section — overview of 1 of 4 khía cạnh (Linh hồn / Xã hội /
 * Sự nghiệp-Gia đình / Di sản). Lists palaces in domain + internal phi hóa flows
 * + LLM synthesis.
 */
import type { MutagenKey } from "@/lib/iztro-service";
import type {
  DomainKnowledgePack,
  OverviewDomain,
} from "@/lib/interpretation/domain-pack";
import {
  DOMAIN_LABELS,
  DOMAIN_DESCRIPTIONS,
} from "@/lib/interpretation/domain-pack";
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

function mutagenLabel(key: string): { text: string; style?: string } {
  // key có thể là MutagenKey hoặc raw từ flow.key. Fallback safe.
  if (key === "loc" || key === "quyen" || key === "khoa" || key === "ki") {
    return { text: MUTAGEN_VI[key], style: MUTAGEN_STYLE[key] };
  }
  return { text: key };
}

export function buildDomainSection(
  domain: OverviewDomain,
  pack: DomainKnowledgePack,
  llmText: string | null,
): PdfContent[] {
  const out: PdfContent[] = [];

  out.push({
    text: `Khía cạnh: ${DOMAIN_LABELS[domain]}`,
    style: "h1",
    pageBreak: "before",
  });
  out.push({
    text: DOMAIN_DESCRIPTIONS[domain],
    style: "mutedItalic",
    margin: [0, 0, 0, 10],
  });

  // Palaces in domain
  out.push({ text: "Các cung trong khía cạnh", style: "h2" });
  out.push({
    ul: pack.palaces.map((p) => {
      const starsLabel =
        p.stars.major.length === 0
          ? "không có chính tinh"
          : p.stars.major
              .map(
                (s) =>
                  s.name +
                  (s.brightnessLabel ? ` (${s.brightnessLabel})` : "") +
                  (s.natalMutagen ? ` +${MUTAGEN_VI[s.natalMutagen]}` : ""),
              )
              .join(", ");
      return {
        text: [
          { text: p.palaceName, bold: true },
          ` (${p.branch}, can ${p.stem}): ${starsLabel}`,
        ],
      };
    }),
    style: "body",
    margin: [0, 0, 0, 10],
  });

  // Internal phi hóa flows
  if (pack.internalFlows.length > 0) {
    out.push({ text: "Phi hóa nội bộ trong khía cạnh", style: "h2" });
    out.push({
      ul: pack.internalFlows.map((f) => {
        const mLabel = mutagenLabel(f.key);
        return {
          text: [
            { text: `${f.fromPalace} → ${f.toPalace}`, bold: true },
            ": Hóa ",
            mLabel,
            ` (${f.starName})`,
          ],
        };
      }),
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
      text: `Chưa có luận giải sâu cho khía cạnh ${DOMAIN_LABELS[domain]}. Bạn có thể vào màn hình "Luận giải chung" → bấm "Luận giải khía cạnh" để tạo + lưu.`,
      style: "mutedItalic",
      margin: [0, 8, 0, 4],
    });
  }

  return out;
}
