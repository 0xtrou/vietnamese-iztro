/**
 * Thông tin trung tâm lá số — derive từ iztro Astrolabe + manual nạp âm mapping.
 *
 * Output dùng cho:
 * - Display ở khung giữa chart grid (4×4 với 2×2 hole ở giữa)
 * - Feed vào Phase 2 LLM synthesis (luận giải chung)
 */

import type { Astrolabe } from "./iztro-service";

// ---------------------------------------------------------------------------
// 60 Hoa Giáp → Nạp Âm (5 hành × 6 trạng thái × 2 dương/âm = 30 cặp)

interface NaYinEntry {
  name: string;
  element: "kim" | "moc" | "thuy" | "hoa" | "tho";
  elementLabel: "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";
}

/** key: `<canYear><chiYear>` (Giáp Tý, Ất Sửu, ...). 30 keys (mỗi cặp 2 năm). */
const NAYIN_TABLE: Record<string, NaYinEntry> = {
  "GiápTý":   { name: "Hải Trung Kim",  element: "kim",  elementLabel: "Kim" },
  "ẤtSửu":    { name: "Hải Trung Kim",  element: "kim",  elementLabel: "Kim" },
  "BínhDần":  { name: "Lư Trung Hỏa",   element: "hoa",  elementLabel: "Hỏa" },
  "ĐinhMão":  { name: "Lư Trung Hỏa",   element: "hoa",  elementLabel: "Hỏa" },
  "MậuThìn":  { name: "Đại Lâm Mộc",    element: "moc",  elementLabel: "Mộc" },
  "KỷTỵ":     { name: "Đại Lâm Mộc",    element: "moc",  elementLabel: "Mộc" },
  "CanhNgọ":  { name: "Lộ Bàng Thổ",    element: "tho",  elementLabel: "Thổ" },
  "TânMùi":   { name: "Lộ Bàng Thổ",    element: "tho",  elementLabel: "Thổ" },
  "NhâmThân": { name: "Kiếm Phong Kim", element: "kim",  elementLabel: "Kim" },
  "QuýDậu":   { name: "Kiếm Phong Kim", element: "kim",  elementLabel: "Kim" },
  "GiápTuất": { name: "Sơn Đầu Hỏa",    element: "hoa",  elementLabel: "Hỏa" },
  "ẤtHợi":    { name: "Sơn Đầu Hỏa",    element: "hoa",  elementLabel: "Hỏa" },
  "BínhTý":   { name: "Giản Hạ Thủy",   element: "thuy", elementLabel: "Thủy" },
  "ĐinhSửu":  { name: "Giản Hạ Thủy",   element: "thuy", elementLabel: "Thủy" },
  "MậuDần":   { name: "Thành Đầu Thổ",  element: "tho",  elementLabel: "Thổ" },
  "KỷMão":    { name: "Thành Đầu Thổ",  element: "tho",  elementLabel: "Thổ" },
  "CanhThìn": { name: "Bạch Lạp Kim",   element: "kim",  elementLabel: "Kim" },
  "TânTỵ":    { name: "Bạch Lạp Kim",   element: "kim",  elementLabel: "Kim" },
  "NhâmNgọ":  { name: "Dương Liễu Mộc", element: "moc",  elementLabel: "Mộc" },
  "QuýMùi":   { name: "Dương Liễu Mộc", element: "moc",  elementLabel: "Mộc" },
  "GiápThân": { name: "Tuyền Trung Thủy", element: "thuy", elementLabel: "Thủy" },
  "ẤtDậu":    { name: "Tuyền Trung Thủy", element: "thuy", elementLabel: "Thủy" },
  "BínhTuất": { name: "Ốc Thượng Thổ",  element: "tho",  elementLabel: "Thổ" },
  "ĐinhHợi":  { name: "Ốc Thượng Thổ",  element: "tho",  elementLabel: "Thổ" },
  "MậuTý":    { name: "Thích Lịch Hỏa", element: "hoa",  elementLabel: "Hỏa" },
  "KỷSửu":    { name: "Thích Lịch Hỏa", element: "hoa",  elementLabel: "Hỏa" },
  "CanhDần":  { name: "Tùng Bách Mộc",  element: "moc",  elementLabel: "Mộc" },
  "TânMão":   { name: "Tùng Bách Mộc",  element: "moc",  elementLabel: "Mộc" },
  "NhâmThìn": { name: "Trường Lưu Thủy", element: "thuy", elementLabel: "Thủy" },
  "QuýTỵ":    { name: "Trường Lưu Thủy", element: "thuy", elementLabel: "Thủy" },
  "GiápNgọ":  { name: "Sa Trung Kim",   element: "kim",  elementLabel: "Kim" },
  "ẤtMùi":    { name: "Sa Trung Kim",   element: "kim",  elementLabel: "Kim" },
  "BínhThân": { name: "Sơn Hạ Hỏa",     element: "hoa",  elementLabel: "Hỏa" },
  "ĐinhDậu":  { name: "Sơn Hạ Hỏa",     element: "hoa",  elementLabel: "Hỏa" },
  "MậuTuất":  { name: "Bình Địa Mộc",   element: "moc",  elementLabel: "Mộc" },
  "KỷHợi":    { name: "Bình Địa Mộc",   element: "moc",  elementLabel: "Mộc" },
  "CanhTý":   { name: "Bích Thượng Thổ", element: "tho", elementLabel: "Thổ" },
  "TânSửu":   { name: "Bích Thượng Thổ", element: "tho", elementLabel: "Thổ" },
  "NhâmDần":  { name: "Kim Bạch Kim",   element: "kim",  elementLabel: "Kim" },
  "QuýMão":   { name: "Kim Bạch Kim",   element: "kim",  elementLabel: "Kim" },
  "GiápThìn": { name: "Phú Đăng Hỏa",   element: "hoa",  elementLabel: "Hỏa" },
  "ẤtTỵ":     { name: "Phú Đăng Hỏa",   element: "hoa",  elementLabel: "Hỏa" },
  "BínhNgọ":  { name: "Thiên Hà Thủy",  element: "thuy", elementLabel: "Thủy" },
  "ĐinhMùi":  { name: "Thiên Hà Thủy",  element: "thuy", elementLabel: "Thủy" },
  "MậuThân":  { name: "Đại Trạch Thổ",  element: "tho",  elementLabel: "Thổ" },
  "KỷDậu":    { name: "Đại Trạch Thổ",  element: "tho",  elementLabel: "Thổ" },
  "CanhTuất": { name: "Thoa Xuyến Kim", element: "kim",  elementLabel: "Kim" },
  "TânHợi":   { name: "Thoa Xuyến Kim", element: "kim",  elementLabel: "Kim" },
  "NhâmTý":   { name: "Tang Đố Mộc",    element: "moc",  elementLabel: "Mộc" },
  "QuýSửu":   { name: "Tang Đố Mộc",    element: "moc",  elementLabel: "Mộc" },
  "GiápDần":  { name: "Đại Khê Thủy",   element: "thuy", elementLabel: "Thủy" },
  "ẤtMão":    { name: "Đại Khê Thủy",   element: "thuy", elementLabel: "Thủy" },
  "BínhThìn": { name: "Sa Trung Thổ",   element: "tho",  elementLabel: "Thổ" },
  "ĐinhTỵ":   { name: "Sa Trung Thổ",   element: "tho",  elementLabel: "Thổ" },
  "MậuNgọ":   { name: "Thiên Thượng Hỏa", element: "hoa", elementLabel: "Hỏa" },
  "KỷMùi":    { name: "Thiên Thượng Hỏa", element: "hoa", elementLabel: "Hỏa" },
  "CanhThân": { name: "Thạch Lựu Mộc",  element: "moc",  elementLabel: "Mộc" },
  "TânDậu":   { name: "Thạch Lựu Mộc",  element: "moc",  elementLabel: "Mộc" },
  "NhâmTuất": { name: "Đại Hải Thủy",   element: "thuy", elementLabel: "Thủy" },
  "QuýHợi":   { name: "Đại Hải Thủy",   element: "thuy", elementLabel: "Thủy" },
};

// ---------------------------------------------------------------------------
// Âm Dương — thiên can chia chẵn lẻ
// Dương: Giáp, Bính, Mậu, Canh, Nhâm
// Âm:    Ất, Đinh, Kỷ, Tân, Quý
const YANG_STEMS = new Set(["Giáp", "Bính", "Mậu", "Canh", "Nhâm"]);

// ---------------------------------------------------------------------------
// Quan hệ ngũ hành (Mệnh khắc Cục / Cục khắc Mệnh / Mệnh sinh Cục / Cục sinh Mệnh / tương hòa)

type Element = "kim" | "moc" | "thuy" | "hoa" | "tho";

// Tương sinh: Kim → Thủy → Mộc → Hỏa → Thổ → Kim
const SHENG_NEXT: Record<Element, Element> = {
  kim: "thuy",
  thuy: "moc",
  moc: "hoa",
  hoa: "tho",
  tho: "kim",
};
// Tương khắc: Kim → Mộc → Thổ → Thủy → Hỏa → Kim
const KE_NEXT: Record<Element, Element> = {
  kim: "moc",
  moc: "tho",
  tho: "thuy",
  thuy: "hoa",
  hoa: "kim",
};

function relateElements(a: Element, b: Element): string {
  if (a === b) return "Mệnh-Cục đồng hành";
  if (SHENG_NEXT[a] === b) return "Mệnh sinh Cục";
  if (SHENG_NEXT[b] === a) return "Cục sinh Mệnh";
  if (KE_NEXT[a] === b) return "Mệnh khắc Cục";
  if (KE_NEXT[b] === a) return "Cục khắc Mệnh";
  return "Mệnh-Cục tương quan đặc biệt";
}

// ---------------------------------------------------------------------------
// Cục → element mapping (để so sánh với Mệnh nạp âm)
// fiveElementsClass từ iztro vi-VN: "Thủy Nhị Cục" / "Mộc Tam Cục" / "Kim Tứ Cục" / "Thổ Ngũ Cục" / "Hỏa Lục Cục"
const CUC_ELEMENT_MAP: Array<[RegExp, Element]> = [
  [/Thủy/, "thuy"],
  [/Mộc/, "moc"],
  [/Kim/, "kim"],
  [/Thổ/, "tho"],
  [/Hỏa/, "hoa"],
];

function cucElement(label: string): Element | null {
  for (const [re, el] of CUC_ELEMENT_MAP) {
    if (re.test(label)) return el;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Public

export interface ChartCenterInfo {
  /** "Dương Nam" / "Âm Nữ" / "Dương Nữ" / "Âm Nam" */
  amDuongGioiTinh: string;
  /** True nếu (dương nam | âm nữ) — thuận; false nếu (âm nam | dương nữ) — nghịch lý */
  amDuongNghichLy: boolean;
  /** "Giản Hạ Thủy" / "Lư Trung Hỏa" / etc. */
  menhNapAm: string;
  /** "Thủy" / "Hỏa" / etc. */
  menhNapAmElement: string;
  /** "Hỏa Lục Cục" / "Thủy Nhị Cục" / etc. */
  cuc: string;
  /** Quan hệ Mệnh nạp âm vs Cục: "Mệnh khắc Cục" / "Cục sinh Mệnh" / etc. */
  menhCucRelation: string;
  /** True nếu Thân palace cùng chi với Mệnh palace */
  thanCuMenh: boolean;
  /** Tên cung Thân (Mệnh / Phụ Mẫu / ...) — nếu Thân không cư Mệnh */
  thanPalaceName: string | null;
  /** Mệnh chủ (Văn Khúc / Cự Môn / ...) */
  menhChu: string;
  /** Thân chủ (Hỏa Tinh / Linh Tinh / ...) */
  thanChu: string;
  /** Năm Hoa Giáp (vd "Đinh Sửu") */
  hoaGiapYear: string;
  /** Chi cung Mệnh (Tý / Sửu / ...) */
  soulBranch: string;
  /** Chi cung Thân */
  bodyBranch: string;
}

/**
 * Build chart center info từ astrolabe.
 * Trả null nếu thiếu data cần thiết.
 */
export function buildChartCenterInfo(
  astrolabe: Astrolabe,
): ChartCenterInfo | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const a = astrolabe as any;
  // iztro vi-VN: chineseDate (top-level) là string "Bính Tý - Đinh Dậu - Tân Dậu - Mậu Tý".
  // rawDates.chineseDate.yearly trả Chinese chars (`["丙","子"]`) — không dùng được trực tiếp với
  // bảng nạp âm Hán-Việt. Parse string formatted thay vào.
  const formatted = String(a.chineseDate ?? "");
  const yearChunk = formatted.split(/\s*[-—–]\s*/)[0]?.trim();
  if (!yearChunk) return null;
  const tokens = yearChunk.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const yearStem = tokens[0];
  const yearBranch = tokens[1];
  const hoaGiapKey = `${yearStem}${yearBranch}`;
  const naYin = NAYIN_TABLE[hoaGiapKey];
  if (!naYin) return null;

  const isYangStem = YANG_STEMS.has(yearStem);
  const gender = String(a.gender ?? "");
  const isMale = gender === "Nam" || gender === "male" || gender === "男";
  const amDuongGioiTinh = `${isYangStem ? "Dương" : "Âm"} ${isMale ? "Nam" : "Nữ"}`;
  // Thuận: Dương Nam | Âm Nữ. Nghịch: Âm Nam | Dương Nữ.
  const amDuongNghichLy = (isYangStem && !isMale) || (!isYangStem && isMale);

  const cuc = String(a.fiveElementsClass ?? "");
  const cucEl = cucElement(cuc);
  const menhCucRelation = cucEl
    ? relateElements(naYin.element, cucEl)
    : "Mệnh-Cục không xác định";

  const soulBranch = String(a.earthlyBranchOfSoulPalace ?? "");
  const bodyBranch = String(a.earthlyBranchOfBodyPalace ?? "");
  const thanCuMenh = soulBranch === bodyBranch;

  // Nếu Thân không cư Mệnh, tìm tên cung Thân theo natal
  let thanPalaceName: string | null = null;
  if (!thanCuMenh && bodyBranch) {
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === bodyBranch);
    thanPalaceName = palace?.name ?? null;
  }

  return {
    amDuongGioiTinh,
    amDuongNghichLy,
    menhNapAm: naYin.name,
    menhNapAmElement: naYin.elementLabel,
    cuc,
    menhCucRelation,
    thanCuMenh,
    thanPalaceName,
    menhChu: String(a.soul ?? ""),
    thanChu: String(a.body ?? ""),
    hoaGiapYear: `${yearStem} ${yearBranch}`,
    soulBranch,
    bodyBranch,
  };
}
