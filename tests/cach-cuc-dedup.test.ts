/**
 * Gộp cách cục trùng (cach-cuc-dedup.ts), phá cách phái sinh (cach-cuc-post.ts) và tính cách cục phía client
 * (cach-cuc-compute.ts + tệp tĩnh public/data) phải cho đúng kết quả của đường server (matcher D1).
 */
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
// @ts-expect-error — script .mjs thuần, không có kiểu
import { buildCachCucRows, readKnowledgeVersion } from "../scripts/content/build-cach-cuc-static.mjs";

let serverRows: Record<string, unknown>[] = [];
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => ({ prepare: () => ({ all: async () => ({ results: serverRows }) }) }),
}));

import { computeAstrolabe, resolvePeriod, type BirthInput, type PeriodKind } from "@/lib/iztro-service";
import { computeChartCachCuc, type PalaceCachCuc } from "@/lib/cach-cuc-compute";
import { SUPERSEDES } from "@/lib/cach-cuc-dedup";
import { findCachCucAndSpecials, invalidateCachCucCache } from "@/lib/server/cach-cuc-matcher";
import { compose } from "@/lib/interpretation/composer";
import { resolvePhiHoa } from "@/lib/iztro-service";

const CONTENT = resolve(__dirname, "../content/cach_cuc.jsonl");
const fullRows = readFileSync(CONTENT, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) as Record<string, unknown>[];
const staticRows = buildCachCucRows(resolve(__dirname, ".."));

const REF = new Date("2026-12-01T00:00:00Z");
const chartOf = (input: BirthInput, kind: PeriodKind = "natal") => {
  const astrolabe = computeAstrolabe(input);
  const period = resolvePeriod(astrolabe, kind, REF);
  return { astrolabe, period };
};
const SAMPLE: BirthInput = { name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 };
const compute = (input: BirthInput, kind: PeriodKind = "natal") => {
  const { astrolabe, period } = chartOf(input, kind);
  return computeChartCachCuc(astrolabe, period, staticRows);
};
const at = (res: PalaceCachCuc[], branch: string) => res.find((p) => p.branch === branch)!;

describe("tệp tĩnh cách cục", () => {
  it("đủ luật, đúng trường, tên tệp theo KNOWLEDGE_VERSION", () => {
    expect(staticRows.length).toBe(fullRows.length);
    expect(readKnowledgeVersion(resolve(__dirname, ".."))).toMatch(/^k\d+$/);
    const want = ["branch_constraints", "brightness_conditions", "cach_type", "category", "description", "excluded_stars", "light_side", "ly_do_loai", "name", "outcome_summary", "position_type", "required_stars", "shadow_side", "tier", "vi_label"];
    for (const r of staticRows) expect(Object.keys(r).sort()).toEqual(want);
  });
});

describe("gộp trùng ở cung Mệnh lá số 1996-09-21 giờ Tý nam", () => {
  const res = compute(SAMPLE);
  const menh = at(res, "Dậu");

  it("Mệnh Dậu còn đúng 1 thẻ cho nhóm Tam Minh cứu Nhật hãm", () => {
    expect(menh.palaceName).toBe("Mệnh");
    const cards = [
      ...menh.cachCuc.map((c) => c.label),
      ...menh.specialPatterns.map((s) => s.name),
    ].filter((n) => /Tam Minh cứu Nhật|Thái Dương hãm gặp|Đào Hồng Hỉ|Thái Dương hãm địa gặp nhiều sao/.test(n));
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatch(/Tam Minh cứu Nhật hãm/);
    const tamMinh = menh.cachCuc.find((c) => /Tam Minh cứu Nhật/.test(c.label))!;
    expect(tamMinh.merged?.join(" | ")).toMatch(/Đào Hồng Hỉ/);
    expect(tamMinh.merged?.join(" | ")).toMatch(/nhiều sao sáng sủa/);
  });

  it("Mệnh Dậu còn đúng 1 thẻ cho nhóm hãm gặp Tuần, Triệt (detector gộp các luật từng sao)", () => {
    const cards = [
      ...menh.cachCuc.map((c) => c.label),
      ...menh.specialPatterns.map((s) => s.name),
    ].filter((n) => /Hãm \+ Tuần|Hãm \+ Triệt|hãm địa gặp Tuần Triệt/.test(n));
    expect(cards).toEqual(["Chính tinh hãm địa gặp Tuần Triệt án ngữ"]);
    const sp = menh.specialPatterns.find((s) => s.id === "tuan-triet-ham-sang")!;
    expect(sp.merged?.join(" | ")).toMatch(/Thái Dương Hãm \+ Tuần/);
    expect(sp.merged?.join(" | ")).toMatch(/Thiên Lương Hãm \+ Tuần/);
  });

  it("Đào Không Sát một thẻ; Tuần án ngữ Mệnh (cách gốc) gộp vào phản vi kỳ cách hãm gặp Tuần", () => {
    const labels = menh.cachCuc.map((c) => c.label);
    expect(labels.filter((n) => /Đào Không Sát|Đào Hoa Kiếp Sát/.test(n))).toHaveLength(1);
    expect(labels.filter((n) => /Tuần án ngữ Mệnh|Đức tinh Tuần Triệt/.test(n))).toHaveLength(0);
    const sp = menh.specialPatterns.find((s) => s.id === "tuan-triet-ham-sang")!;
    expect(sp.merged?.join(" | ")).toMatch(/Tuần án ngữ Mệnh/);
  });
});

describe("vô chính diệu + Tuần/Triệt, đắc Tam Không: phản vi kỳ cách, một thẻ", () => {
  // 2023-01-23 giờ Dậu nữ (Quý Mão): Triệt án ngữ Tý–Sửu; Tật Ách Tý, Tài Bạch Sửu đều vô chính diệu
  const res = compute({ name: "x", gender: "female", calendar: "solar", date: "2023-1-23", timeIndex: 9 });
  it("Tật Ách Tý: đắc Tam Không là phản vi kỳ cách, gộp thẻ Tật Ách vô chính diệu có Tuần Triệt", () => {
    const p = at(res, "Tý");
    const cards = p.cachCuc.filter((c) => /vô chính diệu/.test(c.label));
    expect(cards).toHaveLength(1);
    expect(cards[0].label).toMatch(/đắc Tam Không/);
    expect(cards[0].cachType).toBe("phan_vi_ky_cach");
    expect(cards[0].merged?.join(" ")).toMatch(/Tật Ách vô chính diệu có Tuần, Triệt án ngữ/);
    expect(p.cachCuc.some((c) => c.cachType === "ky_cach" && /vô chính diệu/.test(c.label))).toBe(false);
  });
  it("Tài Bạch Sửu: vô chính diệu có Triệt án ngữ là phản vi kỳ cách kinh điển", () => {
    const c = at(res, "Sửu").cachCuc.find((x) => x.name === "Quan Tai VCD Tuan Triet")!;
    expect([c.cachType, c.tier]).toEqual(["phan_vi_ky_cach", "kinh_dien"]);
  });
});

describe("Tật Ách: đắc cách thường gặp Triệt thành đắc cách hạn chế, đắc cách của Tuần Triệt giữ nguyên", () => {
  // 1996-09-21 Tý sớm nam: Tật Ách Thìn có Triệt án ngữ
  const p = at(compute(SAMPLE), "Thìn");
  it("Liêm Phủ sáng, đắc vòng Thái Tuế, Tứ Linh chầu → đắc cách hạn chế", () => {
    for (const n of ["Liêm Phủ sáng", "Đắc vòng Thái Tuế (Tuế Hổ Phù)", "Tứ Linh chầu (Long, Phượng, Hổ, Cái hội về)"]) {
      const c = p.cachCuc.find((x) => x.label === `${n} (gặp Triệt)`);
      expect(c?.cachType, n).toBe("dac_cach_bi_pha");
    }
  });
  it("Tuần, Triệt án ngữ cung Tật Ách vẫn là đắc cách", () => {
    expect(p.cachCuc.find((c) => c.label === "Tuần, Triệt án ngữ cung Tật Ách")?.cachType).toBe("ky_cach");
  });
});

describe("cách gốc chỉ hiện một lần theo trạng thái cuối", () => {
  const res = compute(SAMPLE);
  it("Phu Thê Mùi: Đồng Cự đồng cung + Hóa Lộc → một thẻ phản vi kỳ cách", () => {
    const p = at(res, "Mùi");
    const labels = p.cachCuc.map((c) => c.label);
    expect(labels).not.toContain("Đồng Cự đồng cung");
    expect(labels.filter((n) => /Hãm \+ Hóa Lộc/.test(n))).toHaveLength(1);
  });
  it("Huynh Đệ Thân: Vũ Tướng đồng cung (cách gốc) gộp vào phá cách sao sáng gặp Tuần", () => {
    const p = at(res, "Thân");
    expect(p.cachCuc.map((c) => c.label)).not.toContain("Vũ Tướng đồng cung");
    const sp = p.specialPatterns.find((s) => s.id === "tuan-triet-mieu-che")!;
    expect(sp.merged).toContain("Vũ Tướng đồng cung");
  });
  it("quét lá số: cách mô tả không cùng hiện với biến thể chứa trọn bộ sao của nó", () => {
    let seed = 777;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let i = 0; i < 20; i++) {
      const input: BirthInput = { name: "x", gender: rnd() > 0.5 ? "male" : "female", calendar: "solar", date: `${1945 + Math.floor(rnd() * 60)}-${1 + Math.floor(rnd() * 12)}-${1 + Math.floor(rnd() * 28)}`, timeIndex: Math.floor(rnd() * 12) };
      for (const p of compute(input)) {
        const ids = new Set([...p.cachCuc.map((c) => c.name), ...p.specialPatterns.map((s) => s.id)]);
        if (ids.has("tuan-triet-mieu-che") || ids.has("tuan-triet-ham-sang")) {
          expect(ids.has("Tuan An Ngu Menh")).toBe(false);
          expect(ids.has("Triet An Ngu Menh")).toBe(false);
        }
      }
    }
  });
});

/** Mọi cặp (giữ, bị thay) khai báo bằng tên cụ thể trong SUPERSEDES không được cùng hiện ở một cung. */
describe("quét nhiều lá số: không còn cặp trùng trong bảng", () => {
  const pairs: [string, string][] = [];
  const ref = (x: unknown) => (typeof x === "string" ? x : null);
  for (const e of SUPERSEDES) {
    const k = ref(e.keep);
    if (!k) continue;
    for (const d of e.drop) if (ref(d)) pairs.push([k, ref(d)!]);
  }
  const keyOf = (p: PalaceCachCuc) => new Set([...p.cachCuc.map((c) => `r:${c.name}`), ...p.specialPatterns.map((s) => `s:${s.id}`)]);

  it("600 palace ngẫu nhiên", () => {
    let seed = 20261201;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let palaces = 0;
    for (let i = 0; i < 25; i++) {
      const input: BirthInput = {
        name: "x", gender: rnd() < 0.5 ? "male" : "female", calendar: "solar",
        date: `${1940 + Math.floor(rnd() * 70)}-${1 + Math.floor(rnd() * 12)}-${1 + Math.floor(rnd() * 28)}`, timeIndex: Math.floor(rnd() * 12),
      };
      for (const p of compute(input)) {
        palaces++;
        const have = keyOf(p);
        for (const [keep, drop] of pairs) expect(have.has(keep) && have.has(drop), `${input.date} ${p.branch}: ${keep} + ${drop}`).toBe(false);
        // cùng một cách không hiện hai lần
        expect(new Set(p.cachCuc.map((c) => c.name)).size).toBe(p.cachCuc.length);
      }
    }
    expect(palaces).toBe(25 * 12);
  });
});

describe("đắc cách hạn chế (đắc cách gặp Tuần/Triệt án ngữ → một thẻ)", () => {
  // 1960-07-15 giờ Mão (timeIndex 3) nam: Điền Trạch tại Mùi có Thiên Phủ + Triệt, Nhật Nguyệt giáp Tài (Phủ cư Mùi)
  const { astrolabe, period } = chartOf({ name: "x", gender: "male", calendar: "solar", date: "1960-7-15", timeIndex: 3 });
  const res = computeChartCachCuc(astrolabe, period, staticRows);
  const mui = at(res, "Mùi");

  it("Điền Trạch Mùi: Nhật Nguyệt giáp Tài gặp Triệt → một thẻ Đắc cách hạn chế, không còn thẻ đắc cách riêng", () => {
    expect(mui.palaceName).toBe("Điền Trạch");
    const cards = mui.cachCuc.filter((c) => c.label.includes("Nhật Nguyệt giáp Tài (Phủ cư Mùi)"));
    expect(cards).toHaveLength(1);
    const c = cards[0];
    expect(c.label).toBe("Nhật Nguyệt giáp Tài (Phủ cư Mùi) (gặp Triệt)");
    expect(c.cachType).toBe("dac_cach_bi_pha");
    expect(c.evidence.join(" ")).toMatch(/Triệt án ngữ cung này \(đóng cặp [^)]*Mùi[^)]*\)/);
    expect(c.lyDoLoai).toMatch(/đắc cách hạn chế/);
    expect(mui.cachCuc.some((x) => x.cachType === "ky_cach")).toBe(false);
  });

  it("không đổi ở cách đòi Tuần/Triệt hay vô chính diệu (Tam Không)", () => {
    let seen = 0;
    let seed = 4242;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let i = 0; i < 30; i++) {
      const input: BirthInput = { name: "x", gender: "female", calendar: "solar", date: `${1945 + Math.floor(rnd() * 60)}-${1 + Math.floor(rnd() * 12)}-${1 + Math.floor(rnd() * 28)}`, timeIndex: Math.floor(rnd() * 12) };
      const r = compute(input);
      for (const p of r) {
        const derived = [...p.cachCuc.filter((c) => c.cachType === "dac_cach_bi_pha").map((c) => c.label), ...p.specialPatterns.filter((s) => s.cachType === "dac_cach_bi_pha").map((s) => s.name)];
        seen += derived.length;
        for (const d of derived) expect(d).not.toMatch(/Tam Không|vô chính diệu|Tuần, Triệt án ngữ/);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("tính cách cục phía client == đường server (matcher D1)", () => {
  const asD1 = (r: Record<string, unknown>) => ({
    ...r,
    required_stars: JSON.stringify(r.required_stars), brightness_conditions: JSON.stringify(r.brightness_conditions),
    excluded_stars: JSON.stringify(r.excluded_stars), branch_constraints: JSON.stringify(r.branch_constraints),
    modifiers: JSON.stringify(r.modifiers ?? null), citation: JSON.stringify(r.citation ?? null),
  });
  const cases: [string, BirthInput, PeriodKind][] = [
    ["1996-09-21 Tý nam", SAMPLE, "natal"],
    ["1960-07-15 Mão nam", { name: "x", gender: "male", calendar: "solar", date: "1960-7-15", timeIndex: 3 }, "natal"],
    ["1985-02-15 Dậu nam, đại hạn", { name: "x", gender: "male", calendar: "solar", date: "1985-2-15", timeIndex: 9 }, "decadal"],
    ["1978-04-04 Tuất nữ, lưu niên", { name: "x", gender: "female", calendar: "solar", date: "1978-4-4", timeIndex: 10 }, "yearly"],
  ];
  for (const [label, input, kind] of cases) {
    it(label, async () => {
      serverRows = fullRows.map(asD1);
      invalidateCachCucCache();
      const { astrolabe, period } = chartOf(input, kind);
      const client = computeChartCachCuc(astrolabe, period, staticRows);

      // đường server: matcher D1 + detector của compose (như chart-export.buildPalaces)
      const phiHoa = resolvePhiHoa(astrolabe, period);
      for (const row of client) {
        const narrative = compose({ astrolabe, palaceBranch: row.branch, period, phiHoa });
        const srv = await findCachCucAndSpecials(astrolabe, row.branch, narrative?.specialPatterns);
        expect(srv.rules.map((r) => r.name), `${label} ${row.branch}`).toEqual(row.cachCuc.map((c) => c.name));
        expect(srv.rules.map((r) => r.evidence), `${label} ${row.branch} evidence`).toEqual(row.cachCuc.map((c) => c.evidence));
        expect(srv.specials.map((s) => s.id)).toEqual(row.specialPatterns.map((s) => s.id));
      }
    });
  }
});
