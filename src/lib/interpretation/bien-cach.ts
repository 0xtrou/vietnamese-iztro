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
 *   3. Đợt phản vi kỳ cách thứ hai (2026-12): chính tinh hãm gặp nhiều sao sáng (4.2.3, 4.2.4, 4.2.5, 4.2.8, 4.2.10),
 *      Phá hãm gặp sát tinh đắc địa (4.2.14), Tân nhân tối ái Cự Môn (4.2.10), tuyệt xứ phùng sinh (4.1.3).
 *
 * Hàm THUẦN theo lá số + chi cung. Kết quả mang `tier` + `cachType` giống cột trong content/cach_cuc.jsonl
 * để UI xếp nhóm (kinh_dien hiện trên ô cung, phu chỉ ở trang cung).
 */
import type { Astrolabe } from "../iztro-service";
import { resolveTrietTuanPairs } from "../iztro-service";
import { palaceStarPool, type PalaceLike } from "../cach-cuc-engine";
import { buildChartCenterInfo } from "../chart-center-info";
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
    id: "nhat-ham-ty-binh-dinh",
    name: "Thái Dương hãm địa Tý ứng hợp tuổi Bính Đinh",
    tier: "kinh_dien",
    cachType: "phan_vi_ky_cach",
    star: "Thái Dương",
    branches: ["Tý"],
    stems: ["Bính", "Đinh"],
    source: "Tân Biên mục 4.2.5 (Thái Dương thủ Mệnh), phú 'Thái Dương cư Tý, Bính, Đinh phú quý trung lương': Mệnh an tại Tý có Nhật tọa thủ thì kém sáng sủa, riêng tuổi Bính, Đinh được giàu sang và là người trung chính lương thiện; các tuổi khác là người tài giỏi nhưng suốt đời bất đắc chí.",
    title: "Nhật hãm địa Tý, tuổi Bính Đinh ứng hợp",
    tamly: "Thái Dương hãm ở Tý là thế ánh sáng chìm dưới nước, nhiều tài mà hay thấy mình chưa được dùng đúng chỗ. Tuổi Bính, Đinh ứng hợp nên cùng thế ấy có điểm tựa: người mang cách hay giữ được sự ngay thẳng, làm việc có đạo lý, được tin về nết hơn về tiếng.",
    tamlinh: "Ánh sáng không cần ở trên cao mới có giá trị. Có thể đọc đây là thế lấy đức làm gốc: càng giữ lòng ngay, càng thấy cái đáng giữ không nằm ở chỗ được nhiều người nhìn.",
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
// 3. Đợt phản vi kỳ cách thứ hai (2026-12): điều kiện "bất kỳ chính tinh hãm nào", sát tinh đắc địa, Thiên can, ngũ hành Bản Mệnh

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
type Pal = Astrolabe["palaces"][number];
type Rel = "tọa thủ" | "xung chiếu" | "tam hợp";

interface Seen {
  palace: Pal;
  rel: Rel;
  brightness: MajorAt["brightness"] | string | null;
}

/** Tam phương tứ chính của cung `branch`: cung đó, xung chiếu, hai cung tam hợp. */
function tamPhuong(astrolabe: Astrolabe, branch: string): { p: Pal; rel: Rel }[] {
  const i = BR.indexOf(branch);
  const at = (off: number) => astrolabe.palaces.find((x) => x.earthlyBranch === BR[(i + off + 12) % 12]);
  const out: { p: Pal; rel: Rel }[] = [];
  const self = at(0);
  if (self) out.push({ p: self, rel: "tọa thủ" });
  const opp = at(6);
  if (opp) out.push({ p: opp, rel: "xung chiếu" });
  for (const off of [4, 8]) {
    const t = at(off);
    if (t) out.push({ p: t, rel: "tam hợp" });
  }
  return out;
}

/** Sao `name` có mặt trong tam phương tứ chính (kể cả Hóa giả "Hóa Lộc"); `okBrightness` đòi độ sáng thuộc nhóm. */
function seenIn(astrolabe: Astrolabe, branch: string, name: string, okBrightness?: string[]): Seen | null {
  for (const { p, rel } of tamPhuong(astrolabe, branch)) {
    const hit = palaceStarPool(p as unknown as PalaceLike).find((x) => x.name === name && (!okBrightness || okBrightness.includes(normalizeBrightness(x.brightness) ?? "")));
    if (hit) return { palace: p, rel, brightness: normalizeBrightness(hit.brightness) };
  }
  return null;
}

const BRIGHT_WORD: Record<string, string> = { Miếu: "miếu địa", Vượng: "vượng địa", Đắc: "đắc địa", Bình: "bình hòa", Hãm: "hãm địa" };

function seenLine(name: string, f: Seen): string {
  const br = f.brightness ? ` ${BRIGHT_WORD[f.brightness] ?? String(f.brightness).toLowerCase()}` : "";
  return f.rel === "tọa thủ" ? `${name}${br} tọa thủ cung này` : `${name}${br} chiếu từ ${f.palace.name} (${f.palace.earthlyBranch}, ${f.rel})`;
}

const bundle = (m: Omit<BienCachMatch, "scope" | "palaceBranch" | "palaceName">, p: Pal): BienCachMatch => ({ ...m, scope: "palace", palaceBranch: p.earthlyBranch, palaceName: p.name });

// --- 3a. Chính tinh hãm địa gặp nhiều sao sáng sủa tốt đẹp (Tân Biên: Đồng 4.2.3, Vũ 4.2.4, Nhật 4.2.5, Nguyệt 4.2.8, Cự 4.2.10)

/** Các sao sáng Tân Biên liệt kê chung cho Đồng, Vũ, Nhật, Nguyệt, Cự: "nhất là Xương, Khúc, Khôi, Việt, Tả, Hữu, Khoa, Quyền, Lộc". */
const SAO_SANG_CHUNG = ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn"];
const DAO_HONG_HY = ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"];
/** Ngưỡng "nhiều": sách chỉ viết "nhiều sao sáng sủa tốt đẹp", dự án chọn từ 3 sao khác nhau trong danh sách sách nêu. */
const HAM_SANG_MIN = 3;

const HAM_SANG: { star: string; ref: string; list: string[]; hoaLinhDac?: boolean }[] = [
  { star: "Thái Dương", ref: "Tân Biên 4.2.5", list: [...SAO_SANG_CHUNG, ...DAO_HONG_HY], hoaLinhDac: true },
  { star: "Thái Âm", ref: "Tân Biên 4.2.8", list: [...SAO_SANG_CHUNG, ...DAO_HONG_HY] },
  { star: "Thiên Đồng", ref: "Tân Biên 4.2.3", list: SAO_SANG_CHUNG },
  { star: "Cự Môn", ref: "Tân Biên 4.2.10", list: SAO_SANG_CHUNG },
  { star: "Vũ Khúc", ref: "Tân Biên 4.2.4", list: SAO_SANG_CHUNG },
];

function detectHamNhieuSaoSang(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p || p.name !== "Mệnh") return [];
  const majors = majorsOf(p);
  const out: BienCachMatch[] = [];
  for (const r of HAM_SANG) {
    const m = majors.find((x) => x.name === r.star);
    if (!m || m.brightness !== "Hãm") continue;
    const found: { name: string; f: Seen }[] = [];
    for (const n of r.list) {
      const f = seenIn(astrolabe, branch, n);
      if (f) found.push({ name: n, f });
    }
    if (r.hoaLinhDac) {
      for (const n of ["Hỏa Tinh", "Linh Tinh"]) {
        const f = seenIn(astrolabe, branch, n, ["Miếu", "Vượng", "Đắc"]);
        if (f) found.push({ name: n, f });
      }
    }
    if (found.length < HAM_SANG_MIN) continue;
    const names = found.map((x) => x.name).join(", ");
    const lines = found.map((x) => seenLine(x.name, x.f));
    out.push(
      bundle(
        {
          id: "ham-nhieu-sao-sang",
          name: `${r.star} hãm địa gặp nhiều sao sáng sủa tốt đẹp`,
          tier: "phu",
          cachType: "phan_vi_ky_cach",
          evidence: [`cung Mệnh (${branch})`, `${r.star} hãm địa tọa thủ`, ...lines, `đủ ${found.length} sao sáng sủa trong tam phương tứ chính (từ ${HAM_SANG_MIN} sao trong danh sách sách nêu)`],
          lyDoLoai: `${r.star} hãm địa vốn kém sáng, gặp nhiều sao sáng sủa tốt đẹp hội hợp thì vẫn có công danh, tiền tài nên là phản vi kỳ cách (${r.ref}); "nhiều" được dự án đọc là từ ${HAM_SANG_MIN} sao trong danh sách sách nêu.`,
          source: `${r.ref}: ${r.star} hãm địa gặp nhiều sao sáng sủa tốt đẹp hội hợp, nhất là ${r.list.join(", ")}${r.hoaLinhDac ? " hay Hỏa, Linh đắc địa" : ""}, thì vẫn có công danh, tiền tài. Sách không nêu con số nên ngưỡng ${HAM_SANG_MIN} sao là cách đọc của dự án.${r.star === "Thiên Đồng" ? " (Bản in câu này của Đồng viết 'mờ ám xấu xa' nhưng liệt kê toàn sao sáng, hiểu là lỗi in.)" : ""}`,
          layers: lay(
            [
              `${r.star} hãm địa hội nhiều sao sáng`,
              `Cung Mệnh có ${r.star} hãm địa tọa thủ, tam phương tứ chính hội ${names}. ${r.ref} nêu: ${r.star} hãm địa gặp nhiều sao sáng sủa tốt đẹp hội hợp thì cũng có công danh và tiền tài${r.star === "Vũ Khúc" ? ", thiên về thủ công, kỹ nghệ hay buôn bán" : r.star === "Cự Môn" ? ", hiểu biết sâu rộng, ăn nói khôn ngoan" : ""}. Đây là phản vi kỳ cách ở mức nâng đỡ, độ sáng của sao chủ vẫn là hãm nên còn phải xét sát tinh hội chiếu.`,
            ],
            [
              "Chỗ yếu có người đỡ",
              `${r.star} hãm là vùng dùng nhiều sức mà ra ít. Khi quanh nó có nhiều sao sáng hội về, người mang cách có những điểm tựa: một người thầy, một cơ hội, một thế mạnh riêng giúp phần yếu không thành đường cùng. Khi nghịch, họ dễ ỷ vào các điểm tựa ấy mà chậm tự lập.`,
            ],
            [
              "Duyên lành đỡ chỗ thiếu",
              "Nền chưa đầy nhưng có nhiều duyên lành vây quanh, như người đi đường dài gặp nhiều bàn tay chỉ lối. Có thể đọc đây là phúc đức tích từ trước đang đỡ cho phần còn thiếu; càng biết ơn và gieo lại thì chỗ đỡ càng vững.",
            ],
          ),
        },
        p,
      ),
    );
  }
  return out;
}

// --- 3b. Phá Quân hãm địa gặp Kình, Đà, Không, Kiếp đắc địa hội hợp (Tân Biên 4.2.14)

const SAT_DAC = ["Kình Dương", "Đà La", "Địa Không", "Địa Kiếp"];

function detectPhaHamSatDac(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p || p.name !== "Mệnh") return [];
  const m = majorsOf(p).find((x) => x.name === "Phá Quân");
  if (!m || m.brightness !== "Hãm") return [];
  const found: { name: string; f: Seen }[] = [];
  for (const n of SAT_DAC) {
    const f = seenIn(astrolabe, branch, n, ["Miếu", "Vượng", "Đắc"]);
    if (f) found.push({ name: n, f });
  }
  if (!found.length) return [];
  const names = found.map((x) => x.name).join(", ");
  return [
    bundle(
      {
        id: "pha-ham-sat-tinh-dac",
        name: "Phá Quân hãm địa gặp sát tinh đắc địa",
        tier: "phu",
        cachType: "phan_vi_ky_cach",
        evidence: [`cung Mệnh (${branch})`, "Phá Quân hãm địa tọa thủ", ...found.map((x) => seenLine(x.name, x.f))],
        lyDoLoai: "Phá Quân hãm địa vốn hay phá tán; gặp Kình, Đà, Không, Kiếp đắc địa hội hợp thì vẫn được giàu sang nhưng hay mắc tai họa, nên là phản vi kỳ cách có điều kiện (Tân Biên 4.2.14).",
        source: "Tân Biên mục 4.2.14 (Phá Quân thủ Mệnh): 'Phá hãm địa gặp Kình, Đà, Không, Kiếp đắc địa hội hợp, cũng được hưởng giàu sang nhưng hay mắc tai họa.'",
        layers: lay(
          [
            "Phá hãm gặp sát tinh đắc địa",
            `Cung Mệnh có Phá Quân hãm địa tọa thủ, tam phương tứ chính hội ${names} đắc địa. Tân Biên 4.2.14: Phá hãm địa gặp Kình, Đà, Không, Kiếp đắc địa hội hợp, cũng được hưởng giàu sang nhưng hay mắc tai họa. Sát tinh đắc địa ở đây dùng như lực đẩy có hướng, không còn là sát tinh hãm gây họa thuần; phần phá của Phá Quân vẫn còn nên đời nhiều biến động.`,
          ],
          [
            "Sức phá có chỗ dùng",
            "Phá Quân hãm hay phá trước khi dựng, sát tinh đắc địa cho thêm sức cứng và gan. Hai thứ cùng chiều làm người mang cách dám làm việc người khác ngại, nếu gom vào một việc đủ lớn thì thành sự nghiệp riêng. Khi nghịch, cũng sức ấy kéo vào những cuộc đánh đổi quá tay, thành công lẫn thua lỗ đều đến nhanh.",
          ],
          [
            "Dao sắc cần có vỏ",
            "Sức mạnh lớn đi cùng việc dễ làm tổn thương. Có thể đọc đây là thế cần nhiều tự chế: việc gì làm cũng nên để lại đường lui, gieo điều thiện song song với điều quyết liệt, như người cầm dao giữ cho vỏ luôn bên mình.",
          ],
        ),
      },
      p,
    ),
  ];
}

// --- 3c. Tân nhân tối ái Cự Môn (Tân Biên 4.2.10, phú): tuổi Tân, Cự thủ Mệnh tại Tứ Mộ, Tả Hữu hội hợp

function detectTanCuMon(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p || p.name !== "Mệnh" || !["Thìn", "Tuất", "Sửu", "Mùi"].includes(branch)) return [];
  if (yearStemOf(astrolabe) !== "Tân") return [];
  const cu = majorsOf(p).find((x) => x.name === "Cự Môn");
  if (!cu) return [];
  const ta = seenIn(astrolabe, branch, "Tả Phù");
  const huu = seenIn(astrolabe, branch, "Hữu Bật");
  if (!ta || !huu) return [];
  return [
    bundle(
      {
        id: "tan-nhan-cu-mon-ta-huu",
        name: "Tân nhân tối ái Cự Môn, Tả Hữu cứu Mệnh",
        tier: "kinh_dien",
        cachType: "phan_vi_ky_cach",
        evidence: [`cung Mệnh (${branch}, Tứ Mộ)`, `Cự Môn ${BRIGHT_WORD[cu.brightness ?? ""] ?? "tọa thủ"} tọa thủ`, "tuổi Tân (thiên can năm sinh)", seenLine("Tả Phù", ta), seenLine("Hữu Bật", huu)],
        lyDoLoai: "Cự Môn ở Tứ Mộ vốn mờ ám; tuổi Tân ứng hợp với Cự, thêm Tả Hữu hội hợp thì thành bộ sao cứu Mệnh nên là phản vi kỳ cách (Tân Biên 4.2.10, phú 'Tân nhân tối ái Cự Môn').",
        source: "Tân Biên mục 4.2.10, phú 'Tân nhân tối ái Cự Môn, nhược lâm Tứ Mộ hạnh phúc cứu Mệnh chi tinh': tuổi Tân ứng hợp với Cự và cần có Cự thủ Mệnh; Mệnh an tại Tứ Mộ có Cự tọa thủ, tuy ở đây Cự mờ ám cũng vẫn khá giả; nếu Cự gặp Tả, Hữu hội hợp thì thành một bộ sao cứu Mệnh, giải trừ được khá nhiều bệnh tật và tai họa.",
        layers: lay(
          [
            "Tân nhân ái Cự, Tả Hữu cứu Mệnh",
            `Mệnh an tại ${branch} có Cự Môn tọa thủ, sinh năm Tân, Tả Phù và Hữu Bật hội hợp. Tân Biên 4.2.10: tuổi Tân ứng hợp với Cự nên Cự ở Tứ Mộ tuy mờ ám vẫn khá giả; Cự gặp Tả, Hữu hội hợp thành bộ sao cứu Mệnh, giải được khá nhiều bệnh tật và tai họa. Đây là phản vi kỳ cách bằng ứng hợp tuổi cộng với trợ tinh.`,
          ],
          [
            "Lời nói có người đỡ lưng",
            "Cự Môn ở Tứ Mộ là thế lời nói và sự nghi ngờ dễ gây va chạm. Tuổi hợp làm phần ấy thành óc phân tích, Tả Hữu thêm người đứng ra giải vây. Người mang cách hay gặp quý nhân đúng lúc chuyện thị phi nổi lên. Khi nghịch, họ dễ chủ quan vì thấy luôn có người đỡ, nói trước khi nghĩ.",
          ],
          [
            "Khẩu nghiệp có người gỡ",
            "Cái dễ gây thị phi ở đây được đặt vào đúng chỗ và có người cùng gỡ. Có thể đọc là thế giữ khẩu đức mà nhận được phúc báo từ chính điều ấy: nói lời hay thì duyên lành tìm đến, nói lời gắt thì duyên cũng thưa dần.",
          ],
        ),
      },
      p,
    ),
  ];
}

// --- 3d. Tuyệt xứ phùng sinh (Tân Biên 4.1.3): Mệnh ở Tuyệt địa của Bản Mệnh, chính diệu thủ Mệnh sinh được Bản Mệnh

/** Tuyệt địa theo hành Bản Mệnh (bảng Tân Biên 4.1.3; Thủy và Thổ chung một hàng). */
const TUYET_DIA: Record<string, string> = { Kim: "Dần", Mộc: "Thân", Hỏa: "Hợi", Thủy: "Tỵ", Thổ: "Tỵ" };
/** Hành các chính tinh theo đầu mục 3.x của Tân Biên. */
const HANH_CHINH_TINH: Record<string, string> = {
  "Tử Vi": "Thổ", "Liêm Trinh": "Hỏa", "Thiên Đồng": "Thủy", "Vũ Khúc": "Kim", "Thái Dương": "Hỏa", "Thiên Cơ": "Mộc", "Thiên Phủ": "Thổ",
  "Thái Âm": "Thủy", "Tham Lang": "Thủy", "Cự Môn": "Thủy", "Thiên Tướng": "Thủy", "Thiên Lương": "Mộc", "Thất Sát": "Kim", "Phá Quân": "Thủy",
};
/** Hành sinh ra hành khác: Kim sinh Thủy, Thủy sinh Mộc, Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim. */
const SINH: Record<string, string> = { Kim: "Thủy", Thủy: "Mộc", Mộc: "Hỏa", Hỏa: "Thổ", Thổ: "Kim" };

function detectTuyetXuPhungSinh(astrolabe: Astrolabe, branch: string): BienCachMatch[] {
  const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
  if (!p || p.name !== "Mệnh") return [];
  const info = buildChartCenterInfo(astrolabe);
  if (!info) return [];
  const banMenh = info.menhNapAmElement;
  if (TUYET_DIA[banMenh] !== branch) return [];
  const sinh = majorsOf(p).filter((m) => HANH_CHINH_TINH[m.name] && SINH[HANH_CHINH_TINH[m.name]] === banMenh);
  if (!sinh.length) return [];
  const names = sinh.map((m) => `${m.name} (hành ${HANH_CHINH_TINH[m.name]})`).join(", ");
  return [
    bundle(
      {
        id: "tuyet-xu-phung-sinh",
        name: "Tuyệt xứ phùng sinh",
        tier: "kinh_dien",
        cachType: "phan_vi_ky_cach",
        evidence: [`cung Mệnh (${branch}) là Tuyệt địa của Bản Mệnh ${banMenh} (${info.menhNapAm})`, `${names} tọa thủ`, `hành chính diệu sinh được Bản Mệnh ${banMenh}`],
        lyDoLoai: "Cung Mệnh ở Tuyệt địa vốn đáng lo; có chính diệu sinh được Bản Mệnh tọa thủ thì gọi là tuyệt xứ phùng sinh, chẳng đáng lo ngại nhiều nên là phản vi kỳ cách (Tân Biên 4.1.3).",
        source: "Tân Biên mục 4.1.3: cung Mệnh là Tuyệt địa rất cần có chính diệu sáng sủa tọa thủ hay Khoa, Quyền, Lộc hội hợp để cứu giải; chính diệu cứu giải phải là chính diệu sinh được Bản Mệnh. Có chính diệu sinh được Bản Mệnh tọa thủ để cứu giải gọi là 'tuyệt xứ phùng sinh', ví như cành hoa tuy mong manh nhưng lâu tàn, cũng chẳng đáng lo ngại nhiều. Hành chính diệu theo đầu mục 3.x của sách; Bản Mệnh theo nạp âm năm sinh.",
        layers: lay(
          [
            "Tuyệt xứ phùng sinh",
            `Cung Mệnh an tại ${branch}, đúng Tuyệt địa của Bản Mệnh ${banMenh} (${info.menhNapAm}), có ${names} tọa thủ, hành chính diệu sinh được Bản Mệnh. Tân Biên 4.1.3 gọi thế này là tuyệt xứ phùng sinh: cành hoa tuy mong manh nhưng lâu tàn, chẳng đáng lo ngại nhiều. Đây là phản vi kỳ cách nhờ chính diệu cứu giải; còn phải xét độ sáng chính diệu và các sao hội chiếu.`,
          ],
          [
            "Nền mong mà có chỗ bám",
            "Mệnh đặt ở Tuyệt địa là thế bắt đầu từ ít, hay phải tự tìm gốc. Chính diệu sinh Bản Mệnh như một mạch nước nhỏ chảy vào gốc cây: đời không rộng nhưng có chỗ bám. Người mang cách hay lớn chậm mà bền, nhờ một thế mạnh cốt lõi. Khi nghịch, họ dễ co lại, sợ mất chỗ bám nên ngại thử cái mới.",
          ],
          [
            "Mầm sống trong chỗ cạn",
            "Chỗ cạn nhất lại nhận được dòng sinh. Có thể đọc đây là thế phúc đến sau, người mang cách học được rằng điều nhỏ mà giữ đều thì nuôi được lâu; càng chăm gốc rễ càng đỡ lo cành lá.",
          ],
        ),
      },
      p,
    ),
  ];
}

// ---------------------------------------------------------------------------

/** Mọi cách "biến" thành lập tại cung `palaceBranch`. */
export function detectBienCach(astrolabe: Astrolabe, palaceBranch: string): BienCachMatch[] {
  return [
    ...detectCover(astrolabe, palaceBranch),
    ...detectTuoi(astrolabe, palaceBranch),
    ...detectHamNhieuSaoSang(astrolabe, palaceBranch),
    ...detectPhaHamSatDac(astrolabe, palaceBranch),
    ...detectTanCuMon(astrolabe, palaceBranch),
    ...detectTuyetXuPhungSinh(astrolabe, palaceBranch),
  ];
}

/** Mọi cách "biến" của cả lá số (mọi cung). */
export function detectBienCachChart(astrolabe: Astrolabe): BienCachMatch[] {
  return astrolabe.palaces.flatMap((p) => detectBienCach(astrolabe, p.earthlyBranch));
}
