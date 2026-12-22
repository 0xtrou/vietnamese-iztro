/**
 * Các lớp vận gặp nhau: chỗ kỳ đang xem chạm vào những gì đã có sẵn trên lá số.
 *  1. Hóa của kỳ đang xem đáp vào cung đã có Hóa của Bản Mệnh hoặc của Đại hạn đang đi (lối Phi tinh).
 *  2. Sao lưu của năm gặp sao cố định cùng cung (Tân Biên, Phần 3 mục 4, tr. 267–269).
 *  3. Lưu niên, Tiểu hạn đi vào đúng cung của Đại hạn hoặc của nhau.
 * Chỉ tính toán, không phán sự kiện. Trang Vận hạn, prompt, PDF và MCP dùng chung kết quả này.
 */
import {
  MUTAGEN_LABELS,
  getPalaceRings,
  resolvePeriod,
  resolvePhiHoa,
  type Astrolabe,
  type MutagenKey,
  type PeriodInfo,
  type PeriodKind,
} from "@/lib/iztro-service";
import { luuSao } from "@/lib/viet-stars";

export type MeetingTone = "nang" | "nen" | "hai-chieu" | "trung-cung";

export const TONE_LABEL: Record<MeetingTone, string> = {
  nang: "Nâng",
  nen: "Nén",
  "hai-chieu": "Hai chiều",
  "trung-cung": "Trùng cung",
};

export interface PeriodMeeting {
  branch: string;
  /** Tên cung gốc trên lá số (Bản Mệnh), như cách Tân Biên gọi. */
  palace: string;
  tone: MeetingTone;
  title: string;
  detail: string;
}

export interface PeriodLayers {
  /** 9 sao lưu, chỉ khi xem theo năm (Lưu niên, Tiểu hạn). Tên không kèm chữ "Lưu". */
  luuSao: { name: string; branch: string; palace: string }[];
  meetings: PeriodMeeting[];
}

const LAYER_NAME: Record<PeriodKind, string> = {
  natal: "Bản Mệnh",
  decadal: "Đại hạn",
  yearly: "Lưu niên",
  ageYearly: "Tiểu hạn",
};

const HOA_DETAIL: Record<MeetingTone, string> = {
  nen: "Chỗ vướng sẵn có được nhắc lại, việc của cung này dễ nặng hơn các cung khác.",
  "hai-chieu": "Cung này vừa được nâng vừa bị vướng, thuận và nghịch đi cùng nhau.",
  nang: "Nhiều Hóa tốt cùng về một chỗ, cung này được nâng đỡ hơn các cung khác.",
  "trung-cung": "",
};

const SAME_STAR = "Sao lưu gặp lại đúng sao cố định cùng tên, nét của sao ấy rõ và gắt hơn trong năm.";
const KINH_DA_SAT = "Thế đáng để ý nhất của Kình, Đà lưu: việc của cung này dễ va chạm khi vội.";
/** [sao lưu, các sao cố định cùng cung, chiều, lời]. Mỗi dòng ứng với một câu của Tân Biên. */
const SAO_RULES: [string, string[], MeetingTone, string][] = [
  ["Tang Môn", ["Tang Môn"], "nen", SAME_STAR],
  ["Bạch Hổ", ["Bạch Hổ"], "nen", SAME_STAR],
  ["Thiên Khốc", ["Thiên Khốc"], "nen", SAME_STAR],
  ["Thiên Hư", ["Thiên Hư"], "nen", SAME_STAR],
  ["Kình Dương", ["Kình Dương"], "nen", SAME_STAR],
  ["Đà La", ["Đà La"], "nen", SAME_STAR],
  ["Kình Dương", ["Thất Sát"], "nen", KINH_DA_SAT],
  ["Đà La", ["Thất Sát"], "nen", KINH_DA_SAT],
  ["Lộc Tồn", ["Lộc Tồn", "Thiên Mã"], "nang", "Thế hanh thông của Lộc lưu: công việc và tiền bạc của cung này có đà hơn."],
  ["Lộc Tồn", ["Địa Không", "Địa Kiếp", "Đại Hao", "Tiểu Hao"], "nen", "Lộc lưu gặp sao hao tán: tiền của vào mà khó giữ."],
  ["Thiên Mã", ["Thiên Mã", "Lộc Tồn"], "nang", "Mã lưu có bạn hoặc có Lộc: đi lại, đổi chỗ, đổi việc dễ thuận."],
  ["Thiên Mã", ["Tuần", "Triệt"], "nen", "Mã lưu bị chặn: việc đi lại, thay đổi dễ chậm hơn dự định."],
];

function starsAt(palace: Astrolabe["palaces"][number]): Set<string> {
  const rings = getPalaceRings(palace);
  return new Set([
    ...[...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars].map((s) => s.name as string),
    rings.suiqian12,
    rings.boshi12,
  ]);
}

export function buildPeriodLayers(astrolabe: Astrolabe, period: PeriodInfo): PeriodLayers {
  const { kind, refYear } = period;
  if (kind === "natal") return { luuSao: [], meetings: [] };

  const refDate = new Date(`${refYear}-06-15`);
  const h = astrolabe.horoscope(refDate);
  const byYear = kind !== "decadal";
  const palaceAt = (branch: string) => astrolabe.palaces.find((p) => p.earthlyBranch === branch)!;
  const meetings: PeriodMeeting[] = [];
  const add = (branch: string, tone: MeetingTone, title: string, detail: string) =>
    meetings.push({ branch, palace: palaceAt(branch).name, tone, title, detail });

  // Trước tuổi khởi hạn chưa có Đại hạn: iztro trả đồng hạn, không coi là một lớp.
  const age = h.age.nominalAge;
  const decade = astrolabe.palaces.find((p) => age >= p.decadal.range[0] && age <= p.decadal.range[1]);

  // 1. Hóa gặp Hóa
  const under: PeriodInfo[] = [resolvePeriod(astrolabe, "natal", refDate)];
  if (byYear && decade) under.push(resolvePeriod(astrolabe, "decadal", refDate));
  const hits = (p: PeriodInfo) => resolvePhiHoa(astrolabe, p).map((x) => ({ ...x, layer: LAYER_NAME[p.kind] }));
  const now = hits(period);
  const before = under.flatMap(hits);
  const hoaName = (x: { key: MutagenKey; layer: string; starName: string }) => `Hóa ${MUTAGEN_LABELS[x.key]} ${x.layer} (${x.starName})`;
  for (const { earthlyBranch: branch } of astrolabe.palaces) {
    const a = now.filter((x) => x.branch === branch);
    const b = before.filter((x) => x.branch === branch);
    if (!a.length || !b.length) continue;
    const ky = [...a, ...b].filter((x) => x.key === "ki").length;
    const tone = ky >= 2 ? "nen" : ky ? "hai-chieu" : "nang";
    add(branch, tone, `${a.map(hoaName).join(", ")} gặp ${b.map(hoaName).join(", ")}`, HOA_DETAIL[tone]);
  }

  // 2. Sao lưu gặp sao cố định
  const luu = byYear ? luuSao(h.yearly.heavenlyStem, h.yearly.earthlyBranch) : [];
  for (const [name, fixed, tone, detail] of SAO_RULES) {
    const branch = luu.find((s) => s.name === name)?.branch;
    if (!branch) continue;
    const here = starsAt(palaceAt(branch));
    const met = fixed.filter((s) => here.has(s));
    if (met.length) add(branch, tone, `Lưu ${name} gặp ${met.join(", ")}`, detail);
  }
  const ma = luu.find((s) => s.name === "Thiên Mã");
  if (ma && ma.branch === luu.find((s) => s.name === "Lộc Tồn")?.branch) {
    add(ma.branch, "nang", "Lưu Thiên Mã gặp Lưu Lộc Tồn", "Lộc và Mã của năm cùng về một cung: đi lại, thay đổi dễ sinh lợi.");
  }

  // 3. Các vận cùng đi vào một cung
  if (byYear) {
    const spots: [string, string | undefined][] = [
      ["Đại hạn", decade?.earthlyBranch],
      ["Lưu niên", h.yearly.earthlyBranch],
      ["Tiểu hạn", h.age.earthlyBranch],
    ];
    for (const { earthlyBranch: branch } of astrolabe.palaces) {
      const names = spots.filter(([, b]) => b === branch).map(([n]) => n);
      if (names.includes(LAYER_NAME[kind]) && names.length > 1) {
        add(branch, "trung-cung", `${names.join(", ")} cùng đi vào một cung`, "Chuyện của cung này được nhiều lớp vận nhắc tới cùng lúc nên dễ nổi lên hơn cả.");
      }
    }
  }

  // Chỗ nặng lên đầu; cùng chiều thì Hóa trước, sao lưu sau.
  const order: MeetingTone[] = ["nen", "hai-chieu", "trung-cung", "nang"];
  meetings.sort((a, b) => order.indexOf(a.tone) - order.indexOf(b.tone));

  return { luuSao: luu.map((s) => ({ ...s, palace: palaceAt(s.branch).name })), meetings };
}
