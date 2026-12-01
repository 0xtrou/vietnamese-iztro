/**
 * Cách "biến" theo Tân Biên (Thái Thứ Lang) mà engine cách cục (cach-cuc-engine.ts) không diễn đạt được:
 *
 *   1. Chính tinh + độ sáng + Tuần/Triệt án ngữ (mục 3.5 Thái Dương, 3.8 Thái Âm, phần Mệnh Nhật/Nguyệt/Tướng/Lương/Cơ):
 *      - hãm địa gặp Tuần/Triệt  -> sáng lên (phản vi kỳ cách nhẹ)
 *      - miếu/vượng gặp Tuần/Triệt -> bị che (phá cách nhẹ)
 *      - Nhật/Nguyệt đắc địa gặp Tuần/Triệt -> thêm sáng ("đắc địa cần gặp Tuần, Triệt")
 *   2. "Ứng hợp tuổi" (phản vi kỳ cách theo Thiên can năm sinh): Đồng hãm Tuất/Ngọ tuổi Đinh, Cự hãm Thìn/Tuất tuổi Quý/Tân…
 *      Engine không có Thiên can năm sinh nên làm ở đây.
 *
 * Hàm THUẦN theo lá số + chi cung. Kết quả mang `tier` + `cachType` giống cột trong content/cach_cuc.jsonl
 * để UI xếp nhóm (kinh_dien hiện trên ô cung, phu chỉ ở trang cung).
 */
import type { Astrolabe } from "../iztro-service";
import { resolveTrietTuanPairs } from "../iztro-service";
import { normalizeBrightness } from "./annotations";
import type { Layer, NarrativeBlock } from "./types";

export type CachTier = "kinh_dien" | "phu";
export type CachType = "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "cach";

export interface BienCachMatch {
  id: string;
  name: string;
  tier: CachTier;
  cachType: CachType;
  scope: "palace";
  palaceBranch: string;
  palaceName: string;
  /** Dữ kiện cụ thể theo lá số cho UI / payload (cung + chi, sao nào độ sáng nào, Tuần hay Triệt án ngữ, tuổi nào). */
  evidence: string[];
  /** Một câu: vì sao cách này là kỳ cách / phản vi kỳ cách / phá cách (kèm nguồn ngắn). */
  lyDoLoai: string;
  /** Nguồn từng luật (Tân Biên mục nào / sách Việt). */
  source: string;
  layers: Partial<Record<Layer, NarrativeBlock>>;
}

const CHINH_TINH = new Set([
  "Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ",
  "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân",
]);

const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];

/** Thiên can năm sinh (vd "Đinh") từ chineseDate "Đinh Mão - Nhâm Dần - ..." hoặc rawDates. */
export function yearStemOf(astrolabe: Astrolabe): string | null {
  const first = String(astrolabe.chineseDate ?? "").trim().split(/\s+/)[0];
  if (STEMS.includes(first)) return first;
  const raw = (astrolabe as unknown as { rawDates?: { chineseDate?: { yearly?: string[] } } }).rawDates?.chineseDate?.yearly?.[0];
  const zh = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const i = raw ? zh.indexOf(raw) : -1;
  return i >= 0 ? STEMS[i] : null;
}

interface MajorAt {
  name: string;
  brightness: "Miếu" | "Vượng" | "Đắc" | "Bình" | "Hãm" | null;
}

function majorsOf(p: Astrolabe["palaces"][number]): MajorAt[] {
  return (p.majorStars as { name: string; brightness?: string }[])
    .filter((s) => CHINH_TINH.has(s.name))
    .map((s) => ({ name: s.name, brightness: normalizeBrightness(s.brightness) as MajorAt["brightness"] }));
}

function coverOf(astrolabe: Astrolabe, branch: string): { tuan: boolean; triet: boolean } {
  const { tuan, triet } = resolveTrietTuanPairs(astrolabe);
  return { tuan: !!tuan?.branches.includes(branch), triet: !!triet?.branches.includes(branch) };
}

const coverLabel = (c: { tuan: boolean; triet: boolean }) =>
  c.tuan && c.triet ? "Tuần và Triệt án ngữ" : c.triet ? "Triệt án ngữ" : "Tuần án ngữ";

/** Dòng dữ kiện về Tuần/Triệt án ngữ: "Triệt án ngữ cung này (Triệt đóng cặp Tỵ–Thìn)". */
function coverLines(astrolabe: Astrolabe, branch: string, cover: { tuan: boolean; triet: boolean }): string[] {
  const { tuan, triet } = resolveTrietTuanPairs(astrolabe);
  const pair = (x: { branches: string[] } | null | undefined) => (x ? ` (đóng cặp ${x.branches.join("–")})` : "");
  const out: string[] = [];
  if (cover.tuan) out.push(`Tuần án ngữ cung này${pair(tuan)}`);
  if (cover.triet) out.push(`Triệt án ngữ cung này${pair(triet)}`);
  return out;
}

const lay = (
  truyenthong: [string, string],
  tamly: [string, string],
  tamlinh: [string, string],
): BienCachMatch["layers"] => ({
  truyenthong: { title: truyenthong[0], body: truyenthong[1] },
  tamly: { title: tamly[0], body: tamly[1] },
  tamlinh: { title: tamlinh[0], body: tamlinh[1] },
});

const TRIET_NOTE =
  "Một số sách Việt nói Triệt mạnh đến khoảng 30 tuổi còn Tuần kéo suốt đời; điểm này còn tranh luận nên chỉ ghi nhận, không dùng làm điều kiện.";

// ---------------------------------------------------------------------------
// 1. Chính tinh + độ sáng + Tuần/Triệt

/** Thiên Tướng: Tân Biên viết riêng, dù miếu vượng đắc hay hãm gặp Tuần/Triệt đều bị giảm (mục Thiên Tướng thủ Mệnh). */
const TUONG = "Thiên Tướng";
/** Chính tinh Tân Biên viết "miếu, vượng hay đắc địa gặp Tuần, Triệt" đều bị che: Cơ, Lương (ngoài Nhật, Nguyệt: miếu, vượng). */
const CHE_CA_DAC = new Set(["Thiên Cơ", "Thiên Lương", TUONG]);
const NHAT_NGUYET = new Set(["Thái Dương", "Thái Âm"]);

/** Nguồn cho cách "hãm gặp Tuần/Triệt": Thái Dương 3.5, Thái Âm 3.8, sao khác theo nguyên tắc chung của hai mục đó. */
function hamRef(ham: MajorAt[]): string {
  const refs = [ham.some((m) => m.name === "Thái Dương") && "Tân Biên 3.5", ham.some((m) => m.name === "Thái Âm") && "Tân Biên 3.8"].filter(Boolean) as string[];
  const other = ham.some((m) => m.name !== "Thái Dương" && m.name !== "Thái Âm");
  if (other) return `${refs.length ? `${refs.join(", ")} và ` : ""}nguyên tắc chung của Tân Biên 3.5, 3.8 cho chính tinh khác`;
  return refs.join(", ");
}

function detectCover(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p) return [];
  const cover = coverOf(astrolabe, branch);
  if (!cover.tuan && !cover.triet) return [];
  const label = coverLabel(cover);
  const majors = majorsOf(p);
  const out: BienCachMatch[] = [];
  const ev = (m: MajorAt) => `${m.name} ${String(m.brightness ?? "").toLowerCase()} địa tại ${branch}, ${label}`;
  const here = `cung ${p.name} (${branch})`;
  const evLines = (ms: MajorAt[]) => [
    ...ms.map((m) => `${m.name} ${m.brightness === "Hãm" ? "hãm địa" : m.brightness === "Miếu" ? "miếu địa" : m.brightness === "Vượng" ? "vượng địa" : "đắc địa"} tọa thủ ${here}`),
    ...coverLines(astrolabe, branch, cover),
  ];
  const tat = p.name === "Tật Ách";

  const ham = majors.filter((m) => m.brightness === "Hãm" && m.name !== TUONG);
  if (ham.length) {
    out.push({
      id: "tuan-triet-ham-sang",
      name: "Chính tinh hãm địa gặp Tuần Triệt án ngữ",
      tier: "kinh_dien",
      cachType: "phan_vi_ky_cach",
      scope: "palace",
      palaceBranch: branch,
      palaceName: p.name,
      evidence: evLines(ham),
      lyDoLoai: `Sao hãm vốn kém sáng, gặp Tuần hoặc Triệt án ngữ thì đảo lại thành sáng nên là phản vi kỳ cách (${hamRef(ham)})${tat ? "; ở Tật Ách Tuần, Triệt còn là sao cứu giải (Tân Biên 11.1.10)" : ""}.`,
      source:
        "Tân Biên mục 3.5 (Thái Dương), 3.8 (Thái Âm): hãm địa gặp Tuần, Triệt án ngữ thì tăng thêm vẻ sáng sủa; mục 4.2.5, 4.2.8 (Nhật hãm, Nguyệt hãm gặp Tuần, Triệt lại thành sáng sủa); mục 4.2.9 (Tham, Đào tại nhàn cung, Tham cư Tý ngộ Tuần, Triệt). Chính tinh khác đọc theo nguyên tắc chung (TTL-DECISIONS B22). Thiên Tướng loại ra vì sách viết riêng.",
      layers: lay(
        [
          "Hãm địa gặp Tuần, Triệt án ngữ",
          `${ham.map(ev).join("; ")}. Tân Biên nêu nguyên tắc: chính tinh hãm địa gặp Tuần hoặc Triệt án ngữ thì lại thành sáng sủa (phản vi kỳ cách nhẹ). Phần mờ của hãm địa bị chặn bớt, cách đọc đổi chiều so với sao hãm thường. Mức độ nhẹ, vẫn phải xét các sao hội chiếu. ${TRIET_NOTE}`,
        ],
        [
          "Thế bị bẻ lại giữa chừng",
          "Vùng sao hãm vốn là nơi dùng nhiều sức mà ra ít. Tuần hoặc Triệt chắn ngang làm đà ấy dừng sớm, người mang cách hay phải bắt đầu lại rồi mới tìm được lối riêng. Khi nghịch, đời có những khúc cắt ngang, nhiều lần dựng lại từ đầu.",
        ],
        [
          "Chỗ sáng lên nhờ bị chặn",
          "Ánh sáng ở đây không đến từ độ sáng sẵn có mà từ chỗ bị chặn lại. Cái bị cắt đi cũng là cái được dừng, và khoảng trống Tuần, Triệt để lại có thể đọc như chỗ để nhìn rõ hơn điều mình đã bám vào.",
        ],
      ),
    });
  }

  const che = majors.filter(
    (m) =>
      m.brightness === "Miếu" ||
      m.brightness === "Vượng" ||
      (m.brightness === "Đắc" && CHE_CA_DAC.has(m.name)) ||
      (m.name === TUONG && m.brightness === "Hãm"),
  );
  // Ngoại lệ Tật Ách (chủ dự án chốt 2026-12-01, docs/TTL-DECISIONS.md mục E): Tân Biên 11.1.10 xếp Tuần, Triệt án ngữ
  // ở Tật Ách vào nhóm sao cứu giải, nên chính tinh sáng gặp Tuần, Triệt ở cung này KHÔNG phải phá cách.
  // (Luật "Tuần, Triệt án ngữ cung Tật Ách" trong content/cach_cuc.jsonl ghi nhận thế cứu giải; chính tinh hãm vẫn là phản vi kỳ cách ở trên.)
  if (che.length && !tat) {
    out.push({
      id: "tuan-triet-mieu-che",
      name: "Chính tinh sáng gặp Tuần Triệt án ngữ",
      tier: "kinh_dien",
      cachType: "pha_cach",
      scope: "palace",
      palaceBranch: branch,
      palaceName: p.name,
      evidence: evLines(che),
      lyDoLoai: "Sao miếu, vượng gặp Tuần hoặc Triệt án ngữ thì ánh sáng bị che bớt nên là phá cách nhẹ (Tân Biên 3.5, 3.8; với Cơ, Lương, Tướng sách nói cả đắc địa).",
      source:
        "Tân Biên mục 3.5, 3.8: Nhật, Nguyệt miếu, vượng địa gặp Tuần, Triệt án ngữ bị che lấp ánh sáng, thành mờ ám; mục 4.2.6 (Thiên Cơ), 4.2.12 (Thiên Lương) miếu, vượng, đắc và 4.2.11 (Thiên Tướng) miếu, vượng, đắc hay hãm gặp Tuần, Triệt án ngữ. Chính tinh khác đọc theo nguyên tắc chung (TTL-DECISIONS B22).",
      layers: lay(
        [
          "Miếu, vượng gặp Tuần, Triệt án ngữ",
          `${che.map(ev).join("; ")}. Tân Biên nêu nguyên tắc: chính tinh miếu hoặc vượng gặp Tuần, Triệt án ngữ thì bị che lấp ánh sáng, thành mờ ám (phá cách nhẹ); với Thiên Cơ, Thiên Lương, Thiên Tướng sách nói cả đắc địa, riêng Thiên Tướng cả hãm địa cũng bị giảm. Sao vẫn giữ vai trò của nó, chỉ là phần sáng không ra hết. ${TRIET_NOTE}`,
        ],
        [
          "Có sức mà chưa ra hết",
          "Sao sáng ở đây có nền tốt nhưng bị chắn giữa đường: việc làm đến nơi thì bị cắt, người mang cách hay thấy mình giỏi hơn mức được ghi nhận. Khi chủ động chọn lại chỗ đứng, phần sức bị che có thể ra theo đường khác, thường muộn và xa nơi xuất phát.",
        ],
        [
          "Ánh sáng sau tấm chắn",
          "Tuần, Triệt chắn trước một ngọn đèn sáng không tắt nó, chỉ đổi cách nó đến với người nhìn. Có thể đọc đây là chỗ học cách dùng sức mà không cần được thấy ngay.",
        ],
      ),
    });
  }

  const dac = majors.filter((m) => m.brightness === "Đắc" && NHAT_NGUYET.has(m.name));
  if (dac.length) {
    out.push({
      id: "nhat-nguyet-dac-tuan-triet",
      name: "Nhật Nguyệt đắc địa cần Tuần Triệt",
      tier: "kinh_dien",
      cachType: "ky_cach",
      scope: "palace",
      palaceBranch: branch,
      palaceName: p.name,
      evidence: evLines(dac),
      lyDoLoai: "Nhật, Nguyệt đắc địa là mức giữa, gặp Tuần hoặc Triệt án ngữ thì được đẩy lên sáng hơn nên là kỳ cách (Tân Biên 3.8: đắc địa cần gặp Tuần, Triệt).",
      source: "Tân Biên mục 3.8: Thái Âm đắc địa cần gặp Tuần, Triệt án ngữ để tăng vẻ sáng sủa; mục 4.2.5, 4.2.8 (Nhật, Nguyệt đắc địa gặp Tuần, Triệt).",
      layers: lay(
        [
          "Nhật, Nguyệt đắc địa gặp Tuần, Triệt án ngữ",
          `${dac.map(ev).join("; ")}. Tân Biên: Thái Âm đắc địa cần gặp Tuần, Triệt án ngữ để tăng vẻ sáng sủa, Thái Dương đắc địa gặp Tuần, Triệt vẫn đủ phúc thọ dù có tật ở mắt. Khác với miếu, vượng bị che, đắc địa là mức giữa nên Tuần, Triệt đẩy lên thay vì dìm xuống.`,
        ],
        [
          "Mức giữa được đẩy lên",
          "Sao ở mức đắc địa thường đủ dùng nhưng chưa nổi bật. Tuần hoặc Triệt cắt bớt phần lưng chừng, người mang cách hay có bước ngoặt làm cho điều vốn bình thường thành điểm riêng.",
        ],
        [
          "Bớt đi để thấy rõ",
          "Cắt bớt cái thừa đôi khi làm hình dạng hiện ra. Có thể đọc đây là chỗ sáng lên nhờ ít đi.",
        ],
      ),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 2. Ứng hợp tuổi (Thiên can năm sinh) — chỉ xét cung Mệnh

interface TuoiRule {
  id: string;
  name: string;
  tier: CachTier;
  cachType: CachType;
  star: string;
  branches: string[];
  stems: string[];
  /** brightness phải là Hãm (Tân Biên viết "hãm địa") */
  source: string;
  title: string;
  tamly: string;
  tamlinh: string;
}

const TUOI_RULES: TuoiRule[] = [
  {
    id: "dong-ham-tuat-ngo-dinh",
    name: "Thiên Đồng hãm địa Tuất Ngọ ứng hợp tuổi Đinh",
    tier: "kinh_dien",
    cachType: "phan_vi_ky_cach",
    star: "Thiên Đồng",
    branches: ["Tuất", "Ngọ"],
    stems: ["Đinh"],
    source: "Tân Biên mục 4.2.3 (Thiên Đồng thủ Mệnh): Đồng hãm địa Tuất, Ngọ ứng hợp với tuổi Đinh; phú Thiên Đồng, Tuất cung vi phản bội.",
    title: "Đồng hãm địa, tuổi Đinh ứng hợp",
    tamly: "Thiên Đồng hãm thường là chỗ dễ đổi ý, đổi việc, đổi nơi ở. Tuổi Đinh ứng hợp nên thế bấp bênh ấy có chỗ tựa: người mang cách hay lung lay ở bước đầu nhưng giữ được một mạch cần cù phía sau.",
    tamlinh: "Cái tưởng như thiếu nền lại hợp với thời điểm sinh, giống chiếc thuyền nhỏ gặp đúng dòng nước. Có thể đọc đây là duyên riêng: nên tin vào nhịp của mình hơn là so với người khác.",
  },
  {
    id: "cu-ham-thin-tuat-quy-tan",
    name: "Cự Môn hãm địa Thìn Tuất ứng hợp tuổi Quý Tân",
    tier: "kinh_dien",
    cachType: "phan_vi_ky_cach",
    star: "Cự Môn",
    branches: ["Thìn", "Tuất"],
    stems: ["Quý", "Tân"],
    source: "Tân Biên mục 4.2.10 (Cự Môn thủ Mệnh): Cự hãm địa Thìn, Tuất rất mờ ám nhưng đối với tuổi Quý, Tân lại thành sáng sủa vì ứng hợp; phú Cự Môn Thìn Tuất vi hãm địa, Tân nhân hóa cát.",
    title: "Cự hãm địa Thìn Tuất, tuổi Quý Tân ứng hợp",
    tamly: "Cự Môn hãm là thế lời nói và sự nghi ngờ dễ gây va chạm. Tuổi Quý, Tân ứng hợp nên cùng thế ấy chuyển hướng: lời nói thành công cụ sắc, óc phân tích dùng được vào việc cần soi kỹ thay vì chỉ sinh thị phi.",
    tamlinh: "Cái dễ gây ồn ào ở đây được đặt vào đúng chỗ nên thành sự tinh tế. Có thể đọc là bài học tu khẩu: dùng lời nói như dao mổ để chữa, ít như dao găm để làm đau.",
  },
  {
    id: "cu-ham-suu-mui-at-binh-tan",
    name: "Cự Môn hãm địa Sửu Mùi ứng hợp tuổi Ất Bính Tân",
    tier: "phu",
    cachType: "phan_vi_ky_cach",
    star: "Cự Môn",
    branches: ["Sửu", "Mùi"],
    stems: ["Ất", "Bính", "Tân"],
    source: "Tân Biên mục 4.2.10: Cự hãm địa Sửu, Mùi rất mờ ám nhưng đối với tuổi Ất, Bính, Tân lại thành sáng sủa vì ứng hợp.",
    title: "Cự hãm địa Sửu Mùi, tuổi Ất Bính Tân ứng hợp",
    tamly: "Cự Môn hãm ở Sửu, Mùi mang nhiều ngờ vực và chuyện thị phi quanh người. Tuổi hợp làm phần ấy thành chiều sâu: học rộng, kỹ tính, biết đặt câu hỏi đúng chỗ.",
    tamlinh: "Điều thường làm người ta xa lánh lại là thứ giữ cho tầm nhìn không bị dễ dãi. Đọc như một thế cần nhiều năm gieo mới thấy hết giá trị.",
  },
  {
    id: "sat-ham-mao-dau-at-tan",
    name: "Thất Sát hãm địa Mão Dậu ứng hợp tuổi Ất Tân",
    tier: "phu",
    cachType: "phan_vi_ky_cach",
    star: "Thất Sát",
    branches: ["Mão", "Dậu"],
    stems: ["Ất", "Tân"],
    source: "Tân Biên mục 4.2.13 (Thất Sát thủ Mệnh): Sát hãm địa Mão, Dậu tuy mờ ám xấu xa nhưng ứng hợp với tuổi Ất, Tân.",
    title: "Sát hãm địa Mão Dậu, tuổi Ất Tân ứng hợp",
    tamly: "Thất Sát hãm là thế quyết liệt mà thiếu điểm tựa. Tuổi Ất, Tân ứng hợp nên sự quyết liệt có hướng đi, ít bốc đồng hơn và bền hơn thế hãm thường.",
    tamlinh: "Cái cứng vốn dễ gãy ở đây có một mạch mềm phía dưới. Có thể đọc là chỗ học dùng sức đúng lúc, biết cương biết nhu.",
  },
  {
    id: "pha-ham-mao-dau-at-tan-quy",
    name: "Phá Quân hãm địa Mão Dậu ứng hợp tuổi Ất Tân Quý",
    tier: "phu",
    cachType: "phan_vi_ky_cach",
    star: "Phá Quân",
    branches: ["Mão", "Dậu"],
    stems: ["Ất", "Tân", "Quý"],
    source: "Tân Biên mục 4.2.14 (Phá Quân thủ Mệnh): Phá hãm địa Mão, Dậu ứng hợp với tuổi Ất, Tân, Quý.",
    title: "Phá hãm địa Mão Dậu, tuổi Ất Tân Quý ứng hợp",
    tamly: "Phá Quân hãm hay phá trước khi dựng. Tuổi ứng hợp cho phần phá ấy một mục đích: bỏ cái cũ để làm cái đáng làm, cuộc sống vẫn nhiều đổi thay nhưng có chỗ đứng.",
    tamlinh: "Sức phá ở đây không còn là sức tự làm khó mà là sức dọn đường. Có thể đọc như chu kỳ buông cái cũ và dựng lại cái mới.",
  },
  {
    id: "pha-ham-dan-than-giap-canh-dinh-ky",
    name: "Phá Quân hãm địa Dần Thân ứng hợp tuổi Giáp Canh Đinh Kỷ",
    tier: "phu",
    cachType: "phan_vi_ky_cach",
    star: "Phá Quân",
    branches: ["Dần", "Thân"],
    stems: ["Giáp", "Canh", "Đinh", "Kỷ"],
    source: "Tân Biên mục 4.2.14: Phá hãm địa Dần, Thân ứng hợp với tuổi Giáp, Canh, Đinh, Kỷ. (Cặp Tý Hợi và Tỵ Hợi sách tự ghi không nhất quán nên không đưa vào.)",
    title: "Phá hãm địa Dần Thân, tuổi Giáp Canh Đinh Kỷ ứng hợp",
    tamly: "Phá Quân hãm ở Dần, Thân đòi nhiều bước thử sai. Tuổi ứng hợp làm các lần thử ấy tích được kinh nghiệm thay vì chỉ tiêu hao, người mang cách lớn dần bằng đổi hướng.",
    tamlinh: "Mỗi lần đổ vỡ ở đây để lại một viên gạch cho lần dựng sau. Đọc như thế là cách học bằng chính những lần vấp, mỗi lần gieo thêm một bài học.",
  },
  {
    id: "cu-ham-thin-tuat-dinh-canh-khac",
    name: "Cự Môn hãm địa Thìn Tuất khắc tuổi Đinh Canh",
    tier: "phu",
    cachType: "pha_cach",
    star: "Cự Môn",
    branches: ["Thìn", "Tuất"],
    stems: ["Đinh", "Canh"],
    source: "Tân Biên mục 4.2.10: Cự hãm địa Thìn, Tuất đối với tuổi Đinh, Canh lại càng mờ ám xấu xa vì có sự khắc hãm.",
    title: "Cự hãm địa Thìn Tuất, tuổi Đinh Canh khắc hãm",
    tamly: "Cự Môn hãm gặp tuổi không hợp thì phần ngờ vực và thị phi nặng thêm. Người mang cách dễ ôm nhiều mối bận một mình, cần nhiều chỗ tựa bên ngoài hơn thế hãm thường.",
    tamlinh: "Cái khó ở đây không đổi mà thêm sức nặng. Có thể đọc là chỗ cần tập gọi tên từng mối thay vì gánh chung một khối.",
  },
];

function detectTuoi(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p || p.name !== "Mệnh") return [];
  const stem = yearStemOf(astrolabe);
  if (!stem) return [];
  const majors = majorsOf(p);
  const out: BienCachMatch[] = [];
  for (const r of TUOI_RULES) {
    if (!r.branches.includes(branch) || !r.stems.includes(stem)) continue;
    const m = majors.find((x) => x.name === r.star);
    if (!m || m.brightness !== "Hãm") continue;
    const evidence = `${r.star} hãm địa tọa thủ Mệnh tại ${branch}, tuổi ${stem}`;
    const evidenceLines = [`cung Mệnh (${branch})`, `${r.star} hãm địa tọa thủ`, `tuổi ${stem} (thiên can năm sinh), thuộc nhóm tuổi sách nêu: ${r.stems.join(", ")}`];
    out.push({
      id: r.id,
      name: r.name,
      tier: r.tier,
      cachType: r.cachType,
      scope: "palace",
      palaceBranch: branch,
      palaceName: p.name,
      evidence: evidenceLines,
      lyDoLoai:
        r.cachType === "pha_cach"
          ? `Sao hãm gặp tuổi khắc hãm (${r.stems.join(", ")}) thì càng mờ nên là phá cách (${r.source.match(/^Tân Biên mục [\d.]+/)?.[0] ?? "Tân Biên"}).`
          : `Sao hãm gặp tuổi ứng hợp (${r.stems.join(", ")}) thì đảo lại thành sáng nên là phản vi kỳ cách (${r.source.match(/^Tân Biên mục [\d.]+/)?.[0] ?? "Tân Biên"}).`,
      source: r.source,
      layers: lay(
        [
          r.title,
          `${evidence}. ${r.source.split(":").slice(1).join(":").trim() || r.source} Tân Biên gọi đây là sự ứng hợp giữa sao hãm và Thiên can năm sinh; mức độ chỉ là điều chỉnh cách đọc độ sáng, còn phải xét các sao hội chiếu.`,
        ],
        [r.title, r.tamly],
        [r.title, r.tamlinh],
      ),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------

/** Mọi cách "biến" thành lập tại cung `palaceBranch`. */
export function detectBienCach(astrolabe: Astrolabe, palaceBranch: string): BienCachMatch[] {
  return [...detectCover(astrolabe, palaceBranch), ...detectTuoi(astrolabe, palaceBranch)];
}

/** Mọi cách "biến" của cả lá số (mọi cung). */
export function detectBienCachChart(astrolabe: Astrolabe): BienCachMatch[] {
  return astrolabe.palaces.flatMap((p) => detectBienCach(astrolabe, p.earthlyBranch));
}
