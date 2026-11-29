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

/**
 * Phụ tinh + sao lẻ: Tân Biên (Vân Đằng Thái Thứ Lang, ấn bản Sài Gòn 1956, mục 3.14–3.32, bản scan
 * https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf) chỉ ghi chi "Đắc địa";
 * chi không ghi → để trống. Ngoại lệ (chủ dự án chốt 2026-11-29, phương án 1): các sao sách gọi rõ "hãm địa"
 * nhưng không liệt kê chi → mọi chi ngoài tập Đắc là Hãm (HAM_OUTSIDE_DAC).
 */
const HAM_OUTSIDE_DAC = new Set(["Kình Dương", "Đà La", "Văn Xương", "Văn Khúc", "Địa Không", "Địa Kiếp", "Thiên Riêu", "Tang Môn", "Bạch Hổ"]);
const MO = ["Thìn", "Tuất", "Sửu", "Mùi"];
const DAC_ONLY: Record<string, string[]> = {
  "Kình Dương": MO,
  "Đà La": MO,
  "Hỏa Tinh": ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ"],
  "Linh Tinh": ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ"],
  "Văn Xương": [...MO, "Tỵ", "Hợi"],
  "Văn Khúc": [...MO, "Tỵ", "Hợi"],
  "Địa Không": ["Dần", "Thân", "Tỵ", "Hợi"],
  "Địa Kiếp": ["Dần", "Thân", "Tỵ", "Hợi"],
  "Đại Hao": ["Dần", "Thân", "Mão", "Dậu"],
  "Tiểu Hao": ["Dần", "Thân", "Mão", "Dậu"],
  "Tang Môn": ["Dần", "Thân", "Mão", "Dậu"],
  "Bạch Hổ": ["Dần", "Thân", "Mão", "Dậu"],
  "Thiên Khốc": ["Tý", "Ngọ", "Mão", "Dậu", "Sửu", "Mùi"],
  "Thiên Hư": ["Tý", "Ngọ", "Mão", "Dậu", "Sửu", "Mùi"],
  "Thiên Mã": ["Tỵ", "Dần"],
  "Thiên Hình": ["Dần", "Thân", "Mão", "Dậu"],
  "Thiên Riêu": ["Dần", "Mão", "Dậu", "Tuất"],
};
const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

describe("Độ sáng phụ tinh — chỉ 'Đắc địa' theo Tân Biên", () => {
  for (const [star, dac] of Object.entries(DAC_ONLY)) {
    it(star, () => {
      for (const b of BRANCHES) {
        expect(VIET_BRIGHTNESS[star]?.[b], `${star} tại ${b}`).toBe(dac.includes(b) ? "Đắc" : HAM_OUTSIDE_DAC.has(star) ? "Hãm" : undefined);
      }
    });
  }

  it("sao Tân Biên không có bảng độ sáng → không có trong bảng", () => {
    for (const s of ["Tả Phù", "Hữu Bật", "Thiên Khôi", "Thiên Việt", "Lộc Tồn", "Đào Hoa", "Hồng Loan", "Thiên Hỷ", "Cô Thần", "Quả Tú", "Thiên Không", "Tuần", "Triệt"]) {
      expect(VIET_BRIGHTNESS[s], s).toBeUndefined();
    }
  });

  it("toàn bộ bảng chỉ gồm 14 chính tinh + các phụ tinh/sao lẻ ở trên", () => {
    expect(Object.keys(VIET_BRIGHTNESS).sort()).toEqual([...Object.keys(EXPECTED), ...Object.keys(DAC_ONLY)].sort());
  });

  it("14 chính tinh: đủ 12 chi, mỗi chi đúng một mức", () => {
    for (const [star, groups] of Object.entries(EXPECTED)) {
      const all = Object.values(groups).flat();
      expect([...all].sort(), star).toEqual([...BRANCHES].sort());
    }
  });

  it("lá số thật: độ sáng phụ tinh theo bảng, chi không ghi thì trống", () => {
    let seen = 0;
    for (let y = 1970; y < 1990; y++) for (const h of [0, 4, 8]) {
      const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${(y % 12) + 1}-${(y % 27) + 1}`, timeIndex: h });
      for (const p of a.palaces) {
        for (const s of [...p.minorStars, ...p.adjectiveStars] as unknown as { name: string; brightness?: string }[]) {
          const want = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch];
          if (["Kình Dương", "Thiên Khôi", "Thiên Hình", "Văn Xương"].includes(s.name)) {
            expect(s.brightness || undefined, `${s.name}@${p.earthlyBranch}`).toBe(want);
            seen++;
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(20);
  });
});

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
