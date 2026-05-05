#!/usr/bin/env -S npx tsx
/**
 * Compose 1 sample prompt cho overview-synthesis (luận giải chung).
 *
 * Pipeline:
 *  1. Fetch knowledge dump từ Supabase (qua secret key)
 *  2. Tính astrolabe cho 1 sample chart bằng iztro
 *  3. Build DomainKnowledgePack cho 1 domain (default: "career-family")
 *  4. Build chartCenterInfo
 *  5. Compose system + user prompt
 *  6. In ra console để review
 *
 * Usage:
 *   npx tsx scripts/sample-prompt-overview.ts [domain]
 *   domain ∈ spiritual | social | career-family | legacy (default career-family)
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// Load env
const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

import { computeAstrolabe, resolvePeriod } from "../src/lib/iztro-service";
import { buildKnowledgeIndex } from "../src/lib/interpretation/knowledge-types";
import {
  buildDomainKnowledgePack,
  type OverviewDomain,
} from "../src/lib/interpretation/domain-pack";
import { buildChartCenterInfo } from "../src/lib/chart-center-info";
import {
  buildOverviewSynthesisSystemPrompt,
  buildOverviewSynthesisUserPrompt,
} from "../src/lib/server/synthesis-prompt";
import { resolveFrameLayerLabels } from "../src/lib/interpretation/knowledge-types";

const SAMPLE_INPUT = {
  name: "Mẫu thử",
  gender: "male" as const,
  calendar: "solar" as const,
  date: "1996-1-1",
  timeIndex: 6,
};

const domain = (process.argv[2] as OverviewDomain) || "career-family";
const layer = "tamly";    // tâm lý
const frame = "lesson";   // bài học

(async () => {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  // 1. Fetch knowledge dump
  const [stars, palaces, mutagens, brightness, branchRel, emit, receive, frames, layerFrames] =
    await Promise.all([
      sb.from("tuvi_stars").select("name, category, ngu_hanh, archetype, description, light_side, shadow_side, brightness_notes, partners"),
      sb.from("tuvi_palaces").select("name, essence, domain, psychological, spiritual, dimensions"),
      sb.from("tuvi_mutagens").select("key, vi_label, description, outgoing_meaning, self_meaning, landing_meaning, light_side, shadow_side"),
      sb.from("tuvi_brightness").select("key, vi_label, energy_level, description, meaning"),
      sb.from("tuvi_branch_relations").select("branch, archetype, tendencies, ngu_hanh, yang_yin, season, nhi_hop_partner, nhi_hop_meaning, luc_xung_partner, luc_xung_meaning, luc_hai_partner, luc_hai_meaning"),
      sb.from("tuvi_phi_hoa_emit").select("source_palace, target_palace, mutagen_key, meaning"),
      sb.from("tuvi_phi_hoa_receive").select("target_palace, source_palace, mutagen_key, meaning"),
      sb.from("tuvi_frames").select("key, vi_label, description"),
      sb.from("tuvi_layer_frames").select("frame_key, layer_key, vi_label, description"),
    ]);

  const dump = {
    version: "k4",
    stars: stars.data ?? [],
    palaces: palaces.data ?? [],
    mutagens: mutagens.data ?? [],
    brightness: brightness.data ?? [],
    branchRelations: branchRel.data ?? [],
    phiHoaEmit: emit.data ?? [],
    phiHoaReceive: receive.data ?? [],
    frames: frames.data ?? [],
    layerFrames: layerFrames.data ?? [],
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const index = buildKnowledgeIndex(dump as any);
  const labels = resolveFrameLayerLabels(index, frame, layer);

  // 2. Astrolabe + period
  const astrolabe = computeAstrolabe(SAMPLE_INPUT);
  const period = resolvePeriod(astrolabe, "natal", new Date());

  // 3. Domain pack
  const pack = buildDomainKnowledgePack({ astrolabe, period, index, domain });
  const centerInfo = buildChartCenterInfo(astrolabe);

  // 4. Compose prompts
  const systemPrompt = buildOverviewSynthesisSystemPrompt(layer, domain, frame, labels);
  const userPrompt = buildOverviewSynthesisUserPrompt(pack, centerInfo, astrolabe, period);

  // 5. Output to file
  const { writeFileSync } = await import("fs");
  const outPath = "/tmp/sample-prompt-overview.md";
  const sections = [
    `# SAMPLE PROMPT — overview-synthesis (${domain})`,
    "",
    "## Sample input",
    "```json",
    JSON.stringify(SAMPLE_INPUT, null, 2),
    "```",
    "",
    `Domain: **${domain}** · Layer: **${layer}** · Frame: **${frame}**`,
    `Period: ${period.label}`,
    `Cung trong domain: ${pack.palaces.map((p) => p.palaceName).join(" · ")}`,
    "",
    "## Stats",
    `- System prompt: ${systemPrompt.length} chars ≈ ${Math.round(systemPrompt.length / 3.5)} tokens`,
    `- User prompt:   ${userPrompt.length} chars ≈ ${Math.round(userPrompt.length / 3.5)} tokens`,
    `- Total input:   ≈ ${Math.round((systemPrompt.length + userPrompt.length) / 3.5)} tokens`,
    "",
    "═".repeat(80),
    "## SYSTEM PROMPT",
    "═".repeat(80),
    "",
    systemPrompt,
    "",
    "═".repeat(80),
    "## USER PROMPT",
    "═".repeat(80),
    "",
    userPrompt,
  ];
  writeFileSync(outPath, sections.join("\n"));
  console.log(`✓ Written to ${outPath}`);
  console.log(`  System: ${systemPrompt.length} chars`);
  console.log(`  User:   ${userPrompt.length} chars`);
  console.log(`  Total ≈ ${Math.round((systemPrompt.length + userPrompt.length) / 3.5)} tokens`);
})();
