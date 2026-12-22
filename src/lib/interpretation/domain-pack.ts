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
import { buildBodyPack, type BodyPack } from "./than-pack";
import { buildLaiNhanPack, type LaiNhanPack } from "./lai-nhan-pack";
import { buildChartTrangSinhTriads, type ChartTrangSinhTriad } from "./trang-sinh-pack";

import type { OverviewDomain } from "./overview";
import { DOMAIN_PALACES, resolveDomainPalaceNames } from "./overview";
export type { OverviewDomain };
export { DOMAIN_PALACES };

export const DOMAIN_LABELS: Record<OverviewDomain, string> = {
  spiritual: "Nội tâm",
  social: "Xã hội",
  "career-family": "Sự nghiệp - Gia đình",
  legacy: "Di sản",
  body: "Cung Thân",
  "menh-tai-quan": "Mệnh – Tài – Quan",
  "menh-tat-than": "Mệnh – Tật Ách – Thân",
};

export const DOMAIN_DESCRIPTIONS: Record<OverviewDomain, string> = {
  spiritual:
    "Vùng nội tâm: Mệnh, Phúc Đức và Tật Ách. Cách một người tự hiểu mình, giữ sự an ổn và xử lý những áp lực khó nói bên trong.",
  social:
    "Con người giữa cộng đồng: Mệnh, Thiên Di, Quan Lộc và Nô Bộc. Cách người ngoài đón nhận, vai trò nơi công cộng, mạng lưới hợp tác và hỗ trợ ngoài gia đình.",
  "career-family":
    "Vùng cân bằng giữa sự nghiệp và đời sống thân mật: tam hợp Bản thể (Mệnh, Tài Bạch, Quan Lộc) cùng Phu Thê, Phụ Mẫu, Huynh Đệ, Tử Nữ và Điền Trạch.",
  legacy:
    "Vùng truyền thừa: Phụ Mẫu (nhận từ ai), Tử Nữ (truyền lại cho ai), Nô Bộc (đi cùng ai) và Điền Trạch (giữ lại những gì).",
  body:
    "Cung chứa Thân cùng cung xung chiếu và hai cung tam hợp: nơi đời người dồn sức khi trưởng thành, đặt cạnh Mệnh là gốc khí chất bẩm sinh. Thân cư Mệnh thì Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc.",
  "menh-tai-quan":
    "Mệnh, Tài Bạch, Quan Lộc (cùng Thiên Di xung chiếu Mệnh làm bối cảnh): khí chất gốc đi vào chuyện kiếm sống, giữ của và vai trò làm việc.",
  "menh-tat-than":
    "Mệnh, Tật Ách và cung chứa Thân (Thân cư Mệnh thì chỉ Mệnh và Tật Ách): thể chất, tinh thần và sức bền trong sinh hoạt thường ngày. Không chẩn đoán bệnh, không nói về tuổi thọ.",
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
  /** 4 bộ tam hợp vòng Tràng Sinh của cả lá số (bộ nào ở nhóm cung nào). */
  trangSinhTriads: ChartTrangSinhTriad[];
  /** Cung Thân của lá số (thân cư, sao, tam phương, văn xuôi than_cu). null nếu không xác định được. */
  bodyPack: BodyPack | null;
  /** Lai Nhân cung của lá số. */
  laiNhan: LaiNhanPack | null;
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
  const palaceNames = resolveDomainPalaceNames(domain, astrolabe, period);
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

  return { domain, palaces, internalFlows, trangSinhTriads: buildChartTrangSinhTriads(astrolabe, index),
    bodyPack: buildBodyPack(astrolabe, index, period),
    laiNhan: buildLaiNhanPack(astrolabe, index),
  };
}

// Re-export branchIndex để callers tiện
export { branchIndex };
