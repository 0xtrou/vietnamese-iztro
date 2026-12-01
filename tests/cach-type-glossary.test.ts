import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CACH_TYPE_GLOSSARY, CACH_TYPE_KEYS } from "@/lib/cach-type-glossary";
import { CACH_TYPE_LABEL } from "@/components/cach-cuc/useCachCuc";

const TB = "/tmp/claude-0/-home-user-iztro/ebb2de44-225f-54c5-9dff-2be41698d130/scratchpad/bien-cach/tb.txt";
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

describe("cach-type-glossary", () => {
  it("đủ 6 mục, khớp nhãn chip", () => {
    expect(CACH_TYPE_KEYS.sort()).toEqual(["cach", "dac_biet", "dac_cach_bi_pha", "ky_cach", "pha_cach", "phan_vi_ky_cach"]);
    for (const k of CACH_TYPE_KEYS) {
      const e = CACH_TYPE_GLOSSARY[k];
      expect(e.title).toBe(CACH_TYPE_LABEL[k]);
      expect(e.short.length).toBeGreaterThan(10);
      expect(e.body.length).toBeGreaterThan(0);
      expect(e.note).toContain("không phải lời đoán");
    }
  });

  it("không emoji, không 'bạn', không câu hỏi", () => {
    for (const e of Object.values(CACH_TYPE_GLOSSARY)) {
      const all = [e.title, e.short, e.note, ...e.body].join(" ");
      expect(all).not.toMatch(/\bbạn\b/i);
      expect(all).not.toContain("?");
      expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });

  it.skipIf(!existsSync(TB))("trích dẫn Tân Biên có nguyên văn trong tb.txt", () => {
    const tb = norm(readFileSync(TB, "utf8"));
    for (const e of Object.values(CACH_TYPE_GLOSSARY)) {
      for (const q of e.quotes.filter((x) => x.source.startsWith("Tân Biên"))) expect(tb, q.text).toContain(norm(q.text));
    }
  });
});
