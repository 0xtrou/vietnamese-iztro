import { describe, expect, it } from "vitest";
import { elementOf, type Element } from "@/lib/star-elements";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { calculateCanXuong } from "@/lib/can-xuong";
import type { Astrolabe } from "@/lib/iztro-service";

// Nguồn: Vân Đằng Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên (Sài Gòn 1956), mục 3 "Đặc tính các sao".
// Hành chính (trước chữ "đới").
const TTL: Record<string, Element> = {
  "Tử Vi": "tho", "Liêm Trinh": "hoa", "Thiên Đồng": "thuy", "Vũ Khúc": "kim", "Thái Dương": "hoa",
  "Thiên Cơ": "moc", "Thiên Phủ": "tho", "Thái Âm": "thuy", "Tham Lang": "thuy", "Cự Môn": "thuy",
  "Thiên Tướng": "thuy", "Thiên Lương": "moc", "Thất Sát": "kim", "Phá Quân": "thuy",
  "Kình Dương": "kim", "Đà La": "kim", "Hỏa Tinh": "hoa", "Linh Tinh": "hoa",
  "Văn Xương": "kim", "Văn Khúc": "thuy", "Thiên Khôi": "hoa", "Thiên Việt": "hoa",
  "Tả Phù": "tho", "Hữu Bật": "thuy", "Lộc Tồn": "tho", "Địa Kiếp": "hoa", "Địa Không": "hoa",
  "Thiên Không": "hoa", "Đại Hao": "hoa", "Tiểu Hao": "hoa", "Tang Môn": "moc", "Bạch Hổ": "kim",
  "Thiên Khốc": "thuy", "Thiên Hư": "thuy", "Thiên Mã": "hoa", "Thiên Hình": "hoa", "Thiên Riêu": "thuy",
  "Long Trì": "thuy", "Phượng Các": "moc", "Tam Thai": "thuy", "Bát Tọa": "moc", "Ân Quang": "moc",
  "Thiên Quý": "tho", "Đào Hoa": "moc", "Hàm Trì": "moc", "Hồng Loan": "thuy", "Thiên Hỷ": "thuy",
  "Thai Phụ": "kim", "Phong Cáo": "tho", "Quốc Ấn": "tho", "Đường Phù": "moc", "Thiên Thọ": "tho",
  "Bác Sỹ": "thuy", "Bác Sĩ": "thuy", "Hoa Cái": "kim", "Thiên Trù": "tho", "Thiên Quan": "hoa",
  "Thiên Phúc": "tho", "Giải Thần": "moc", "Thiên Đức": "hoa", "Nguyệt Đức": "hoa",
  "Cô Thần": "tho", "Quả Tú": "tho", "Thiên Thương": "tho", "Thiên Sứ": "thuy", "Kiếp Sát": "hoa",
  "Lưu Hà": "thuy", "Phá Toái": "hoa", "Thiên Tài": "tho", "Thái Tuế": "hoa", "Thiếu Dương": "hoa",
  "Thiếu Âm": "thuy", "Quan Phù": "hoa", "Tử Phù": "hoa", "Trực Phù": "hoa", "Tuế Phá": "hoa",
  "Long Đức": "thuy", "Phúc Đức": "tho", "Điếu Khách": "hoa", "Lực Sỹ": "hoa", "Lực Sĩ": "hoa",
  "Thanh Long": "thuy", "Tướng Quân": "moc", "Tấu Thư": "kim", "Phi Liêm": "hoa", "Hỉ Thần": "hoa",
  "Bệnh Phù": "tho", "Phục Binh": "hoa", "Quan Phủ": "hoa",
};

describe("ngũ hành sao theo Thái Thứ Lang (Tân Biên)", () => {
  for (const [name, el] of Object.entries(TTL)) {
    it(`${name} = ${el}`, () => expect(elementOf(name)).toBe(el));
  }
});

// 30 cặp nạp âm theo thứ tự 60 Hoa Giáp (mỗi cặp 2 năm liền nhau).
const NAYIN = [
  "Hải Trung Kim", "Lư Trung Hỏa", "Đại Lâm Mộc", "Lộ Bàng Thổ", "Kiếm Phong Kim",
  "Sơn Đầu Hỏa", "Giản Hạ Thủy", "Thành Đầu Thổ", "Bạch Lạp Kim", "Dương Liễu Mộc",
  "Tuyền Trung Thủy", "Ốc Thượng Thổ", "Thích Lịch Hỏa", "Tùng Bách Mộc", "Trường Lưu Thủy",
  "Sa Trung Kim", "Sơn Hạ Hỏa", "Bình Địa Mộc", "Bích Thượng Thổ", "Kim Bạch Kim",
  "Phú Đăng Hỏa", "Thiên Hà Thủy", "Đại Trạch Thổ", "Thoa Xuyến Kim", "Tang Đố Mộc",
  "Đại Khê Thủy", "Sa Trung Thổ", "Thiên Thượng Hỏa", "Thạch Lựu Mộc", "Đại Hải Thủy",
];
const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const EL_OF = (n: string) => n.split(" ").at(-1)!;

describe("nạp âm 60 Hoa Giáp", () => {
  it("đủ 60 năm đúng tên và hành", () => {
    for (let i = 0; i < 60; i++) {
      const y = `${STEMS[i % 10]} ${BRANCHES[i % 12]}`;
      const a = { chineseDate: `${y} - Giáp Tý - Giáp Tý - Giáp Tý`, gender: "Nam", fiveElementsClass: "Thủy Nhị Cục", palaces: [] } as unknown as Astrolabe;
      const info = buildChartCenterInfo(a)!;
      expect(info.menhNapAm, y).toBe(NAYIN[Math.floor(i / 2)]);
      expect(info.menhNapAmElement, y).toBe(EL_OF(NAYIN[Math.floor(i / 2)]));
    }
  });
});

describe("cân xương (bảng Viên Thiên Cương)", () => {
  const calc = (y: number, m: number, d: number, h: number) =>
    calculateCanXuong({ lunarYear: y, lunarMonth: m, lunarDay: d, hourBranchIndex: h });
  it("Giáp Tý T1 ngày 1 giờ Tý = 3 lượng 9 chỉ", () => {
    const r = calc(1984, 1, 1, 0);
    expect(r.totalChi).toBe(12 + 6 + 5 + 16);
    expect(r.formatted).toBe("3 lượng 9 chỉ");
  });
  it("trọng lượng năm: Kỷ Mão 1999 = 1 lượng 9, Bính Tý 1996 = 1 lượng 6, Mậu Tý 2008 = 1 lượng 5", () => {
    expect(calc(1999, 1, 1, 1).parts[0]).toMatchObject({ value: "Kỷ Mão", weightChi: 19 });
    expect(calc(1996, 1, 1, 1).parts[0]).toMatchObject({ value: "Bính Tý", weightChi: 16 });
    expect(calc(2008, 1, 1, 1).parts[0]).toMatchObject({ value: "Mậu Tý", weightChi: 15 });
  });
  it("khoảng tổng nhỏ nhất 2 lượng 1 và lớn nhất 7 lượng 1", () => {
    let min = 99, max = 0;
    for (let y = 1984; y < 2044; y++)
      for (let m = 1; m <= 12; m++)
        for (let d = 1; d <= 30; d++)
          for (let h = 0; h < 12; h++) {
            const t = calc(y, m, d, h).totalChi;
            min = Math.min(min, t);
            max = Math.max(max, t);
          }
    expect([min, max]).toEqual([21, 71]);
  });
});
