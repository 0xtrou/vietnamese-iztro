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
import { vietStarName, vietSuiqianName } from "./viet-names";
import { VIET_BRIGHTNESS } from "./viet-brightness";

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

type Writable = { name: string; brightness?: string };
type RingPalace = { changsheng12?: string; boshi12?: string; jiangqian12?: string; suiqian12?: string };

/**
 * Đổi lá số iztro sang phái Việt (gọi ngay sau iztro, trước addVietStars):
 * 1. Tên sao + tên trong 4 vòng → tên phái Việt (viet-names.ts).
 * 2. Độ sáng → bảng phái Việt (Tân Biên) (viet-brightness.ts, sinh từ content).
 * 3. Tuần: iztro chỉ đặt 1 cung; phái Việt Tuần án 2 cung kề (cặp dương–âm) → thêm "Tuần" vào cung còn lại.
 *    Triệt: iztro đã đặt 2 cung (Triệt Lộ + Không Vong) → sau bước 1 cả hai thành "Triệt".
 * Idempotent.
 */
export function vietnamize(astrolabe: Astrolabe): Astrolabe {
  for (const p of astrolabe.palaces) {
    for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars] as unknown as Writable[]) {
      s.name = vietStarName(s.name);
    }
    // Chính tinh + phụ tinh: độ sáng CHỈ theo bảng TTL; chi sách không ghi → xoá độ sáng iztro (để trống, không bịa).
    for (const s of [...p.majorStars, ...p.minorStars] as unknown as Writable[]) {
      s.brightness = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch] ?? "";
    }
    // Sao lẻ (Hình, Riêu, Khốc, Hư, Hao, Tang, Hổ…): iztro không có độ sáng; chỉ gán khi Tân Biên ghi "đắc địa".
    for (const s of p.adjectiveStars as unknown as Writable[]) {
      const b = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch];
      if (b) s.brightness = b;
    }
    const rp = p as unknown as RingPalace;
    if (rp.changsheng12) rp.changsheng12 = vietStarName(rp.changsheng12);
    if (rp.boshi12) rp.boshi12 = vietStarName(rp.boshi12);
    if (rp.jiangqian12) rp.jiangqian12 = vietStarName(rp.jiangqian12);
    if (rp.suiqian12) rp.suiqian12 = vietSuiqianName(rp.suiqian12);
  }

  const tuan = astrolabe.palaces.filter((p) => p.adjectiveStars.some((s) => (s.name as string) === "Tuần"));
  if (tuan.length === 1) {
    const i = BRANCHES.indexOf(tuan[0].earthlyBranch);
    const partner = BRANCHES[i % 2 === 0 ? (i + 1) % 12 : (i + 11) % 12];
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === partner);
    if (palace) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const star = new (FunctionalStar as any)({ name: "Tuần", type: "helper", scope: "origin" });
      star.setPalace?.(palace);
      star.setAstrolabe?.(astrolabe);
      palace.adjectiveStars.push(star);
    }
  }
  return astrolabe;
}
