/**
 * Cung Thân — helper dùng chung (UI, payload LLM, export).
 * Thân an theo tháng + giờ sinh, chỉ cư 6 cung: Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê.
 * iztro đánh dấu bằng palace.isBodyPalace (và astrolabe.earthlyBranchOfBodyPalace).
 * Mệnh = gốc khí chất bẩm sinh; Thân = nơi đời người dồn sức khi trưởng thành (thường đậm dần từ khoảng 30 tuổi).
 */
import type { Astrolabe } from "./iztro-service";

export const THAN_CU_PALACES = ["Mệnh", "Phúc Đức", "Quan Lộc", "Thiên Di", "Tài Bạch", "Phu Thê"] as const;

export interface BodyPalaceInfo {
  branch: string;
  /** Tên cung natal chứa Thân (key của bảng than_cu). */
  palaceName: string;
  /** Thân cư Mệnh */
  thanCuMenh: boolean;
}

export function bodyPalaceOf(astrolabe: Astrolabe): BodyPalaceInfo | null {
  const p =
    astrolabe.palaces.find((x) => x.isBodyPalace) ??
    astrolabe.palaces.find((x) => x.earthlyBranch === astrolabe.earthlyBranchOfBodyPalace);
  if (!p) return null;
  return { branch: p.earthlyBranch, palaceName: p.name, thanCuMenh: p.name === "Mệnh" };
}

export function isBodyBranch(astrolabe: Astrolabe, branch: string): boolean {
  return bodyPalaceOf(astrolabe)?.branch === branch;
}
