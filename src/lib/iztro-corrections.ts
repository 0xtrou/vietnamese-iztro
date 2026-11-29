/**
 * Khắc phục các bug khách quan của iztro (không phải khác biệt trường phái).
 *
 * Quy tắc thêm correction vào file này:
 * 1. Bug đó cả trường phái Việt VÀ Trung đều consensus là sai (không phải tradition).
 * 2. Có link issue trên upstream + ngày verify gần nhất.
 * 3. Khi upstream fix, xóa correction tương ứng.
 *
 * Khác biệt giữa hai trường phái KHÔNG nằm ở đây — xử lý qua LLM system prompt.
 */

/**
 * GHI CHÚ (2026-11): `vietnamize()` (viet-stars.ts) chạy SAU file này và đè độ sáng chính tinh + phụ tinh
 * hoàn toàn theo bảng Tân Biên (viet-brightness.ts) — nên correction độ sáng ở đây hiện không còn tác dụng
 * lên lá số của app (Thái Âm Dậu đã là Miếu trong bảng TTL). Giữ lại như lưới an toàn cho bug iztro #270.
 */
import type { Astrolabe } from "./iztro-service";

interface BrightnessCorrection {
  starName: string;
  branch: string;
  correctTo: string;
  reason: string;
  issueUrl: string;
  verifiedAt: string;
}

const BRIGHTNESS_CORRECTIONS: BrightnessCorrection[] = [
  {
    starName: "Thái Âm",
    branch: "Dậu",
    correctTo: "Vượng",
    reason:
      "Cả Trung (bảng iztro doc) và Việt (cụ Thiên Lương, Vũ Tài Lục) đều cho Thái Âm tại Dậu là Vượng/Miếu. iztro hiện trả 'Bất' — bug đã ack, chưa fix.",
    issueUrl: "https://github.com/SylarLong/iztro/issues/270",
    verifiedAt: "2026-04-26",
  },
];

export function applyKnownCorrections(astrolabe: Astrolabe): Astrolabe {
  for (const palace of astrolabe.palaces) {
    for (const star of palace.majorStars) {
      const fix = BRIGHTNESS_CORRECTIONS.find(
        (c) => c.starName === star.name && c.branch === palace.earthlyBranch,
      );
      if (fix) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (star as any).brightness = fix.correctTo;
      }
    }
    for (const star of palace.minorStars) {
      const fix = BRIGHTNESS_CORRECTIONS.find(
        (c) => c.starName === star.name && c.branch === palace.earthlyBranch,
      );
      if (fix) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (star as any).brightness = fix.correctTo;
      }
    }
  }
  return astrolabe;
}

export function listActiveCorrections(): BrightnessCorrection[] {
  return [...BRIGHTNESS_CORRECTIONS];
}
