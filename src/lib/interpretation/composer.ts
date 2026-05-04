import { detectClusters } from "./clusters";
import { detectAxis } from "./axes";
import { detectTriangle } from "./triangles";
import { detectSpecialPatterns, detectPhiHoaHoiTu } from "./special-patterns";
import type { ComposerInput, NarrativeSet, PalaceContext } from "./types";
import { mutagenToKey, branchIndex } from "../iztro-service";
import { promptsFor } from "../palace-questions";

export function getPalaceContext(input: ComposerInput): PalaceContext | null {
  const { astrolabe, palaceBranch, period } = input;
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return null;

  const idx = branchIndex(palaceBranch);
  const periodPalaceName = period.palaceNamesByBranchIndex[idx] ?? palace.name;

  return {
    name: periodPalaceName,
    branch: palace.earthlyBranch,
    heavenlyStem: palace.heavenlyStem,
    majorStars: palace.majorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen ? mutagenToKey(s.mutagen) ?? undefined : undefined,
    })),
    minorStars: palace.minorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
    })),
    adjectiveStars: palace.adjectiveStars.map((s) => ({ name: s.name })),
    isMing: periodPalaceName === "Mệnh",
    isBody: palace.isBodyPalace ?? false,
  };
}

export function compose(input: ComposerInput): NarrativeSet | null {
  const ctx = getPalaceContext(input);
  if (!ctx) return null;

  const allStars = [
    ...ctx.majorStars.map((s) => s.name),
    ...ctx.minorStars.map((s) => s.name),
    ...ctx.adjectiveStars.map((s) => s.name),
  ];

  const detectedClusters = detectClusters(allStars);
  const axisContext = detectAxis(ctx.name);
  const triangleContext = detectTriangle(ctx.name);
  const specialPatterns = detectSpecialPatterns(input.astrolabe, ctx.branch);

  const phiHoaAtThisPalace = input.phiHoa.filter((ph) => ph.branch === ctx.branch);
  const phiHoaSpecial = detectPhiHoaHoiTu(ctx.branch, phiHoaAtThisPalace.length);
  if (phiHoaSpecial) specialPatterns.push(phiHoaSpecial);

  const questions = collectQuestions(detectedClusters, axisContext, triangleContext, ctx.name);

  return {
    palace: {
      name: ctx.name,
      branch: ctx.branch,
      heavenlyStem: ctx.heavenlyStem,
      isMing: ctx.isMing,
      isBody: ctx.isBody,
    },
    detectedClusters,
    axisContext,
    triangleContext,
    specialPatterns,
    questions,
  };
}

function collectQuestions(
  clusters: ReturnType<typeof detectClusters>,
  axis: ReturnType<typeof detectAxis>,
  triangle: ReturnType<typeof detectTriangle>,
  palaceName: string,
): string[] {
  const out: string[] = [];

  // 1 question per detected cluster (first one)
  clusters.forEach((c) => {
    if (c.questions[0]) out.push(c.questions[0]);
  });

  // 1 axis question
  if (axis && axis.questions[0]) out.push(axis.questions[0]);

  // Always include base palace prompts as fallback floor
  const base = promptsFor(palaceName);
  out.push(...base.slice(0, 2));

  // Triangle question if room
  if (triangle && triangle.questions[0] && out.length < 6) {
    out.push(triangle.questions[0]);
  }

  // Dedupe
  return Array.from(new Set(out)).slice(0, 6);
}
