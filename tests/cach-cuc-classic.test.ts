/**
 * Cách cục kinh điển (Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên, mục Phân Cục) + các mở rộng của engine.
 * Mỗi luật: ít nhất 1 lá số THẬT (qua computeAstrolabe, cùng đường an sao với app) khớp đúng cung kỳ vọng
 * và 1 lá số thật không khớp ở cung nào. Thêm vài ca "suýt khớp" dựng tay để chốt biên điều kiện.
 * Lá số mẫu tìm bằng quét ngày sinh (scratch), phụ thuộc bảng độ sáng hiện hành: đổi viet-brightness thì chạy lại.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { buildChartStars } from "@/lib/interpretation/chart-stars";
import { KNOWN_POSITION_TYPES, ruleMatchesPalace, type AstrolabeLike, type CachCucRule, type PalaceLike } from "@/lib/cach-cuc-engine";

type Row = CachCucRule & { vi_label: string; name: string; description: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};

type Born = [number, number, number, number, "male" | "female"];
const input = ([y, m, d, h, g]: Born): BirthInput => ({
  name: "x", gender: g, calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h,
});
const chartOf = (b: Born) => computeAstrolabe(input(b)) as unknown as AstrolabeLike;
/** Danh sách "chi/cung" mà luật thành lập trong lá số. */
const matches = (name: string, a: AstrolabeLike) =>
  a.palaces.filter((p) => ruleMatchesPalace(RULE(name), a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

// [năm, tháng, ngày, giờ, giới] khớp ở cung `at`; `neg` là lá số không khớp ở cung nào.
const CASES: Record<string, { pos: [...Born, string]; neg: Born | null }> = {
  "Co Qua Giap Menh": { pos: [1980,3,25,8,"female","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "dao_hoa_kiep_sat_giap_menh": { pos: [1928,3,23,10,"female","Tỵ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Khoa Quyền Lộc tại Mệnh": { pos: [1956,2,24,3,"male","Hợi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Mã đầu đới kiếm": { pos: [2016,9,20,3,"male","Ngọ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "tue_ho_giap_menh": { pos: [1952,11,23,3,"female","Thân/Mệnh"], neg: [1978,4,18,11,"female"] },
  // Phủ, Tướng luôn cùng vòng tam hợp và Thiên Phủ gần như luôn sáng: xét mọi cung thì lá số nào cũng có (không có mẫu âm).
  "Phu Tuong Trieu Vien": { pos: [1928,3,23,10,"female","Tỵ/Mệnh"], neg: null },
  "Nhat Chieu Loi Mon": { pos: [1920,11,9,11,"female","Mão/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Nguyet Lang Thien Mon": { pos: [1920,11,9,11,"female","Hợi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Minh Chau Xuat Hai": { pos: [1993,4,10,4,"male","Tý/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Kim Du Phu Gia": { pos: [2017,10,21,9,"female","Sửu/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Kim Du Phu Gia Thieu": { pos: [1965,4,14,9,"male","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Quan Than Khanh Hoi": { pos: [1988,6,15,4,"female","Dần/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Phu Bat Cung Chu": { pos: [1963,8,20,8,"male","Thìn/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Tu Phu Trieu Vien": { pos: [1928,3,23,10,"female","Tỵ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "That Sat Trieu Dau": { pos: [1980,8,21,10,"female","Dần/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Thach Trung An Ngoc": { pos: [1911,2,28,2,"male","Tý/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Tham Vu Dong Hanh": { pos: [1950,11,3,9,"male","Sửu/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Cu Nhat Dong Cung Tai Menh": { pos: [1944,11,15,2,"male","Thân/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Toa Quy Huong Quy": { pos: [1984,3,15,0,"male","Mùi/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Van Que Van Hoa": { pos: [2017,10,21,9,"female","Sửu/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Nhat Nguyet Phan Boi": { pos: [1960,12,14,9,"male","Dần/Mệnh"], neg: [1978,1,18,0,"female"] },
  "Anh Tinh Nhap Mieu": { pos: [1998,3,5,3,"male","Tý/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Loc Hop Uyen Uong": { pos: [1978,4,18,11,"female","Tỵ/Mệnh"], neg: [1980,3,25,8,"female"] },
  "Kinh Duong Nhap Mieu": { pos: [1933,6,7,9,"male","Sửu/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Ma Lac Khong Vong": { pos: [1932,2,22,0,"male","Dần/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Binh Hinh Tuong An": { pos: [1968,9,3,11,"male","Dậu/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Vu Khuc Thu Vien": { pos: [1997,6,18,7,"male","Mão/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Tham Hoa Tuong Phung": { pos: [1998,3,5,3,"male","Thìn/Quan Lộc"], neg: [1978,4,18,11,"female"] },
  "Nhat Nguyet Chieu Bich": { pos: [1980,3,25,8,"female","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Kim San Quang Huy": { pos: [1985,9,10,2,"male","Ngọ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Loc Ma Boi An": { pos: [2007,11,21,6,"male","Tỵ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Nhat Nguyet Chieu Hu Khong": { pos: [1980,3,25,8,"female","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Hinh Tu Giap An": { pos: [2017,10,22,4,"male","Ngọ/Mệnh"], neg: [1978,4,18,11,"female"] },
};

describe("cách cục kinh điển — lá số thật", () => {
  it.each(Object.entries(CASES))("%s", (name, c) => {
    const at = c.pos[5];
    const pos = chartOf(c.pos.slice(0, 5) as Born);
    expect(matches(name, pos), `${name} phải khớp tại ${at}`).toContain(at);
    if (c.neg) expect(matches(name, chartOf(c.neg)), `${name} không được khớp ở lá số mẫu âm`).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Lá số dựng tay: các ca "suýt khớp" để chốt biên điều kiện.

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const PALACE_NAMES = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"];
type Put = { major?: [string, string?, string?][]; minor?: [string, string?][]; adj?: string[]; ring?: Partial<Pick<PalaceLike, "changsheng12" | "boshi12" | "jiangqian12" | "suiqian12">> };
/** `menh` = chi của cung Mệnh; cung kế tiếp theo chiều Tý → Sửu là Phụ Mẫu, Phúc Đức, … như lá số thật. */
function synth(menh: string, put: Record<string, Put>): AstrolabeLike {
  const m = BR.indexOf(menh);
  return {
    palaces: BR.map((b, i) => {
      const s = put[b] ?? {};
      return {
        name: PALACE_NAMES[(i - m + 12) % 12], earthlyBranch: b,
        majorStars: (s.major ?? []).map(([name, brightness, mutagen]) => ({ name, brightness, mutagen })),
        minorStars: (s.minor ?? []).map(([name, brightness]) => ({ name, brightness })),
        adjectiveStars: (s.adj ?? []).map((name) => ({ name })),
        ...(s.ring ?? {}),
      };
    }),
  };
}
const at = (name: string, a: AstrolabeLike, branch: string) => ruleMatchesPalace(RULE(name), a, branch);

describe("cách cục kinh điển — ca suýt khớp", () => {
  it("Nhật chiếu Lôi Môn: Thái Dương ở Mão và cung phải là Mệnh hoặc Quan Lộc", () => {
    const sun = { Mão: { major: [["Thái Dương", "Vượng"]] as [string, string][] } };
    expect(at("Nhat Chieu Loi Mon", synth("Mão", sun), "Mão")).toBe(true); // Mệnh
    expect(at("Nhat Chieu Loi Mon", synth("Hợi", sun), "Mão")).toBe(true); // Quan Lộc
    expect(at("Nhat Chieu Loi Mon", synth("Tý", sun), "Mão")).toBe(false); // Mão là Điền Trạch
    expect(at("Nhat Chieu Loi Mon", synth("Dần", { Dần: { major: [["Thái Dương", "Vượng"]] } }), "Dần")).toBe(false); // sai chi
  });

  it("Nguyệt lãng Thiên Môn: Thái Âm ở Hợi, ở Mệnh/Quan Lộc", () => {
    const moon = { Hợi: { major: [["Thái Âm", "Miếu"]] as [string, string][] } };
    expect(at("Nguyet Lang Thien Mon", synth("Hợi", moon), "Hợi")).toBe(true);
    expect(at("Nguyet Lang Thien Mon", synth("Tý", moon), "Hợi")).toBe(false); // Hợi là Huynh Đệ
  });

  it("Minh Châu xuất hải (Nguyệt sinh Thương hải): Thái Âm ở Tý, ở Mệnh/Quan Lộc", () => {
    const moon = { Tý: { major: [["Thái Âm", "Vượng"]] as [string, string][] } };
    expect(at("Minh Chau Xuat Hai", synth("Tý", moon), "Tý")).toBe(true);
    expect(at("Minh Chau Xuat Hai", synth("Sửu", moon), "Tý")).toBe(false); // Tý là Huynh Đệ
    expect(at("Minh Chau Xuat Hai", synth("Hợi", { Hợi: { major: [["Thái Âm", "Miếu"]] } }), "Hợi")).toBe(false); // sai chi
  });

  it("Mã đầu đới kiếm: Kình Dương tọa Mệnh tại Ngọ", () => {
    const k = { Ngọ: { minor: [["Kình Dương"]] as [string][] } };
    expect(at("Mã đầu đới kiếm", synth("Ngọ", k), "Ngọ")).toBe(true);
    expect(at("Mã đầu đới kiếm", synth("Tý", k), "Ngọ")).toBe(false); // Ngọ không phải Mệnh
    expect(at("Mã đầu đới kiếm", synth("Tý", { Tý: { minor: [["Kình Dương"]] } }), "Tý")).toBe(false); // Mệnh nhưng sai chi
  });

  it("Mã đầu đới kiếm cũ (Thiên Mã + Kình Dương đồng cung) đã bỏ: Kình Dương không bao giờ ở Dần Thân Tỵ Hợi", () => {
    const r = RULE("Mã đầu đới kiếm");
    expect(r.required_stars).toEqual(["Kình Dương"]);
    expect(r.branch_constraints?.branches).toEqual(["Ngọ"]);
  });

  it("Thất Sát triều Đẩu: Sát ở Dần/Thân + Tử Phủ đồng cung xung chiếu", () => {
    const good = synth("Dần", { Dần: { major: [["Thất Sát", "Miếu"]] }, Thân: { major: [["Tử Vi", "Miếu"], ["Thiên Phủ", "Miếu"]] } });
    expect(at("That Sat Trieu Dau", good, "Dần")).toBe(true);
    const onlyTu = synth("Dần", { Dần: { major: [["Thất Sát", "Miếu"]] }, Thân: { major: [["Tử Vi", "Miếu"]] } });
    expect(at("That Sat Trieu Dau", onlyTu, "Dần")).toBe(false);
    const tyNgo = synth("Tý", { Tý: { major: [["Thất Sát", "Miếu"]] }, Ngọ: { major: [["Tử Vi", "Miếu"], ["Thiên Phủ", "Miếu"]] } });
    expect(at("That Sat Trieu Dau", tyNgo, "Tý")).toBe(false); // Thái Thứ Lang chỉ nhận Dần Thân
  });

  it("Thạch trung ẩn ngọc: Cự Môn Mệnh Tý/Ngọ + đủ Khoa Quyền Lộc hội", () => {
    const base = (hoa: string[]) => synth("Tý", {
      Tý: { major: [["Cự Môn", "Vượng"]] },
      Thìn: { major: [["Thiên Cơ", "Miếu", hoa[0]]] }, Thân: { major: [["Thiên Lương", "Vượng", hoa[1]]] }, Ngọ: { major: [["Thái Âm", "Hãm", hoa[2]]] },
    });
    expect(at("Thach Trung An Ngoc", base(["Khoa", "Quyền", "Lộc"]), "Tý")).toBe(true);
    expect(at("Thach Trung An Ngoc", base(["Khoa", "Quyền", undefined as unknown as string]), "Tý")).toBe(false); // thiếu Lộc
    const mao = synth("Mão", { Mão: { major: [["Cự Môn", "Miếu"]] }, Mùi: { major: [["Thiên Cơ", "Miếu", "Khoa"]] }, Hợi: { major: [["Thiên Lương", "Vượng", "Quyền"]] }, Dậu: { major: [["Thái Âm", "Miếu", "Lộc"]] } });
    expect(at("Thach Trung An Ngoc", mao, "Mão")).toBe(false); // sai chi
  });

  it("Tọa Quý hướng Quý: một sao tọa, sao kia chiếu (tam phương tứ chính), không phải giáp", () => {
    const hop = synth("Tý", { Tý: { minor: [["Thiên Khôi"]] }, Thân: { minor: [["Thiên Việt"]] } }); // Thân là tam hợp của Tý
    expect(at("Toa Quy Huong Quy", hop, "Tý")).toBe(true);
    const doi = synth("Sửu", { Sửu: { minor: [["Thiên Việt"]] }, Mùi: { minor: [["Thiên Khôi"]] } });
    expect(at("Toa Quy Huong Quy", doi, "Sửu")).toBe(true);
    const giap = synth("Tý", { Tý: { minor: [["Thiên Khôi"]] }, Sửu: { minor: [["Thiên Việt"]] } });
    expect(at("Toa Quy Huong Quy", giap, "Tý")).toBe(false);
    const neither = synth("Tý", { Sửu: { minor: [["Thiên Khôi"]] }, Tý: { minor: [["Thiên Việt"]] }, Ngọ: {} });
    expect(at("Toa Quy Huong Quy", neither, "Tý")).toBe(false); // Khôi ở cung kề, không chiếu
  });

  it("Mã lạc không vong: Thiên Mã tọa Mệnh gặp Tuần hoặc Triệt", () => {
    const m = (adj: string[]) => synth("Dần", { Dần: { minor: [["Thiên Mã"]], adj } });
    expect(at("Ma Lac Khong Vong", m(["Tuần"]), "Dần")).toBe(true);
    expect(at("Ma Lac Khong Vong", m(["Triệt"]), "Dần")).toBe(true);
    expect(at("Ma Lac Khong Vong", m([]), "Dần")).toBe(false);
    expect(at("Ma Lac Khong Vong", synth("Tý", { Dần: { minor: [["Thiên Mã"]], adj: ["Tuần"] } }), "Dần")).toBe(false); // Dần không phải Mệnh
  });

  it("Lộc hợp uyên ương: Lộc Tồn và Hóa Lộc cùng cung hoặc nhị hợp, ở Mệnh/Quan Lộc", () => {
    const base = (hoaAt: string) => synth("Tý", hoaAt === "Tý"
      ? { Tý: { minor: [["Lộc Tồn"]], major: [["Tham Lang", "Hãm", "Lộc"]] } }
      : { Tý: { minor: [["Lộc Tồn"]] }, [hoaAt]: { major: [["Tham Lang", "Hãm", "Lộc"]] } });
    expect(at("Loc Hop Uyen Uong", base("Sửu"), "Tý")).toBe(true); // Tý–Sửu nhị hợp
    expect(at("Loc Hop Uyen Uong", base("Tý"), "Tý")).toBe(true); // đồng cung
    expect(at("Loc Hop Uyen Uong", base("Ngọ"), "Tý")).toBe(false); // xung chiếu, không phải nhị hợp
    expect(at("Loc Hop Uyen Uong", synth("Tý", { Sửu: { minor: [["Lộc Tồn"]] }, Tý: { major: [["Tham Lang", "Hãm", "Lộc"]] } }), "Sửu")).toBe(false); // Sửu là Phụ Mẫu
  });

  it("Kim Dư phù giá: Tử Vi sáng tọa Mệnh/Quan Lộc, Tả Hữu (hoặc Thiếu Dương Thiếu Âm) kẹp hai bên", () => {
    const base = (l: Put, r: Put, hl = "Đắc") => synth("Tý", { Tý: { major: [["Tử Vi", hl]] }, Hợi: l, Sửu: r });
    expect(at("Kim Du Phu Gia", base({ minor: [["Tả Phù"]] }, { minor: [["Hữu Bật"]] }), "Tý")).toBe(true);
    expect(at("Kim Du Phu Gia", base({ minor: [["Tả Phù"], ["Hữu Bật"]] }, {}), "Tý")).toBe(false); // cùng một bên
    expect(at("Kim Du Phu Gia", base({ minor: [["Tả Phù"]] }, { minor: [["Hữu Bật"]] }, "Bình"), "Tý")).toBe(false); // Tử Vi không sáng
    expect(at("Kim Du Phu Gia Thieu", base({ ring: { suiqian12: "Thiếu Dương" } }, { ring: { suiqian12: "Thiếu Âm" } }), "Tý")).toBe(true);
    expect(at("Kim Du Phu Gia Thieu", base({ ring: { suiqian12: "Thiếu Dương" } }, {}), "Tý")).toBe(false);
  });

  it("Phủ Tướng triều viên / Tử Phủ triều viên: một sao tọa thủ SÁNG, sao kia chiếu", () => {
    const pt = (phu: string) => synth("Tý", { Tý: { major: [["Thiên Phủ", phu]] }, Thìn: { major: [["Thiên Tướng", "Bình"]] } });
    expect(at("Phu Tuong Trieu Vien", pt("Miếu"), "Tý")).toBe(true);
    expect(at("Phu Tuong Trieu Vien", pt("Hãm"), "Tý")).toBe(false); // sao tọa thủ không sáng
    // Tướng tọa Mệnh sáng, Phủ chiếu từ cung không phải Mệnh/Quan: vẫn khớp tại Mệnh
    const tp = synth("Tý", { Tý: { major: [["Tử Vi", "Miếu"]] }, Thân: { major: [["Thiên Phủ", "Hãm"]] } });
    expect(at("Tu Phu Trieu Vien", tp, "Tý")).toBe(true);
    expect(at("Tu Phu Trieu Vien", synth("Tý", { Tý: { major: [["Tử Vi", "Miếu"]] } }), "Tý")).toBe(false); // không có Phủ chiếu
    const notMenh = synth("Sửu", { Tý: { major: [["Tử Vi", "Miếu"]] }, Thân: { major: [["Thiên Phủ", "Hãm"]] } });
    expect(at("Tu Phu Trieu Vien", notMenh, "Tý")).toBe(true); // cách chính tinh xét mọi cung (chốt 2026-12-01)
  });

  it("Quân Thần khánh hội: Tử Vi sáng + Tả Hữu + ít nhất 4/6 sao Xương Khúc Khôi Việt Long Phượng", () => {
    const six = [["Văn Xương"], ["Văn Khúc"], ["Thiên Khôi"], ["Thiên Việt"]] as [string][];
    const mk = (extra: [string][]) => synth("Tý", {
      Tý: { major: [["Tử Vi", "Miếu"]], minor: [["Tả Phù"], ["Hữu Bật"], ...extra] },
    });
    expect(at("Quan Than Khanh Hoi", mk(six), "Tý")).toBe(true);
    expect(at("Quan Than Khanh Hoi", mk(six.slice(0, 3)), "Tý")).toBe(false);
    expect(at("Phu Bat Cung Chu", mk([]), "Tý")).toBe(true); // luật rộng hơn vẫn khớp
  });

  it("Binh Hình Tướng Ấn: đủ bốn sao trong tam phương tứ chính của Mệnh hoặc Quan Lộc", () => {
    const four = (menh: string, spots: [string, Put][]) => synth(menh, Object.fromEntries(spots));
    const full: [string, Put][] = [
      ["Tý", { ring: { boshi12: "Phục Binh" } }], ["Thìn", { adj: ["Thiên Hình"] }], ["Thân", { ring: { boshi12: "Tướng Quân" } }], ["Ngọ", { adj: ["Quốc Ấn"] }],
    ];
    expect(at("Binh Hinh Tuong An", four("Tý", full), "Tý")).toBe(true);
    expect(at("Binh Hinh Tuong An", four("Tý", full.slice(0, 3)), "Tý")).toBe(false); // thiếu Quốc Ấn
    expect(at("Binh Hinh Tuong An", four("Hợi", full), "Tý")).toBe(false); // Tý là Huynh Đệ của Mệnh Hợi
    expect(at("Binh Hinh Tuong An", four("Thân", full), "Tý")).toBe(true); // Tý là Quan Lộc của Mệnh Thân (Thân+4=Tý)
  });

  it("Nhật Nguyệt chiếu hư không: Mệnh vô chính diệu + Nhật Nguyệt sáng hội chiếu", () => {
    const sky = (menhMajor: [string, string?][]) => synth("Mùi", {
      Mùi: { major: menhMajor }, Mão: { major: [["Thái Dương", "Vượng"]] }, Hợi: { major: [["Thái Âm", "Miếu"]] },
    });
    expect(at("Nhat Nguyet Chieu Hu Khong", sky([]), "Mùi")).toBe(true);
    expect(at("Nhat Nguyet Chieu Hu Khong", sky([["Thiên Đồng", "Miếu"]]), "Mùi")).toBe(false);
  });

  it("Nhật Nguyệt chiếu bích: Nhật Nguyệt đồng cung ở cung xung chiếu của Mệnh/Điền/Tài tại Sửu hoặc Mùi", () => {
    const together = synth("Sửu", { Mùi: { major: [["Thái Dương", "Đắc"], ["Thái Âm", "Đắc"]] } });
    expect(at("Nhat Nguyet Chieu Bich", together, "Sửu")).toBe(true);
    const apart = synth("Sửu", { Mùi: { major: [["Thái Dương", "Đắc"]] }, Tý: { major: [["Thái Âm", "Vượng"]] } });
    expect(at("Nhat Nguyet Chieu Bich", apart, "Sửu")).toBe(false);
    expect(at("Nhat Nguyet Chieu Bich", synth("Tý", { Ngọ: { major: [["Thái Dương", "Miếu"], ["Thái Âm", "Hãm"]] } }), "Tý")).toBe(false); // Tý không phải Sửu/Mùi
  });

  it("Hình Tù giáp Ấn: Thiên Tướng tọa Mệnh, Kình Dương và Liêm Trinh kẹp hai bên", () => {
    const r = (l: Put, rr: Put) => synth("Ngọ", { Ngọ: { major: [["Thiên Tướng", "Vượng"]] }, Tỵ: l, Mùi: rr });
    expect(at("Hinh Tu Giap An", r({ minor: [["Kình Dương"]] }, { major: [["Liêm Trinh", "Miếu"]] }), "Ngọ")).toBe(true);
    expect(at("Hinh Tu Giap An", r({ minor: [["Kình Dương"], ["Đà La"]] }, { major: [["Liêm Trinh", "Miếu"]] }), "Ngọ")).toBe(true);
    expect(at("Hinh Tu Giap An", r({ minor: [["Kình Dương"]], major: [["Liêm Trinh", "Miếu"]] }, {}), "Ngọ")).toBe(false); // cùng một bên
  });

  it("Tham Vũ đồng hành, Cự Nhật, Văn Quế Văn Hoa, Anh Tinh nhập miếu, Kình Dương nhập miếu: đúng chi và đúng Mệnh", () => {
    expect(at("Tham Vu Dong Hanh", synth("Sửu", { Sửu: { major: [["Vũ Khúc", "Miếu"], ["Tham Lang", "Miếu"]] } }), "Sửu")).toBe(true);
    expect(at("Tham Vu Dong Hanh", synth("Tý", { Tý: { major: [["Vũ Khúc", "Vượng"], ["Tham Lang", "Hãm"]] } }), "Tý")).toBe(false);
    expect(at("Cu Nhat Dong Cung Tai Menh", synth("Thân", { Thân: { major: [["Cự Môn", "Đắc"], ["Thái Dương", "Hãm"]] } }), "Thân")).toBe(true);
    expect(at("Cu Nhat Dong Cung Tai Menh", synth("Tý", { Thân: { major: [["Cự Môn", "Đắc"], ["Thái Dương", "Hãm"]] } }), "Thân")).toBe(false);
    expect(at("Van Que Van Hoa", synth("Sửu", { Sửu: { minor: [["Văn Xương", "Đắc"], ["Văn Khúc", "Đắc"]] } }), "Sửu")).toBe(true);
    expect(at("Van Que Van Hoa", synth("Sửu", { Sửu: { minor: [["Văn Xương", "Hãm"], ["Văn Khúc", "Hãm"]] } }), "Sửu")).toBe(false);
    expect(at("Anh Tinh Nhap Mieu", synth("Ngọ", { Ngọ: { major: [["Phá Quân", "Miếu"]] } }), "Ngọ")).toBe(true);
    expect(at("Anh Tinh Nhap Mieu", synth("Dần", { Dần: { major: [["Phá Quân", "Hãm"]] } }), "Dần")).toBe(false);
    expect(at("Kinh Duong Nhap Mieu", synth("Thìn", { Thìn: { minor: [["Kình Dương", "Đắc"]] } }), "Thìn")).toBe(true);
    expect(at("Kinh Duong Nhap Mieu", synth("Ngọ", { Ngọ: { minor: [["Kình Dương"]] } }), "Ngọ")).toBe(false); // Ngọ không đắc
  });

  it("Vũ Khúc thủ viên, Kim Sán Quang Huy, Tham Hỏa tương phùng, Lộc Mã bội Ấn, Nhật Nguyệt phản bối", () => {
    expect(at("Vu Khuc Thu Vien", synth("Mão", { Mão: { major: [["Vũ Khúc", "Đắc"]] } }), "Mão")).toBe(true);
    expect(at("Vu Khuc Thu Vien", synth("Thìn", { Mão: { major: [["Vũ Khúc", "Đắc"]] } }), "Mão")).toBe(false); // Mão là Huynh Đệ của Mệnh Thìn
    expect(at("Kim San Quang Huy", synth("Tý", { Ngọ: { major: [["Thái Dương", "Miếu"]] } }), "Ngọ")).toBe(false); // Ngọ là Thiên Di
    expect(at("Kim San Quang Huy", synth("Mão", { Ngọ: { major: [["Thái Dương", "Miếu"]] } }), "Ngọ")).toBe(true); // Ngọ là Điền Trạch của Mệnh Mão
    expect(at("Tham Hoa Tuong Phung", synth("Thìn", { Thìn: { major: [["Tham Lang", "Vượng"]], minor: [["Hỏa Tinh", "Đắc"]] } }), "Thìn")).toBe(true);
    expect(at("Tham Hoa Tuong Phung", synth("Mão", { Mão: { major: [["Tham Lang", "Hãm"]], minor: [["Hỏa Tinh", "Đắc"]] } }), "Mão")).toBe(false);
    const lm = (l: Put, r: Put) => synth("Ngọ", { Ngọ: { major: [["Thiên Tướng", "Vượng"]] }, Tỵ: l, Mùi: r });
    expect(at("Loc Ma Boi An", lm({ minor: [["Lộc Tồn"]] }, { minor: [["Thiên Mã"]] }), "Ngọ")).toBe(true);
    expect(at("Loc Ma Boi An", lm({ minor: [["Lộc Tồn"], ["Thiên Mã"]] }, {}), "Ngọ")).toBe(false);
    const pb = (dh: string, am: string) => synth("Tý", { Tý: { major: [["Thái Dương", dh]] }, Thìn: { major: [["Thái Âm", am]] } });
    expect(at("Nhat Nguyet Phan Boi", pb("Hãm", "Hãm"), "Tý")).toBe(true);
    expect(at("Nhat Nguyet Phan Boi", pb("Hãm", "Miếu"), "Tý")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Engine: các khả năng biểu diễn mới.

const base = (o: Partial<CachCucRule>): CachCucRule => ({
  name: "x", category: "c", required_stars: [], brightness_conditions: null, excluded_stars: null, position_type: "toa_thu", branch_constraints: null, ...o,
});

describe("cach-cuc-engine — mở rộng biểu diễn", () => {
  it("tam_hop = cung + 2 cung tam hợp, KHÔNG gồm xung chiếu", () => {
    const a = synth("Tý", { Ngọ: { minor: [["Tả Phù"]] }, Thìn: { minor: [["Hữu Bật"]] } });
    const r = (pt: string) => base({ position_type: pt, required_stars: ["Tả Phù"] });
    expect(ruleMatchesPalace(r("tam_phuong"), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(r("tam_hop"), a, "Tý")).toBe(false); // Ngọ là xung chiếu
    expect(ruleMatchesPalace(base({ position_type: "tam_hop", required_stars: ["Hữu Bật"] }), a, "Tý")).toBe(true);
  });

  it("nhi_hop: đủ 6 cặp lục hợp, hai chiều", () => {
    const pairs = [["Tý", "Sửu"], ["Dần", "Hợi"], ["Mão", "Tuất"], ["Thìn", "Dậu"], ["Tỵ", "Thân"], ["Ngọ", "Mùi"]];
    for (const [x, y] of pairs) for (const [p, q] of [[x, y], [y, x]]) {
      const a = synth("Tý", { [q]: { minor: [["Tả Phù"]] } });
      expect(ruleMatchesPalace(base({ position_type: "nhi_hop", required_stars: ["Tả Phù"] }), a, p), `${p} ↔ ${q}`).toBe(true);
    }
    expect(ruleMatchesPalace(base({ position_type: "nhi_hop", required_stars: ["Tả Phù"] }), synth("Tý", { Ngọ: { minor: [["Tả Phù"]] } }), "Tý")).toBe(false);
  });

  it("no_major: Mệnh vô chính diệu", () => {
    const r = base({ required_stars: ["Tả Phù"], branch_constraints: { no_major: true } });
    expect(ruleMatchesPalace(r, synth("Tý", { Tý: { minor: [["Tả Phù"]] } }), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r, synth("Tý", { Tý: { major: [["Tử Vi"]], minor: [["Tả Phù"]] } }), "Tý")).toBe(false);
  });

  it("where + star_branches: sao đứng đúng vị trí tương đối và đúng chi", () => {
    const r = base({ position_type: "tam_phuong_tu_chinh", required_stars: ["Thái Dương", "Thái Âm"], branch_constraints: { where: { "Thái Dương": "tam_hop" }, star_branches: { "Thái Âm": ["Hợi"] } } });
    const ok = synth("Mùi", { Mão: { major: [["Thái Dương"]] }, Hợi: { major: [["Thái Âm"]] } });
    expect(ruleMatchesPalace(r, ok, "Mùi")).toBe(true);
    expect(ruleMatchesPalace(r, synth("Mùi", { Mão: { major: [["Thái Dương"]] }, Sửu: { major: [["Thái Âm"]] } }), "Mùi")).toBe(false); // Thái Âm sai chi
    expect(ruleMatchesPalace(r, synth("Mùi", { Sửu: { major: [["Thái Dương"]] }, Hợi: { major: [["Thái Âm"]] } }), "Mùi")).toBe(false); // Thái Dương ở xung chiếu, không phải tam hợp
  });

  it("any_of / any_of_min / excluded_scope / self_any_of", () => {
    const a = synth("Tý", { Tý: { major: [["Tử Vi", "Miếu"]] }, Thìn: { minor: [["Tả Phù"], ["Hữu Bật"]] }, Thân: { adj: ["Hóa Kỵ"] } });
    const tp = (bc: CachCucRule["branch_constraints"]) => base({ position_type: "tam_phuong_tu_chinh", required_stars: ["Tử Vi"], branch_constraints: bc });
    expect(ruleMatchesPalace(tp({ any_of: ["Tả Phù", "Văn Xương"] }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(tp({ any_of: ["Tả Phù", "Văn Xương"], any_of_min: 2 }), a, "Tý")).toBe(false);
    expect(ruleMatchesPalace(tp({ any_of: ["Tả Phù", "Hữu Bật"], any_of_min: 2 }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(tp({ excluded_scope: ["Hóa Kỵ"] }), a, "Tý")).toBe(false);
    expect(ruleMatchesPalace(tp({ excluded_scope: ["Hóa Lộc"] }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(tp({ self_any_of: ["Tử Vi"], self_any_of_brightness: ["Miếu"] }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(tp({ self_any_of: ["Tử Vi"], self_any_of_brightness: ["Hãm"] }), a, "Tý")).toBe(false);
    expect(ruleMatchesPalace(tp({ self_any_of: ["Tả Phù"] }), a, "Tý")).toBe(false); // Tả Phù không tọa thủ Mệnh
  });

  it("required_stars rỗng chỉ hợp lệ khi có ràng buộc cung/chi (La Võng = Mệnh ở Thìn/Tuất)", () => {
    expect(ruleMatchesPalace(base({ position_type: "cung_menh" }), synth("Thìn", {}), "Thìn")).toBe(false);
    const laVong = RULE("La Vong Tai Thin Tuat");
    expect(ruleMatchesPalace(laVong, synth("Thìn", {}), "Thìn")).toBe(true);
    expect(ruleMatchesPalace(laVong, synth("Tý", {}), "Thìn")).toBe(false); // Thìn không phải Mệnh
    expect(ruleMatchesPalace(laVong, synth("Tý", {}), "Tý")).toBe(false); // Mệnh nhưng không phải Thìn/Tuất
  });

  it("palaces: cung đang xét thuộc danh sách", () => {
    const r = base({ required_stars: ["Tả Phù"], branch_constraints: { palaces: ["Mệnh", "Quan Lộc"] } });
    expect(ruleMatchesPalace(r, synth("Tý", { Tý: { minor: [["Tả Phù"]] } }), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r, synth("Tý", { Thìn: { minor: [["Tả Phù"]] } }), "Thìn")).toBe(true); // Thìn = Quan Lộc
    expect(ruleMatchesPalace(r, synth("Tý", { Sửu: { minor: [["Tả Phù"]] } }), "Sửu")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Sửa luật cũ: "tại Mệnh" / "giáp Mệnh" phải bị ràng buộc vào cung Mệnh.

describe("cách cục — luật 'tại Mệnh' / 'giáp Mệnh' giới hạn đúng cung Mệnh", () => {
  it("vòng Tràng Sinh tại Mệnh chỉ khớp ở cung Mệnh", () => {
    const a = synth("Tý", { Sửu: { ring: { changsheng12: "Tràng Sinh" } } });
    expect(at("Truong Sinh Tai Menh", a, "Sửu")).toBe(false);
    expect(at("Truong Sinh Tai Menh", synth("Sửu", { Sửu: { ring: { changsheng12: "Tràng Sinh" } } }), "Sửu")).toBe(true);
  });

  it("Kình Đà giáp Mệnh / Lộc Tồn giáp Mệnh chỉ tính khi kẹp cung Mệnh", () => {
    const a = (menh: string) => synth(menh, { Tý: { minor: [["Kình Dương"]] }, Dần: { minor: [["Đà La"]] } }); // kẹp Sửu
    expect(at("Kinh Da Giap Menh", a("Sửu"), "Sửu")).toBe(true);
    expect(at("Kinh Da Giap Menh", a("Tý"), "Sửu")).toBe(false);
    const l = (menh: string) => synth(menh, { Dần: { minor: [["Lộc Tồn"]] } });
    expect(at("Loc Ton Giap Menh", l("Sửu"), "Sửu")).toBe(true);
    expect(at("Loc Ton Giap Menh", l("Mão"), "Sửu")).toBe(false);
  });

  it("Triệt/Tuần án ngữ Mệnh chỉ khớp ở cung Mệnh; Đào Hoa độc tọa loại Hồng Loan", () => {
    expect(at("Triet An Ngu Menh", synth("Tý", { Sửu: { adj: ["Triệt"] } }), "Sửu")).toBe(false);
    expect(at("Triet An Ngu Menh", synth("Sửu", { Sửu: { adj: ["Triệt"] } }), "Sửu")).toBe(true);
    expect(at("Đào Hoa độc tọa", synth("Tý", { Tý: { adj: ["Đào Hoa"] } }), "Tý")).toBe(true);
    expect(at("Đào Hoa độc tọa", synth("Tý", { Tý: { adj: ["Đào Hoa", "Hồng Loan"] } }), "Tý")).toBe(false);
  });

  it("Kình Đà hội (không đồng cung): Phá Quân tọa, Kình và Đà ở hai cung khác trong tam phương tứ chính", () => {
    const a = synth("Tý", { Tý: { major: [["Phá Quân", "Hãm"]] }, Thìn: { minor: [["Kình Dương"]] }, Ngọ: { minor: [["Đà La"]] } });
    expect(at("Phá Quân Kình Đà", a, "Tý")).toBe(true);
    expect(at("Pha Quan Ham + Kinh Da", a, "Tý")).toBe(true);
    expect(at("Phá Quân Kình Đà", synth("Tý", { Thìn: { major: [["Phá Quân", "Hãm"]] }, Tý: { minor: [["Kình Dương"], ["Đà La"]] } }), "Tý")).toBe(false); // Phá Quân không tọa Mệnh
  });
});

// ---------------------------------------------------------------------------
// Toàn vẹn nội dung + bảng sao.

describe("content/cach_cuc.jsonl — toàn vẹn", () => {
  it("tên duy nhất, position_type hợp lệ, không dùng tên sao cũ của iztro", () => {
    expect(new Set(ROWS.map((r) => r.name)).size).toBe(ROWS.length);
    for (const r of ROWS) {
      expect(KNOWN_POSITION_TYPES.has(r.position_type), `${r.name}: ${r.position_type}`).toBe(true);
      const stars = [...(r.required_stars ?? []), ...(r.excluded_stars ?? []), ...Object.keys(r.brightness_conditions ?? {})];
      for (const s of stars) expect(["Hàm Trì", "Thiên Diêu", "Phụng Các", "Đài Phụ", "Triệt Lộ", "Mục Dục", "Trường Sinh"], `${r.name}: ${s}`).not.toContain(s);
    }
  });

  it("luật có 'tại Mệnh' trong nhãn phải gắn vào cung Mệnh", () => {
    for (const r of ROWS.filter((x) => /tại Mệnh|thủ Mệnh/.test(x.vi_label))) {
      const bc = r.branch_constraints;
      const onMenh = ["cung_menh", "giap_menh"].includes(r.position_type) || bc?.palace === "Mệnh" || bc?.palaces?.includes("Mệnh");
      expect(onMenh, `${r.name}: "${r.vi_label}" thiếu ràng buộc cung Mệnh`).toBe(true);
    }
  });

  it("mọi luật chỉ dùng tên sao có thật trong lá số (4 vòng + Tứ Hóa + Tuần/Triệt + Quốc Ấn)", () => {
    const seen = new Set<string>();
    for (const [, c] of Object.entries(CASES)) for (const b of [c.pos.slice(0, 5) as Born, ...(c.neg ? [c.neg] : [])]) {
      const a = computeAstrolabe(input(b));
      for (const set of buildChartStars(a).values()) set.forEach((s) => seen.add(s));
    }
    const extra = new Set(["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"]);
    const missing = new Set<string>();
    for (const r of ROWS) for (const s of [...(r.required_stars ?? []), ...(r.excluded_stars ?? []), ...Object.keys(r.brightness_conditions ?? {}), ...(r.branch_constraints?.any_of ?? [])]) {
      if (!seen.has(s) && !extra.has(s)) missing.add(s);
    }
    // vài sao hiếm có thể vắng trong ~66 lá số mẫu, nhưng không được là tên iztro cũ hay tên viết sai
    expect([...missing].filter((s) => /Hàm Trì|Diêu|Phụng|Mục Dục|Trường Sinh/.test(s))).toEqual([]);
    for (const must of ["Phục Binh", "Tướng Quân", "Quốc Ấn", "Thiên Hình", "Thiếu Dương", "Thiếu Âm", "Long Trì", "Phượng Các"]) expect(seen.has(must), must).toBe(true);
  });
});

describe("buildChartStars — các vòng boshi12 / changsheng12 / jiangqian12", () => {
  it("đưa Phục Binh, Tướng Quân (Bác Sĩ), 12 sao Tràng Sinh và Kiếp Sát, Hoa Cái (Tướng Tinh) vào bảng sao", () => {
    const a = computeAstrolabe(input([1990, 6, 15, 4, "male"]));
    const all = new Set<string>();
    for (const set of buildChartStars(a).values()) set.forEach((s) => all.add(s));
    for (const s of ["Phục Binh", "Tướng Quân", "Bác Sĩ", "Lực Sĩ", "Tràng Sinh", "Mộc Dục", "Đế Vượng", "Dưỡng", "Kiếp Sát", "Hoa Cái"]) expect(all.has(s), s).toBe(true);
  });
});
