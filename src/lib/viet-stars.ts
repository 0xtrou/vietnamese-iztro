/**
 * Sao phái Việt mà iztro (bộ sao phái Trung Hoa) không an. Bổ sung vào lá số SAU khi iztro an xong,
 * để mọi nơi dùng astrolabe (ô cung, trang cung, payload LLM, MCP, llm.md, PDF) đều thấy.
 *
 * Quy tắc (Thái Thứ Lang, đã chốt với chủ dự án 2026-11-28):
 * - Quốc Ấn: từ cung Lộc Tồn kể là 1, đếm THUẬN đến cung thứ 9 → Lộc Tồn + 8. Không phụ thuộc giới tính
 *   (khác vòng Bác Sĩ: Tướng Quân = Lộc Tồn ± 4 theo âm dương nam nữ).
 * - Đường Phù: từ cung Lộc Tồn kể là 1, đếm NGHỊCH đến cung thứ 8 → Lộc Tồn − 7.
 */
import FunctionalStar from "iztro/lib/star/FunctionalStar";
import type { Astrolabe } from "./iztro-service";

export const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export interface VietStarRule {
  name: string;
  /** Khoảng cách theo chiều thuận (Tý → Sửu → …) tính từ cung Lộc Tồn. */
  offsetFromLocTon: number;
}

export const VIET_STARS: VietStarRule[] = [
  { name: "Quốc Ấn", offsetFromLocTon: 8 },
  { name: "Đường Phù", offsetFromLocTon: -7 },
];

/** Chi của cung chứa Lộc Tồn (iztro xếp Lộc Tồn vào minorStars). */
export function locTonBranch(astrolabe: Astrolabe): string | null {
  for (const p of astrolabe.palaces) {
    const all = [...p.majorStars, ...p.minorStars, ...p.adjectiveStars];
    if (all.some((s) => s.name === "Lộc Tồn")) return p.earthlyBranch;
  }
  return null;
}

export function shiftBranch(branch: string, n: number): string {
  const i = BRANCHES.indexOf(branch);
  return BRANCHES[(((i + n) % 12) + 12) % 12];
}

/** Thêm Quốc Ấn, Đường Phù vào adjectiveStars. Idempotent: gọi lại không thêm trùng. */
export function addVietStars(astrolabe: Astrolabe): Astrolabe {
  const lt = locTonBranch(astrolabe);
  if (!lt) return astrolabe;
  for (const rule of VIET_STARS) {
    const target = shiftBranch(lt, rule.offsetFromLocTon);
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === target);
    if (!palace) continue;
    if (astrolabe.palaces.some((p) => p.adjectiveStars.some((s) => s.name === rule.name))) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const star = new (FunctionalStar as any)({ name: rule.name, type: "helper", scope: "origin" });
    star.setPalace?.(palace);
    star.setAstrolabe?.(astrolabe);
    palace.adjectiveStars.push(star);
  }
  return astrolabe;
}
