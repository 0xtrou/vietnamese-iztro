import { describe, expect, it } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";
import { laiNhanCung } from "@/lib/lai-nhan";
import { CAN_XUONG_CA } from "@/lib/can-xuong-ca";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";

describe("Lai Nhân cung + câu ca cân xương ở ô trung tâm", () => {
  it("1996-09-21 Tý sớm nam (Bính Tý): Lai Nhân cung ở Thân", () => {
    const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
    const l = laiNhanCung(a)!;
    expect(l.stem).toBe("Bính");
    expect(l.branch).toBe("Thân");
  });
  it("can năm lặp ở Tý/Sửu thì lấy cung chính (không phải Tý, Sửu); can cung luôn trùng can năm", () => {
    for (const y of [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]) {
      const a = computeAstrolabe({ name: "x", gender: "female", calendar: "solar", date: `${y}-6-15`, timeIndex: 3 });
      const l = laiNhanCung(a)!;
      expect(a.palaces.find((p) => p.earthlyBranch === l.branch)!.heavenlyStem).toBe(l.stem);
      expect(["Tý", "Sửu"]).not.toContain(l.branch);
    }
  });
  it("mọi số chỉ trong bảng cân xương (21–71) đều có câu ca", () => {
    for (let c = 21; c <= 71; c++) {
      expect(CAN_XUONG_CA[c]?.ca.length, String(c)).toBeGreaterThan(10);
      expect(CAN_XUONG_CA[c].ca, `${c}: lời ca phải là tiếng Việt / Hán-Việt, không chữ Hán`).not.toMatch(/[\u4e00-\u9fff]/);
    }
    const r = calculateCanXuongFromBirthInput({ name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
    expect(CAN_XUONG_CA[r.totalChi]).toBeTruthy();
  });
});
