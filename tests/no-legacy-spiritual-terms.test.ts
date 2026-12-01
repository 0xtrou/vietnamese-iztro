import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Khung tâm linh cũ đã bỏ hẳn (2026-12): không còn các thuật ngữ trừu tượng trong src/ và content/.
const BANNED = ["Màn hình 3D", "Tín hiệu bên trong", "Người Chứng Kiến"];
const ROOTS = ["src", "content"];
// TẠM: file đang do giai đoạn sau xử lý; xoá khỏi danh sách khi viết lại xong.
const PENDING = ["special-patterns.ts"];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|jsonl|json|md)$/.test(name)) out.push(p);
  }
  return out;
}

describe("khung tâm linh cũ", () => {
  it("không còn thuật ngữ cũ trong src/ và content/", () => {
    const hits: string[] = [];
    for (const root of ROOTS) {
      for (const f of walk(join(process.cwd(), root))) {
        if (PENDING.some((n) => f.endsWith(n))) continue;
        const text = readFileSync(f, "utf8");
        for (const w of BANNED) if (text.includes(w)) hits.push(`${f}: ${w}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
