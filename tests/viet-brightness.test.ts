import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { VIET_BRIGHTNESS } from "@/lib/viet-brightness";

/**
 * Bảng độ sáng 14 chính tinh phái Việt (Thái Thứ Lang) — đã chốt với chủ dự án 2026-11-28.
 * Đổi bảng (content/stars.jsonl brightness_notes) phải đổi cả test này: tránh sửa nhầm âm thầm.
 */
const EXPECTED: Record<string, Record<string, string[]>> = {
  "Tử Vi": {
    "Bình": [
      "Tý",
      "Mão",
      "Dậu",
      "Hợi"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Miếu": [
      "Dần",
      "Tỵ",
      "Ngọ",
      "Thân"
    ],
    "Vượng": [
      "Thìn",
      "Tuất"
    ]
  },
  "Liêm Trinh": {
    "Vượng": [
      "Tý",
      "Dần",
      "Ngọ",
      "Thân"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Hãm": [
      "Mão",
      "Tỵ",
      "Dậu",
      "Hợi"
    ],
    "Miếu": [
      "Thìn",
      "Tuất"
    ]
  },
  "Thiên Đồng": {
    "Vượng": [
      "Tý"
    ],
    "Hãm": [
      "Sửu",
      "Thìn",
      "Ngọ",
      "Mùi",
      "Dậu",
      "Tuất"
    ],
    "Miếu": [
      "Dần",
      "Thân"
    ],
    "Đắc": [
      "Mão",
      "Tỵ",
      "Hợi"
    ]
  },
  "Vũ Khúc": {
    "Vượng": [
      "Tý",
      "Dần",
      "Ngọ",
      "Thân"
    ],
    "Miếu": [
      "Sửu",
      "Thìn",
      "Mùi",
      "Tuất"
    ],
    "Đắc": [
      "Mão",
      "Dậu"
    ],
    "Hãm": [
      "Tỵ",
      "Hợi"
    ]
  },
  "Thái Dương": {
    "Hãm": [
      "Tý",
      "Thân",
      "Dậu",
      "Tuất",
      "Hợi"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Vượng": [
      "Dần",
      "Mão",
      "Thìn"
    ],
    "Miếu": [
      "Tỵ",
      "Ngọ"
    ]
  },
  "Thiên Cơ": {
    "Đắc": [
      "Tý",
      "Sửu",
      "Ngọ",
      "Mùi"
    ],
    "Hãm": [
      "Dần",
      "Hợi"
    ],
    "Miếu": [
      "Mão",
      "Thìn",
      "Dậu",
      "Tuất"
    ],
    "Vượng": [
      "Tỵ",
      "Thân"
    ]
  },
  "Thiên Phủ": {
    "Miếu": [
      "Tý",
      "Dần",
      "Ngọ",
      "Thân"
    ],
    "Bình": [
      "Sửu",
      "Mão",
      "Dậu"
    ],
    "Vượng": [
      "Thìn",
      "Tuất"
    ],
    "Đắc": [
      "Tỵ",
      "Mùi",
      "Hợi"
    ]
  },
  "Thái Âm": {
    "Vượng": [
      "Tý",
      "Thân"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Hãm": [
      "Dần",
      "Mão",
      "Thìn",
      "Tỵ",
      "Ngọ"
    ],
    "Miếu": [
      "Dậu",
      "Tuất",
      "Hợi"
    ]
  },
  "Tham Lang": {
    "Hãm": [
      "Tý",
      "Mão",
      "Tỵ",
      "Ngọ",
      "Dậu",
      "Hợi"
    ],
    "Miếu": [
      "Sửu",
      "Mùi"
    ],
    "Đắc": [
      "Dần",
      "Thân"
    ],
    "Vượng": [
      "Thìn",
      "Tuất"
    ]
  },
  "Cự Môn": {
    "Vượng": [
      "Tý",
      "Dần",
      "Ngọ"
    ],
    "Hãm": [
      "Sửu",
      "Thìn",
      "Tỵ",
      "Mùi",
      "Tuất"
    ],
    "Miếu": [
      "Mão",
      "Dậu"
    ],
    "Đắc": [
      "Thân",
      "Hợi"
    ]
  },
  "Thiên Tướng": {
    "Vượng": [
      "Tý",
      "Thìn",
      "Ngọ",
      "Tuất"
    ],
    "Đắc": [
      "Sửu",
      "Tỵ",
      "Mùi",
      "Hợi"
    ],
    "Miếu": [
      "Dần",
      "Thân"
    ],
    "Hãm": [
      "Mão",
      "Dậu"
    ]
  },
  "Thiên Lương": {
    "Vượng": [
      "Tý",
      "Dần",
      "Mão",
      "Thân"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Miếu": [
      "Thìn",
      "Ngọ",
      "Tuất"
    ],
    "Hãm": [
      "Tỵ",
      "Dậu",
      "Hợi"
    ]
  },
  "Thất Sát": {
    "Miếu": [
      "Tý",
      "Dần",
      "Ngọ",
      "Thân"
    ],
    "Đắc": [
      "Sửu",
      "Mùi"
    ],
    "Hãm": [
      "Mão",
      "Thìn",
      "Dậu",
      "Tuất"
    ],
    "Vượng": [
      "Tỵ",
      "Hợi"
    ]
  },
  "Phá Quân": {
    "Miếu": [
      "Tý",
      "Ngọ"
    ],
    "Vượng": [
      "Sửu",
      "Mùi"
    ],
    "Hãm": [
      "Dần",
      "Mão",
      "Tỵ",
      "Thân",
      "Dậu",
      "Hợi"
    ],
    "Đắc": [
      "Thìn",
      "Tuất"
    ]
  }
};

describe("Độ sáng 14 chính tinh — bảng phái Việt", () => {
  for (const [star, groups] of Object.entries(EXPECTED)) {
    it(star, () => {
      for (const [level, branches] of Object.entries(groups)) {
        for (const b of branches) expect(VIET_BRIGHTNESS[star]?.[b], `${star} tại ${b}`).toBe(level);
      }
    });
  }

  it("các ô chủ dự án đã xác nhận", () => {
    expect(VIET_BRIGHTNESS["Cự Môn"]?.["Mùi"]).toBe("Hãm");
    expect(VIET_BRIGHTNESS["Liêm Trinh"]?.["Thìn"]).toBe("Miếu");
    expect(VIET_BRIGHTNESS["Thiên Phủ"]?.["Thìn"]).toBe("Vượng");
    expect(VIET_BRIGHTNESS["Thiên Lương"]?.["Dậu"]).toBe("Hãm");
  });

  it("lá số thật mang đúng độ sáng: Liêm Trinh + Thiên Phủ đồng cung tại Thìn → Miếu / Vượng", () => {
    // Liêm Phủ đóng Thìn/Tuất — quét tìm một lá số có Liêm Phủ tại Thìn.
    for (let y = 1960; y < 2000; y++) for (const h of [0, 3, 6, 9]) {
      const input: BirthInput = { name: "x", gender: "male", calendar: "solar", date: `${y}-${(y % 12) + 1}-${(y % 27) + 1}`, timeIndex: h };
      const a = computeAstrolabe(input);
      const p = a.palaces.find((x) => x.earthlyBranch === "Thìn")!;
      const names = p.majorStars.map((s) => s.name);
      if (names.includes("Liêm Trinh") && names.includes("Thiên Phủ")) {
        expect(p.majorStars.find((s) => s.name === "Liêm Trinh")!.brightness).toBe("Miếu");
        expect(p.majorStars.find((s) => s.name === "Thiên Phủ")!.brightness).toBe("Vượng");
        return;
      }
    }
    throw new Error("không tìm thấy lá số có Liêm Phủ tại Thìn");
  });
});
