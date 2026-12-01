/**
 * Cung Thân → khối dữ liệu + văn bản đưa vào knowledge pack / prompt LLM / export.
 *
 * Cấu trúc (Thân cư cung nào, sao tại cung, tam phương tứ chính) lấy từ iztro (qua src/lib/than-cung.ts);
 * văn xuôi lấy từ bảng tuvi_than_cu qua KnowledgeIndex.thanCu (key = tên cung natal chứa Thân).
 * Thiếu văn xuôi (bảng chưa seed / index null) → reading null, phần cấu trúc vẫn có.
 */

import type { Astrolabe, PeriodInfo, Palace } from "@/lib/iztro-service";
import { branchIndex, mutagenToKey } from "@/lib/iztro-service";
import { bodyPalaceOf } from "@/lib/than-cung";
import type { KnowledgeIndex, ThanCuRow } from "./knowledge-types";
import { trangSinhAt } from "@/lib/trang-sinh";

const BRANCH_ORDER = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const MUTAGEN_VI: Record<string, string> = { loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ" };

export interface ThanText {
  title: string;
  essence: string;
  description: string;
  lightSide: string;
  shadowSide: string;
}

export interface BodyStar {
  name: string;
  brightness: string | null;
  /** Lộc/Quyền/Khoa/Kỵ (hóa bản mệnh) hoặc null. */
  mutagen: string | null;
}

export interface BodyRelatedPalace {
  role: "xung chiếu" | "tam hợp";
  branch: string;
  /** Tên cung natal. */
  palaceName: string;
  major: BodyStar[];
}

export interface BodyPack {
  branch: string;
  /** Tên cung natal chứa Thân. */
  palaceName: string;
  thanCuMenh: boolean;
  /** Tên cung chứa Thân theo giai đoạn đang xem (khác palaceName khi xem đại hạn / lưu niên). */
  periodPalaceName: string | null;
  major: BodyStar[];
  minor: string[];
  /** Cung xung chiếu + 2 tam hợp của cung Thân. */
  related: BodyRelatedPalace[];
  /** Sao Tràng Sinh tại cung Thân (null nếu không xác định). */
  trangSinhStage: string | null;
  reading: ThanText | null;
}

export interface PeriodBodyLink {
  branch: string;
  natalPalaceName: string;
  /** Tên cung của giai đoạn tại chi cung Thân gốc. */
  periodPalaceName: string;
  /** Hóa giai đoạn chạm cung Thân hoặc 3 cung tam phương tứ chính của nó. */
  touches: { key: string; starName: string; where: "cung Thân" | "xung chiếu" | "tam hợp"; palaceName: string }[];
}

const text = (r: ThanCuRow | undefined): ThanText | null =>
  r ? { title: r.title, essence: r.essence, description: r.description, lightSide: r.light_side, shadowSide: r.shadow_side } : null;

const starsOf = (p: Palace): BodyStar[] =>
  p.majorStars.map((s) => ({
    name: s.name,
    brightness: s.brightness || null,
    mutagen: s.mutagen ? (MUTAGEN_VI[mutagenToKey(s.mutagen) ?? ""] ?? null) : null,
  }));

export function buildBodyPack(astrolabe: Astrolabe, index: KnowledgeIndex | null, period?: PeriodInfo | null): BodyPack | null {
  const info = bodyPalaceOf(astrolabe);
  if (!info) return null;
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === info.branch);
  if (!palace) return null;
  const bi = branchIndex(info.branch);
  const related: BodyRelatedPalace[] = ([[6, "xung chiếu"], [4, "tam hợp"], [8, "tam hợp"]] as const)
    .map(([d, role]) => {
      const b = BRANCH_ORDER[(bi + d) % 12];
      const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
      return p ? { role, branch: b, palaceName: String(p.name), major: starsOf(p) } : null;
    })
    .filter((x): x is BodyRelatedPalace => !!x);
  return {
    branch: info.branch,
    palaceName: info.palaceName,
    thanCuMenh: info.thanCuMenh,
    periodPalaceName: period ? period.palaceNamesByBranchIndex[bi] || null : null,
    major: starsOf(palace),
    minor: palace.minorStars.map((s) => s.name),
    related,
    trangSinhStage: trangSinhAt(astrolabe, info.branch)?.stage ?? null,
    reading: index ? text(index.thanCu.get(info.palaceName)) : null,
  };
}

/** Giai đoạn: cung Thân gốc rơi vào cung nào + Tứ Hóa giai đoạn có chạm cung Thân / tam phương của nó. */
export function buildPeriodBodyLink(astrolabe: Astrolabe, period: PeriodInfo): PeriodBodyLink | null {
  const info = bodyPalaceOf(astrolabe);
  if (!info) return null;
  const bi = branchIndex(info.branch);
  const nameAt = (b: string) => period.palaceNamesByBranchIndex[branchIndex(b)] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
  const where = new Map<string, "cung Thân" | "xung chiếu" | "tam hợp">([
    [info.branch, "cung Thân"],
    [BRANCH_ORDER[(bi + 6) % 12], "xung chiếu"],
    [BRANCH_ORDER[(bi + 4) % 12], "tam hợp"],
    [BRANCH_ORDER[(bi + 8) % 12], "tam hợp"],
  ]);
  const touches: PeriodBodyLink["touches"] = [];
  const keys = ["loc", "quyen", "khoa", "ki"];
  (period.flyingMutagens ?? []).forEach((starName, i) => {
    const target = astrolabe.palaces.find(
      (p) =>
        p.majorStars.some((s) => s.name === starName) ||
        p.minorStars.some((s) => s.name === starName) ||
        p.adjectiveStars.some((s: { name: string }) => s.name === starName),
    );
    const w = target ? where.get(target.earthlyBranch) : undefined;
    if (target && w) touches.push({ key: MUTAGEN_VI[keys[i]], starName, where: w, palaceName: nameAt(target.earthlyBranch) });
  });
  return { branch: info.branch, natalPalaceName: info.palaceName, periodPalaceName: nameAt(info.branch), touches };
}

/** 1–2 dòng cho model biết khối này nghĩa là gì. */
export const BODY_GUIDE =
  "Thân = nơi đời người dồn sức khi trưởng thành (thường đậm dần từ khoảng 30 tuổi), chỉ cư 6 cung: Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê. Đọc Mệnh và Thân như HAI LỚP: Mệnh là gốc khí chất bẩm sinh, Thân là nơi sức sống dồn về khi lớn lên; Thân cư Mệnh thì Mệnh Thân đồng cung, đọc chung một gốc. Theo khung phản chiếu — KHÔNG phải tiên đoán, cát/hung hay tuổi thọ.";

const starStr = (s: BodyStar) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? `[Hóa ${s.mutagen}]` : ""}`;
const starsStr = (a: BodyStar[]) => (a.length ? a.map(starStr).join(", ") : "không có chính tinh");

function formatReading(r: ThanText): string[] {
  const L = [`### ${r.title}`, `Bản chất: ${r.essence}`, `Mô tả: ${r.description}`];
  if (r.lightSide) L.push(`Thuận: ${r.lightSide}`);
  if (r.shadowSide) L.push(`Nghịch: ${r.shadowSide}`);
  return L;
}

/** Khối đầy đủ cho bài "Cung Thân" (domain body). */
export function formatBodyFull(b: BodyPack): string[] {
  const L: string[] = ["═══ CUNG THÂN ═══", `(${BODY_GUIDE})`];
  L.push(b.thanCuMenh ? "Thân cư Mệnh — Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc." : `Thân cư ${b.palaceName} (chi ${b.branch}) — gốc khí chất (Mệnh) và nơi dồn sức (Thân) tách thành hai vùng.`);
  if (b.periodPalaceName && b.periodPalaceName !== b.palaceName) L.push(`Trong giai đoạn đang xem, cung Thân gốc mang tên ${b.periodPalaceName}.`);
  L.push(`Sao tại cung Thân: ${starsStr(b.major)}${b.minor.length ? ` · phụ tinh: ${b.minor.join(", ")}` : ""}`);
  for (const r of b.related) L.push(`Tam phương tứ chính — ${r.role} [${r.palaceName}|${r.branch}]: ${starsStr(r.major)}`);
  if (b.trangSinhStage) L.push(`Tràng Sinh tại cung Thân: ${b.trangSinhStage}`);
  if (b.reading) L.push(...formatReading(b.reading));
  else L.push("(Chưa có văn xuôi Thân cư trong kho dữ liệu — chỉ dựa vào cấu trúc sao ở trên.)");
  L.push("");
  return L;
}

/** Khối ngắn (4 khía cạnh cũ, khung lá số, cung có Thân). */
export function formatBodyBrief(b: BodyPack): string[] {
  const L: string[] = ["═══ CUNG THÂN ═══", `(${BODY_GUIDE})`];
  L.push(b.thanCuMenh ? "Thân cư Mệnh — Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc." : `Thân cư ${b.palaceName} (chi ${b.branch}).`);
  L.push(`Sao tại cung Thân: ${starsStr(b.major)}`);
  if (b.reading) L.push(`Thân cư ${b.palaceName} — ${b.reading.title}: ${b.reading.essence}`, `Mô tả: ${b.reading.description}`);
  L.push("");
  return L;
}

/** Cung đang xem LÀ cung Thân (palace-synthesis). */
export function formatBodyForPalace(b: BodyPack): string[] {
  const L = ["═══ CUNG NÀY CHỨA THÂN ═══", `(${BODY_GUIDE})`];
  L.push(b.thanCuMenh ? "Thân cư Mệnh — xét thêm phần Thân: Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc." : `Thân cư ${b.palaceName} — đọc cung này thêm một lớp: nơi đời người dồn sức khi trưởng thành, bên cạnh vai trò vốn có của cung.`);
  if (b.reading) L.push(...formatReading(b.reading));
  L.push("");
  return L;
}

/** Giai đoạn (period-synthesis). */
export function formatPeriodBody(link: PeriodBodyLink): string[] {
  const L = ["═══ CUNG THÂN TRONG GIAI ĐOẠN ═══"];
  L.push(`Cung Thân gốc (Thân cư ${link.natalPalaceName}, chi ${link.branch}) rơi vào cung ${link.periodPalaceName} của giai đoạn.`);
  if (link.touches.length === 0) L.push("Tứ Hóa giai đoạn không chạm cung Thân hay tam phương tứ chính của nó.");
  else for (const t of link.touches) L.push(`Hóa ${t.key} (${t.starName}) chạm ${t.where} [${t.palaceName}].`);
  L.push("(Đọc như bối cảnh: giai đoạn này chạm vào phần nào của cung Thân — không tiên đoán.)", "");
  return L;
}
