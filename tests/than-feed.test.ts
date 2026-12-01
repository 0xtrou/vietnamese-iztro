import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { computeAstrolabe, resolvePeriod, type Astrolabe } from "@/lib/iztro-service";
import { loadKnowledgeDump, KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";
import { buildKnowledgeIndex, type KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { buildDomainKnowledgePack, DOMAIN_LABELS as PACK_LABELS, DOMAIN_DESCRIPTIONS as PACK_DESC } from "@/lib/interpretation/domain-pack";
import { DOMAIN_LABELS, DOMAIN_DESCRIPTIONS, OVERVIEW_DOMAINS, resolveDomainPalaceNames, type OverviewDomain } from "@/lib/interpretation/overview";
import { buildPeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { buildBodyPack, buildPeriodBodyLink } from "@/lib/interpretation/than-pack";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { bodyPalaceOf, THAN_CU_PALACES } from "@/lib/than-cung";
import {
  buildPalaceSynthesisUserPrompt,
  buildOverviewSynthesisUserPrompt,
  buildOverviewSynthesisSystemPrompt,
  buildChartFrameSynthesisUserPrompt,
  buildPeriodSynthesisUserPrompt,
} from "@/lib/server/synthesis-prompt";
import { validateParams } from "@/lib/server/build-payload";
import { exportChart, exportPalace, clearChartExportCache } from "@/lib/server/chart-export";
import { lookupKnowledge } from "@/lib/server/mcp/knowledge-lookup";
import { callTool } from "@/lib/server/mcp/tools";
import { PROMPT_VERSION } from "@/lib/llm-cache";

type Inp = { name: string; gender: "male"; calendar: "solar"; date: string; timeIndex: number };
const mk = (date: string, timeIndex: number): Inp => ({ name: "Test", gender: "male", calendar: "solar", date, timeIndex });

/** Quét ngày/giờ sinh → lá số đầu tiên có Thân cư từng cung. */
const found: Record<string, Inp> = {};
for (let m = 1; m <= 12; m++) {
  for (let h = 0; h < 12; h++) {
    const input = mk(`1990-${m}-15`, h);
    const n = bodyPalaceOf(computeAstrolabe(input))!.palaceName;
    if (!found[n]) found[n] = input;
  }
}
const MENH_INPUT = found["Mệnh"];
const OTHER_NAME = THAN_CU_PALACES.find((n) => n !== "Mệnh" && found[n])!;
const OTHER_INPUT = found[OTHER_NAME];
const chartOf = (i: Inp) => ({ id: "22222222-2222-4222-8222-222222222222", name: "Test", input: i }) as never;

const NEW_DOMAINS: OverviewDomain[] = ["body", "menh-tai-quan", "menh-tat-than"];
const LABELS = { labels: { frameLabel: "Khung", layerLabel: "Tầng" } };

function fakeThanRows() {
  return THAN_CU_PALACES.map((k) => ({
    key: k, title: `Thân cư ${k}`, essence: `TESS-${k}`, description: `TDESC-${k}`, light_side: `TL-${k}`, shadow_side: `TS-${k}`,
  }));
}

let index: KnowledgeIndex;
let dumpLen = 0;

beforeAll(async () => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
  db.exec("delete from tuvi_than_cu");
  const ins = db.db.prepare("insert into tuvi_than_cu (key, title, essence, description, light_side, shadow_side) values (?,?,?,?,?,?)");
  for (const r of fakeThanRows()) ins.run(r.key, r.title, r.essence, r.description, r.light_side, r.shadow_side);
  const dump = await loadKnowledgeDump();
  dumpLen = dump.thanCu?.length ?? 0;
  index = buildKnowledgeIndex(dump);
});

describe("seed + schema + index", () => {
  it("version k10, dump.thanCu, index.thanCu theo tên cung", () => {
    expect(KNOWLEDGE_VERSION).toBe("k35");
    expect(dumpLen).toBe(6);
    expect([...index.thanCu.keys()].sort()).toEqual([...THAN_CU_PALACES].sort());
    expect(index.thanCu.get("Quan Lộc")!.essence).toBe("TESS-Quan Lộc");
  });

  it("schema: bảng tuvi_than_cu đủ cột, PK key", () => {
    const cols = db.db.prepare("pragma table_info(tuvi_than_cu)").all() as { name: string; pk: number }[];
    expect(cols.map((c) => c.name)).toEqual(["key", "title", "essence", "description", "light_side", "shadow_side", "authored_by", "last_authored_at"]);
    expect(cols.filter((c) => c.pk).map((c) => c.name)).toEqual(["key"]);
  });

  it("nếu content/than_cu.jsonl đã có thì 0002 seed đúng số dòng (6) và key ∈ 6 cung", () => {
    const f = resolve(__dirname, "../content/than_cu.jsonl");
    if (!existsSync(f)) return;
    const rows = readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const fresh = new FakeD1();
    fresh.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
    expect(fresh.get("select count(*) as n from tuvi_than_cu")?.n).toBe(rows.length);
    expect(rows.map((r) => r.key).sort()).toEqual([...THAN_CU_PALACES].sort());
  });

  it("PROMPT_VERSION đã bump p6.7", () => {
    expect(PROMPT_VERSION).toBe("p7.25-phan-biet-bo-sao");
  });
});

describe("domain mới: nhãn, palaces, validate", () => {
  it("2 bảng nhãn đủ 7 khoá, nhãn theo hợp đồng", () => {
    expect(OVERVIEW_DOMAINS).toHaveLength(7);
    for (const d of OVERVIEW_DOMAINS) {
      expect(DOMAIN_LABELS[d]).toBeTruthy();
      expect(DOMAIN_DESCRIPTIONS[d]).toBeTruthy();
      expect(PACK_LABELS[d]).toBeTruthy();
      expect(PACK_DESC[d]).toBeTruthy();
    }
    expect(DOMAIN_LABELS.body).toBe("Cung Thân");
    expect(DOMAIN_LABELS["menh-tai-quan"]).toBe("Mệnh – Tài – Quan");
    expect(DOMAIN_LABELS["menh-tat-than"]).toBe("Mệnh – Tật Ách – Thân");
  });

  it("validateParams nhận 3 domain mới cho overview-synthesis, từ chối domain lạ", () => {
    for (const d of NEW_DOMAINS) {
      const r = validateParams({ scope: "overview-synthesis", layer: "tamly", frame: "lesson", domain: d });
      expect(r.ok).toBe(true);
    }
    expect(validateParams({ scope: "overview-synthesis", layer: "tamly", frame: "lesson", domain: "xyz" }).ok).toBe(false);
  });

  it("palaces động: body = cung Thân + xung chiếu + 2 tam hợp; menh-tat-than theo Thân cư", () => {
    const a = computeAstrolabe(OTHER_INPUT);
    const p = resolvePeriod(a, "natal", new Date("2026-06-15"));
    const body = resolveDomainPalaceNames("body", a, p);
    expect(body).toHaveLength(4);
    expect(body[0]).toBe(OTHER_NAME);
    expect(resolveDomainPalaceNames("menh-tai-quan", a, p)).toEqual(["Mệnh", "Tài Bạch", "Quan Lộc", "Thiên Di"]);
    expect(resolveDomainPalaceNames("menh-tat-than", a, p)).toEqual(["Mệnh", "Tật Ách", OTHER_NAME]);
    const am = computeAstrolabe(MENH_INPUT);
    const pm = resolvePeriod(am, "natal", new Date("2026-06-15"));
    expect(resolveDomainPalaceNames("menh-tat-than", am, pm)).toEqual(["Mệnh", "Tật Ách"]);
    expect(resolveDomainPalaceNames("body", am, pm)[0]).toBe("Mệnh");
  });
});

describe("than-pack", () => {
  it("Thân cư Mệnh", () => {
    const a = computeAstrolabe(MENH_INPUT);
    const b = buildBodyPack(a, index)!;
    expect(b.thanCuMenh).toBe(true);
    expect(b.palaceName).toBe("Mệnh");
    expect(b.related.map((r) => r.role)).toEqual(["xung chiếu", "tam hợp", "tam hợp"]);
    expect(b.related[0].palaceName).toBe("Thiên Di");
    expect(b.reading!.essence).toBe("TESS-Mệnh");
    expect(b.trangSinhStage).toBeTruthy();
  });

  it("Thân cư cung khác + không index thì reading null nhưng cấu trúc còn", () => {
    const a = computeAstrolabe(OTHER_INPUT);
    const b = buildBodyPack(a, index)!;
    expect(b.thanCuMenh).toBe(false);
    expect(b.palaceName).toBe(OTHER_NAME);
    expect(b.reading!.essence).toBe(`TESS-${OTHER_NAME}`);
    const raw = buildBodyPack(a, null)!;
    expect(raw.reading).toBeNull();
    expect(raw.branch).toBe(b.branch);
  });

  it("period link: cung Thân gốc rơi đúng cung giai đoạn", () => {
    const a = computeAstrolabe(OTHER_INPUT);
    const p = resolvePeriod(a, "yearly", new Date("2026-06-15"));
    const link = buildPeriodBodyLink(a, p)!;
    expect(link.natalPalaceName).toBe(OTHER_NAME);
    expect(link.periodPalaceName).toBeTruthy();
    for (const t of link.touches) expect(["cung Thân", "xung chiếu", "tam hợp"]).toContain(t.where);
  });
});

describe("prompt 3 domain mới", () => {
  const sys = (d: OverviewDomain, layer: "tamly" | "truyenthong" = "tamly") => buildOverviewSynthesisSystemPrompt(layer, d, "lesson", LABELS.labels);
  const user = (input: Inp, d: OverviewDomain) => {
    const a = computeAstrolabe(input);
    const p = resolvePeriod(a, "natal", new Date("2026-06-15"));
    const pack = buildDomainKnowledgePack({ astrolabe: a, period: p, index, domain: d });
    return { pack, text: buildOverviewSynthesisUserPrompt(pack, buildChartCenterInfo(a), a, p, []) };
  };

  it("system prompt: nhiệm vụ riêng + 6 heading + giữ khối quy tắc chung, không câu hỏi", () => {
    for (const d of NEW_DOMAINS) {
      for (const layer of ["tamly", "truyenthong"] as const) {
        const s = sys(d, layer);
        expect(s).toContain("QUY TẮC NGÔN NGỮ");
        expect(s).toContain("NHIỆM VỤ RIÊNG CỦA BÀI NÀY");
        expect(s).toContain(`Khía cạnh: ${DOMAIN_LABELS[d]}`);
        expect((s.match(/^## /gm) ?? []).length).toBe(6);
        expect(s).toContain("KHÔNG câu hỏi");
        expect(s).not.toContain("Chủ đề khía cạnh");
      }
    }
    expect(sys("body")).toContain("## Thân cư và hậu vận");
    expect(sys("menh-tai-quan")).toContain("## Cách kiếm sống và đứng giữa đời");
    expect(sys("menh-tat-than")).toContain("KHÔNG chẩn đoán bệnh");
    expect(sys("menh-tat-than")).toContain("KHÔNG nói về tuổi thọ");
  });

  it("body: đúng cung + khối CUNG THÂN đầy đủ (than_cu, tam phương, Tràng Sinh)", () => {
    const { pack, text } = user(OTHER_INPUT, "body");
    expect(pack.palaces).toHaveLength(4);
    expect(text).toContain("═══ CUNG THÂN ═══");
    expect(text).toContain(`Thân cư ${OTHER_NAME}`);
    expect(text).toContain(`TESS-${OTHER_NAME}`);
    expect(text).toContain(`TDESC-${OTHER_NAME}`);
    expect(text).toContain("Tam phương tứ chính — xung chiếu");
    expect(text).toContain("Tràng Sinh tại cung Thân");
    expect(text).toContain("Trọng tâm: cung chứa Thân");
  });

  it("body khi Thân cư Mệnh: nói rõ đồng quy", () => {
    const { text } = user(MENH_INPUT, "body");
    expect(text).toContain("Thân cư Mệnh — Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc");
    expect(text).toContain("TESS-Mệnh");
  });

  it("menh-tai-quan: 4 cung (Mệnh, Tài, Quan + Thiên Di) và bộ Tràng Sinh", () => {
    const { pack, text } = user(OTHER_INPUT, "menh-tai-quan");
    expect(pack.palaces.map((p) => p.palaceName)).toEqual(["Mệnh", "Tài Bạch", "Quan Lộc", "Thiên Di"]);
    expect(text).toContain("Trọng tâm: Mệnh, Tài Bạch, Quan Lộc");
    expect(text).toContain("Nhóm cung Mệnh – Tài Bạch – Quan Lộc ←");
  });

  it("menh-tat-than: Thân cư cung khác → 3 cung; Thân cư Mệnh → chỉ 2 cung và ghi rõ", () => {
    const o = user(OTHER_INPUT, "menh-tat-than");
    expect(o.pack.palaces.map((p) => p.palaceName)).toEqual(["Mệnh", "Tật Ách", OTHER_NAME]);
    expect(o.text).toContain("Mệnh + Tật Ách + cung chứa Thân");
    expect(o.text).toContain("KHÔNG chẩn đoán bệnh");
    const m = user(MENH_INPUT, "menh-tat-than");
    expect(m.pack.palaces.map((p) => p.palaceName)).toEqual(["Mệnh", "Tật Ách"]);
    expect(m.text).toContain("Thân cư Mệnh — bài này CHỈ đọc Mệnh + Tật Ách");
  });
});

describe("feed Thân vào bài hiện có", () => {
  const a = computeAstrolabe(OTHER_INPUT);
  const period = resolvePeriod(a, "natal", new Date("2026-06-15"));

  it("4 khía cạnh cũ có khối CUNG THÂN + hướng dẫn đọc hai lớp", () => {
    for (const d of ["spiritual", "social", "career-family", "legacy"] as const) {
      const pack = buildDomainKnowledgePack({ astrolabe: a, period, index, domain: d });
      const text = buildOverviewSynthesisUserPrompt(pack, buildChartCenterInfo(a), a, period, []);
      expect(text).toContain("═══ CUNG THÂN ═══");
      expect(text).toContain(`Thân cư ${OTHER_NAME}`);
      expect(text).toContain(`TESS-${OTHER_NAME}`);
      expect(text).toContain("HAI LỚP");
      expect(buildOverviewSynthesisSystemPrompt("tamly", d, "lesson", LABELS.labels)).toContain("LỚP THÂN");
    }
  });

  it("period-synthesis: cung Thân gốc rơi vào đâu + Hóa chạm", () => {
    const yp = resolvePeriod(a, "yearly", new Date("2026-06-15"));
    const pk = buildPeriodKnowledgePack({ astrolabe: a, period: yp });
    const text = buildPeriodSynthesisUserPrompt(pk, a, yp);
    expect(text).toContain("CUNG THÂN TRONG GIAI ĐOẠN");
    expect(text).toContain(`Thân cư ${OTHER_NAME}`);
    expect(text).toMatch(/rơi vào cung .+ của giai đoạn/);
    expect(text).toMatch(/Tứ Hóa giai đoạn không chạm|Hóa .+ chạm/);
  });

  it("palace-synthesis: cung có Thân có khối than_cu; cung khác thì không", () => {
    const bodyPalace = a.palaces.find((p) => p.isBodyPalace)!;
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace: bodyPalace, period, index });
    expect(pack.than!.palaceName).toBe(OTHER_NAME);
    const text = buildPalaceSynthesisUserPrompt(pack, a, period, []);
    expect(text).toContain("CUNG NÀY CHỨA THÂN");
    expect(text).toContain(`TESS-${OTHER_NAME}`);
    const non = a.palaces.find((p) => !p.isBodyPalace)!;
    const p2 = buildPalaceKnowledgePack({ astrolabe: a, palace: non, period, index });
    expect(p2.than).toBeNull();
    expect(buildPalaceSynthesisUserPrompt(p2, a, period, [])).not.toContain("CUNG NÀY CHỨA THÂN");
  });

  it("chart-frame-synthesis có than_cu essence (và không có khi thiếu index)", () => {
    const center = buildChartCenterInfo(a)!;
    const t = buildChartFrameSynthesisUserPrompt(center, a, period, index);
    expect(t).toContain("═══ CUNG THÂN ═══");
    expect(t).toContain(`TESS-${OTHER_NAME}`);
    expect(buildChartFrameSynthesisUserPrompt(center, a, period)).not.toContain("TESS-");
  });
});

describe("chart-export + MCP", () => {
  it("exportChart full: mục Cung Thân có văn xuôi, 7 mục luận giải chung; overview không có văn xuôi", async () => {
    clearChartExportCache();
    const C = chartOf(OTHER_INPUT);
    const full = await exportChart(C, { periodKind: "natal", refYear: 2026, level: "full" });
    expect(full.json.than!.palaceName).toBe(OTHER_NAME);
    expect(full.markdown).toContain("## Cung Thân");
    expect(full.markdown).toContain(`TESS-${OTHER_NAME}`);
    expect(full.json.domains.map((d) => d.key)).toEqual(OVERVIEW_DOMAINS);
    expect(full.markdown).toContain("Mệnh – Tật Ách – Thân");
    const ov = await exportChart(C, { periodKind: "natal", refYear: 2026, level: "overview" });
    expect(ov.json.than!.reading).toBeNull();
    expect(ov.markdown).toContain("## Cung Thân");
    expect(ov.markdown).not.toContain("TESS-");
  });

  it("cách cục: nhãn loại/tier từng cách, tổng hợp từng cung + toàn lá số (JSON + markdown)", async () => {
    clearChartExportCache();
    const C = chartOf(mk("1996-9-21", 0));
    const r = await exportChart(C, { periodKind: "natal", refYear: 2026, level: "overview" });
    const s = r.json.cachCucSummary;
    expect(s.byPalace).toHaveLength(12);
    // Mệnh Dậu: Thái Dương + Thiên Lương hãm gặp Tuần → phản vi kỳ cách; Tật Ách Thìn có Triệt → đắc cách.
    const menh = s.byPalace.find((b) => b.branch === "Dậu")!;
    expect(menh.phanViKyCach.length).toBeGreaterThan(0);
    const tat = s.byPalace.find((b) => b.branch === "Thìn")!;
    expect(tat.dacCach.length).toBeGreaterThan(0);
    const sum = (k: "dacCach" | "phanViKyCach" | "phaCach" | "dacCachBiPha" | "dacBiet" | "cach") => s.byPalace.reduce((n, b) => n + b[k].length, 0);
    expect(s.totals).toEqual({ dacCach: sum("dacCach"), phanViKyCach: sum("phanViKyCach"), phaCach: sum("phaCach"), dacCachBiPha: sum("dacCachBiPha"), dacBiet: sum("dacBiet"), cach: sum("cach") });
    // Mỗi cung: số tên trong summary = số mẫu đặc biệt + số cách cục.
    for (const p of r.json.palaces) {
      const cs = p.cachSummary;
      expect(cs.dacCach.length + cs.phanViKyCach.length + cs.phaCach.length + cs.dacCachBiPha.length + cs.dacBiet.length + cs.cach.length).toBe(p.specialPatterns.length + p.cachCuc.length);
    }
    expect(r.markdown).toContain("## Cách cục toàn lá số");
    expect(r.markdown).toMatch(/- Tổng \(đúng số trên các badge ×N của lá số\): Đắc cách \d+ · Phản vi kỳ cách \d+ · Phá cách \d+ · Đắc cách hạn chế \d+ · Cách đặc biệt \d+ · Cách \d+/);
    expect(r.markdown).toContain("[Phản vi kỳ cách · kinh điển]");
    expect(r.markdown).toContain("- Tổng hợp cách cục (tóm tắt");
    expect(r.markdown.indexOf("### Tóm tắt")).toBeLessThan(r.markdown.indexOf("### Danh sách theo cung"));
    const pal = (await exportPalace(C, "Dậu", { periodKind: "natal", refYear: 2026 }))!;
    expect(pal.markdown).toContain("[Phản vi kỳ cách");
    // phần tóm tắt đứng trước danh sách cách của cung
    expect(pal.markdown.indexOf("- Tổng hợp cách cục (tóm tắt")).toBeLessThan(pal.markdown.indexOf("- Cách cục đặc biệt:"));
  });

  it("get_palace của cung chứa Thân có khối Thân", async () => {
    const r = (await exportPalace(chartOf(OTHER_INPUT), OTHER_NAME, { periodKind: "natal", refYear: 2026 }))!;
    expect(r.markdown).toContain("Cung này chứa Thân");
    expect(r.markdown).toContain(`TESS-${OTHER_NAME}`);
  });

  it("lookup_knowledge than_cu: tra tên, tra 'Thân cư X', liệt kê, không thấy", async () => {
    const one = await lookupKnowledge("than_cu", "quan loc");
    expect(one).toContain("Thân cư Quan Lộc");
    expect(one).toContain("TESS-Quan Lộc");
    expect(await lookupKnowledge("than_cu", "Thân cư Phu Thê")).toContain("TESS-Phu Thê");
    expect(await lookupKnowledge("than_cu", "")).toContain("(6)");
    expect(await lookupKnowledge("than_cu", "zzz")).toContain("Không tìm thấy");
  });

  it("tool lookup_knowledge nhận kind than_cu", async () => {
    const r = await callTool("lookup_knowledge", { kind: "than_cu", name: "Mệnh" }, { principal: { kind: "token", userId: "t", scopes: ["charts:read"], actorName: "test" } as never });
    expect(r.isError).toBeFalsy();
    expect(r.content[0].text).toContain("Thân cư Mệnh");
  });
});

// tránh cảnh báo unused type
export type _A = Astrolabe;
