/**
 * Phase 1 KnowledgePack assembler — gộp iztro chart data + Supabase knowledge
 * thành cấu trúc đầy đủ để render UI VÀ feed vào LLM Phase 2 synthesis.
 *
 * Source of truth = Supabase (qua KnowledgeIndex). iztro chỉ cung cấp
 * cấu trúc lá số: tên cung, sao, độ sáng, mutagen tự nhiên, branch/stem.
 */

import { buildBodyPack, type BodyPack } from "./than-pack";
import { isBodyBranch } from "@/lib/than-cung";
import { buildLaiNhanPack, type LaiNhanPack } from "./lai-nhan-pack";
import type {
  Astrolabe,
  Palace,
  PeriodInfo,
  MutagenKey,
} from "@/lib/iztro-service";
import {
  MUTAGEN_ORDER,
  branchIndex,
  resolveOutgoingPhiHoa,
  resolvePhiHoa,
  mutagenToKey,
  getPalaceRings,
  RING_LABELS,
  resolveTrietTuanPairs,
  type PalaceRings,
} from "@/lib/iztro-service";
import type {
  KnowledgeIndex,
  StarRow,
  MutagenRow,
  BrightnessRow,
  BranchRelationRow,
  PalaceDimension,
  PalaceMutagenRow,
} from "./knowledge-types";
import { normalizeBrightness } from "./annotations";
import { buildPalaceTrangSinhPack, type PalaceTrangSinhPack } from "./trang-sinh-pack";

const BRANCH_ORDER = [
  "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ",
  "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi",
];

// iztro vi-VN dùng "Bất" cho key `bu`; DB của ta dùng "Hãm" / key `ham`.
// Normalize iztro brightness label → DB key.
// Migration 040: thu 7 cấp về 5 cấp chuẩn (Miếu/Vượng/Đắc/Bình/Hãm).
//   Lợi → dac (round up); Bất / Hạ / Hạn → ham (round down).
const BRIGHTNESS_LABEL_TO_KEY: Record<string, string> = {
  "Miếu": "mieu",
  "Vượng": "vuong",
  "Đắc": "dac",
  "Bình": "binh",
  "Hãm": "ham",
  // Legacy aliases — normalized at lookup time (DB no longer has loi/han rows)
  "Lợi": "dac",
  "Bất": "ham",     // iztro vi-VN
  "Bất đắc": "ham",
  "Hạ": "ham",
  "Hạ địa": "ham",
  "Hạn": "ham",
};

function normalizeBrightnessKey(label?: string): string | null {
  if (!label) return null;
  return BRIGHTNESS_LABEL_TO_KEY[label] ?? null;
}

// ---------------------------------------------------------------------------
// Public types — shape feed ra UI và LLM Phase 2

export interface StarPack {
  name: string;
  category: "major" | "minor" | "adjective";
  brightnessLabel: string | null;     // raw từ iztro
  brightness: BrightnessRow | null;   // tra cứu từ DB
  natalMutagen: MutagenKey | null;    // sao này có Hóa natal không
  /** Mô tả sao từ DB. null nếu sao không có trong tuvi_stars. */
  info: StarRow | null;
}

export interface PhiHoaOutPack {
  key: MutagenKey;
  starName: string;
  isSelf: boolean;
  targetBranch: string | null;
  targetPalace: string | null;
  /** Câu mô tả emit từ DB (palace_mutagen_emit). */
  emitMeaning: string | null;
  /** Câu mô tả tự hóa từ DB (mutagens.self_meaning) — chỉ khi isSelf. */
  selfMeaning: string | null;
  mutagenInfo: MutagenRow | null;
}

export interface PhiHoaInPack {
  key: MutagenKey;
  starName: string;
  /** Cung gốc bắn Hóa này tới (theo natal stem) — undefined cho period mode. */
  sourcePalaceName: string | null;
  /** Câu mô tả receive từ DB (palace_mutagen_receive). */
  receiveMeaning: string | null;
  mutagenInfo: MutagenRow | null;
}

export interface RelatedPalaceSlot {
  /** Vai trò relative palace có với palace gốc. */
  role: "self" | "opposite" | "trine-3" | "trine-9";
  branch: string;
  palaceName: string;
  stars: { name: string; brightnessLabel: string | null; mutagen: MutagenKey | null }[];
}

export interface PalaceKnowledgePack {
  /* Palace metadata */
  palaceName: string;          // tên cung trong scope (period nếu có)
  natalPalaceName: string;     // tên cung natal (gốc)
  branch: string;
  stem: string;
  period: {
    kind: PeriodInfo["kind"];
    label: string;
    refYear: number;
    ageRange?: [number, number];
  };

  /* Palace lesson info từ DB */
  palaceInfo: {
    essence: string;
    domain: string;
    psychological: string;
    spiritual: string;
    dimensions: PalaceDimension[];
  } | null;

  /* Branch info từ DB */
  branchInfo: BranchRelationRow | null;

  /* Stars trong cung (chính tinh + phụ tinh + thần sát) */
  stars: {
    major: StarPack[];
    minor: StarPack[];
    adjective: StarPack[];
  };

  /* 4 vòng (Thái Tuế / Tướng Tiền / Bác Sĩ / Tràng Sinh).
   * Có thể merge nhiều ring labels nếu cùng starName (vd Quan Phù xuất hiện
   * ở cả Bác Sĩ + Thái Tuế ring tại cùng cung). */
  rings: {
    starName: string;
    labels: string[]; // 1+ ring labels; 2 nếu trùng
    info: StarRow | null;
  }[];

  /* Phi hóa */
  phiHoaOut: PhiHoaOutPack[];   // 4 mũi tên xuất từ stem cung này
  phiHoaIn: PhiHoaInPack[];     // các Hóa đáp xuống cung này (natal + period)

  /* Tuần / Triệt — null nếu cung này không có Tuần hay Triệt */
  trietTuan: {
    has: { triet: boolean; tuan: boolean };
    /** Thông tin sao kèm StarRow (description) từ DB nếu có */
    info: { kind: "Triệt" | "Tuần"; partnerBranch: string | null; row: StarRow | null }[];
  };

  /* Cluster context: tam phương tứ chính */
  related: RelatedPalaceSlot[];

  /* Vòng Tràng Sinh: sao tại cung + bộ tam hợp (null nếu không xác định được) */
  trangSinh: PalaceTrangSinhPack | null;

  /* Cung Thân: chỉ có khi cung này là cung chứa Thân (null nếu không). */
  than: BodyPack | null;

  /* Lai Nhân cung: chỉ có khi cung này (bản mệnh) là Lai Nhân cung. */
  laiNhan: LaiNhanPack | null;
}

// ---------------------------------------------------------------------------
// Assembler

interface BuildArgs {
  astrolabe: Astrolabe;
  palace: Palace;
  period: PeriodInfo;
  index: KnowledgeIndex;
}

export function buildPalaceKnowledgePack({
  astrolabe,
  palace,
  period,
  index,
}: BuildArgs): PalaceKnowledgePack {
  const branch = palace.earthlyBranch;
  const stem = palace.heavenlyStem;
  const branchIdx = branchIndex(branch);
  const palaceNameInScope =
    period.palaceNamesByBranchIndex[branchIdx] || palace.name;

  // 1. Palace info từ DB
  const palaceInfoRow = index.palaceByName.get(palaceNameInScope);
  const palaceInfo = palaceInfoRow
    ? {
        essence: palaceInfoRow.essence,
        domain: palaceInfoRow.domain,
        psychological: palaceInfoRow.psychological,
        spiritual: palaceInfoRow.spiritual,
        dimensions: palaceInfoRow.dimensions ?? [],
      }
    : null;

  // 2. Branch info từ DB
  const branchInfo = index.branchByName.get(branch) ?? null;

  // 3. Stars
  const buildStarPack = (
    s: { name: string; brightness?: string; mutagen?: string },
    category: "major" | "minor" | "adjective",
  ): StarPack => {
    const brightnessKey = normalizeBrightnessKey(s.brightness);
    const brightness = brightnessKey
      ? index.brightnessByKey.get(brightnessKey) ?? null
      : null;
    const natalMutagen = s.mutagen ? mutagenToKey(s.mutagen) : null;
    const info = index.starByName.get(s.name) ?? null;
    return {
      name: s.name,
      category,
      brightnessLabel: normalizeBrightness(s.brightness),
      brightness,
      natalMutagen,
      info,
    };
  };

  // 3.5. 4 vòng — dedupe theo starName, merge labels nếu trùng
  const rawRings = getPalaceRings(palace);
  const ringMap = new Map<string, string[]>();
  (Object.keys(rawRings) as Array<keyof PalaceRings>).forEach((key) => {
    const starName = rawRings[key];
    if (!starName) return;
    const existing = ringMap.get(starName);
    if (existing) {
      existing.push(RING_LABELS[key]);
    } else {
      ringMap.set(starName, [RING_LABELS[key]]);
    }
  });
  const rings: PalaceKnowledgePack["rings"] = Array.from(ringMap.entries()).map(
    ([starName, labels]) => ({
      starName,
      labels,
      info: index.starByName.get(starName) ?? null,
    }),
  );

  // 3. Stars — dedupe adjective: skip stars đã có trong rings (tránh trùng)
  const ringStarNames = new Set(rings.map((r) => r.starName));
  const seenAdjective = new Set<string>();
  const stars = {
    major: palace.majorStars.map((s) =>
      buildStarPack(s as { name: string; brightness?: string; mutagen?: string }, "major"),
    ),
    minor: palace.minorStars.map((s) =>
      buildStarPack(s as { name: string; brightness?: string; mutagen?: string }, "minor"),
    ),
    adjective: palace.adjectiveStars
      .filter((s) => {
        const name = (s as { name: string }).name;
        if (ringStarNames.has(name)) return false; // đã hiện ở rings
        if (seenAdjective.has(name)) return false; // dedupe nội bộ adjective
        seenAdjective.add(name);
        return true;
      })
      .map((s) =>
        buildStarPack(s as { name: string; brightness?: string; mutagen?: string }, "adjective"),
      ),
  };

  // 4. Phi hóa OUT — 4 mũi tên từ stem cung này
  const outgoing = resolveOutgoingPhiHoa(
    astrolabe,
    palace,
    period.palaceNamesByBranchIndex,
  );
  const phiHoaOut: PhiHoaOutPack[] = outgoing.map((o) => {
    const mutagenInfo = index.mutagenByKey.get(o.key) ?? null;
    let emitMeaning: string | null = null;
    let selfMeaning: string | null = null;
    // Directed lookup: source × target × mutagen.
    // Self-emit: target = source palace name.
    const targetForLookup = o.isSelf
      ? palaceNameInScope
      : (o.targetPalace ?? "");
    const emitKey = `${palaceNameInScope}|${targetForLookup}|${o.key}`;
    emitMeaning = index.emitDirected.get(emitKey) ?? null;
    if (o.isSelf) {
      // Tự hóa fallback — generic self_meaning từ mutagens
      selfMeaning = mutagenInfo?.self_meaning ?? null;
    }
    return {
      key: o.key,
      starName: o.starName,
      isSelf: o.isSelf,
      targetBranch: o.targetBranch ?? null,
      targetPalace: o.targetPalace ?? null,
      emitMeaning,
      selfMeaning,
      mutagenInfo,
    };
  });

  // 5. Phi hóa IN — các Hóa đáp xuống cung này
  // Strategy: lấy tất cả phi hóa landings (natal + period) và filter cái nào land tại branch này.
  // Cũng tính incoming từ tất cả 12 cung khác bắn Hóa đến đây (natal stem cluster).
  const phiHoaIn: PhiHoaInPack[] = [];
  // a) Natal/period landings (theo flyingMutagens hoặc star.mutagen)
  const landings = resolvePhiHoa(astrolabe, period);
  landings
    .filter((l) => l.branch === branch)
    .forEach((l) => {
      const mutagenInfo = index.mutagenByKey.get(l.key) ?? null;
      // Landing source unknown — fallback to self-receive meaning (target = source).
      const receiveKey = `${palaceNameInScope}|${palaceNameInScope}|${l.key}`;
      const receiveMeaning = index.receiveDirected.get(receiveKey) ?? null;
      phiHoaIn.push({
        key: l.key,
        starName: l.starName,
        sourcePalaceName: null, // landing không có source — đây là cung chứa sao Hóa
        receiveMeaning,
        mutagenInfo,
      });
    });
  // b) Outgoing từ các cung khác bắn vào branch này (natal stem cluster)
  // Mỗi cung khác có 4 outgoing, nếu target = branch hiện tại → đây là phi hóa IN.
  astrolabe.palaces.forEach((src) => {
    if (src.earthlyBranch === branch) return; // skip self (đã có trong tự hóa)
    const srcOutgoing = resolveOutgoingPhiHoa(
      astrolabe,
      src,
      period.palaceNamesByBranchIndex,
    );
    srcOutgoing
      .filter((o) => o.targetBranch === branch && !o.isSelf)
      .forEach((o) => {
        const mutagenInfo = index.mutagenByKey.get(o.key) ?? null;
        const srcIdx = branchIndex(src.earthlyBranch);
        const sourceName =
          period.palaceNamesByBranchIndex[srcIdx] || src.name;
        // Directed lookup: target × source × mutagen
        const receiveKey = `${palaceNameInScope}|${sourceName}|${o.key}`;
        const receiveMeaning = index.receiveDirected.get(receiveKey) ?? null;
        // Hai cung trùng can cùng bắn 1 Hóa vào cùng sao → là 2 mũi phi hóa thật (khác cung phát), giữ cả hai.
        // Chỉ gộp với entry landing chưa rõ nguồn (Hóa gốc / hóa giai đoạn) cùng key + starName: gán nguồn thật
        // và lấy lại nghĩa nhận theo cặp cung (thay nghĩa tự-nhận dự phòng).
        const landingOnly = phiHoaIn.find(
          (p) => p.key === o.key && p.starName === o.starName && !p.sourcePalaceName,
        );
        if (landingOnly) {
          landingOnly.sourcePalaceName = sourceName;
          landingOnly.receiveMeaning = receiveMeaning;
        } else {
          phiHoaIn.push({
            key: o.key,
            starName: o.starName,
            sourcePalaceName: sourceName,
            receiveMeaning,
            mutagenInfo,
          });
        }
      });
  });
  phiHoaIn.sort(
    (a, b) => MUTAGEN_ORDER.indexOf(a.key) - MUTAGEN_ORDER.indexOf(b.key),
  );

  // 5.5. Tuần / Triệt — phái Việt: pair branches
  const pairs = resolveTrietTuanPairs(astrolabe);
  const trietInfo: PalaceKnowledgePack["trietTuan"]["info"] = [];
  if (pairs.triet) {
    const [b1, b2] = pairs.triet.branches;
    if (b1 === branch || b2 === branch) {
      const partnerBranch = b1 === branch ? b2 : b1;
      trietInfo.push({
        kind: "Triệt",
        partnerBranch,
        row: index.starByName.get("Triệt") ?? index.starByName.get("Triệt Lộ") ?? null,
      });
    }
  }
  if (pairs.tuan) {
    const [b1, b2] = pairs.tuan.branches;
    if (b1 === branch || b2 === branch) {
      const partnerBranch = b1 === branch ? b2 : b1;
      trietInfo.push({
        kind: "Tuần",
        partnerBranch,
        row: index.starByName.get("Tuần") ?? index.starByName.get("Tuần Không") ?? null,
      });
    }
  }
  const trietTuan = {
    has: {
      triet: trietInfo.some((t) => t.kind === "Triệt"),
      tuan: trietInfo.some((t) => t.kind === "Tuần"),
    },
    info: trietInfo,
  };

  // 6. Tam phương tứ chính
  const related: RelatedPalaceSlot[] = [];
  const addSlot = (
    role: RelatedPalaceSlot["role"],
    targetBranchName: string,
  ) => {
    const target = astrolabe.palaces.find(
      (p) => p.earthlyBranch === targetBranchName,
    );
    if (!target) return;
    const idx = branchIndex(target.earthlyBranch);
    const palaceNameRel = period.palaceNamesByBranchIndex[idx] || target.name;
    const targetRings = getPalaceRings(target);
    const ringNames = new Set<string>();
    [
      targetRings.suiqian12,
      targetRings.jiangqian12,
      targetRings.boshi12,
      targetRings.changsheng12,
    ]
      .filter((n) => Boolean(n))
      .forEach((n) => ringNames.add(n));
    const seen = new Set<string>();
    const stars = [
      ...target.majorStars,
      ...target.minorStars,
      ...target.adjectiveStars,
    ]
      .map((s) => {
        const star = s as { name: string; brightness?: string; mutagen?: string };
        return {
          name: star.name,
          brightnessLabel: normalizeBrightness(star.brightness),
          mutagen: star.mutagen ? mutagenToKey(star.mutagen) : null,
        };
      })
      .filter((s) => {
        if (seen.has(s.name)) return false;
        seen.add(s.name);
        return true;
      });
    // Append ring stars chưa có trong stars list
    ringNames.forEach((name) => {
      if (!seen.has(name)) {
        seen.add(name);
        stars.push({ name, brightnessLabel: null, mutagen: null });
      }
    });
    related.push({
      role,
      branch: target.earthlyBranch,
      palaceName: palaceNameRel,
      stars,
    });
  };
  // Self
  addSlot("self", branch);
  // Opposite (xung chiếu): +6 modulo 12
  const oppositeBranch = BRANCH_ORDER[(branchIdx + 6) % 12];
  addSlot("opposite", oppositeBranch);
  // Trine ±4
  const trinePlus = BRANCH_ORDER[(branchIdx + 4) % 12];
  const trineMinus = BRANCH_ORDER[(branchIdx + 8) % 12];
  addSlot("trine-3", trinePlus);
  addSlot("trine-9", trineMinus);

  const laiNhan = buildLaiNhanPack(astrolabe, index);
  return {
    palaceName: palaceNameInScope,
    natalPalaceName: palace.name,
    branch,
    stem,
    period: {
      kind: period.kind,
      label: period.label,
      refYear: period.refYear,
      ageRange: period.ageRange,
    },
    palaceInfo,
    branchInfo,
    stars,
    rings,
    phiHoaOut,
    phiHoaIn,
    trietTuan,
    related,
    trangSinh: buildPalaceTrangSinhPack(astrolabe, palace, index),
    than: isBodyBranch(astrolabe, branch) ? buildBodyPack(astrolabe, index, period) : null,
    laiNhan: laiNhan?.branch === branch ? laiNhan : null,
  };
}

// Suppress unused warnings on imported types referenced via JSDoc / future use
export type { PalaceMutagenRow };
