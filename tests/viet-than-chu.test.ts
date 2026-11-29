import { describe, it, expect } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";

const body = (date: string) => computeAstrolabe({ name: "t", date, timeIndex: 2, gender: "male", calendar: "solar" }).body;

describe("Thân chủ phái Việt", () => {
  it("tuổi Tý → Hỏa Tinh", () => expect(body("1984-06-15")).toBe("Hỏa Tinh"));
  it("tuổi Ngọ → Linh Tinh", () => expect(body("1990-06-15")).toBe("Linh Tinh"));
  it("chi khác giữ iztro (Sửu → Thiên Tướng)", () => expect(body("1985-06-15")).toBe("Thiên Tướng"));
});
