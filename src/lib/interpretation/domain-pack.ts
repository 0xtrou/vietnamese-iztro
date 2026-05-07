/**
 * Domain (overview) knowledge pack — gộp 3-7 cung của 1 domain thành 1 pack
 * để Phase 1 render terminal layout + Phase 2 LLM synthesis.
 *
 * Source: iztro chart + Supabase KnowledgeIndex (cùng index dùng cho palace pack).
 */

import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { branchIndex } from "@/lib/iztro-service";
import type { KnowledgeIndex } from "./knowledge-types";
import { buildPalaceKnowledgePack, type PalaceKnowledgePack } from "./knowledge-pack";

export type OverviewDomain = "spiritual" | "social" | "career-family" | "legacy";

export const DOMAIN_LABELS: Record<OverviewDomain, string> = {
  spiritual: "Nội tâm",
  social: "Xã hội",
  "career-family": "Sự nghiệp - Gia đình",
  legacy: "Di sản",
};

export const DOMAIN_DESCRIPTIONS: Record<OverviewDomain, string> = {
  spiritual:
    "Vùng nội tâm — Mệnh + Phúc Đức + Tật Ách. Cách bản mệnh tự hiểu mình, giữ sự an ổn và xử lý các áp lực khó nói bên trong.",
  social:
    "Vùng vận hành trong cộng đồng — Mệnh + Thiên Di + Quan Lộc + Nô Bộc. Cách thế giới ngoài đón nhận, vai trò công cộng, mạng lưới hợp tác và hỗ trợ ngoài gia đình.",
  "career-family":
    "Vùng cân bằng sự nghiệp ↔ thân mật — tam hợp Bản thể (Mệnh-Tài-Quan) + Phu Thê + Phụ Mẫu + Huynh Đệ + Tử Nữ + Điền Trạch.",
  legacy:
    "Vùng truyền thừa — Phụ Mẫu (nhận từ ai) + Tử Nữ (truyền cho ai) + Nô Bộc (đi cùng ai) + Điền Trạch (lãnh địa giữ).",
};

export const DOMAIN_PALACES: Record<OverviewDomain, string[]> = {
  spiritual: ["Mệnh", "Phúc Đức", "Tật Ách"],
  social: ["Mệnh", "Thiên Di", "Quan Lộc", "Nô Bộc"],
  "career-family": [
    "Mệnh",
    "Quan Lộc",
    "Tài Bạch",
    "Phu Thê",
    "Tử Nữ",
    "Phụ Mẫu",
    "Huynh Đệ",
  ],
  legacy: ["Phụ Mẫu", "Tử Nữ", "Nô Bộc", "Điền Trạch"],
};

export interface DomainKnowledgePack {
  domain: OverviewDomain;
  palaces: PalaceKnowledgePack[];
  /** Phi hóa chảy giữa các cung trong domain — { from, to, key, starName }. */
  internalFlows: {
    fromPalace: string;
    toPalace: string;
    key: string;
    starName: string;
  }[];
}

/**
 * Find iztro palace by Vietnamese name (in current period scope).
 */
function findPalaceByName(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  palaceName: string,
) {
  const targetIdx = period.palaceNamesByBranchIndex.findIndex(
    (n) => n === palaceName,
  );
  if (targetIdx < 0) return null;
  const branchOrder = [
    "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ",
    "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi",
  ];
  const branch = branchOrder[targetIdx];
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch) ?? null;
}

export function buildDomainKnowledgePack({
  astrolabe,
  period,
  index,
  domain,
}: {
  astrolabe: Astrolabe;
  period: PeriodInfo;
  index: KnowledgeIndex;
  domain: OverviewDomain;
}): DomainKnowledgePack {
  const palaceNames = DOMAIN_PALACES[domain];
  const palaces = palaceNames
    .map((name) => {
      const palace = findPalaceByName(astrolabe, period, name);
      if (!palace) return null;
      return buildPalaceKnowledgePack({ astrolabe, palace, period, index });
    })
    .filter((p): p is PalaceKnowledgePack => p !== null);

  // Detect phi hóa flows giữa các cung trong domain
  const palaceNameSet = new Set(palaces.map((p) => p.palaceName));
  const internalFlows: DomainKnowledgePack["internalFlows"] = [];
  palaces.forEach((p) => {
    p.phiHoaOut.forEach((o) => {
      if (o.isSelf) return;
      if (o.targetPalace && palaceNameSet.has(o.targetPalace)) {
        internalFlows.push({
          fromPalace: p.palaceName,
          toPalace: o.targetPalace,
          key: o.key,
          starName: o.starName,
        });
      }
    });
  });

  return { domain, palaces, internalFlows };
}

// Re-export branchIndex để callers tiện
export { branchIndex };
