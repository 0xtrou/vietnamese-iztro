/**
 * Phi hóa — đối chiếu tuvibacphai.com (2026-11-29), lá số DL 15/06/1990 giờ Dần, Nam: khớp 12/12 cung.
 * 1. Can Canh = Nhật Vũ Âm Đồng (Thái Âm hóa Khoa), thống nhất với Hóa gốc iztro.
 * 2. Hai cung trùng can cùng bắn 1 Hóa vào cùng sao → 2 mũi phi hóa thật, giữ đủ cung phát.
 */
import { describe, it, expect } from "vitest";
import { computeAstrolabe, resolveOutgoingPhiHoa, resolvePeriod } from "@/lib/iztro-service";
import { buildKnowledgeIndex, type KnowledgeDump } from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";

const a = computeAstrolabe({ name: "t", date: "1990-06-15", timeIndex: 2, gender: "male", calendar: "solar" });
const byBranch = (b: string) => a.palaces.find((p) => p.earthlyBranch === b)!;
const index = buildKnowledgeIndex({ version: "test" } as unknown as KnowledgeDump);
const period = resolvePeriod(a, "natal", new Date("2026-06-15"));

// Ghi chú TTL: bảng này theo tuvibacphai.com (Bắc phái), chỉ dùng cho can mà bảng Tứ Hóa Tân Biên 8.23 trùng Bắc phái — hiện
// cả 10 can đều trùng (xem tests/ttl-an-sao.test.ts; riêng Tân-Quyền sách in 'Thiên Lương' nhưng lá số mẫu dùng Thái Dương).
// Bảng tuvibacphai.com: chi → [Lộc, Quyền, Khoa, Kỵ] (tên cung đích; "tự" = tự hóa)
const REFERENCE: Record<string, string[]> = {
  "Tý": ["tự", "Tật Ách", "Phúc Đức", "Phụ Mẫu"],
  "Sửu": ["Phu Thê", "Tài Bạch", "Huynh Đệ", "Phúc Đức"],
  "Dần": ["Tài Bạch", "Tật Ách", "Phúc Đức", "Phụ Mẫu"],
  "Mão": ["Phu Thê", "Tài Bạch", "tự", "Phúc Đức"],
  "Thìn": ["Huynh Đệ", "Phu Thê", "Tật Ách", "Tử Nữ"],
  "Tỵ": ["Tử Nữ", "Huynh Đệ", "Phúc Đức", "Quan Lộc"],
  "Ngọ": ["Huynh Đệ", "tự", "Quan Lộc", "Phu Thê"],
  "Mùi": ["Quan Lộc", "Tử Nữ", "Tật Ách", "Tài Bạch"],
  "Thân": ["Thiên Di", "tự", "Phu Thê", "Huynh Đệ"],
  "Dậu": ["Phụ Mẫu", "Huynh Đệ", "Phúc Đức", "Tật Ách"],
  "Tuất": ["Tử Nữ", "Phụ Mẫu", "Quan Lộc", "tự"],
  "Hợi": ["tự", "Tử Nữ", "Phụ Mẫu", "Tử Nữ"],
};

describe("phi hóa xuất — khớp tuvibacphai.com", () => {
  for (const [branch, expected] of Object.entries(REFERENCE)) {
    it(`cung ${branch}`, () => {
      const got = resolveOutgoingPhiHoa(a, byBranch(branch)).map((o) => (o.isSelf ? "tự" : o.targetPalace));
      expect(got).toEqual(expected);
    });
  }

  it("can Canh hóa Khoa vào Thái Âm (không phải Thiên Phủ)", () => {
    const menh = byBranch("Thìn");
    expect(menh.heavenlyStem).toBe("Canh");
    const khoa = resolveOutgoingPhiHoa(a, menh).find((o) => o.key === "khoa")!;
    expect(khoa.starName).toBe("Thái Âm");
  });
});

describe("phi hóa nhập — giữ đủ cung phát khi trùng can", () => {
  it("Tài Bạch (Tý) nhận Hóa Quyền từ cả Huynh Đệ (Mão, Kỷ) và Tử Nữ (Sửu, Kỷ)", () => {
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace: byBranch("Tý"), period, index });
    const quyen = pack.phiHoaIn.filter((p) => p.key === "quyen" && p.starName === "Tham Lang");
    expect(quyen.map((q) => q.sourcePalaceName).sort()).toEqual(["Huynh Đệ", "Tử Nữ"]);
  });

  it("Tật Ách (Hợi) nhận Hóa Quyền Thái Âm từ cả Phu Thê (Dần, Mậu) và Tài Bạch (Tý, Mậu)", () => {
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace: byBranch("Hợi"), period, index });
    const quyen = pack.phiHoaIn.filter((p) => p.key === "quyen" && p.starName === "Thái Âm");
    expect(quyen.map((q) => q.sourcePalaceName).sort()).toEqual(["Phu Thê", "Tài Bạch"]);
  });
});
