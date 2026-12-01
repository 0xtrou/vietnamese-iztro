import type { Astrolabe } from "./iztro-service";

/**
 * Lai Nhân cung: cung có thiên can trùng thiên can năm sinh (năm can chi theo cấu hình lá số).
 * Can năm lặp ở cả hai cung (Tý, Sửu mượn lại can của Dần, Mão) thì lấy cung không phải Tý, Sửu.
 */
export function laiNhanCung(astrolabe: Astrolabe): { name: string; branch: string; stem: string } | null {
  const stem = String(astrolabe.chineseDate ?? "").trim().split(/\s+/)[0];
  if (!stem) return null;
  const hits = astrolabe.palaces.filter((p) => String(p.heavenlyStem) === stem);
  if (!hits.length) return null;
  const p = hits.find((x) => x.earthlyBranch !== "Tý" && x.earthlyBranch !== "Sửu") ?? hits[0];
  return { name: String(p.name), branch: String(p.earthlyBranch), stem };
}
