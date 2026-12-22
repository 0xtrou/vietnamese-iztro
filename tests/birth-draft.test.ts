import { describe, expect, it } from "vitest";
import { chartable, EMPTY_DRAFT, readDraft, type BirthDraft } from "../src/components/landing/birth-draft";

const full: BirthDraft = { ...EMPTY_DRAFT, name: " An ", gender: "female", day: "16", month: "8", year: "1995", timeIndex: "0" };

describe("form an lá số ở trang chủ", () => {
  it("form trống thì chưa an sao và báo đủ bốn ô", () => {
    const { errors } = readDraft(EMPTY_DRAFT);
    expect(Object.keys(errors).sort()).toEqual(["date", "gender", "name", "time"]);
    expect(chartable(errors)).toBe(false);
  });

  it("thiếu tên vẫn hiện được lá số, đủ thì ra input sạch", () => {
    expect(chartable(readDraft({ ...full, name: "" }).errors)).toBe(true);
    const { input, errors } = readDraft(full);
    expect(errors).toEqual({});
    expect(input).toMatchObject({ name: "An", gender: "female", date: "1995-8-16", timeIndex: 0 });
  });

  it("năm gõ dở, ngày không tồn tại, tháng nhuận sai đều bị chặn", () => {
    expect(readDraft({ ...full, year: "95" }).errors.date).toMatch(/4 chữ số/);
    expect(readDraft({ ...full, day: "31", month: "2" }).errors.date).toBeTruthy();
    expect(readDraft({ ...full, calendar: "lunar", month: "1", isLeapMonth: true }).errors.date).toBeTruthy();
  });
});
