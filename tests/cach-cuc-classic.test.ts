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
const CASES: Record<string, { pos: [...Born, string]; neg: Born }> = {
  "Co Qua Giap Menh": { pos: [1980,3,25,8,"female","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "dao_hoa_kiep_sat_giap_menh": { pos: [1928,3,23,10,"female","Tỵ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Khoa Quyền Lộc tại Mệnh": { pos: [1956,2,24,3,"male","Hợi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Mã đầu đới kiếm": { pos: [2016,9,20,3,"male","Ngọ/Mệnh"], neg: [1978,4,18,11,"female"] },
  "tue_ho_giap_menh": { pos: [1952,11,23,3,"female","Thân/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Phu Tuong Trieu Vien": { pos: [1928,3,23,10,"female","Tỵ/Mệnh"], neg: [1978,4,18,11,"female"] },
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
  "Toa Quy Huong Quy": { pos: [1980,3,25,8,"female","Mùi/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Van Que Van Hoa": { pos: [2017,10,21,9,"female","Sửu/Mệnh"], neg: [1978,4,18,11,"female"] },
  "Nhat Nguyet Phan Boi": { pos: [1960,12,14,9,"male","Dần/Mệnh"], neg: [1978,4,18,11,"female"] },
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
    expect(matches(name, chartOf(c.neg)), `${name} không được khớp ở lá số mẫu âm`).toEqual([]);
  });
});
