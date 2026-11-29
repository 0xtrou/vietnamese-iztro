/**
 * Vòng Tràng Sinh (12 sao, an theo Cục) — logic thuần, dùng chung UI / LLM / MCP.
 * 12 sao cách đều nhau nên luôn tạo 4 bộ tam hợp (sao thứ i, i+4, i+8):
 *   Tràng Sinh – Đế Vượng – Mộ · Mộc Dục – Suy – Tuyệt · Quan Đới – Bệnh – Thai · Lâm Quan – Tử – Dưỡng
 * Cung cũng chia 4 nhóm tam hợp (theo tên cung bản mệnh): Mệnh–Tài–Quan · Phu–Di–Phúc · Huynh–Tật–Điền · Tử–Nô–Phụ.
 */
import type { Astrolabe } from "./iztro-service";

export const TRANG_SINH_STAGES = [
  "Tràng Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy",
  "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng",
] as const;
export type TrangSinhStage = (typeof TRANG_SINH_STAGES)[number];

export type TrangSinhTriadKey = "sinh_vuong_mo" | "duc_suy_tuyet" | "doi_benh_thai" | "quan_tu_duong";

export const TRANG_SINH_TRIADS: Record<TrangSinhTriadKey, { label: string; stars: [TrangSinhStage, TrangSinhStage, TrangSinhStage] }> = {
  sinh_vuong_mo: { label: "Tràng Sinh – Đế Vượng – Mộ", stars: ["Tràng Sinh", "Đế Vượng", "Mộ"] },
  duc_suy_tuyet: { label: "Mộc Dục – Suy – Tuyệt", stars: ["Mộc Dục", "Suy", "Tuyệt"] },
  doi_benh_thai: { label: "Quan Đới – Bệnh – Thai", stars: ["Quan Đới", "Bệnh", "Thai"] },
  quan_tu_duong: { label: "Lâm Quan – Tử – Dưỡng", stars: ["Lâm Quan", "Tử", "Dưỡng"] },
};

/** Nhóm cung tam hợp; "chung" = bản đọc chung của bộ sao, không gắn nhóm cung. */
export type PalaceGroupKey = "chung" | "menh_tai_quan" | "phu_di_phuc" | "huynh_tat_dien" | "tu_no_phu";

export const PALACE_GROUPS: Record<Exclude<PalaceGroupKey, "chung">, { label: string; palaces: [string, string, string] }> = {
  menh_tai_quan: { label: "Mệnh – Tài Bạch – Quan Lộc", palaces: ["Mệnh", "Tài Bạch", "Quan Lộc"] },
  phu_di_phuc: { label: "Phu Thê – Thiên Di – Phúc Đức", palaces: ["Phu Thê", "Thiên Di", "Phúc Đức"] },
  huynh_tat_dien: { label: "Huynh Đệ – Tật Ách – Điền Trạch", palaces: ["Huynh Đệ", "Tật Ách", "Điền Trạch"] },
  tu_no_phu: { label: "Tử Nữ – Nô Bộc – Phụ Mẫu", palaces: ["Tử Nữ", "Nô Bộc", "Phụ Mẫu"] },
};

/** Cung có ghi chú riêng trong từng sao (palace_notes). "Thân" = cung an Thân. */
export const STAR_NOTE_PALACES = ["Mệnh", "Thân", "Tài Bạch", "Quan Lộc"] as const;

export function triadOf(stage: string): TrangSinhTriadKey | null {
  const i = TRANG_SINH_STAGES.indexOf(stage as TrangSinhStage);
  if (i < 0) return null;
  return (["sinh_vuong_mo", "duc_suy_tuyet", "doi_benh_thai", "quan_tu_duong"] as const)[i % 4];
}

export function palaceGroupOf(natalPalaceName: string): Exclude<PalaceGroupKey, "chung"> | null {
  for (const [k, g] of Object.entries(PALACE_GROUPS)) if (g.palaces.includes(natalPalaceName)) return k as Exclude<PalaceGroupKey, "chung">;
  return null;
}

export interface TrangSinhAtPalace {
  branch: string;
  palaceName: string; // tên cung bản mệnh
  stage: TrangSinhStage;
  triad: TrangSinhTriadKey;
  group: Exclude<PalaceGroupKey, "chung">;
  /** 3 cung tam hợp (gồm cung này), mỗi cung mang một sao của bộ. */
  members: { branch: string; palaceName: string; stage: TrangSinhStage }[];
  isBody: boolean;
}

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Vòng Tràng Sinh tại cung `branch` (dùng tên vòng đã Việt hoá: palace.changsheng12). */
export function trangSinhAt(astrolabe: Astrolabe, branch: string): TrangSinhAtPalace | null {
  const at = (b: string) => astrolabe.palaces.find((p) => p.earthlyBranch === b);
  const p = at(branch);
  if (!p) return null;
  const stage = (p as unknown as { changsheng12?: string }).changsheng12 as TrangSinhStage | undefined;
  const triad = stage ? triadOf(stage) : null;
  const group = palaceGroupOf(p.name);
  if (!stage || !triad || !group) return null;
  const i = BR.indexOf(branch);
  const members = [0, 4, 8].map((d) => {
    const b = BR[(i + d) % 12];
    const q = at(b)!;
    return { branch: b, palaceName: q.name, stage: (q as unknown as { changsheng12: string }).changsheng12 as TrangSinhStage };
  });
  return { branch, palaceName: p.name, stage, triad, group, members, isBody: !!p.isBodyPalace };
}

/** 4 bộ tam hợp của cả lá số: bộ sao nào rơi vào nhóm cung nào. */
export function trangSinhTriadsOfChart(astrolabe: Astrolabe): { triad: TrangSinhTriadKey; group: Exclude<PalaceGroupKey, "chung">; members: TrangSinhAtPalace["members"] }[] {
  const seen = new Set<string>();
  const out: ReturnType<typeof trangSinhTriadsOfChart> = [];
  for (const p of astrolabe.palaces) {
    const t = trangSinhAt(astrolabe, p.earthlyBranch);
    if (!t || seen.has(t.group)) continue;
    seen.add(t.group);
    out.push({ triad: t.triad, group: t.group, members: t.members });
  }
  return out;
}
