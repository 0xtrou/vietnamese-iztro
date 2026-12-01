import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
import { buildKnowledgeIndex, resolveFrameLayerLabels, type KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { OVERVIEW_DOMAINS } from "@/lib/interpretation/overview";
import {
  buildPalaceSynthesisSystemPrompt,
  buildPalaceSynthesisUserPrompt,
  buildOverviewSynthesisSystemPrompt,
  buildChartFrameSynthesisSystemPrompt,
  buildPeriodSynthesisSystemPrompt,
} from "@/lib/server/synthesis-prompt";
import { buildSystemPrompt, buildOverviewSystemPrompt, buildStarSystemPrompt } from "@/lib/interpretation/llm-prompt";
import { findMatchingCachCucForPalace } from "@/lib/server/cach-cuc-matcher";
import { PALACE_HEADINGS, TREND_HEADING, THUAN_HEADING, NGHICH_HEADING } from "@/lib/server/doi-song-prompt";
import type { Layer, Frame } from "@/lib/interpretation/types";

const LAYERS: Layer[] = ["truyenthong", "tamly", "tamlinh"];
const FRAMES: Frame[] = ["nature", "lesson"];
const labels = { frameLabel: "Khung", layerLabel: "Tầng" };

let index: KnowledgeIndex;
beforeAll(async () => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
  index = buildKnowledgeIndex(await loadKnowledgeDump());
});

function allSystemPrompts(): { name: string; text: string }[] {
  const out: { name: string; text: string }[] = [];
  for (const l of LAYERS) for (const f of FRAMES) {
    out.push({ name: `palace ${l}/${f}`, text: buildPalaceSynthesisSystemPrompt(l, f, labels, "Quan Lộc") });
    out.push({ name: `chart-frame ${l}/${f}`, text: buildChartFrameSynthesisSystemPrompt(l, f, labels) });
    out.push({ name: `period ${l}/${f}`, text: buildPeriodSynthesisSystemPrompt(l, f, "decadal", labels) });
    for (const d of OVERVIEW_DOMAINS) out.push({ name: `overview ${d} ${l}/${f}`, text: buildOverviewSynthesisSystemPrompt(l, d, f, labels) });
    out.push({ name: `legacy palace ${l}/${f}`, text: buildSystemPrompt(l, f, "Quan Lộc") });
    out.push({ name: `legacy overview ${l}/${f}`, text: buildOverviewSystemPrompt(l, "spiritual", f) });
  }
  return out;
}

describe("prompt luận giải theo đời sống", () => {
  it("mọi system prompt có 4 mục: chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước, cấm 'sẽ', sự kiện, tuổi thọ", () => {
    for (const { name, text } of allSystemPrompts()) {
      expect(text, name).toContain(`## ${THUAN_HEADING}`);
      expect(text, name).toContain(`## ${NGHICH_HEADING}`);
      expect(text, name).not.toContain("Chỗ dễ vướng");
      expect(text.indexOf(`## ${THUAN_HEADING}`), name).toBeLessThan(text.indexOf(`## ${NGHICH_HEADING}`));
      expect(text, name).toContain(`## ${TREND_HEADING}`);
      expect(text, name).toContain("CẤM 'sẽ'");
      expect(text, name).toMatch(/phán sự kiện chắc/);
      expect(text, name).toMatch(/tuổi thọ/);
      expect(text, name).toContain("nhân quả");
      expect(text, name).toContain("ít nhất 2 nhánh");
    }
  });

  it("heading theo chủ đề cung, không còn heading lớp kỹ thuật cũ", () => {
    expect(buildPalaceSynthesisSystemPrompt("truyenthong", "nature", labels, "Quan Lộc")).toContain("## Cách làm nghề");
    expect(buildPalaceSynthesisSystemPrompt("tamly", "nature", labels, "Tài Bạch")).toContain("## Cách kiếm và giữ tiền");
    expect(Object.keys(PALACE_HEADINGS)).toHaveLength(12);
    const OLD = ["## Cốt cách bộ sao", "## Tam phương tứ chính · phi hóa", "## Khí thế cách cục · đất phát huy", "## Khảo nghiệm bản mệnh", "## Bản chất cách cục", "## Tương tác giữa các phần", "## Phân tích từng cung", "## Chính tinh — phân tích từng sao"];
    for (const { name, text } of allSystemPrompts()) for (const o of OLD) expect(text, `${name} ${o}`).not.toContain(o);
  });

  it("không còn bảng kiểm buộc liệt kê dữ kiện, không còn nhãn [Tên cung]", () => {
    const sys = allSystemPrompts().map((x) => x.text).join("\n");
    expect(sys).not.toContain("PHẢI cite");
    expect(sys).not.toContain("Coverage citation");
    expect(sys).not.toContain("KHÔNG được bỏ qua sao nào");
    expect(sys).toContain("DỮ KIỆN LÁ SỐ CHỈ LÀM ĐIỂM NEO");
    expect(sys).toContain("KHÔNG nhãn [Tên cung]".replace("KHÔNG nhãn", "Không nhãn"));
  });

  it("giọng Tân Biên: tọa thủ, hội hợp, án ngữ, chủ về, Đại hạn đến cung", () => {
    const t = buildPalaceSynthesisSystemPrompt("truyenthong", "nature", labels, "Quan Lộc");
    for (const w of ["tọa thủ", "hội hợp", "án ngữ", "chủ về", "Đại hạn đến cung"]) expect(t).toContain(w);
  });

  it("payload cung có khối VẬN HẠN với mốc Đại hạn, và không còn bảng kiểm", async () => {
    const a = computeAstrolabe({ name: "T", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
    const period = resolvePeriod(a, "natal", new Date(2026, 11, 1));
    const palace = a.palaces.find((p) => p.name === "Quan Lộc")!;
    const pack = buildPalaceKnowledgePack({ astrolabe: a, palace, period, index });
    const cc = await findMatchingCachCucForPalace(a, palace.earthlyBranch);
    const user = buildPalaceSynthesisUserPrompt(pack, a, period, cc);
    expect(user).toContain("VẬN HẠN");
    expect(user).toMatch(/Đại hạn đến cung Quan Lộc \(\S+\) ở tuổi \d+–\d+/);
    expect(user).toMatch(/Đại hạn đang đi qua cung/);
    expect(user).not.toContain("PHẢI cite");
    expect(user).not.toContain("TẤT CẢ chính tinh");
    expect(user).toContain("ĐIỂM NEO CÓ THỂ DÙNG");

    if (process.env.PROMPT_SAMPLE_OUT) {
      const sys = buildPalaceSynthesisSystemPrompt("truyenthong", "nature", resolveFrameLayerLabels(index, "nature", "truyenthong"), pack.palaceName);
      writeFileSync(process.env.PROMPT_SAMPLE_OUT, `=== SYSTEM PROMPT ===\n${sys}\n\n=== USER PROMPT ===\n${user}\n`);
    }
  });

  it("star legacy prompt cũng theo cấu trúc đời sống", () => {
    const text = buildStarSystemPrompt({ chartId: "x", frame: "nature", layer: "tamly", star: { name: "Tử Vi", type: "major" } } as never);
    expect(text).toContain(`## ${TREND_HEADING}`);
    expect(text).not.toContain("## Kết bài");
  });
});
