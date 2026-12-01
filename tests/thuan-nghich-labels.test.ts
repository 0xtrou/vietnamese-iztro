import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const SELF = path.resolve(__filename);
const OLD = /mặt sáng|mặt khuất|khi lệch/i;
const EXTS = new Set([".ts", ".tsx", ".js", ".mjs", ".jsonl", ".json", ".md", ".css", ".sql"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === "migrations" || e.name === "_work" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXTS.has(path.extname(e.name)) && path.resolve(p) !== SELF) out.push(p);
  }
  return out;
}

describe("nhãn Thuận / Nghịch", () => {
  it("không còn 'mặt sáng' / 'mặt khuất' / 'Khi lệch' trong src/ và content/", () => {
    const hits: string[] = [];
    for (const dir of ["src", "content"]) {
      for (const f of walk(path.join(ROOT, dir))) {
        fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
          if (OLD.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1}`);
        });
      }
    }
    expect(hits).toEqual([]);
  });
});
