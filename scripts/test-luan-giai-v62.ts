#!/usr/bin/env -S npx tsx
/**
 * Test luận giải Mệnh anh với system prompt v6.1-thuan-viet + voice-guide v1.2.
 *
 * Lá số: Khang, DL 1996-09-21, Tý sớm (00:30), Nam, TP HCM
 * Mệnh tại Dậu (Đinh Dậu): Thái Dương + Thiên Lương đồng cung tọa thủ
 *
 * Pipeline:
 *  1. Compute astrolabe + period từ iztro
 *  2. Build palace knowledge pack từ Supabase
 *  3. Build system + user prompt qua synthesis-prompt.ts (= production)
 *  4. POST lên LLM endpoint (OpenAI-compatible)
 *  5. Stream response → console + ghi file output
 *  6. Audit voice rules: count banned tokens
 *
 * Run: npx tsx scripts/test-luan-giai-v62.ts
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

// ── Load .env.local ──────────────────────────────────────────────────────
const envPath = resolve(__dirname, "..", ".env.local");
const raw = readFileSync(envPath, "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) {
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

import { computeAstrolabe, resolvePeriod } from "../src/lib/iztro-service";
import { buildPalaceKnowledgePack } from "../src/lib/interpretation/knowledge-pack";
import {
  buildPalaceSynthesisSystemPrompt,
  buildPalaceSynthesisUserPrompt,
} from "../src/lib/server/synthesis-prompt";
import type { KnowledgeIndex } from "../src/lib/interpretation/knowledge-types";

// ── Config ────────────────────────────────────────────────────────────────
const CHART_INPUT = {
  name: "Khang",
  date: "1996-09-21",
  timeIndex: 0, // Tý sớm
  gender: "male" as const,
  calendar: "solar" as const,
  birthPlace: "TP HCM",
};

const FRAME = "nature" as const; // Bản chất
const LAYER = "truyenthong" as const; // Truyền thống

// ── Build Knowledge index từ Supabase ────────────────────────────────────
async function loadKnowledgeIndex(): Promise<KnowledgeIndex> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const sb = createClient(url, key);

  const [stars, palaces, mutagens, brightness, branchRel, frames, layerFrames] =
    await Promise.all([
      sb.from("tuvi_stars").select("*"),
      sb.from("tuvi_palaces").select("*"),
      sb.from("tuvi_mutagens").select("*"),
      sb.from("tuvi_brightness").select("*"),
      sb.from("tuvi_branch_relations").select("*"),
      sb.from("tuvi_frames").select("*"),
      sb.from("tuvi_layer_frames").select("*"),
    ]);

  const dump = {
    version: "test",
    stars: stars.data ?? [],
    palaces: palaces.data ?? [],
    mutagens: mutagens.data ?? [],
    brightness: brightness.data ?? [],
    branchRelations: branchRel.data ?? [],
    phiHoaEmit: [],
    phiHoaReceive: [],
    frames: frames.data ?? [],
    layerFrames: layerFrames.data ?? [],
  };

  // Build index — duck-type matching production loader
  const { buildKnowledgeIndex } = await import("../src/lib/interpretation/knowledge-types");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return buildKnowledgeIndex(dump as any);
}

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  console.log("🔮 Test luận giải Mệnh — voice-guide v1.2 + prompt v6.1-thuan-viet\n");

  const astrolabe = computeAstrolabe(CHART_INPUT);
  const period = resolvePeriod(astrolabe, "natal", new Date());

  // Mệnh = cung có name "Mệnh"
  const palace = astrolabe.palaces.find((p) => p.name === "Mệnh");
  if (!palace) throw new Error("Không tìm thấy Mệnh");
  console.log(
    `📍 Mệnh tại ${palace.heavenlyStem} ${palace.earthlyBranch}, chính tinh: ${palace.majorStars
      .map((s) => `${s.name}${(s as { brightness?: string }).brightness ? `(${(s as { brightness?: string }).brightness})` : ""}`)
      .join(" + ")}\n`,
  );

  console.log("📚 Loading knowledge index từ Supabase...");
  const index = await loadKnowledgeIndex();
  console.log(`   ${index.starByName?.size ?? 0} sao, ${index.palaceByName?.size ?? 0} cung\n`);

  const pack = buildPalaceKnowledgePack({ astrolabe, palace, period, index });

  // Build prompts
  const frameRow = index.frameByKey.get(FRAME);
  const layerRow = index.layerFrameByCombo.get(`${FRAME}|${LAYER}`);
  const labels = {
    frameLabel: frameRow?.vi_label ?? FRAME,
    layerLabel: layerRow?.vi_label ?? LAYER,
  };

  const systemPrompt = buildPalaceSynthesisSystemPrompt(LAYER, FRAME, labels);
  const userPrompt = buildPalaceSynthesisUserPrompt(pack, astrolabe, period);

  console.log(`📝 System prompt: ${systemPrompt.length} chars`);
  console.log(`📝 User prompt: ${userPrompt.length} chars\n`);

  // Save prompts to file for inspection
  writeFileSync(
    resolve(__dirname, "..", "tmp-test-system-prompt.txt"),
    systemPrompt,
    "utf8",
  );
  writeFileSync(
    resolve(__dirname, "..", "tmp-test-user-prompt.txt"),
    userPrompt,
    "utf8",
  );
  console.log("💾 Prompts saved to tmp-test-{system,user}-prompt.txt\n");

  // ── Call LLM ────────────────────────────────────────────────────────────
  const baseUrl = process.env.LLM_BASE_URL!;
  const apiKey = process.env.LLM_API_KEY!;
  const model = process.env.LLM_MODEL!;

  console.log(`🚀 Calling ${model} at ${baseUrl}/chat/completions...\n`);
  console.log("─".repeat(70));

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: true,
      temperature: 0.7,
    }),
  });

  if (!res.ok || !res.body) {
    const txt = await res.text().catch(() => "");
    throw new Error(`LLM ${res.status}: ${txt.slice(0, 300)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let acc = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      try {
        const j = JSON.parse(data);
        const delta = j.choices?.[0]?.delta?.content;
        if (typeof delta === "string") {
          acc += delta;
          process.stdout.write(delta);
        }
      } catch {
        /* ignore */
      }
    }
  }

  console.log("\n" + "─".repeat(70));
  console.log("\n✓ Done. Output saved to tmp-test-output.md\n");

  writeFileSync(resolve(__dirname, "..", "tmp-test-output.md"), acc, "utf8");

  // ── Audit voice rules ────────────────────────────────────────────────────
  console.log("📊 Voice audit:\n");
  const banned = [
    "tinh diệu",
    "chính diệu",
    "phụ diệu",
    "tạp diệu",
    "phận Mệnh",
    "đăng đàn miếu",
    "lạc hãm tột",
    "miếu địa",
    "hãm địa",
    "vượng địa",
    "đắc địa",
    "bay vào",
    "đáp xuống",
    "rơi vào",
    "cấu hình",
  ];
  const englishTokens = [
    "energy",
    "vibe",
    "level",
    "focus",
    "flow",
    "pattern",
    "insight",
    "frame",
    "layer",
    "natal",
    "share",
    "deep dive",
    "save",
    "loading",
    "export",
    "AI",
    "LLM",
  ];

  console.log("  ❌ Banned Hán-Việt cổ:");
  let bannedHits = 0;
  for (const term of banned) {
    const re = new RegExp(`\\b${term}\\b`, "gi");
    const matches = acc.match(re);
    if (matches) {
      bannedHits += matches.length;
      console.log(`     "${term}" — ${matches.length}x`);
    }
  }
  if (bannedHits === 0) console.log("     ✓ 0 hits\n");

  console.log("  ❌ English code-switch:");
  let engHits = 0;
  for (const term of englishTokens) {
    const re = new RegExp(`\\b${term}\\b`, "g"); // case-sensitive for English
    const matches = acc.match(re);
    if (matches) {
      engHits += matches.length;
      console.log(`     "${term}" — ${matches.length}x`);
    }
  }
  if (engHits === 0) console.log("     ✓ 0 hits\n");

  console.log("  ✓ Phi hóa terminology:");
  const phiHoaIn = (acc.match(/\bnhập\b/g) || []).length;
  const phiHoaOut = (acc.match(/\bxuất\b/g) || []).length;
  console.log(`     'nhập': ${phiHoaIn}x, 'xuất': ${phiHoaOut}x`);

  console.log("  ✓ Brightness narrative:");
  const sangToi = (acc.match(/sáng|tối|ám/gi) || []).length;
  console.log(`     'sáng/tối/ám': ${sangToi}x`);

  console.log("\n  Total: " + acc.length + " chars\n");
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
