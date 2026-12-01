import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import { loadKnowledgeDump, KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";
import { buildKnowledgeIndex, type KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { buildDomainKnowledgePack } from "@/lib/interpretation/domain-pack";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import {
  buildPalaceSynthesisUserPrompt,
  buildOverviewSynthesisUserPrompt,
  buildChartFrameSynthesisUserPrompt,
} from "@/lib/server/synthesis-prompt";
import { exportChart, exportPalace, clearChartExportCache } from "@/lib/server/chart-export";
import { lookupKnowledge } from "@/lib/server/mcp/knowledge-lookup";
import { callTool } from "@/lib/server/mcp/tools";
import { TRANG_SINH_STAGES, TRANG_SINH_TRIADS, PALACE_GROUPS, trangSinhAt, STAR_NOTE_PALACES } from "@/lib/trang-sinh";

const INPUT = { name: "Test", gender: "male" as const, calendar: "solar" as const, date: "1990-5-15", timeIndex: 5 };
const CHART = { id: "11111111-1111-4111-8111-111111111111", name: "Test", input: INPUT } as never;

/** Content giả: 12 sao + 4 bộ × (chung + 4 nhóm). Văn xuôi có dấu vết để test bắt được. */
function fakeRows() {
  const rows: Record<string, unknown>[] = [];
  for (const s of TRANG_SINH_STAGES) {
    rows.push({
      kind: "star", key: s, title: `Sao ${s}`, essence: `ESS-${s}`, description: `DESC-${s}`,
      light_side: `L-${s}`, shadow_side: `S-${s}`,
      palace_notes: Object.fromEntries(STAR_NOTE_PALACES.map((p) => [p, `NOTE-${s}@${p}`])), stars: null,
    });
  }
  for (const [t, { stars }] of Object.entries(TRANG_SINH_TRIADS)) {
    for (const g of ["chung", ...Object.keys(PALACE_GROUPS)]) {
      rows.push({
        kind: "triad", key: `${t}|${g}`, title: `Bộ ${t} ${g}`, essence: `TESS-${t}-${g}`, description: `TDESC-${t}-${g}`,
        light_side: `TL-${t}-${g}`, shadow_side: `TS-${t}-${g}`, palace_notes: null, stars,
      });
    }
  }
  return rows;
}

let index: KnowledgeIndex;
let dumpLen = 0;

beforeAll(async () => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
  db.exec("delete from tuvi_trang_sinh");
  const ins = db.db.prepare(
    "insert into tuvi_trang_sinh (kind, key, title, essence, description, light_side, shadow_side, palace_notes, stars) values (?,?,?,?,?,?,?,?,?)",
  );
  for (const r of fakeRows()) {
    ins.run(r.kind as string, r.key as string, r.title as string, r.essence as string, r.description as string, r.light_side as string, r.shadow_side as string,
      r.palace_notes ? JSON.stringify(r.palace_notes) : null, r.stars ? JSON.stringify(r.stars) : null);
  }
  const dump = await loadKnowledgeDump();
  dumpLen = dump.trangSinh?.length ?? 0;
  index = buildKnowledgeIndex(dump);
});

describe("seed + knowledge-db", () => {
  it("version k10, dump.trangSinh parse JSON, index dựng sẵn", () => {
    expect(KNOWLEDGE_VERSION).toBe("k24");
    expect(dumpLen).toBe(32);
    expect(index.trangSinhStar.size).toBe(12);
    expect(index.trangSinhTriad.size).toBe(20);
    expect(index.trangSinhStar.get("Lâm Quan")!.palace_notes!["Tài Bạch"]).toBe("NOTE-Lâm Quan@Tài Bạch");
    expect(index.trangSinhTriad.get("quan_tu_duong|chung")!.stars).toEqual(["Lâm Quan", "Tử", "Dưỡng"]);
  });

  it("schema: bảng có đủ cột, PK (kind, key)", () => {
    const cols = (db.db.prepare("pragma table_info(tuvi_trang_sinh)").all() as { name: string; pk: number }[]);
    expect(cols.map((c) => c.name)).toEqual(["kind", "key", "title", "essence", "description", "light_side", "shadow_side", "palace_notes", "stars", "authored_by", "last_authored_at"]);
    expect(cols.filter((c) => c.pk).map((c) => c.name)).toEqual(["kind", "key"]);
  });

  it("nếu content/trang_sinh.jsonl đã có thì 0002 seed đúng số dòng (32)", () => {
    const f = resolve(__dirname, "../content/trang_sinh.jsonl");
    if (!existsSync(f)) return;
    const n = readFileSync(f, "utf8").split("\n").filter(Boolean).length;
    const fresh = new FakeD1();
    fresh.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
    expect(fresh.get("select count(*) as n from tuvi_trang_sinh")?.n).toBe(n);
    expect(n).toBe(32);
  });
});

describe("knowledge pack + prompt", () => {
  const a = computeAstrolabe(INPUT);
  const period = resolvePeriod(a, "natal", new Date("2026-06-15"));

  it("pack của cung Mệnh: sao/bộ/nhóm đúng, có note Mệnh (+ Thân nếu cư Mệnh)", () => {
    const palace = a.palaces.find((p) => p.name === "Mệnh")!;
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace, period, index });
    const at = trangSinhAt(a, palace.earthlyBranch)!;
    const ts = pack.trangSinh!;
    expect(ts.stage).toBe(at.stage);
    expect(ts.group).toBe("menh_tai_quan");
    expect(ts.triadLabel).toBe(TRANG_SINH_TRIADS[at.triad].label);
    expect(ts.members.map((m) => m.palaceName).sort()).toEqual(["Mệnh", "Quan Lộc", "Tài Bạch"]);
    expect(ts.members.map((m) => m.stage).sort()).toEqual([...TRANG_SINH_TRIADS[at.triad].stars].sort());
    expect(ts.triadReading.general!.essence).toBe(`TESS-${at.triad}-chung`);
    expect(ts.triadReading.byGroup!.essence).toBe(`TESS-${at.triad}-menh_tai_quan`);
    const notes = ts.star!.palaceNotes.map((n) => n.palace);
    expect(notes).toEqual(palace.isBodyPalace ? ["Mệnh", "Thân"] : ["Mệnh"]);
  });

  it("cung không thuộc Mệnh/Thân/Tài/Quan: không có palace_note; cung Thân có note Thân", () => {
    const phuc = a.palaces.find((p) => p.name === "Phúc Đức")!;
    const p1 = buildPalaceKnowledgePack({ astrolabe: a, palace: phuc, period, index }).trangSinh!;
    expect(p1.star!.palaceNotes).toEqual(phuc.isBodyPalace ? [{ palace: "Thân", note: `NOTE-${p1.stage}@Thân` }] : []);
    expect(p1.group).toBe("phu_di_phuc");
    const body = a.palaces.find((p) => p.isBodyPalace)!;
    const pb = buildPalaceKnowledgePack({ astrolabe: a, palace: body, period, index }).trangSinh!;
    expect(pb.isBody).toBe(true);
    expect(pb.star!.palaceNotes.map((n) => n.palace)).toContain("Thân");
  });

  it("user prompt cung có khối VÒNG TRÀNG SINH (sao, note, bộ chung + theo nhóm, 3 cung–sao)", () => {
    const palace = a.palaces.find((p) => p.name === "Tài Bạch")!;
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace, period, index });
    const prompt = buildPalaceSynthesisUserPrompt(pack, a, period, []);
    const ts = pack.trangSinh!;
    expect(prompt).toContain("VÒNG TRÀNG SINH tại cung Tài Bạch");
    expect(prompt).toContain(`ESS-${ts.stage}`);
    expect(prompt).toContain(`NOTE-${ts.stage}@Tài Bạch`);
    expect(prompt).toContain(`TESS-${ts.triad}-chung`);
    expect(prompt).toContain(`TESS-${ts.triad}-menh_tai_quan`);
    expect(prompt).toContain("Mệnh(" );
    expect(prompt).toContain("KHÔNG phải tuổi thọ");
    expect(prompt).not.toMatch(/NOTE-[^@]+@Quan Lộc/);
  });

  it("overview + chart-frame prompt có 4 bộ tam hợp của lá số", () => {
    const dp = buildDomainKnowledgePack({ astrolabe: a, period, index, domain: "career-family" });
    expect(dp.trangSinhTriads).toHaveLength(4);
    const center = buildChartCenterInfo(a)!;
    const ov = buildOverviewSynthesisUserPrompt(dp, center, a, period, []);
    const fr = buildChartFrameSynthesisUserPrompt(center, a, period, index);
    for (const prompt of [ov, fr]) {
      expect(prompt).toContain("4 BỘ TAM HỢP CỦA LÁ SỐ");
      for (const g of Object.values(PALACE_GROUPS)) expect(prompt).toContain(`Nhóm cung ${g.label} ←`);
      expect((prompt.match(/TESS-/g) ?? []).length).toBe(4);
    }
    // không truyền index: vẫn có cấu trúc, không có văn xuôi
    const frNoIdx = buildChartFrameSynthesisUserPrompt(center, a, period);
    expect(frNoIdx).toContain("4 BỘ TAM HỢP CỦA LÁ SỐ");
    expect(frNoIdx).not.toContain("TESS-");
  });
});

describe("chart-export + MCP", () => {
  it("exportChart full: mục Tràng Sinh toàn lá số + từng cung; overview: chỉ cấu trúc", async () => {
    clearChartExportCache();
    const full = await exportChart(CHART, { periodKind: "natal", refYear: 2026, level: "full" });
    expect(full.json.trangSinhTriads).toHaveLength(4);
    expect(full.json.trangSinhTriads.every((t) => t.reading)).toBe(true);
    expect(full.markdown).toContain("## Vòng Tràng Sinh — bốn bộ tam hợp");
    expect(full.markdown).toContain("Vòng Tràng Sinh:");
    expect(full.markdown).toMatch(/Vòng Tràng Sinh: \S.*nhóm cung/);
    expect(full.markdown).toMatch(/NOTE-.+@Mệnh/);
    const menh = full.json.palaces.find((p) => p.natalName === "Mệnh")!;
    expect(menh.trangSinh!.group).toBe("menh_tai_quan");
    expect(menh.trangSinh!.members).toHaveLength(3);

    const ov = await exportChart(CHART, { periodKind: "natal", refYear: 2026, level: "overview" });
    expect(ov.json.trangSinhTriads).toHaveLength(4);
    expect(ov.json.trangSinhTriads.every((t) => t.reading === null)).toBe(true);
    expect(ov.markdown).not.toContain("NOTE-");
    expect(ov.markdown).toContain("Vòng Tràng Sinh:");
  });

  it("exportPalace (get_palace) có mục Tràng Sinh với văn xuôi", async () => {
    const r = (await exportPalace(CHART, "Quan Lộc", { periodKind: "natal", refYear: 2026 }))!;
    expect(r.markdown).toMatch(/Vòng Tràng Sinh: /);
    expect(r.markdown).toMatch(/NOTE-.+@Quan Lộc/);
    expect(r.markdown).toContain("nhóm cung Mệnh – Tài Bạch – Quan Lộc");
  });

  it("lookup_knowledge trang_sinh: tra sao, tra bộ, liệt kê", async () => {
    const star = await lookupKnowledge("trang_sinh", "lam quan");
    expect(star).toContain("Sao Tràng Sinh: Lâm Quan");
    expect(star).toContain("NOTE-Lâm Quan@Quan Lộc");
    const triad = await lookupKnowledge("trang_sinh", "quan_tu_duong");
    expect(triad).toContain("Lâm Quan – Tử – Dưỡng");
    expect((triad.match(/^## Bộ tam hợp/gm) ?? []).length).toBe(5);
    expect(triad).toContain("nhóm cung Tử Nữ – Nô Bộc – Phụ Mẫu");
    const one = await lookupKnowledge("trang_sinh", "quan_tu_duong|chung");
    expect((one.match(/^## Bộ tam hợp/gm) ?? []).length).toBe(1);
    const list = await lookupKnowledge("trang_sinh", "");
    expect(list).toContain("(32)");
    expect(await lookupKnowledge("trang_sinh", "zzz")).toContain("Không tìm thấy");
  });

  it("tool lookup_knowledge nhận kind trang_sinh qua callTool", async () => {
    const r = await callTool("lookup_knowledge", { kind: "trang_sinh", name: "Mộ" }, { principal: { kind: "token", userId: "t", scopes: ["charts:read"], actorName: "test" } as never });
    expect(r.isError).toBeFalsy();
    expect(r.content[0].text).toContain("Sao Tràng Sinh: Mộ");
  });
});
