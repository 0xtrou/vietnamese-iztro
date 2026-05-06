/**
 * Parser cho annotation tags trong luận giải LLM.
 *
 * 4 loại annotation:
 *  - star:  [Palace×Star(brightness)+Mutagen]   ví dụ: [Tật Ách×Liêm Trinh(L)+Kỵ]
 *  - out:   [From→To]+Mutagen                   ví dụ: [Tật Ách→Mệnh]+Lộc
 *  - in:    [To⟵From]+Mutagen                   ví dụ: [Tật Ách⟵Tử Nữ]+Lộc
 *  - axis:  [PalaceA↔PalaceB]+Triệt/Tuần        ví dụ: [Tật Ách↔Tài Bạch]+Triệt
 *
 * Brightness viết tắt → đầy đủ:
 *  M=Miếu V=Vượng Đ=Đắc B=Bình L=Lợi H=Hãm Hạ=Hạ địa Hạn=Hãm
 */

export type AnnotationKind = "star" | "out" | "in" | "axis";

export interface Annotation {
  kind: AnnotationKind;
  raw: string;
  /** Phần `+X` đứng ngoài `]`, e.g. "+Lộc". Không tính phần `+X` trong brackets. */
  suffix?: string;
  // star
  palace?: string;
  star?: string;
  brightness?: string;
  /** Inside-bracket "+X" cho star, hoặc outside-bracket "+X" cho out/in. */
  mutagen?: string;
  // out/in (out: from → to; in: from → to where to là cung được nhập)
  fromPalace?: string;
  toPalace?: string;
  // axis
  axisA?: string;
  axisB?: string;
  block?: "Triệt" | "Tuần";
}

const MUTAGENS = new Set(["Lộc", "Quyền", "Khoa", "Kỵ"]);
const BLOCKS = new Set(["Triệt", "Tuần"]);

export const BRIGHTNESS_FULL: Record<string, string> = {
  M: "Miếu",
  V: "Vượng",
  Đ: "Đắc",
  B: "Bình",
  L: "Lợi",
  H: "Hãm",
  Hạ: "Hạ địa",
  Hạn: "Hãm",
  Bất: "Bất đắc",
};

export const MUTAGEN_COLORS: Record<string, string> = {
  Lộc: "#3B6D11",
  Quyền: "#185FA5",
  Khoa: "#BA7517",
  Kỵ: "#A32D2D",
};

/**
 * Parse 1 annotation token.
 * @param inner — content inside brackets (without `[` `]`)
 * @param suffix — optional `+Word` after `]`
 */
export function parseAnnotation(
  inner: string,
  suffix?: string,
): Annotation | null {
  const trimmed = inner.trim();
  if (!trimmed) return null;

  // ── star: contains × ────────────────────────────────────────────
  const xIdx = trimmed.indexOf("×");
  if (xIdx !== -1) {
    const palace = trimmed.slice(0, xIdx).trim();
    let starPart = trimmed.slice(xIdx + 1).trim();
    let brightness: string | undefined;
    let mutagen: string | undefined;

    // Check inside-bracket mutagen "+Lộc"
    const innerMu = /\+(Lộc|Quyền|Khoa|Kỵ)$/.exec(starPart);
    if (innerMu) {
      mutagen = innerMu[1];
      starPart = starPart.slice(0, starPart.length - innerMu[0].length).trim();
    }

    // Check brightness "(X)"
    const bm = /\(([^)]+)\)\s*$/.exec(starPart);
    if (bm) {
      brightness = bm[1].trim();
      starPart = starPart.slice(0, starPart.length - bm[0].length).trim();
    }

    const star = starPart;
    if (!star || !palace) return null;

    // Outside-bracket mutagen overrides if not yet set
    if (!mutagen && suffix && MUTAGENS.has(suffix)) mutagen = suffix;

    return { kind: "star", raw: trimmed, suffix, palace, star, brightness, mutagen };
  }

  // ── out: contains → ─────────────────────────────────────────────
  const outIdx = trimmed.indexOf("→");
  if (outIdx !== -1) {
    const fromPalace = trimmed.slice(0, outIdx).trim();
    const toPalace = trimmed.slice(outIdx + 1).trim();
    if (!fromPalace || !toPalace) return null;
    const mutagen = suffix && MUTAGENS.has(suffix) ? suffix : undefined;
    return { kind: "out", raw: trimmed, suffix, fromPalace, toPalace, mutagen };
  }

  // ── in: contains ⟵ or ← ─────────────────────────────────────────
  const inMatch = /^(.*?)(⟵|←)(.*)$/.exec(trimmed);
  if (inMatch) {
    const left = inMatch[1].trim(); // cung được nhập
    const right = inMatch[3].trim(); // cung phát xuất
    if (!left || !right) return null;
    const mutagen = suffix && MUTAGENS.has(suffix) ? suffix : undefined;
    // Convention: stored as "from = right (source), to = left (receiver)"
    return {
      kind: "in",
      raw: trimmed,
      suffix,
      fromPalace: right,
      toPalace: left,
      mutagen,
    };
  }

  // ── axis: contains ↔ ────────────────────────────────────────────
  const axIdx = trimmed.indexOf("↔");
  if (axIdx !== -1) {
    const axisA = trimmed.slice(0, axIdx).trim();
    const axisB = trimmed.slice(axIdx + 1).trim();
    if (!axisA || !axisB) return null;
    const block =
      suffix && BLOCKS.has(suffix) ? (suffix as "Triệt" | "Tuần") : undefined;
    return { kind: "axis", raw: trimmed, suffix, axisA, axisB, block };
  }

  return null;
}

/** Tóm tắt ngắn cho chip (1-line). */
export function annotationShortLabel(ann: Annotation): string {
  switch (ann.kind) {
    case "star": {
      const parts: string[] = [ann.star ?? ""];
      if (ann.brightness) parts.push(ann.brightness);
      if (ann.mutagen) parts.push(`+${ann.mutagen}`);
      return parts.filter(Boolean).join(" ");
    }
    case "out":
      return `${ann.fromPalace} → ${ann.toPalace}${ann.mutagen ? ` ${ann.mutagen}` : ""}`;
    case "in":
      return `${ann.toPalace} ⟵ ${ann.fromPalace}${ann.mutagen ? ` ${ann.mutagen}` : ""}`;
    case "axis":
      return `${ann.axisA} ↔ ${ann.axisB}${ann.block ? ` ${ann.block}` : ""}`;
  }
}

/** Tooltip title (1 dòng tiêu đề). */
export function annotationTitle(ann: Annotation): string {
  switch (ann.kind) {
    case "star":
      return `${ann.star} tọa thủ ${ann.palace}`;
    case "out":
      return `${ann.fromPalace} phi Hóa ${ann.mutagen ?? ""} nhập ${ann.toPalace}`;
    case "in":
      return `${ann.fromPalace} phi Hóa ${ann.mutagen ?? ""} nhập ${ann.toPalace}`;
    case "axis":
      return `Trục ${ann.axisA} ↔ ${ann.axisB}${ann.block ? ` — ${ann.block} án ngữ` : ""}`;
  }
}
