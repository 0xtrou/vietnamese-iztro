#!/usr/bin/env -S npx tsx
/**
 * Migration 069 — Sprint 3 Batch CC7b: 25 cách cục brightness mod sáng — sát phá tham + tổ hợp.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` với 25 record brightness modifier nhánh sáng,
 * mở rộng nhóm Sát Phá Tham, các bộ phụ tá, và các tổ hợp lớn (Tử Phủ Vũ Tướng,
 * Sát Phá Tham Liêm, Cơ Nguyệt Đồng Lương) khi cả bộ đứng ở vị Miếu.
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope (25 records):
 *   Thiên Phủ sáng (2): Thiên Phủ Miếu + Tả Hữu, Vũ Phủ Miếu
 *   Tham Lang sáng (4): Tham Lang Miếu + Hỏa Tinh (Hỏa Tham), + Linh Tinh,
 *                       Tham Lang Vượng + Hóa Lộc, Tham Lang Miếu + Đào Hồng
 *   Thiên Đồng sáng (3): Thiên Đồng Miếu + Lộc Tồn, + Hóa Lộc, Đồng Lương Miếu
 *   Thiên Lương sáng (3): Thiên Lương Miếu + Hóa Khoa, Vượng + Văn Xương, Miếu + Lộc Tồn
 *   Thiên Tướng sáng (3): Thiên Tướng Miếu + Tả Hữu, Vượng + Hóa Khoa, Tử Tướng Miếu
 *   Liêm Trinh sáng (3): Liêm Trinh Miếu + Hóa Lộc, Vượng + Hóa Khoa, Liêm Phủ Miếu
 *   Cự Môn / Phá Quân / Thất Sát (3): Cự Môn Miếu + Hóa Lộc, Phá Quân Miếu + Hóa Quyền,
 *                                       Thất Sát Miếu + Hóa Quyền
 *   Tổ hợp lớn (3): Tử Phủ Vũ Tướng Miếu hội Mệnh, Sát Phá Tham Liêm Miếu hội Mệnh,
 *                    Cơ Nguyệt Đồng Lương Miếu hội Mệnh
 *   Bonus (1): Văn Khúc Văn Xương Miếu giáp Mệnh
 *
 * Mỗi record UPSERT theo column `name` (UNIQUE), populate:
 *   - vi_label                — tên hiển thị tiếng Việt
 *   - category                = 'brightness_mod'
 *   - subcategory             = 'sang'
 *   - required_stars[]        — danh sách sao bắt buộc
 *   - brightness_conditions   (jsonb, REQUIRED) — map sao → cấp sáng tối thiểu
 *   - position_type           — dong_cung | tam_phuong | giap
 *   - modifiers               (jsonb) — flag bổ sung (vd. dac_cach: true)
 *   - description             — NATURE only — khí của tổ hợp khi đứng vị sáng
 *   - light_side              — mặt sáng (50-80 từ)
 *   - shadow_side             — mặt khuất khi vị sáng nhưng quá đà (50-80 từ)
 *   - outcome_summary         — câu kết tổng hợp (1 câu, declarative)
 *   - archetype               — tag ngắn
 *   - phai_authority          = 'thai_thu_lang'
 *   - last_authored_at        = ISO now
 *   - authored_by             = 'claude-code-agent-cc7b'
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt / 70% tiếng Việt hiện đại
 *   - NATURE only — KHÔNG predict, KHÔNG outcome promise
 *   - Brightness narrative dùng "sáng / đủ sáng / đỉnh sáng" trong văn xuôi
 *   - KHÔNG phái compare
 *   - KHÔNG English
 *   - KHÔNG "Hợp X / Không hợp Y"
 *   - KHÔNG "tinh diệu / chính diệu / phận Mệnh / miếu địa / hãm địa / cấu hình"
 *   - KHÔNG "bay / đáp / rơi vào"
 *   - KHÔNG câu hỏi cuối (declarative ending)
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-069-cc7b-cach-cuc-brightness-sang-sat-pha-to-hop.ts --dry-run
 *   npx tsx scripts/apply-migration-069-cc7b-cach-cuc-brightness-sang-sat-pha-to-hop.ts
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// ────────────────────────────────────────────────────────────────────────────
// env loader
// ────────────────────────────────────────────────────────────────────────────
const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const DRY_RUN = process.argv.slice(2).some((a) => a === "--dry-run");

// ────────────────────────────────────────────────────────────────────────────
// types
// ────────────────────────────────────────────────────────────────────────────

type BrightnessLevel = "Miếu" | "Vượng" | "Đắc" | "Bình" | "Hãm";
type PositionType = "dong_cung" | "tam_phuong" | "giap";

interface CachCucRecord {
  name: string;
  vi_label: string;
  required_stars: string[];
  brightness_conditions: Record<string, BrightnessLevel>;
  position_type: PositionType;
  modifiers?: Record<string, unknown>;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 25 records
// ────────────────────────────────────────────────────────────────────────────

const RECORDS: CachCucRecord[] = [
  // ─────────────────── 1. Thiên Phủ Miếu + Tả Hữu ───────────────────
  {
    name: "Thien Phu Mieu Ta Huu",
    vi_label: "Thiên Phủ Miếu + Tả Hữu",
    required_stars: ["Thiên Phủ", "Tả Phù", "Hữu Bật"],
    brightness_conditions: { "Thiên Phủ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Phủ ở vị sáng nhất, đứng cùng Tả Phù và Hữu Bật trong cùng cung. Thiên Phủ ở mức sáng cao mang khí kho đầy, có người trông coi, có chỗ chứa rộng. Tả Hữu là hai bàn tay đỡ — một bên giữ trật tự, một bên mở đường. Khí của tổ hợp này là khí của thủ kho có người phụ tá, không phải kho tự đóng cửa giữ một mình. Bản thể nghiêng về tích trữ có hệ thống, có người đáng tin xung quanh, biết phân vai và biết giao việc. Phù hợp với vai quản trị tài sản dài hạn, điều hành tổ chức trung lớn, gìn giữ di sản gia đình. Khí Thổ ổn định, ưa môi trường có thứ tự rõ và quan hệ tin cậy lâu năm.",
    light_side:
      "Khi đủ sáng, tổ hợp biểu hiện thành người quản trị tự nhiên, kho tích chậm mà chắc, có hai người phụ tá đáng tin đứng hai bên. Tài sản tích lũy bền, không vung tay, không bám chặt. Trong tổ chức là trục giữ ổn định, biết trao việc cho người dưới, có khả năng giữ quan hệ lâu năm.",
    shadow_side:
      "Khi sáng quá đà, kho có thể chuyển thành nỗi ám ảnh tích trữ, sợ mất, kiểm đếm liên tục. Tả Hữu thành hai cánh tay nịnh trên hơn giúp thật, môi trường thuận quá làm bản thể chậm rời vùng an toàn. Trong va đập lớn, phản ứng thường là co lại giữ kho thay vì tái cấu trúc.",
    outcome_summary:
      "Thiên Phủ vị sáng đi cùng Tả Hữu kết thành mạch quản trị kho có người phụ tá — bản thể tích lũy chậm mà chắc.",
    archetype: "Khố tinh sáng + cặp phụ tá — mạch quản trị tài sản.",
  },

  // ─────────────────── 2. Vũ Phủ Miếu ───────────────────
  {
    name: "Vu Phu Mieu",
    vi_label: "Vũ Phủ Miếu",
    required_stars: ["Vũ Khúc", "Thiên Phủ"],
    brightness_conditions: { "Vũ Khúc": "Miếu", "Thiên Phủ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc và Thiên Phủ cùng đứng ở vị sáng nhất trong một cung. Vũ Khúc là lưỡi tài chính dứt khoát, Thiên Phủ là kho tích chứa có người trông. Hai sao cùng đỉnh sáng tạo thành mạch tài có cả phần kiếm và phần giữ — không phải chỉ kiếm rồi tiêu, cũng không phải chỉ giữ mà không sinh. Khí của tổ hợp này là khí của người làm tài chính có chất, biết tính toán, biết cắt khi cần, biết giữ khi cần. Bản thể nghiêng về kinh doanh có sổ sách, đầu tư dài hạn, các nghề liên quan dòng tiền có quy mô. Khí Kim Thổ phối hợp ưa môi trường có quy củ tài chính rõ ràng, có hệ thống kế toán và có vòng kiểm soát.",
    light_side:
      "Khi cả hai cùng đỉnh sáng, tổ hợp biểu hiện thành người làm tiền có nguyên tắc — kiếm được và giữ được, không vung tay, không tham mở rộng quá sức. Có khả năng đứng vai tài chính lớn trong tổ chức, đọc số liệu nhanh, ra quyết định cắt lỗ dứt khoát. Tài sản tích lũy bền qua nhiều năm.",
    shadow_side:
      "Khi sáng quá đà thiếu mềm, lưỡi Vũ Khúc và kho Thiên Phủ kết thành tâm tính khô cứng quanh tiền. Quan hệ thân mật bị quy về sổ sách, người thân xa dần. Có thể chuyển sang ki bo, lạnh, đo người bằng tài sản, mất khả năng cho không tính lãi.",
    outcome_summary:
      "Vũ Khúc và Thiên Phủ cùng vị sáng nhất kết thành mạch tài có kiếm và có giữ — bản thể đứng vai tài chính có nguyên tắc.",
    archetype: "Tài tinh + Khố tinh cùng đỉnh sáng — mạch tài chính có hệ thống.",
  },

  // ─────────────────── 3. Tham Lang Miếu + Hỏa Tinh (Hỏa Tham) ───────────────────
  {
    name: "Tham Lang Mieu Hoa Tinh",
    vi_label: "Tham Lang Miếu + Hỏa Tinh (Hỏa Tham)",
    required_stars: ["Tham Lang", "Hỏa Tinh"],
    brightness_conditions: { "Tham Lang": "Miếu" },
    position_type: "dong_cung",
    modifiers: { dac_cach: true, ten_cach: "Hoa Tham" },
    description:
      "Tham Lang ở vị sáng nhất đứng cùng Hỏa Tinh trong một cung kết thành cách Hỏa Tham — một trong hai cách bứt phá kinh điển. Tham Lang sáng là khí khao khát có hướng, Hỏa Tinh là mồi đốt nhanh. Khi hai sao kết hợp, khao khát không còn dạng âm ỉ mà chuyển thành mồi nổ — gặp cơ hội đúng lúc thì bứt một nhịp dài. Khí của tổ hợp này là khí của người đứng giữa cơ hội đột biến, dám đặt cược lớn vào thời điểm hẹp. Bản thể nghiêng về kinh doanh có yếu tố đầu cơ, đầu tư mạo hiểm, các nghề có thưởng đậm vào giai đoạn ngắn. Khí Mộc Hỏa phối ưa môi trường có biến động và có cơ hội thật để dấn.",
    light_side:
      "Khi cách thuận, Hỏa Tham biểu hiện thành người có nhịp bứt phá rõ — sau giai đoạn dài tích lũy, có một quãng ngắn đột biến lớn về tài hoặc danh. Khả năng nắm cơ hội nhanh, dám đặt khi thấy thời điểm, không lưỡng lự dài. Phù hợp với vai khởi nghiệp giai đoạn tăng tốc, đầu tư có chu kỳ rõ.",
    shadow_side:
      "Khi đốt quá nóng và thiếu cát tinh điều hòa, mồi Hỏa Tinh có thể đốt cả nền — đặt lớn sai thời điểm, mất nhanh phần đã tích. Khao khát Tham Lang chuyển sang đam mê quá đà, vào sòng, vào các canh bạc cảm tính. Sau đỉnh thường có một hố sâu cần thời gian phục hồi.",
    outcome_summary:
      "Tham Lang vị sáng đi cùng Hỏa Tinh kết thành cách Hỏa Tham — bản thể có nhịp bứt phá đột biến vào thời điểm hẹp.",
    archetype: "Đào tinh sáng + mồi đốt — mạch bứt phá đột biến.",
  },

  // ─────────────────── 4. Tham Lang Miếu + Linh Tinh ───────────────────
  {
    name: "Tham Lang Mieu Linh Tinh",
    vi_label: "Tham Lang Miếu + Linh Tinh (Linh Tham)",
    required_stars: ["Tham Lang", "Linh Tinh"],
    brightness_conditions: { "Tham Lang": "Miếu" },
    position_type: "dong_cung",
    modifiers: { dac_cach: true, ten_cach: "Linh Tham" },
    description:
      "Tham Lang ở vị sáng nhất đứng cùng Linh Tinh trong một cung kết thành cách Linh Tham — cách bứt phá song song với Hỏa Tham, mang sắc trầm hơn. Linh Tinh là khí âm cháy chậm, không bùng nhanh như Hỏa Tinh nhưng giữ nhiệt lâu. Tham Lang sáng đi cùng Linh Tinh tạo thành mạch khao khát có chiều sâu — không bứt một phát mà tích nhiệt qua nhiều năm rồi mới phát ra ngoài. Khí của tổ hợp này phù hợp với người làm việc lâu trong một mạch, có giai đoạn ngầm dài rồi mới có một quãng ngắn nổi lên rõ. Bản thể nghiêng về các nghề có tính nghiên cứu, có tích lũy thầm, có khả năng chờ thời điểm chín thật rồi mới ra mặt.",
    light_side:
      "Khi cách thuận, Linh Tham biểu hiện thành người tích nhiệt lâu nhưng khi phát thì có sức bền hơn Hỏa Tham. Sau nhiều năm làm thầm, có một quãng đứng được vị trí rõ trong nghề. Phù hợp với chuyên gia có chiều sâu, người đi đường dài rồi đến đỉnh muộn, các vai cần kiên nhẫn nhiều năm.",
    shadow_side:
      "Khi nhiệt âm tích quá lâu mà không có lối thoát, có thể chuyển thành u uất, oán ngầm, các cảm xúc nén không nói ra. Tham Lang sáng bị Linh Tinh ép vào trong dễ thành khao khát giấu kín, không được công nhận đúng mức. Trong quan hệ thân mật có thể tạo khoảng cách khó gần.",
    outcome_summary:
      "Tham Lang vị sáng đi cùng Linh Tinh kết thành cách Linh Tham — bản thể tích nhiệt lâu rồi phát muộn nhưng bền.",
    archetype: "Đào tinh sáng + nhiệt âm — mạch bứt phá chiều sâu.",
  },

  // ─────────────────── 5. Tham Lang Vượng + Hóa Lộc ───────────────────
  {
    name: "Tham Lang Vuong Hoa Loc",
    vi_label: "Tham Lang Vượng + Hóa Lộc",
    required_stars: ["Tham Lang", "Hóa Lộc"],
    brightness_conditions: { "Tham Lang": "Vượng" },
    position_type: "dong_cung",
    description:
      "Tham Lang ở vị sáng cao đứng cùng Hóa Lộc trong cùng một cung. Tham Lang sáng đã có khao khát có hướng, thêm Hóa Lộc là dòng tài và dòng duyên kết hợp. Khí của tổ hợp này là khí mở rộng có nguồn nuôi — khao khát chuyển thành cơ hội thật, có vốn để dấn, có người để đi cùng. Không phải đột biến như Hỏa Tham mà là dòng chảy đều đặn có lợi lộc. Bản thể nghiêng về kinh doanh có quan hệ rộng, các nghề liên quan giải trí, dịch vụ, ngành thực phẩm và đồ uống, hoặc các vai có yếu tố mở rộng mạng lưới. Khí phù hợp với môi trường có nhiều người qua lại, có giao tiếp đa chiều, có cơ hội kết nối đa dạng.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có duyên rộng, làm việc gì cũng dễ tìm được người ủng hộ. Tài lộc đến qua quan hệ, không qua áp lực. Phù hợp với vai mở rộng kinh doanh, làm cầu nối, các nghề cần khả năng giao tiếp và tạo bầu không khí dễ chịu cho khách hàng.",
    shadow_side:
      "Khi sáng pha lộc quá đà, dòng duyên có thể chuyển thành bám duyên — phụ thuộc vào quan hệ thay vì xây năng lực gốc. Có thể thành người dễ kẹt trong tiệc tùng dài, vui vẻ làm chính, mục tiêu mờ dần. Tài đến dễ thì cũng dễ trôi qua các cuộc vui không dứt được.",
    outcome_summary:
      "Tham Lang vị sáng cao pha Hóa Lộc kết thành mạch mở rộng có nguồn nuôi — bản thể đi qua duyên rộng và lộc đều.",
    archetype: "Đào tinh sáng + dòng tài duyên — mạch mở rộng quan hệ.",
  },

  // ─────────────────── 6. Tham Lang Miếu + Đào Hồng ───────────────────
  {
    name: "Tham Lang Mieu Dao Hong",
    vi_label: "Tham Lang Miếu + Đào Hồng",
    required_stars: ["Tham Lang", "Đào Hoa", "Hồng Loan"],
    brightness_conditions: { "Tham Lang": "Miếu" },
    position_type: "dong_cung",
    description:
      "Tham Lang ở vị sáng nhất đứng cùng Đào Hoa và Hồng Loan trong cùng cung. Cả ba đều thuộc nhóm sao có sức hút thẩm mỹ, khi gặp nhau ở vị sáng tạo thành mạch nhân duyên đậm và sức hút bên ngoài rõ. Khí của tổ hợp này là khí của người có ngoại hình bắt mắt, có gu, có khả năng tạo thiện cảm tự nhiên trong đám đông. Bản thể nghiêng về các nghề có tính trình diễn, nghệ thuật, thời trang, tiếp khách, các vai cần xuất hiện trước công chúng. Khí phù hợp với môi trường có yêu cầu thẩm mỹ cao, có sân khấu, có ánh nhìn tập trung. Khả năng cảm thụ cái đẹp tự nhiên, chọn đồ chọn người chọn không gian đều có gu rõ.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có sức hút tự nhiên, đứng đâu cũng được chú ý mà không phải gắng. Có khả năng làm các nghề liên quan thẩm mỹ ở mức độ chuyên nghiệp, có gu sắc, biết phối hợp hình ảnh và cảm xúc. Trong quan hệ thân mật có khả năng tạo dòng cảm xúc đậm, nhân duyên đến sớm và rõ.",
    shadow_side:
      "Khi sức hút quá mạnh mà không có nội lực ổn định, có thể chuyển thành phụ thuộc vào ánh nhìn người khác, làm gì cũng đo qua phản ứng đám đông. Đào Hồng pha Tham Lang sáng có thể tạo nhiều cuộc gặp ngắn không đi đến kết, dòng cảm xúc dày nhưng không sâu một chiều.",
    outcome_summary:
      "Tham Lang vị sáng đi cùng Đào Hồng kết thành mạch sức hút thẩm mỹ — bản thể tỏa qua ngoại hình và nhân duyên đậm.",
    archetype: "Đào tinh sáng + cặp duyên thẩm mỹ — mạch sức hút công khai.",
  },

  // ─────────────────── 7. Thiên Đồng Miếu + Lộc Tồn ───────────────────
  {
    name: "Thien Dong Mieu Loc Ton",
    vi_label: "Thiên Đồng Miếu + Lộc Tồn",
    required_stars: ["Thiên Đồng", "Lộc Tồn"],
    brightness_conditions: { "Thiên Đồng": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Đồng ở vị sáng nhất đứng cùng Lộc Tồn trong cùng cung. Thiên Đồng sáng là khí phúc đầy, sống dễ chịu, có lòng nhân tự nhiên. Lộc Tồn là chốt tài có thân, giữ tiền có chừng. Khi hai sao gặp nhau ở vị sáng, tạo thành mạch phúc và tài đi cùng nhau — không phải kiểu giàu nhanh mà là kiểu sống đủ, biết hưởng, biết tích, không thiếu cũng không thừa khoa trương. Bản thể nghiêng về cuộc sống có chiều sâu cảm xúc, có gia đình ấm, có công việc đủ nuôi mà không phải cày sấp mặt. Khí Thủy Thổ phối hợp ưa môi trường ấm, ổn định, có người thân xung quanh, có nhịp sinh hoạt đều.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người sống nhẹ mà đủ — không tham giàu lớn nhưng cũng không bao giờ thiếu. Tài đến qua công việc đều, qua quan hệ tin cậy lâu năm. Có khả năng tạo bầu không khí ấm trong gia đình và nơi làm việc. Phù hợp với các nghề chăm sóc, dịch vụ chất lượng cao, các vai cần lòng nhân và sự kiên nhẫn.",
    shadow_side:
      "Khi phúc và tài đủ quá làm bản thể chậm rời vùng an toàn, có thể chuyển thành lười rời nhịp êm, ngại bước ra thử thách. Có thể thành người sống thiên về hưởng thụ, khó dấn thân vào việc khó. Trong giai đoạn cần thay đổi lớn, phản ứng đầu thường là tránh va chạm.",
    outcome_summary:
      "Thiên Đồng vị sáng đi cùng Lộc Tồn kết thành mạch phúc và tài đi đều — bản thể sống đủ, biết hưởng và biết tích.",
    archetype: "Phúc tinh sáng + chốt tài — mạch sống đủ và ấm.",
  },

  // ─────────────────── 8. Thiên Đồng Miếu + Hóa Lộc ───────────────────
  {
    name: "Thien Dong Mieu Hoa Loc",
    vi_label: "Thiên Đồng Miếu + Hóa Lộc",
    required_stars: ["Thiên Đồng", "Hóa Lộc"],
    brightness_conditions: { "Thiên Đồng": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Đồng ở vị sáng nhất đứng cùng Hóa Lộc trong cùng cung. Thiên Đồng sáng đã là khí phúc đầy, thêm dòng tài Hóa Lộc tạo thành mạch sống ấm có cơ hội nuôi đều. Khác với Lộc Tồn cố thân giữ chặt, Hóa Lộc là dòng chảy mở — tiền đến qua nhiều ngả, qua quan hệ và cơ hội. Khí của tổ hợp này là khí của người sống dễ chịu mà vẫn có tài lộc tự nhiên đến, không phải gắng để có. Bản thể nghiêng về các nghề có tính phục vụ chất lượng cao, ngành sức khỏe và làm đẹp, các vai gắn với chăm sóc con người và tạo sự an tâm. Khí phù hợp với môi trường có nhiều giao tiếp ấm, có khả năng tạo lòng tin lâu dài với khách hàng.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có duyên với khách hàng, làm dịch vụ thì người trở lại nhiều, làm sản phẩm thì có dấu ấn cá nhân ấm. Tài đến qua dòng quan hệ tin cậy, không phải qua áp lực bán hàng. Phù hợp với vai chủ tiệm, chuyên gia chăm sóc, nghệ nhân có tay nghề và có lòng.",
    shadow_side:
      "Khi sáng và lộc đủ quá, có thể chuyển thành tâm tính dễ dãi với chính mình, không siết kỷ luật, chi tiêu rộng, tích lũy chậm hơn năng lực. Trong giai đoạn cần kỷ luật cao, dòng êm có thể trở thành lực cản, khó vào trạng thái dồn sức.",
    outcome_summary:
      "Thiên Đồng vị sáng pha Hóa Lộc kết thành mạch sống ấm có dòng tài đến tự nhiên — bản thể tỏa qua quan hệ tin cậy.",
    archetype: "Phúc tinh sáng + dòng tài — mạch dịch vụ chất lượng.",
  },

  // ─────────────────── 9. Đồng Lương Miếu ───────────────────
  {
    name: "Dong Luong Mieu",
    vi_label: "Đồng Lương Miếu",
    required_stars: ["Thiên Đồng", "Thiên Lương"],
    brightness_conditions: { "Thiên Đồng": "Miếu", "Thiên Lương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Đồng và Thiên Lương cùng đứng vị sáng nhất trong một cung. Thiên Đồng là phúc khí hài hòa, Thiên Lương là khí che chở và quan sát. Khi cả hai cùng đỉnh sáng, tạo thành mạch phúc đức kép — vừa có sự ấm áp tự thân, vừa có khả năng đứng ra che cho người khác. Khí của tổ hợp này là khí của người sống có hậu, có lòng nhân, được người trên thương và người dưới quý. Bản thể nghiêng về các nghề liên quan giáo dục, y tế, công tác xã hội, tư vấn tâm lý, các vai cần kiên nhẫn dài và lòng từ bi thực. Khí Thủy Thổ phối hợp ưa môi trường ấm, có thời gian, có không gian cho con người trải lòng. Trong tổ chức là trục giữ ổn định cảm xúc, đứng ra hòa giải khi có xung đột.",
    light_side:
      "Khi cả hai cùng đỉnh sáng, tổ hợp biểu hiện thành người có chiều sâu nhân ái, biết lắng nghe lâu, không phán xét gấp. Có khả năng giúp người khác qua các giai đoạn khó mà không kể công. Phúc khí tích lâu, đến tuổi trung niên thường được hưởng quả của những gì đã gieo. Phù hợp với vai dạy học, dìu dắt thế hệ sau, làm việc với cộng đồng.",
    shadow_side:
      "Khi phúc và che chở đầy quá, có thể chuyển thành ôm việc người khác, can thiệp vượt mức, làm thay thay vì để người tự đi. Có thể thành người ngại va chạm trực tiếp, né xung đột bằng cách hòa giải vội. Trong giai đoạn cần ra quyết định cứng, mạch mềm này dễ trễ nhịp.",
    outcome_summary:
      "Thiên Đồng và Thiên Lương cùng vị sáng nhất kết thành mạch phúc đức kép — bản thể sống có hậu và được người quý.",
    archetype: "Phúc tinh + Ấm tinh cùng đỉnh sáng — mạch nhân ái có chiều sâu.",
  },

  // ─────────────────── 10. Thiên Lương Miếu + Hóa Khoa ───────────────────
  {
    name: "Thien Luong Mieu Hoa Khoa",
    vi_label: "Thiên Lương Miếu + Hóa Khoa",
    required_stars: ["Thiên Lương", "Hóa Khoa"],
    brightness_conditions: { "Thiên Lương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Lương ở vị sáng nhất đứng cùng Hóa Khoa trong cùng cung. Thiên Lương sáng là khí che chở có chiều sâu, có khả năng quan sát người và sự việc từ xa. Hóa Khoa là dòng danh tiếng tốt, được công nhận đúng mức trong lĩnh vực chuyên môn. Khi hai sao kết hợp ở vị sáng, tạo thành mạch trí tuệ có uy tín — không phải nổi đình đám mà là kiểu được giới chuyên môn kính trọng lâu dài. Bản thể nghiêng về các nghề học thuật, nghiên cứu, giảng dạy, tư vấn cao cấp, các vai cần độ tin cậy chuyên môn và đạo đức nghề rõ. Khí Thổ Mộc phối hợp ưa môi trường có chiều dài thời gian, có truyền thống, có hệ thống đánh giá chuyên môn nghiêm.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có uy tín nghề bền, được học trò và đồng nghiệp tôn trọng. Tên tuổi đến chậm nhưng đứng vững, không phải kiểu nổi rồi tắt. Có khả năng đào tạo thế hệ sau, để lại dấu ấn qua tác phẩm hoặc qua người mình dìu dắt. Phù hợp với vai giáo sư, chuyên gia đầu ngành, người viết sách có ảnh hưởng dài.",
    shadow_side:
      "Khi danh và che chở đủ quá, có thể chuyển thành người trên cao nhìn xuống, lời khuyên đến vào lúc người khác chưa cần. Có thể thành kiểu người giữ uy tín đến mức ngại thử cái mới, sợ làm hỏng tên đã có. Trong giai đoạn cần thử nghiệm, mạch này dễ chậm bước.",
    outcome_summary:
      "Thiên Lương vị sáng pha Hóa Khoa kết thành mạch trí tuệ có uy tín — bản thể được giới chuyên môn kính trọng dài lâu.",
    archetype: "Ấm tinh sáng + dòng danh — mạch học thuật có uy tín.",
  },

  // ─────────────────── 11. Thiên Lương Vượng + Văn Xương ───────────────────
  {
    name: "Thien Luong Vuong Van Xuong",
    vi_label: "Thiên Lương Vượng + Văn Xương",
    required_stars: ["Thiên Lương", "Văn Xương"],
    brightness_conditions: { "Thiên Lương": "Vượng" },
    position_type: "dong_cung",
    description:
      "Thiên Lương ở vị sáng cao đứng cùng Văn Xương trong cùng cung. Thiên Lương sáng là khí che chở có chiều sâu, Văn Xương là khí văn chương và tư duy logic. Khi hai sao kết hợp, tạo thành mạch văn hóa có nội lực — vừa có khả năng quan sát con người, vừa có công cụ diễn đạt chính xác. Khí của tổ hợp này là khí của người viết hoặc người dạy có chất, không hời hợt, không chạy theo trào lưu. Bản thể nghiêng về các nghề viết lách dài hơi, giảng dạy chuyên sâu, nghiên cứu nhân văn, các vai cần khả năng chuyển ý phức tạp thành câu chữ rõ ràng. Khí phù hợp với môi trường có sách, có không gian yên, có thời gian để nghiền ngẫm. Sản phẩm để lại thường có giá trị qua nhiều năm.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người viết có chiều sâu, dạy có sức truyền cảm hứng, lời nói và câu chữ đều có trọng lượng. Có khả năng để lại tác phẩm hoặc học trò có dấu ấn. Phù hợp với vai nhà văn, nhà nghiên cứu, người viết phi hư cấu chuyên sâu, biên tập có gu, các nghề cần kiên nhẫn dài và độ tinh trong câu chữ.",
    shadow_side:
      "Khi văn và che chở đậm quá, có thể chuyển thành người viết quá kỹ đến mức xa rời độc giả, hoặc dạy quá sâu khiến học trò không theo kịp. Có thể thành kiểu cầu toàn về câu chữ, sản phẩm chậm ra. Trong môi trường tốc độ cao, mạch này dễ bị bỏ lại phía sau.",
    outcome_summary:
      "Thiên Lương vị sáng cao đi cùng Văn Xương kết thành mạch văn hóa có nội lực — bản thể tỏa qua câu chữ và lời dạy.",
    archetype: "Ấm tinh sáng + văn tinh — mạch viết và dạy có chất.",
  },

  // ─────────────────── 12. Thiên Lương Miếu + Lộc Tồn ───────────────────
  {
    name: "Thien Luong Mieu Loc Ton",
    vi_label: "Thiên Lương Miếu + Lộc Tồn",
    required_stars: ["Thiên Lương", "Lộc Tồn"],
    brightness_conditions: { "Thiên Lương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Lương ở vị sáng nhất đứng cùng Lộc Tồn trong cùng cung. Thiên Lương sáng là khí che chở có chiều sâu, Lộc Tồn là chốt tài có thân, giữ tiền có chừng. Khi hai sao kết hợp, tạo thành mạch hiếm có — phúc đức và tài lộc đi cùng nhau ở mức cao. Khí của tổ hợp này là khí của người vừa có lòng nhân vừa có vốn để giúp được người khác bằng vật chất thật. Bản thể nghiêng về các vai có vị trí xã hội ổn định, có khả năng làm thiện nguyện có quy mô, các nghề kết hợp chuyên môn cao và yếu tố cộng đồng. Khí Thổ Mộc phối hợp ưa môi trường có truyền thống và có hệ thống tin cậy lâu năm. Tài tích lũy chậm mà bền, không phải qua liều mà qua giữ.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có vị trí xã hội đứng được, có tài để giúp người, có khả năng đứng ra tổ chức việc cộng đồng có ý nghĩa. Tài đến qua chuyên môn được công nhận, không qua mánh khóe. Trong gia đình là trụ cột giữ ổn định nhiều thế hệ, được con cháu kính trọng.",
    shadow_side:
      "Khi đủ và che quá nhiều, có thể chuyển thành can thiệp quá mức vào việc người khác, dùng tiền để giải quyết vấn đề thuộc về cảm xúc. Lộc Tồn pha Thiên Lương sáng có thể tạo tâm tính cho phép mình quyền phán xét người khác qua góc nhìn của người ở vị trí cao. Quan hệ ngang hàng có thể vơi dần.",
    outcome_summary:
      "Thiên Lương vị sáng đi cùng Lộc Tồn kết thành mạch phúc đức có vốn — bản thể có vị trí xã hội đứng được dài lâu.",
    archetype: "Ấm tinh sáng + chốt tài — mạch trụ cột có vị thế.",
  },

  // ─────────────────── 13. Thiên Tướng Miếu + Tả Hữu ───────────────────
  {
    name: "Thien Tuong Mieu Ta Huu",
    vi_label: "Thiên Tướng Miếu + Tả Hữu",
    required_stars: ["Thiên Tướng", "Tả Phù", "Hữu Bật"],
    brightness_conditions: { "Thiên Tướng": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Tướng ở vị sáng nhất đứng cùng Tả Phù và Hữu Bật trong cùng cung. Thiên Tướng sáng là khí phụ tá thực thi có sức nặng, đứng cạnh chủ trục để triển khai mệnh lệnh thành hành động cụ thể. Tả Hữu là hai bàn tay đỡ — một bên giữ thứ tự, một bên mở đường. Khi cả ba cùng vị sáng, tạo thành mạch điều hành ba lớp — chủ trục có người tham mưu, có người thực thi, có người mở đường. Khí của tổ hợp này là khí của người làm cánh tay phải tổ chức, có khả năng chuyển ý người trên thành kết quả thật, có nhân sự dưới tin cậy. Bản thể nghiêng về vai phó chỉ huy, giám đốc vận hành, người đứng giữa giữa chiến lược và thực thi.",
    light_side:
      "Khi cả ba cùng vị sáng, tổ hợp biểu hiện thành người làm cánh tay phải xuất sắc — biết nghe trên, biết điều dưới, biết kết nối ngang. Trong tổ chức là trục triển khai có nhân sự đủ tin để giao việc. Phù hợp với vai phó tổng, giám đốc vận hành, trưởng dự án quy mô lớn, các vai cần phối hợp nhiều bộ phận.",
    shadow_side:
      "Khi phụ tá và đỡ đầu đủ quá, có thể chuyển thành người gắn quá chặt vào vai số hai, ngại bước lên vai số một khi cơ hội đến. Có thể thành kiểu phục tùng quá mức, không đủ chính kiến trong các quyết định cần đứng riêng. Khi mất chủ trục, dễ mất phương hướng.",
    outcome_summary:
      "Thiên Tướng vị sáng đi cùng Tả Hữu kết thành mạch điều hành ba lớp — bản thể đứng vai cánh tay phải có nhân sự đỡ.",
    archetype: "Ấn tinh sáng + cặp phụ tá — mạch điều hành thực thi.",
  },

  // ─────────────────── 14. Thiên Tướng Vượng + Hóa Khoa ───────────────────
  {
    name: "Thien Tuong Vuong Hoa Khoa",
    vi_label: "Thiên Tướng Vượng + Hóa Khoa",
    required_stars: ["Thiên Tướng", "Hóa Khoa"],
    brightness_conditions: { "Thiên Tướng": "Vượng" },
    position_type: "dong_cung",
    description:
      "Thiên Tướng ở vị sáng cao đứng cùng Hóa Khoa trong cùng cung. Thiên Tướng sáng là khí phụ tá thực thi có sức nặng, Hóa Khoa là dòng danh tiếng tốt và uy tín chuyên môn. Khi hai sao kết hợp, tạo thành mạch điều hành có tên — không phải kiểu chỉ làm trong bóng tối mà là người đứng giữa được công nhận đúng mức cho phần đóng góp của mình. Khí của tổ hợp này là khí của giám đốc vận hành có uy tín, được giới trong nghề biết tên qua chất lượng triển khai. Bản thể nghiêng về các vai quản lý dự án có dấu ấn, các nghề tư vấn vận hành, các vị trí trung cao trong tổ chức có tên tuổi. Khí phù hợp với môi trường có hệ thống đánh giá chuyên môn rõ ràng.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người làm việc thực có tên — kết quả cụ thể được công nhận, không phải chỉ chạy việc trong im lặng. Có khả năng xây hồ sơ nghề bền qua nhiều dự án thành công nối tiếp. Phù hợp với vai giám đốc vận hành cấp cao, tư vấn quản trị, các nghề có hồ sơ năng lực rõ ràng.",
    shadow_side:
      "Khi danh và phụ tá đủ quá, có thể chuyển thành người giữ tên đến mức ngại nhận dự án rủi ro, sợ làm hỏng hồ sơ đã có. Có thể thành kiểu cẩn trọng quá độ, từ chối các thử thách lớn. Trong giai đoạn cần liều, mạch này dễ chọn lối an toàn.",
    outcome_summary:
      "Thiên Tướng vị sáng cao pha Hóa Khoa kết thành mạch điều hành có tên — bản thể được công nhận qua kết quả thật.",
    archetype: "Ấn tinh sáng + dòng danh — mạch quản lý có hồ sơ.",
  },

  // ─────────────────── 15. Tử Tướng Miếu ───────────────────
  {
    name: "Tu Tuong Mieu",
    vi_label: "Tử Tướng Miếu",
    required_stars: ["Tử Vi", "Thiên Tướng"],
    brightness_conditions: { "Tử Vi": "Miếu", "Thiên Tướng": "Miếu" },
    position_type: "dong_cung",
    description:
      "Tử Vi và Thiên Tướng cùng đứng vị sáng nhất trong một cung. Tử Vi sáng là khí chủ trục có sức nặng, đứng giữa và phân vai. Thiên Tướng sáng là khí phụ tá thực thi mạnh, chuyển ý chủ trục thành hành động. Khi cả hai cùng đỉnh sáng, tạo thành mạch chủ tớ kép trong một bản thể — vừa có khả năng đứng vai chủ, vừa có khả năng đứng vai cánh tay. Khí của tổ hợp này phù hợp với người làm chủ doanh nghiệp có khả năng tự vận hành, hoặc người ở vai phó nhưng có quyền quyết lớn ngang chủ. Bản thể nghiêng về các vai lãnh đạo tổ chức trung lớn, các nghề cần đứng giữa nhiều bên và giữ trục.",
    light_side:
      "Khi cả hai cùng đỉnh sáng, tổ hợp biểu hiện thành người vừa có khả năng đứng đầu vừa có khả năng triển khai — không phải kiểu chỉ biết ra lệnh hoặc chỉ biết làm theo. Trong tổ chức là vai có quyền và có việc, vừa quyết được vừa làm được. Phù hợp với vai chủ tịch kiêm điều hành, đồng sáng lập có quyền quyết, người sáng lập tổ chức và tự dẫn dắt giai đoạn đầu.",
    shadow_side:
      "Khi cả chủ trục và phụ tá đều đỉnh sáng, có thể chuyển thành ôm việc — vừa muốn quyết vừa muốn làm, không tin người khác đủ giỏi để giao. Có thể thành kiểu chủ tự tay làm hết, tổ chức khó lớn vượt ngưỡng cá nhân. Trong dài hạn, dễ kiệt sức.",
    outcome_summary:
      "Tử Vi và Thiên Tướng cùng vị sáng nhất kết thành mạch chủ tớ kép — bản thể vừa quyết được vừa làm được.",
    archetype: "Đế tinh + Ấn tinh cùng đỉnh sáng — mạch lãnh đạo kiêm vận hành.",
  },

  // ─────────────────── 16. Liêm Trinh Miếu + Hóa Lộc ───────────────────
  {
    name: "Liem Trinh Mieu Hoa Loc",
    vi_label: "Liêm Trinh Miếu + Hóa Lộc",
    required_stars: ["Liêm Trinh", "Hóa Lộc"],
    brightness_conditions: { "Liêm Trinh": "Miếu" },
    position_type: "dong_cung",
    description:
      "Liêm Trinh ở vị sáng nhất đứng cùng Hóa Lộc trong cùng cung. Liêm Trinh sáng là khí cầu kỷ luật pha đam mê — vừa có nguyên tắc vừa có nhiệt huyết. Hóa Lộc là dòng tài và dòng duyên kết hợp. Khi hai sao gặp nhau ở vị sáng, tạo thành mạch nguyên tắc có nguồn nuôi — kỷ luật chuyển thành tài sản, đam mê chuyển thành sự nghiệp có thu nhập rõ. Khí của tổ hợp này là khí của người làm việc có tiêu chuẩn cao và được trả công xứng đáng cho tiêu chuẩn đó. Bản thể nghiêng về các nghề chuyên môn cao có tính kỷ luật — luật, kế toán có chất, kiến trúc, các vai cần kết hợp giữa nghiêm khắc và nhiệt huyết.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người làm việc với tiêu chuẩn cao mà vẫn có dòng tài đến đều. Khách hàng và đối tác đến qua uy tín nghề, không qua giảm giá. Phù hợp với vai chuyên gia có giá trị thị trường rõ ràng, các nghề cần chứng chỉ và uy tín nghề lâu năm. Trong tổ chức là người dựng tiêu chuẩn và được công nhận xứng tầm.",
    shadow_side:
      "Khi kỷ luật và lộc đủ quá, có thể chuyển thành người dùng tiêu chuẩn cao của mình để đo người khác, khắt khe trong quan hệ thân mật. Liêm Trinh pha lộc có thể tạo tâm tính tham công việc đến mức bỏ qua các phần khác của đời sống. Trong gia đình, dễ mất kết nối ấm.",
    outcome_summary:
      "Liêm Trinh vị sáng pha Hóa Lộc kết thành mạch nguyên tắc có nguồn nuôi — bản thể được trả công xứng tiêu chuẩn nghề.",
    archetype: "Tù tinh sáng + dòng tài — mạch chuyên môn có giá thị trường.",
  },

  // ─────────────────── 17. Liêm Trinh Vượng + Hóa Khoa ───────────────────
  {
    name: "Liem Trinh Vuong Hoa Khoa",
    vi_label: "Liêm Trinh Vượng + Hóa Khoa",
    required_stars: ["Liêm Trinh", "Hóa Khoa"],
    brightness_conditions: { "Liêm Trinh": "Vượng" },
    position_type: "dong_cung",
    description:
      "Liêm Trinh ở vị sáng cao đứng cùng Hóa Khoa trong cùng cung. Liêm Trinh sáng là khí cầu kỷ luật pha đam mê, Hóa Khoa là dòng danh tiếng tốt và uy tín chuyên môn. Khi hai sao kết hợp, tạo thành mạch nguyên tắc có tên — kỷ luật chuyển thành uy tín, đam mê chuyển thành dấu ấn cá nhân được giới trong nghề biết đến. Khí của tổ hợp này là khí của chuyên gia có tiêu chuẩn cao và được công nhận đúng mức cho tiêu chuẩn đó, không phải kiểu nổi đình đám mà là kiểu được kính trọng dài lâu. Bản thể nghiêng về các nghề có hồ sơ năng lực tích lũy qua nhiều năm — bác sĩ, luật sư, kiến trúc sư, kỹ sư có dấu ấn, các vị trí cần chứng chỉ và uy tín nghề bền.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có tên trong nghề qua chất lượng công việc, không qua marketing ồn ào. Học trò và đồng nghiệp tin cậy lâu, hồ sơ dày qua nhiều năm. Phù hợp với vai chuyên gia đầu ngành, người được mời thẩm định, người đứng tên cho các dự án cần độ tin cậy chuyên môn cao.",
    shadow_side:
      "Khi nguyên tắc và danh đủ quá, có thể chuyển thành cứng nhắc trong cách áp dụng tiêu chuẩn, ngại điều chỉnh khi bối cảnh đã đổi. Có thể thành kiểu người giữ uy tín đến mức từ chối các thử nghiệm có rủi ro học thuật. Trong giai đoạn cần đổi mới, mạch này dễ trễ.",
    outcome_summary:
      "Liêm Trinh vị sáng cao pha Hóa Khoa kết thành mạch nguyên tắc có tên — bản thể có uy tín nghề bền qua nhiều năm.",
    archetype: "Tù tinh sáng + dòng danh — mạch chuyên gia đầu ngành.",
  },

  // ─────────────────── 18. Liêm Phủ Miếu ───────────────────
  {
    name: "Liem Phu Mieu",
    vi_label: "Liêm Phủ Miếu",
    required_stars: ["Liêm Trinh", "Thiên Phủ"],
    brightness_conditions: { "Liêm Trinh": "Miếu", "Thiên Phủ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Liêm Trinh và Thiên Phủ cùng đứng vị sáng nhất trong một cung. Liêm Trinh sáng là khí cầu kỷ luật pha đam mê, Thiên Phủ sáng là kho tích chứa có người trông. Khi cả hai cùng đỉnh sáng, tạo thành mạch tài sản có nguyên tắc — vừa có khả năng tích lũy bền vừa có khuôn để giữ tiêu chuẩn không vung tay. Khí của tổ hợp này là khí của người quản trị tài sản có hệ thống và có đam mê nghề rõ — không phải chỉ giữ tiền mà còn có ý nghĩa sâu hơn về cách tiền đó được làm ra và sử dụng. Bản thể nghiêng về các vai làm tài chính có chiều sâu — đầu tư có triết lý, quản lý gia tộc, các nghề kết hợp tài chính và đạo đức nghề. Khí phù hợp với môi trường có truyền thống và có tiêu chuẩn nghiệp vụ cao.",
    light_side:
      "Khi cả hai cùng đỉnh sáng, tổ hợp biểu hiện thành người quản trị tài sản có triết lý — không chỉ giữ mà còn dùng tiền theo nguyên tắc rõ ràng. Tài sản tích lũy bền qua nhiều năm với tiêu chuẩn cao về cách kiếm. Phù hợp với vai quản lý quỹ đầu tư có triết lý, người gìn giữ và phát triển di sản gia đình, các vai tài chính cao cấp có yếu tố giá trị.",
    shadow_side:
      "Khi nguyên tắc và kho đầy quá, có thể chuyển thành cứng nhắc về cách quản tiền, áp tiêu chuẩn cá nhân lên người thân về chi tiêu. Liêm Trinh pha Thiên Phủ sáng có thể tạo tâm tính kiểm soát chặt dòng tiền gia đình, gây căng thẳng quan hệ. Trong giai đoạn biến động, mạch này dễ chậm điều chỉnh.",
    outcome_summary:
      "Liêm Trinh và Thiên Phủ cùng vị sáng nhất kết thành mạch tài sản có nguyên tắc — bản thể quản trị có triết lý dài lâu.",
    archetype: "Tù tinh + Khố tinh cùng đỉnh sáng — mạch tài chính có triết lý.",
  },

  // ─────────────────── 19. Cự Môn Miếu + Hóa Lộc ───────────────────
  {
    name: "Cu Mon Mieu Hoa Loc",
    vi_label: "Cự Môn Miếu + Hóa Lộc",
    required_stars: ["Cự Môn", "Hóa Lộc"],
    brightness_conditions: { "Cự Môn": "Miếu" },
    position_type: "dong_cung",
    description:
      "Cự Môn ở vị sáng nhất đứng cùng Hóa Lộc trong cùng cung. Cự Môn sáng là khí của lời có sức nặng, biện luận sắc, dạy học có sức thuyết phục. Hóa Lộc là dòng tài và dòng duyên kết hợp. Khi hai sao gặp nhau ở vị sáng, tạo thành mạch lời có nguồn nuôi — biện luận chuyển thành thu nhập, dạy học chuyển thành tên tuổi và lộc đến đều. Khí của tổ hợp này là khí của người sống bằng lời mà lời đó có giá thị trường rõ — không phải nói cho vui mà mỗi câu mỗi bài đều có người trả công. Bản thể nghiêng về các nghề dùng lời chuyên nghiệp — luật sư, giảng viên có khóa học bán chạy, người dẫn chương trình, các vai biện hộ và đối ngoại.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người có khả năng kiếm sống bằng lời ở mức cao — khóa học có người mua, bài viết có nhuận bút tốt, vụ kiện có khách hàng đáng giá. Lời nói được trả công xứng tầm. Phù hợp với vai luật sư có hồ sơ, giảng viên xây thương hiệu cá nhân, người sáng tạo nội dung có chất lượng cao, các vai cần thuyết phục người khác chi tiền.",
    shadow_side:
      "Khi lời và lộc đủ quá, có thể chuyển thành nói nhiều quá mức, đến đâu cũng phải có ý kiến, không biết khi nào nên im. Cự Môn sáng pha lộc có thể tạo tâm tính tranh phần phát biểu trong mọi cuộc, đè người khác bằng lý lẽ. Quan hệ đồng nghiệp dễ vơi vì cảm giác bị áp đảo bằng lời.",
    outcome_summary:
      "Cự Môn vị sáng pha Hóa Lộc kết thành mạch lời có nguồn nuôi — bản thể sống bằng lời và được trả công xứng tầm.",
    archetype: "Ám tinh sáng + dòng tài — mạch sống bằng lời chuyên nghiệp.",
  },

  // ─────────────────── 20. Phá Quân Miếu + Hóa Quyền ───────────────────
  {
    name: "Pha Quan Mieu Hoa Quyen",
    vi_label: "Phá Quân Miếu + Hóa Quyền",
    required_stars: ["Phá Quân", "Hóa Quyền"],
    brightness_conditions: { "Phá Quân": "Miếu" },
    position_type: "dong_cung",
    description:
      "Phá Quân ở vị sáng nhất đứng cùng Hóa Quyền trong cùng cung. Phá Quân sáng là khí đập vỡ và làm lại có sức nặng, dám đứng đầu giai đoạn chuyển đổi. Hóa Quyền là dòng quyền lực thực — không phải danh mà là khả năng ra quyết định ràng buộc người khác. Khi hai sao kết hợp ở vị sáng, tạo thành mạch tiên phong có quyền — phá khuôn cũ và có thẩm quyền dựng khuôn mới. Khí của tổ hợp này phù hợp với vai sáng lập tổ chức, người dẫn dắt giai đoạn cải cách, các vai có quyền lực thật trong việc định hình lại cấu trúc cũ. Bản thể nghiêng về kinh doanh có yếu tố đột phá lớn, chính trị, các vị trí lãnh đạo trong giai đoạn chuyển đổi.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người vừa dám phá vừa có thẩm quyền để dựng cái mới có hiệu lực. Không phải kiểu chỉ phá để rồi không ai theo mà là kiểu phá có dự án thay thế đứng được. Phù hợp với vai sáng lập, lãnh đạo cải cách, các vai cần đứng đầu giai đoạn chuyển đổi của tổ chức hoặc ngành.",
    shadow_side:
      "Khi phá và quyền đủ quá, có thể chuyển thành phá quá mức cần thiết, đập cả những phần đáng giữ. Có thể thành kiểu người dùng quyền lực để áp đặt thay đổi mà không lắng nghe người chịu ảnh hưởng. Trong giai đoạn cần xây dựng tỉ mỉ, mạch này dễ chán và quay lại phá lần nữa.",
    outcome_summary:
      "Phá Quân vị sáng pha Hóa Quyền kết thành mạch tiên phong có quyền — bản thể đứng đầu giai đoạn chuyển đổi có thẩm quyền.",
    archetype: "Phá tinh sáng + dòng quyền — mạch sáng lập và cải cách.",
  },

  // ─────────────────── 21. Thất Sát Miếu + Hóa Quyền ───────────────────
  {
    name: "That Sat Mieu Hoa Quyen",
    vi_label: "Thất Sát Miếu + Hóa Quyền",
    required_stars: ["Thất Sát", "Hóa Quyền"],
    brightness_conditions: { "Thất Sát": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thất Sát ở vị sáng nhất đứng cùng Hóa Quyền trong cùng cung. Thất Sát sáng là khí chiến đấu có chiến lược, đứng đầu trận tuyến với khả năng phán đoán nhanh. Hóa Quyền là dòng quyền lực thực, có khả năng ra mệnh lệnh ràng buộc. Khi hai sao kết hợp ở vị sáng, tạo thành mạch chỉ huy có thực quyền — không phải tướng đánh trận đơn lẻ mà là người chỉ huy chiến dịch lớn có người dưới làm theo lệnh. Khí của tổ hợp này phù hợp với vai lãnh đạo tổ chức cần kỷ luật cao, các nghề có tính chiến đấu — quân đội, kinh doanh cạnh tranh khốc liệt, các vai khởi nghiệp giai đoạn dấn thân vào thị trường có nhiều đối thủ mạnh.",
    light_side:
      "Khi cách thuận, tổ hợp biểu hiện thành người chỉ huy có sức nặng — quyết nhanh, đứng vững dưới áp lực, có người dưới làm theo lệnh không cần giải thích nhiều. Khả năng đọc tình thế nhanh, ra lệnh đúng thời điểm, không lưỡng lự. Phù hợp với vai tổng giám đốc giai đoạn tăng trưởng cao, lãnh đạo trong môi trường cạnh tranh khốc liệt, các vai cần kỷ luật chiến đấu.",
    shadow_side:
      "Khi sát và quyền đủ quá, có thể chuyển thành lạnh trong quan hệ — làm việc gì cũng theo logic chiến tranh, đo người bằng giá trị chiến lược. Thất Sát sáng pha quyền có thể tạo tâm tính áp người bằng mệnh lệnh, không có chỗ cho cảm xúc trong quyết định. Quan hệ thân mật dễ vơi.",
    outcome_summary:
      "Thất Sát vị sáng pha Hóa Quyền kết thành mạch chỉ huy có thực quyền — bản thể đứng đầu trận tuyến có người dưới theo.",
    archetype: "Sát tinh sáng + dòng quyền — mạch chỉ huy chiến lược.",
  },

  // ─────────────────── 22. Tử Phủ Vũ Tướng Miếu hội Mệnh ───────────────────
  {
    name: "Tu Phu Vu Tuong Mieu Hoi Menh",
    vi_label: "Tử Phủ Vũ Tướng Miếu hội Mệnh",
    required_stars: ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"],
    brightness_conditions: {
      "Tử Vi": "Miếu",
      "Thiên Phủ": "Miếu",
      "Vũ Khúc": "Miếu",
      "Thiên Tướng": "Miếu",
    },
    position_type: "tam_phuong",
    description:
      "Bộ Tử Phủ Vũ Tướng đứng tam phương tứ chính với cả bốn sao đều ở vị sáng nhất. Tử Vi sáng là chủ trục có sức nặng, Thiên Phủ sáng là kho đầy có người trông, Vũ Khúc sáng là lưỡi tài sắc bén, Thiên Tướng sáng là phụ tá thực thi mạnh. Khi cả bốn cùng đỉnh sáng và hội về cung Mệnh, tạo thành mạch quản trị đầy đủ vai và đầy đủ sức — chủ có quyền, kho có chất, kiếm có lực, tay có người. Khí của tổ hợp này phù hợp với vai lãnh đạo tổ chức quy mô lớn, gìn giữ và phát triển tài sản có hệ thống, các vai cần đứng giữa nhiều bên với uy tín rõ. Bản thể nghiêng về xây dựng dài hạn, có cơ nghiệp đứng được qua nhiều thập kỷ.",
    light_side:
      "Khi cả bốn cùng đỉnh sáng hội Mệnh, tổ hợp biểu hiện thành người có khả năng quản trị tổ chức lớn từ trẻ, có cơ nghiệp đứng được qua nhiều thập kỷ. Tài sản tích lũy bền và có hệ thống. Trong tổ chức là trục giữ ổn định ở quy mô lớn, có người tin xung quanh ở nhiều cấp. Phù hợp với vai chủ tịch tập đoàn, người gìn giữ di sản gia tộc lớn, lãnh đạo các tổ chức truyền thống.",
    shadow_side:
      "Khi cả bốn đều đỉnh sáng, có thể chuyển thành quá đầy đủ đến mức chậm thay đổi — kho đầy ngại liều, chủ trục ngại nghe ý kiến trái chiều, kiếm sắc cắt cả người đáng giữ, phụ tá nịnh nhiều hơn góp ý. Trong giai đoạn ngành đổi mạnh, mạch này dễ trễ một nhịp lớn.",
    outcome_summary:
      "Bộ Tử Phủ Vũ Tướng cùng đỉnh sáng hội Mệnh kết thành mạch quản trị đầy đủ vai — bản thể đứng vai lãnh đạo tổ chức quy mô lớn.",
    archetype: "Bộ tứ Tử Phủ Vũ Tướng đỉnh sáng — mạch lãnh đạo dài hạn.",
  },

  // ─────────────────── 23. Sát Phá Tham Liêm Miếu hội Mệnh ───────────────────
  {
    name: "Sat Pha Tham Liem Mieu Hoi Menh",
    vi_label: "Sát Phá Tham Liêm Miếu hội Mệnh",
    required_stars: ["Thất Sát", "Phá Quân", "Tham Lang", "Liêm Trinh"],
    brightness_conditions: {
      "Thất Sát": "Miếu",
      "Phá Quân": "Miếu",
      "Tham Lang": "Miếu",
      "Liêm Trinh": "Miếu",
    },
    position_type: "tam_phuong",
    description:
      "Bộ Sát Phá Tham Liêm đứng tam phương tứ chính với cả bốn sao đều ở vị sáng nhất. Thất Sát sáng là khí chiến đấu có chiến lược, Phá Quân sáng là khí phá khuôn có dự án thay thế, Tham Lang sáng là khao khát có hướng và sức bứt phá, Liêm Trinh sáng là kỷ luật pha đam mê. Khi cả bốn cùng đỉnh sáng và hội về cung Mệnh, tạo thành mạch dấn thân tối đa có chiến lược — không phải liều mù mà là phá có kế hoạch, đánh có đội hình, khao khát có lộ trình. Khí của tổ hợp này phù hợp với vai sáng lập đế chế, lãnh đạo trong các ngành cạnh tranh khốc liệt, các vai cần phá bỏ và xây lại quy mô lớn. Bản thể nghiêng về cuộc sống nhiều biến động lớn nhưng đỉnh cao đáng kể.",
    light_side:
      "Khi cả bốn cùng đỉnh sáng hội Mệnh, tổ hợp biểu hiện thành người có sức bứt phá rất lớn — dám đứng đầu các ngành cạnh tranh khốc liệt, dám phá khuôn cũ để dựng đế chế mới. Sức bền chiến đấu cao, chịu được nhiều giai đoạn dài áp lực. Phù hợp với vai sáng lập tập đoàn từ con số không, lãnh đạo cải cách quy mô ngành, các vai khai phá thị trường mới.",
    shadow_side:
      "Khi cả bốn cùng đỉnh sáng, sức bứt phá có thể vượt qua khả năng chăm sóc các phần tinh tế của đời sống. Quan hệ thân mật bị hy sinh cho sự nghiệp, sức khỏe bị đốt qua nhiều năm, sau đỉnh thường có khoảng trầm rất sâu. Tâm tính dễ chuyển sang khó hài lòng, luôn cần đỉnh tiếp theo.",
    outcome_summary:
      "Bộ Sát Phá Tham Liêm cùng đỉnh sáng hội Mệnh kết thành mạch dấn thân tối đa có chiến lược — bản thể có đỉnh cao và biến động lớn.",
    archetype: "Bộ tứ Sát Phá Tham Liêm đỉnh sáng — mạch sáng lập đế chế.",
  },

  // ─────────────────── 24. Cơ Nguyệt Đồng Lương Miếu hội Mệnh ───────────────────
  {
    name: "Co Nguyet Dong Luong Mieu Hoi Menh",
    vi_label: "Cơ Nguyệt Đồng Lương Miếu hội Mệnh",
    required_stars: ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"],
    brightness_conditions: {
      "Thiên Cơ": "Miếu",
      "Thái Âm": "Miếu",
      "Thiên Đồng": "Miếu",
      "Thiên Lương": "Miếu",
    },
    position_type: "tam_phuong",
    description:
      "Bộ Cơ Nguyệt Đồng Lương đứng tam phương tứ chính với cả bốn sao đều ở vị sáng nhất. Thiên Cơ sáng là trí tuệ phân tích có chiều sâu, Thái Âm sáng là dòng nuôi dưỡng đầy đặn, Thiên Đồng sáng là phúc khí hài hòa, Thiên Lương sáng là khí che chở và quan sát. Khi cả bốn cùng đỉnh sáng và hội về cung Mệnh, tạo thành mạch văn hóa và phúc đức có nội lực lớn — vừa có công cụ trí tuệ vừa có lòng nhân thực vừa có sức nuôi dưỡng người khác. Khí của tổ hợp này phù hợp với vai học giả lớn, người dẫn dắt cộng đồng có chiều sâu văn hóa, các nghề kết hợp trí tuệ và lòng từ bi ở mức cao. Bản thể nghiêng về cuộc sống có chiều sâu cảm xúc và để lại di sản tinh thần.",
    light_side:
      "Khi cả bốn cùng đỉnh sáng hội Mệnh, tổ hợp biểu hiện thành người có chiều sâu trí tuệ và lòng nhân ái ở mức cao. Có khả năng để lại tác phẩm hoặc trường phái đứng được qua nhiều thế hệ. Học trò nhiều, được kính trọng dài lâu. Phù hợp với vai giáo sư đầu ngành nhân văn, nhà tư tưởng, người sáng lập trường phái tư duy, các vai kết hợp học thuật và xã hội.",
    shadow_side:
      "Khi cả bốn cùng đỉnh sáng, mạch văn hóa và phúc đức đầy đến mức bản thể có thể quá thiên nội tâm, ngại đối đầu với các thực tế thô. Có thể thành kiểu người sống ở tầng tinh thần cao mà các phần thực tế cuộc sống thì giao người khác. Trong giai đoạn cần ra quyết định cứng, mạch mềm này dễ trễ.",
    outcome_summary:
      "Bộ Cơ Nguyệt Đồng Lương cùng đỉnh sáng hội Mệnh kết thành mạch văn hóa và phúc đức có nội lực lớn — bản thể để lại di sản tinh thần.",
    archetype: "Bộ tứ Cơ Nguyệt Đồng Lương đỉnh sáng — mạch học giả và phúc đức.",
  },

  // ─────────────────── 25. Văn Khúc Văn Xương Miếu giáp Mệnh ───────────────────
  {
    name: "Van Khuc Van Xuong Mieu Giap Menh",
    vi_label: "Văn Khúc Văn Xương Miếu giáp Mệnh",
    required_stars: ["Văn Khúc", "Văn Xương"],
    brightness_conditions: { "Văn Khúc": "Miếu", "Văn Xương": "Miếu" },
    position_type: "giap",
    description:
      "Văn Khúc và Văn Xương cùng ở vị sáng nhất, đứng hai bên kẹp cung Mệnh — một sao ở cung trước, một sao ở cung sau. Văn Khúc sáng là khí văn nghệ thuật và biểu đạt cảm xúc, Văn Xương sáng là khí văn chương và tư duy logic. Khi cả hai cùng đỉnh sáng và đứng hai bên cung Mệnh, tạo thành mạch văn hóa kẹp — bản thể được đỡ bởi cả phần nghệ thuật và phần học thuật, không lệch về một bên. Khí của tổ hợp này phù hợp với người làm văn hóa toàn diện — vừa có khả năng nghiên cứu chuyên sâu vừa có khả năng diễn đạt cảm xúc tinh tế. Bản thể nghiêng về các nghề kết hợp lý trí và mỹ cảm — viết văn, làm phim, kiến trúc, thiết kế, các vai cần cả độ chính xác và độ rung cảm.",
    light_side:
      "Khi cả hai cùng đỉnh sáng kẹp Mệnh, tổ hợp biểu hiện thành người có nội lực văn hóa toàn diện — viết được chuyên môn sâu, làm được tác phẩm có tính nghệ thuật, dạy được cả lý thuyết lẫn cảm thụ. Có khả năng ra trường lớp sớm với điểm số cao và sự nghiệp văn hóa đứng được lâu dài. Phù hợp với vai trí thức đa diện, người làm sáng tạo có nền học thuật chắc.",
    shadow_side:
      "Khi cả hai cùng đỉnh sáng kẹp, có thể chuyển thành cầu toàn quá độ về cả mặt nghệ thuật và mặt học thuật — sản phẩm chậm ra vì luôn thấy chưa đủ. Có thể thành kiểu người đứng giữa hai thế giới mà không thuộc hẳn về bên nào, khó định vị nghề rõ ràng. Trong môi trường yêu cầu chuyên môn hóa sâu, mạch này dễ phân tâm.",
    outcome_summary:
      "Văn Khúc và Văn Xương cùng vị sáng nhất kẹp Mệnh kết thành mạch văn hóa toàn diện — bản thể có nền học và nền nghệ thuật cùng vững.",
    archetype: "Cặp văn tinh đỉnh sáng kẹp — mạch trí thức đa diện.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// voice validation
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS = [
  "tinh diệu",
  "chính diệu",
  "phận Mệnh",
  "miếu địa",
  "hãm địa",
  "cấu hình",
  "energy",
  "vibe",
  "focus",
  "layer",
  "bay vào",
  "đáp vào",
  "rơi vào",
];

const BANNED_PATTERNS: RegExp[] = [
  /Hợp\s+[A-ZĐ]/,
  /Không\s+hợp\s+[A-ZĐ]/,
  /theo\s+phái/i,
];

function validateVoice(rec: CachCucRecord): string[] {
  const issues: string[] = [];
  const fields = [rec.description, rec.light_side, rec.shadow_side, rec.outcome_summary];
  for (const f of fields) {
    for (const tok of BANNED_TOKENS) {
      if (f.toLowerCase().includes(tok.toLowerCase())) {
        issues.push(`banned token "${tok}" in "${rec.name}"`);
      }
    }
    for (const pat of BANNED_PATTERNS) {
      if (pat.test(f)) {
        issues.push(`banned pattern ${pat} in "${rec.name}"`);
      }
    }
  }
  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  // validate
  const allIssues: string[] = [];
  for (const rec of RECORDS) {
    allIssues.push(...validateVoice(rec));
  }

  if (allIssues.length > 0) {
    console.error(`✗ ${allIssues.length} voice issues:`);
    for (const i of allIssues) console.error(`  - ${i}`);
    process.exit(1);
  }

  if (RECORDS.length !== 25) {
    console.error(`✗ expected 25 records, got ${RECORDS.length}`);
    process.exit(1);
  }

  console.log(`✓ ${RECORDS.length} records validated, 0 banned tokens`);

  if (DRY_RUN) {
    console.log("--dry-run — no DB writes");
    return;
  }

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("✗ missing SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  const now = new Date().toISOString();

  let upserted = 0;
  for (const rec of RECORDS) {
    const row = {
      name: rec.name,
      vi_label: rec.vi_label,
      category: "brightness_mod",
      subcategory: "sang",
      required_stars: rec.required_stars,
      brightness_conditions: rec.brightness_conditions,
      position_type: rec.position_type,
      modifiers: rec.modifiers ?? {},
      description: rec.description,
      light_side: rec.light_side,
      shadow_side: rec.shadow_side,
      outcome_summary: rec.outcome_summary,
      archetype: rec.archetype,
      phai_authority: "thai_thu_lang",
      last_authored_at: now,
      authored_by: "claude-code-agent-cc7b",
    };

    const { error } = await supabase
      .from("tuvi_cach_cuc")
      .upsert(row, { onConflict: "name" });

    if (error) {
      console.error(`✗ upsert "${rec.name}":`, error.message);
      process.exit(1);
    }
    upserted += 1;
  }

  console.log(`✓ upserted ${upserted}/${RECORDS.length} records`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
