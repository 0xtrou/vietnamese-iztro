#!/usr/bin/env node
/**
 * Sinh src/lib/viet-brightness.ts từ content/stars.jsonl (brightness_notes = bảng độ sáng phái Việt theo 12 chi).
 *   node scripts/content/gen-viet-brightness.mjs
 * Chạy lại mỗi khi sửa brightness_notes trong content.
 */
import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const LEVELS = new Set(["Miếu", "Vượng", "Đắc", "Bình", "Hãm"]);
const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const table = {};
for (const line of fs.readFileSync(path.join(REPO, "content/stars.jsonl"), "utf8").split("\n").filter(Boolean)) {
  const r = JSON.parse(line);
  const notes = r.brightness_notes ?? {};
  const keys = Object.keys(notes);
  // Chỉ chính tinh + phụ tinh chính (iztro có độ sáng cho nhóm này); bảng của sao lẻ trong content chưa kiểm.
  if (keys.length === 0 || !["major", "minor"].includes(r.category)) continue;
  if (!keys.every((k) => BR.includes(k)) || !Object.values(notes).every((v) => LEVELS.has(v))) {
    throw new Error(`${r.name}: brightness_notes không đúng dạng {chi: Miếu|Vượng|Đắc|Bình|Hãm}`);
  }
  table[r.name] = Object.fromEntries(BR.filter((b) => notes[b]).map((b) => [b, notes[b]]));
}
const body = `/**
 * GENERATED từ content/stars.jsonl bởi scripts/content/gen-viet-brightness.mjs — KHÔNG sửa tay.
 * Bảng độ sáng phái Việt (Thái Thứ Lang): sao → chi → Miếu | Vượng | Đắc | Bình | Hãm.
 */
export type VietBrightness = "Miếu" | "Vượng" | "Đắc" | "Bình" | "Hãm";

export const VIET_BRIGHTNESS: Record<string, Partial<Record<string, VietBrightness>>> = ${JSON.stringify(table, null, 2)};
`;
fs.writeFileSync(path.join(REPO, "src/lib/viet-brightness.ts"), body);
console.log(`viet-brightness: ${Object.keys(table).length} sao`);
