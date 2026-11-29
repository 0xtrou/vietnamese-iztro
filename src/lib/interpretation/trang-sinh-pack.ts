/**
 * Vòng Tràng Sinh → khối dữ liệu + văn bản đưa vào knowledge pack / prompt LLM / export.
 *
 * Cấu trúc (cung ↔ sao ↔ bộ tam hợp ↔ nhóm cung) lấy từ src/lib/trang-sinh.ts;
 * văn xuôi lấy từ bảng tuvi_trang_sinh qua KnowledgeIndex (trangSinhStar / trangSinhTriad).
 * Thiếu văn xuôi (bảng chưa seed) → field text null, phần cấu trúc vẫn có.
 */

import type { Astrolabe, Palace } from "@/lib/iztro-service";
import type { KnowledgeIndex, TrangSinhRow } from "./knowledge-types";
import {
  PALACE_GROUPS,
  STAR_NOTE_PALACES,
  TRANG_SINH_TRIADS,
  trangSinhAt,
  trangSinhTriadsOfChart,
  type PalaceGroupKey,
  type TrangSinhTriadKey,
} from "@/lib/trang-sinh";

export interface TrangSinhText {
  title: string;
  essence: string;
  description: string;
  lightSide: string;
  shadowSide: string;
}

export interface TrangSinhMember {
  branch: string;
  palaceName: string;
  stage: string;
}

export interface PalaceTrangSinhPack {
  branch: string;
  /** Tên cung Bản Mệnh (Tràng Sinh gắn với cung gốc, không đổi theo giai đoạn). */
  natalPalaceName: string;
  stage: string;
  isBody: boolean;
  triad: TrangSinhTriadKey;
  triadLabel: string;
  group: Exclude<PalaceGroupKey, "chung">;
  groupLabel: string;
  /** Văn xuôi của sao; palaceNotes = ghi chú riêng khi cung là Mệnh / Thân / Tài Bạch / Quan Lộc. */
  star: (TrangSinhText & { palaceNotes: { palace: string; note: string }[] }) | null;
  triadReading: { general: TrangSinhText | null; byGroup: TrangSinhText | null };
  /** 3 cung–sao của bộ tam hợp (gồm cung này). */
  members: TrangSinhMember[];
}

export interface ChartTrangSinhTriad {
  triad: TrangSinhTriadKey;
  triadLabel: string;
  group: Exclude<PalaceGroupKey, "chung">;
  groupLabel: string;
  members: TrangSinhMember[];
  /** Bản đọc theo nhóm cung (null nếu thiếu content). */
  reading: TrangSinhText | null;
}

const text = (r: TrangSinhRow | undefined): TrangSinhText | null =>
  r ? { title: r.title, essence: r.essence, description: r.description, lightSide: r.light_side, shadowSide: r.shadow_side } : null;

export function buildPalaceTrangSinhPack(astrolabe: Astrolabe, palace: Palace, index: KnowledgeIndex): PalaceTrangSinhPack | null {
  const at = trangSinhAt(astrolabe, palace.earthlyBranch);
  if (!at) return null;
  const starRow = index.trangSinhStar.get(at.stage);
  const notes = (starRow?.palace_notes ?? {}) as Record<string, string>;
  const keys = [at.palaceName, at.isBody ? "Thân" : null].filter((k): k is string => !!k && (STAR_NOTE_PALACES as readonly string[]).includes(k));
  const palaceNotes = keys.filter((k) => notes[k]).map((k) => ({ palace: k, note: notes[k] }));
  const star = starRow ? { ...text(starRow)!, palaceNotes } : null;
  return {
    branch: at.branch,
    natalPalaceName: at.palaceName,
    stage: at.stage,
    isBody: at.isBody,
    triad: at.triad,
    triadLabel: TRANG_SINH_TRIADS[at.triad].label,
    group: at.group,
    groupLabel: PALACE_GROUPS[at.group].label,
    star,
    triadReading: {
      general: text(index.trangSinhTriad.get(`${at.triad}|chung`)),
      byGroup: text(index.trangSinhTriad.get(`${at.triad}|${at.group}`)),
    },
    members: at.members,
  };
}

export function buildChartTrangSinhTriads(astrolabe: Astrolabe, index: KnowledgeIndex | null): ChartTrangSinhTriad[] {
  return trangSinhTriadsOfChart(astrolabe).map((t) => ({
    triad: t.triad,
    triadLabel: TRANG_SINH_TRIADS[t.triad].label,
    group: t.group,
    groupLabel: PALACE_GROUPS[t.group].label,
    members: t.members,
    reading: index ? text(index.trangSinhTriad.get(`${t.triad}|${t.group}`)) : null,
  }));
}

/** 1–2 dòng cho model biết khối này nghĩa là gì. */
export const TRANG_SINH_GUIDE =
  "Vòng Tràng Sinh = 12 sao an theo Cục (khởi Tràng Sinh ở Thân, Hợi, Tỵ, Thân, Dần cho Thủy, Mộc, Kim, Thổ, Hỏa; chiều thuận hay nghịch theo âm dương nam nữ), chia thành 4 bộ tam hợp sinh–vượng–mộ; mỗi bộ rơi vào một nhóm cung tam phương (Mệnh–Tài–Quan, Phu–Di–Phúc, Huynh–Tật–Điền, Tử–Nô–Phụ). Đọc như trạng thái khí (sinh khí, vượng khí, suy khí, khí thu tàng, khí đứt nối) của vùng đời sống đó, theo khung phản chiếu — KHÔNG phải tuổi thọ, cát/hung hay tiên đoán; Bệnh, Tử, Mộ, Tuyệt chỉ là tên giai đoạn của khí, không phải sự kiện.";

const members = (m: TrangSinhMember[]) => m.map((x) => `${x.palaceName}(${x.branch})=${x.stage}`).join(" · ");

/** Khối văn bản cho 1 cung (palace-synthesis). */
export function formatPalaceTrangSinh(ts: PalaceTrangSinhPack): string[] {
  const L: string[] = [];
  L.push(`═══ VÒNG TRÀNG SINH tại cung ${ts.natalPalaceName} ═══`, `(${TRANG_SINH_GUIDE})`);
  L.push(`Sao tại cung: ${ts.stage}${ts.isBody ? " (cung Thân)" : ""} · thuộc bộ ${ts.triadLabel} · nhóm cung ${ts.groupLabel}`);
  if (ts.star) {
    L.push(`### ${ts.star.title}`, `Bản chất: ${ts.star.essence}`, `Mô tả: ${ts.star.description}`);
    for (const n of ts.star.palaceNotes) L.push(`Khi ở cung ${n.palace}: ${n.note}`);
  }
  L.push(`Bộ tam hợp ${ts.triadLabel} trong lá số này: ${members(ts.members)}`);
  const g = ts.triadReading.general;
  if (g) L.push(`### Bộ ${g.title} (bản chung)`, `Bản chất: ${g.essence}`, `Mô tả: ${g.description}`);
  const b = ts.triadReading.byGroup;
  if (b) {
    L.push(`### ${b.title} (bộ này ở nhóm cung ${ts.groupLabel})`, `Bản chất: ${b.essence}`, `Mô tả: ${b.description}`);
    if (b.lightSide) L.push(`Mặt sáng: ${b.lightSide}`);
    if (b.shadowSide) L.push(`Mặt khuất: ${b.shadowSide}`);
  }
  L.push("");
  return L;
}

/** Khối văn bản 4 bộ tam hợp của cả lá số (overview / chart-frame). */
export function formatChartTrangSinh(triads: ChartTrangSinhTriad[]): string[] {
  if (triads.length === 0) return [];
  const L: string[] = ["═══ VÒNG TRÀNG SINH — 4 BỘ TAM HỢP CỦA LÁ SỐ ═══", `(${TRANG_SINH_GUIDE})`];
  for (const t of triads) {
    L.push(`- Nhóm cung ${t.groupLabel} ← bộ ${t.triadLabel}: ${members(t.members)}`);
    if (t.reading) L.push(`  ${t.reading.title} — ${t.reading.essence}`);
  }
  L.push("");
  return L;
}
