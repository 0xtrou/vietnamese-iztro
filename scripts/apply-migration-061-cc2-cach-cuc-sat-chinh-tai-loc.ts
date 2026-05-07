#!/usr/bin/env -S npx tsx
/**
 * Migration 061 — CC2: 30 cách cục — sát + chính tinh (15) + tài lộc (15).
 *
 * Sprint 3 — Batch CC2 retry. Tiếp nối sau CC1 (chưa landed). UPSERT vào
 * tuvi_cach_cuc table (schema = migration 056). Voice theo Việt phái
 * (Thái Thứ Lang canonical) + register 30/70 (xem docs/voice-guide.md §3.1).
 *
 * Group A — Sát + chính tinh (category = sat_chinh_tinh, 15 records):
 *   Hỏa Tham, Linh Tham, Hỏa Linh giáp Tham, Mã đầu đới kiếm, Mã Lưu Đông,
 *   Tử Sát Hỏa Linh, Liêm Sát Kình Đà, Sát Phá Lang Hỏa, Vũ Sát Kình,
 *   Phá Quân Kình Đà, Tham Lang Đà La, Cự Hỏa, Cự Linh, Liêm Trinh Hỏa,
 *   Tử Vi gặp Sát Phá Lang.
 *
 * Group B — Tài lộc (category = tai_loc, 15 records):
 *   Lộc Mã giao trì, Song Lộc, Tam hóa liên châu, Quyền Lộc giáp Mệnh,
 *   Khoa Quyền Lộc tại Mệnh, Lộc tồn thủ Mệnh, Hóa Lộc thủ Mệnh,
 *   Tả Hữu giáp Lộc, Vũ Khúc Lộc, Thái Âm Lộc, Thiên Phủ Lộc, Tham Lang Lộc,
 *   Lộc tại Tài Bạch, Lộc tại Điền Trạch, Hóa Lộc gặp Triệt.
 *
 * Mỗi record:
 *   - name (UNIQUE) — Hán-Việt định danh cách cục
 *   - vi_label — alias hiện đại nếu có, mặc định = name
 *   - category — sat_chinh_tinh | tai_loc
 *   - subcategory — finer grouping (đột biến / phú quý / phản cách / v.v.)
 *   - required_stars TEXT[] — tên sao (chuẩn Hán-Việt)
 *   - brightness_conditions JSONB — null nếu không bắt buộc; { "Star Name": ["Miếu","Vượng",...] } nếu có
 *   - position_type — same_palace | adjacent_palaces | tam_phuong | dac_palace | branch_specific
 *   - branch_constraints JSONB — null hoặc { "branches": [...] }
 *   - description — 130-180 từ neutral observation về cấu hình
 *   - light_side — 60-100 từ mặt sáng
 *   - shadow_side — 60-100 từ mặt khuất
 *   - outcome_summary — 1 câu declarative gói lại khí chung
 *   - archetype — 1 cụm ngắn ghi cốt cách cách cục
 *   - phai_authority = 'thai_thu_lang'
 *
 * Idempotent: UPSERT theo name. Re-run safe.
 *
 * Usage:
 *   npx tsx scripts/apply-migration-061-cc2-cach-cuc-sat-chinh-tai-loc.ts --dry-run
 *   npx tsx scripts/apply-migration-061-cc2-cach-cuc-sat-chinh-tai-loc.ts             # apply live (user manual)
 *
 * Default behaviour: dry-run khi không có flag --live (an toàn cho retry).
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

const argv = process.argv.slice(2);
const LIVE = argv.some((a) => a === "--live");
const DRY_RUN = !LIVE; // default = dry-run

// ────────────────────────────────────────────────────────────────────────────
// types
// ────────────────────────────────────────────────────────────────────────────
type Category = "sat_chinh_tinh" | "tai_loc";
type PositionType =
  | "same_palace"
  | "adjacent_palaces"
  | "tam_phuong"
  | "dac_palace"
  | "branch_specific";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: string;
  required_stars: string[];
  brightness_conditions: Record<string, string[]> | null;
  position_type: PositionType;
  branch_constraints: { branches?: string[]; palace?: string } | null;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// GROUP A — Sát + chính tinh (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_A: CachCucRecord[] = [
  // 1. Hỏa Tham
  {
    name: "Hỏa Tham",
    vi_label: "Hỏa Tham — Hỏa Tinh đồng cung Tham Lang",
    category: "sat_chinh_tinh",
    subcategory: "phu_quy_dot_bien",
    required_stars: ["Hỏa Tinh", "Tham Lang"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Hỏa Tham là cách Hỏa Tinh đồng cung với Tham Lang. Tham Lang vốn là sao của dục vọng và sức bùng — đứng cùng Hỏa Tinh tạo thành nhiệt độ cao đột ngột, đẩy khí từ trạng thái âm thầm sang phát. Cách này được cổ thư xếp vào nhóm phú quý đột biến — tài hoặc danh đến nhanh, không qua đường tích trữ chậm. Khí chính là khí của ngọn lửa kích hoạt mỏ quặng: Tham Lang giữ tài nguyên, Hỏa Tinh đốt cho lộ ra. Cách phát huy rõ nhất khi Tham Lang đứng tại Mão Dậu Sửu Mùi và có Hỏa Tinh tới đồng cung. Khi cách cục thuận, có quý nhân và Lộc đi cùng, khí phú quý đột biến tròn đầy. Khi đứng đơn độc thiếu trục, nhiệt độ quá cao dễ chuyển thành liều lĩnh, được rồi mất.",
    light_side:
      "Khi đắc thời, Hỏa Tham biểu hiện thành người có khả năng nắm cơ hội đột ngột — nhìn ra điểm bùng và dám nhập cuộc khi người khác còn do dự. Sức làm bốc, hứng khởi cao, thường có những bước nhảy lớn trong sự nghiệp hoặc tài chính. Trong môi trường có cấu trúc đỡ, biến cơ hội ngắn thành kết quả dài, không lãng phí khí phát ra.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục giữ, Hỏa Tham dễ chuyển sang liều lĩnh không kiểm soát. Bùng lên rồi tắt — được lớn rồi thua lớn, không tích lại được. Có thể chuyển sang nóng nảy, ham vui ngắn hạn, theo đuổi kích thích mà bỏ qua nền tảng. Trong quan hệ, dễ cuốn vào những cuộc đốt cháy nhanh nhưng không đọng lại.",
    outcome_summary:
      "Khí phát đột ngột, có lực bùng lớn — cần trục giữ để chuyển bùng thành tích.",
    archetype: "Mỏ quặng gặp lửa — phát đột biến, cần khung giữ.",
  },

  // 2. Linh Tham
  {
    name: "Linh Tham",
    vi_label: "Linh Tham — Linh Tinh đồng cung Tham Lang",
    category: "sat_chinh_tinh",
    subcategory: "tri_tai_bat_ngo",
    required_stars: ["Linh Tinh", "Tham Lang"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Linh Tham là cách Linh Tinh đồng cung Tham Lang. Cùng họ Hỏa với Hỏa Tham nhưng khí Linh Tinh âm trầm hơn — không bùng nổ ra ngoài như Hỏa Tinh, mà ngấm chậm rồi đột ngột thành hình. Cổ thư xếp Linh Tham vào nhóm phú quý đột biến tương tự Hỏa Tham, song khí thiên về trí và mưu — của cải hoặc danh đến qua bước đi tính trước, không qua hành động bốc đồng. Đặc điểm là 'lặng rồi nổi': bên ngoài không thấy chuẩn bị gì, nhưng tích đủ thì hiện ra rõ. Cách phát huy mạnh khi Tham Lang đứng tại Sửu Mùi Thìn Tuất, đi cùng Linh Tinh và có hỗ trợ từ Lộc Tồn hoặc Hóa Lộc trong tam phương.",
    light_side:
      "Khi đắc thời, Linh Tham biểu hiện thành người tính sâu, đi nước cờ dài, đợi đúng thời điểm rồi mới ra tay. Có khả năng nhìn ra cơ hội ẩn mà người khác không thấy, biến lợi thế ngầm thành kết quả thật. Trong tài chính hoặc mưu sự, thường có những bước nhảy bất ngờ nhưng đã được chuẩn bị từ trước trong im lặng.",
    shadow_side:
      "Khi không đắc thời, Linh Tham dễ chuyển sang tính ngầm — toan tính nhiều, ngại minh bạch, dễ sa vào các cuộc chơi xám. Khí âm tích lâu mà không thoát ra có thể thành u uất, hoặc phát ra dưới dạng những quyết định liều lĩnh muộn màng. Trong quan hệ, dễ giữ ý kín, người gần khó đọc được tâm thật, sinh ngờ vực hai chiều.",
    outcome_summary:
      "Khí ngầm tích lâu rồi phát — phú quý qua trí và thời điểm, không qua bốc đồng.",
    archetype: "Lửa âm trong lò kín — chín muồi rồi mới hiện.",
  },

  // 3. Hỏa Linh giáp Tham
  {
    name: "Hỏa Linh giáp Tham",
    vi_label: "Hỏa Linh giáp Tham Lang — kẹp hai bên",
    category: "sat_chinh_tinh",
    subcategory: "phu_quy_dot_bien_giap",
    required_stars: ["Hỏa Tinh", "Linh Tinh", "Tham Lang"],
    brightness_conditions: null,
    position_type: "adjacent_palaces",
    branch_constraints: null,
    description:
      "Hỏa Linh giáp Tham là cách Hỏa Tinh và Linh Tinh đứng tại hai cung kề bên Tham Lang — một bên dương Hỏa, một bên âm Hỏa, kẹp Tham Lang ở giữa. Khác với Hỏa Tham hoặc Linh Tham đồng cung, cách giáp này tạo áp lực hai phía: nhiệt độ tăng dần và đều, không phải một cú bùng đơn lẻ. Cổ thư luận đây cũng là cách phú quý đột biến, song quá trình tích lực dài hơn, kết quả khi tới thì lớn hơn. Khí của Tham Lang được hai luồng Hỏa rèn đều — phù hợp những người có sự nghiệp được kích hoạt qua nhiều giai đoạn áp lực, không qua cú nhảy đơn. Cách này hợp khi Tham Lang đứng tại vị Vượng và có Lộc tham dự.",
    light_side:
      "Khi đắc thời, Hỏa Linh giáp Tham biểu hiện thành người chịu được áp lực nhiều phía mà vẫn tăng trưởng — càng bị đẩy càng phát. Có khả năng tích lũy kinh nghiệm trong môi trường khắc nghiệt rồi bứt phá ở tầm cao hơn người cùng xuất phát. Trong sự nghiệp, thường có những bước nhảy lớn xuất hiện sau những giai đoạn dài bị nén.",
    shadow_side:
      "Khi không đắc thời, Hỏa Linh giáp Tham dễ chuyển sang trạng thái bị đốt cả hai đầu — áp lực quá tải, kiệt sức trước khi tới điểm phát. Có thể chuyển sang nóng nảy mãn tính, ngủ kém, sức khoẻ tổn ngầm. Trong tâm lý, dễ sa vào trạng thái tự đẩy bản thân không nghỉ, đến lúc nhận ra thì đã quá đà. SME-verify: brightness của Hỏa/Linh tại các vị giáp cần đủ để không thành kẹp âm.",
    outcome_summary:
      "Hai luồng Hỏa rèn từ hai phía — phát muộn nhưng lực lớn, đòi sức bền.",
    archetype: "Quặng kẹp hai lò — chín đều rồi mới mở.",
  },

  // 4. Mã đầu đới kiếm
  {
    name: "Mã đầu đới kiếm",
    vi_label: "Mã đầu đới kiếm — Thiên Mã đồng cung Kình Dương",
    category: "sat_chinh_tinh",
    subcategory: "vo_tuong_phieu_bat",
    required_stars: ["Thiên Mã", "Kình Dương"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: { branches: ["Dần", "Thân", "Tỵ", "Hợi"] },
    description:
      "Mã đầu đới kiếm là cách Thiên Mã đồng cung với Kình Dương — đầu ngựa đeo kiếm. Tên cách nói rõ khí chất: di chuyển có vũ khí, hành trình có đối kháng. Cách này phát huy rõ nhất khi đứng tại bốn chi tứ sinh (Dần Thân Tỵ Hợi) — vốn là vị Mã. Cổ thư xếp đây là cách võ tướng phiêu bạt — hợp công việc đòi đi xa, có yếu tố tranh đấu hoặc rủi ro, không hợp ngồi yên một chỗ. Khí Mã đẩy thân ra khỏi quê quán, Kình Dương cho lực sắc bén để cắt đường. Khi cách cục thuận và đứng tại vị Mã, người sinh ra thường có nghiệp xa nhà, có thành tựu trên đường đi. Khi đứng cách cục yếu, khí dễ chuyển sang phiêu bạt không định.",
    light_side:
      "Khi đắc thời, Mã đầu đới kiếm biểu hiện thành người dám đi, dám tranh, có thành tựu nhờ rời khỏi vùng an toàn. Hợp các nghề đòi di chuyển — kinh doanh xuyên vùng, quân sự, ngoại giao, công tác hiện trường. Có khí võ tướng trong người, không né va chạm, biết bảo vệ mình và đoàn của mình trên đường đi. Trong áp lực, càng quyết đoán càng sắc.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Mã đầu đới kiếm dễ chuyển sang phiêu bạt không định — đi nhiều mà không đọng lại, kiếm sắc thành kiếm gây sát chính mình. Có thể chuyển sang dễ va chạm, dễ vướng tranh chấp pháp lý hoặc tai nạn trên đường. Trong quan hệ, dễ rời nhà sớm, ít gắn bó với gốc.",
    outcome_summary:
      "Hành trình có vũ khí — đi xa thành nghiệp, ngồi yên thì khí mất.",
    archetype: "Đầu ngựa đeo kiếm — võ tướng đường xa.",
  },

  // 5. Mã Lưu Đông (Thiên Mã + Đà La)
  {
    name: "Mã Lưu Đông",
    vi_label: "Mã Lưu Đông — Thiên Mã đồng cung Đà La",
    category: "sat_chinh_tinh",
    subcategory: "tri_hoan",
    required_stars: ["Thiên Mã", "Đà La"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Mã Lưu Đông là cách Thiên Mã đồng cung với Đà La. Khí chính là khí của ngựa bị buộc chân — Mã muốn chạy mà Đà La kéo lại, mỗi bước đi đều phải xoay lòng vòng. Cổ thư xếp đây là cách trì hoãn — không phải không có tiến triển, nhưng tiến chậm, đi đường vòng, mất nhiều công sức cho cùng một quãng đường. Cách này thường biểu hiện ở những người có nghiệp phải chờ đợi lâu, có ý định di chuyển hoặc đổi nghề mà bị hoàn cảnh kéo lại nhiều năm. Khi đứng cách cục có Lộc Tồn hoặc Hóa Khoa hỗ trợ, khí trì hoãn chuyển thành kiên nhẫn dài hạn — chậm mà chắc. Khi đứng đơn độc, dễ thành mất khí.",
    light_side:
      "Khi đắc thời, Mã Lưu Đông biểu hiện thành người có sức bền cao, không bỏ cuộc dù đường dài và nhiều khúc cua. Học được giá trị của việc đi chậm, tích từng chút một. Trong nghề, hợp những công việc đòi sức kiên trì hơn tốc độ — nghiên cứu dài hạn, xây dựng cơ sở, các dự án có vòng đời nhiều năm.",
    shadow_side:
      "Khi không đắc thời, Mã Lưu Đông dễ chuyển sang trạng thái mỏi mệt mãn tính — muốn tiến mà không tiến được, sinh bực bội ngầm. Có thể chuyển sang phàn nàn nhiều, đổ lỗi cho hoàn cảnh, hoặc dồn nén thành u uất. Trong quan hệ, dễ kéo dài những liên kết không hợp vì ngại đổi.",
    outcome_summary:
      "Ngựa bị buộc chân — tiến chậm, đi vòng, đòi kiên nhẫn dài.",
    archetype: "Mã trì — chậm mà bền, hoặc kẹt mà mỏi.",
  },

  // 6. Tử Sát Hỏa Linh
  {
    name: "Tử Sát Hỏa Linh",
    vi_label: "Tử Sát Hỏa Linh — Tử Vi + Thất Sát + Hỏa/Linh",
    category: "sat_chinh_tinh",
    subcategory: "uy_quyen_co_doc",
    required_stars: ["Tử Vi", "Thất Sát"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Tử Sát Hỏa Linh là cách Tử Vi đồng cung Thất Sát có thêm Hỏa Tinh hoặc Linh Tinh nhập cuộc. Tử Vi là Đế tinh giữ trục, Thất Sát là tướng tinh sắc bén — hai sao cùng cung tạo thế 'vua đi cùng tướng', khí uy quyền rõ. Khi có Hỏa hoặc Linh tới, nhiệt độ tăng, biến cách quân sự thành cách hành động dứt khoát, phù hợp người ra quyết định lớn dưới áp lực cao. Cổ thư luận là cách của lãnh đạo có quyền sinh sát, không phải vai văn nhã. Khi cách cục có quý nhân và Hóa cát đi cùng, khí trở nên có chừng mực, biết khi nào ra tay khi nào ngừng. Khi thiếu trục giữ, dễ chuyển sang độc đoán, đứng cô độc trên đỉnh.",
    light_side:
      "Khi đắc thời, Tử Sát Hỏa Linh biểu hiện thành người có khí lãnh đạo trong tình huống căng — không hoảng khi áp lực cao, ra quyết định nhanh và dám chịu. Có uy với cấp dưới, làm chủ được không khí trong những cuộc thương lượng khó. Trong sự nghiệp, hợp các vai cao có yếu tố quân sự, an ninh, quản trị khủng hoảng, hoặc khởi nghiệp giai đoạn cắt đứt cũ.",
    shadow_side:
      "Khi không đắc thời, Tử Sát Hỏa Linh dễ chuyển sang độc đoán — quyết một mình, không nghe phản biện, dễ gây tổn thương người gần. Khí Hỏa/Linh thêm vào dễ thành nóng nảy bùng phát, ra quyết định lúc nhiệt cao rồi hối tiếc. Trong quan hệ, có thể đứng đơn độc trên đỉnh — uy mà không có người tin cậy thực sự, sinh cô đơn ngầm.",
    outcome_summary:
      "Vua đi cùng tướng có lửa — khí lãnh đạo lớn, đòi tự kiểm.",
    archetype: "Đế tướng có lửa — uy quyền giữa khói.",
  },

  // 7. Liêm Sát Kình Đà
  {
    name: "Liêm Sát Kình Đà",
    vi_label: "Liêm Sát Kình Đà — Liêm Trinh + Thất Sát + Kình + Đà",
    category: "sat_chinh_tinh",
    subcategory: "hung_cach",
    required_stars: ["Liêm Trinh", "Thất Sát", "Kình Dương", "Đà La"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Liêm Sát Kình Đà là cách Liêm Trinh đồng cung Thất Sát kèm cả Kình Dương và Đà La hội tụ. Liêm Trinh là sao tù với khí tình cảm và kỷ luật xung đột; Thất Sát là tướng sắc; Kình + Đà là hai sát tinh đôi. Bốn yếu tố cùng tụ tạo cấu hình rất nặng — cổ thư xếp vào nhóm hung cách, đặc biệt khi đứng tại vị Hãm. Khí chung là khí của xung đột nhiều mặt: nội tâm dằng co, ngoại cảnh va chạm, đường đi không suôn sẻ. Cách này không tự sinh biến cố — nó là cấu hình của bài học va đập sâu, sức rèn rất nặng. Khi có quý nhân (Tả Hữu, Khôi Việt) hoặc Hóa Khoa giải, khí có thể chuyển từ hung sang khí tướng quân vượt ải. Khi đơn độc, sức rèn có thể vượt giới hạn cá nhân chịu được. SME-verify: cách này cần đọc kèm vị trí đứng (cung Mệnh / Tật / Quan).",
    light_side:
      "Khi có quý nhân và Hóa cát giải, Liêm Sát Kình Đà biểu hiện thành người có sức rèn cao, đã đi qua nhiều ải lớn nên không sợ va chạm. Có khí thép trong người — biết mình đã thắng những trận lớn nên không hoảng trước khó khăn nhỏ. Trong nghề, hợp các vai có rủi ro cao đòi bản lĩnh thật.",
    shadow_side:
      "Khi đứng đơn độc thiếu giải, Liêm Sát Kình Đà có khí của vùng đất nhiều va đập — sức khoẻ dễ tổn ngầm, quan hệ dễ vướng tranh chấp pháp lý, hành trình dễ có biến cố. Trong tâm lý, dễ sa vào trạng thái căng dây cung lâu năm, tích nhiều ức chế. Cần đọc kèm các sao giải để xem mức rèn có vượt sức chịu hay không.",
    outcome_summary:
      "Bốn lực sắc cùng tụ — bài học va đập nặng, đòi quý nhân hoặc Hóa giải.",
    archetype: "Trận địa nhiều mặt — sức rèn cao, đòi giáp đỡ.",
  },

  // 8. Sát Phá Lang Hỏa
  {
    name: "Sát Phá Lang Hỏa",
    vi_label: "Sát Phá Lang Hỏa — Thất Sát/Phá Quân/Tham Lang + Hỏa Tinh",
    category: "sat_chinh_tinh",
    subcategory: "phat_dong",
    required_stars: ["Thất Sát", "Phá Quân", "Tham Lang", "Hỏa Tinh"],
    brightness_conditions: null,
    position_type: "tam_phuong",
    branch_constraints: null,
    description:
      "Sát Phá Lang Hỏa là cách ba sao Thất Sát, Phá Quân, Tham Lang hội chiếu tam phương có thêm Hỏa Tinh nhập cuộc. Thất Sát Phá Quân Tham Lang là vòng tam hợp gốc của khí biến động — phá cũ, dựng mới, dục vọng phát. Khi có Hỏa Tinh tham dự, nhiệt độ tăng, biến cách biến động thành cách phát động — khí chuyển nhanh, sự nghiệp thường có những đoạn lên xuống mạnh, không giữ nguyên trạng lâu. Cổ thư luận đây là cách hợp người làm khởi nghiệp, làm trong môi trường thay đổi liên tục, không hợp công việc cố định kiểu lương cứng. Khi cách cục có Lộc và Hóa Khoa giải, khí phát động chuyển thành sức sáng tạo. Khi thiếu trục giữ, dễ chuyển sang lên xuống thất thường, không tích được.",
    light_side:
      "Khi đắc thời, Sát Phá Lang Hỏa biểu hiện thành người có khí cách mạng — không sợ phá cũ, dám dựng mới, có sức bùng cao trong các giai đoạn chuyển. Hợp khởi nghiệp, sáng tạo, các vai đòi reset hệ thống. Học nhanh từ thất bại, đứng dậy nhanh, không bám quá khứ.",
    shadow_side:
      "Khi không đắc thời, Sát Phá Lang Hỏa dễ chuyển sang biến động không kiểm — phá khi không cần phá, đổi việc đổi nơi liên tục, không tích được uy tín hoặc tài sản. Có thể chuyển sang nóng nảy bùng phát, ra quyết định lớn lúc nhiệt cao. Trong quan hệ, dễ có những giai đoạn cắt đứt mạnh rồi hối tiếc.",
    outcome_summary:
      "Vòng biến động có lửa — phát mạnh, đòi trục giữ để không tản.",
    archetype: "Tam hợp biến — phá cũ dựng mới có lửa.",
  },

  // 9. Vũ Sát Kình
  {
    name: "Vũ Sát Kình",
    vi_label: "Vũ Sát Kình — Vũ Khúc + Thất Sát + Kình Dương",
    category: "sat_chinh_tinh",
    subcategory: "kim_sac",
    required_stars: ["Vũ Khúc", "Thất Sát", "Kình Dương"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Vũ Sát Kình là cách Vũ Khúc đồng cung Thất Sát có thêm Kình Dương. Vũ Khúc Âm Kim, Thất Sát Âm Kim — hai Kim đồng cung tạo khí thép cứng; Kình Dương là Hỏa Kim sát tinh, thêm vào tạo lưỡi sắc. Cổ thư luận đây là cách kim sắc — khí của con dao đã được mài. Hợp các nghề liên quan kim loại, dao kéo, công cụ sắc — phẫu thuật, cơ khí chính xác, võ thuật, công nghiệp nặng. Khí chung là quyết liệt, không quanh co, đi thẳng vào việc. Khi cách cục có Hóa Khoa hoặc Lộc giải, khí Kim chuyển thành kỷ luật và năng suất. Khi đứng đơn độc thiếu giải, dao sắc có thể quay vào trong — sức khoẻ tổn, quan hệ va chạm sâu.",
    light_side:
      "Khi đắc thời, Vũ Sát Kình biểu hiện thành người có khí thép — kỷ luật cao, làm việc gọn, không sợ việc khó hoặc nguy hiểm. Trong nghề đòi chính xác và quyết đoán, đây là cấu hình mạnh: bác sĩ phẫu thuật, kỹ sư cơ khí cao cấp, vận động viên đỉnh. Có khả năng chịu áp lực vật lý và tinh thần rất cao.",
    shadow_side:
      "Khi không đắc thời, Vũ Sát Kình dễ chuyển sang cứng và lạnh quá mức — nguyên tắc thành rào cản, va chạm với người thân vì 'thẳng quá', dễ tổn thương người mà không nhận ra. Có thể chuyển sang sức khoẻ tổn vùng kim loại — xương khớp, dao kéo, va chạm vật lý. Trong tâm lý, dễ tích ức chế lâu năm rồi bùng đột ngột.",
    outcome_summary:
      "Hai Kim mài bằng dao — khí thép, đòi cảm xúc mềm để cân.",
    archetype: "Lưỡi đã mài — sắc bén, dễ tổn nếu thiếu vỏ.",
  },

  // 10. Phá Quân Kình Đà
  {
    name: "Phá Quân Kình Đà",
    vi_label: "Phá Quân Kình Đà — Phá Quân + Kình + Đà",
    category: "sat_chinh_tinh",
    subcategory: "pha_dong",
    required_stars: ["Phá Quân", "Kình Dương", "Đà La"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Phá Quân Kình Đà là cách Phá Quân đồng cung hoặc gặp cả Kình Dương lẫn Đà La. Phá Quân là sao của phá vỡ cấu trúc cũ — khí thiên về thay đổi triệt để; Kình + Đà là hai sát tinh đôi tạo lực va đập. Ba yếu tố cùng tụ tạo cấu hình của những cuộc đại tu lớn — đời thường có những giai đoạn phá toàn bộ rồi dựng lại từ đầu. Cổ thư luận cách này hợp người có nghiệp phải đi qua đổ vỡ rồi tái thiết, không hợp người muốn yên ổn liên tục. Khi cách cục có quý nhân hoặc Hóa Khoa giải, khí phá vỡ chuyển thành sức tái cấu trúc — biến đổ vỡ thành cơ hội mới. Khi thiếu giải, lực phá có thể vượt sức chịu của hoàn cảnh.",
    light_side:
      "Khi có quý nhân và Hóa cát giải, Phá Quân Kình Đà biểu hiện thành người có khả năng tái sinh cao — đi qua đổ vỡ mà vẫn dựng lại được. Không sợ làm lại từ đầu, biết bỏ những gì không còn phù hợp. Trong sự nghiệp, hợp những giai đoạn chuyển đổi lớn — đổi nghề, đổi nơi, đổi cấu trúc.",
    shadow_side:
      "Khi đứng đơn độc thiếu giải, Phá Quân Kình Đà có khí của những giai đoạn đổ vỡ liên tiếp — phá nhiều mà tái thiết chậm, mất đi không gom lại được. Có thể chuyển sang sức khoẻ tổn (đặc biệt vùng đầu, xương), tài chính bị bốc hơi đột ngột, quan hệ thân bị cắt mạnh. Trong tâm lý, dễ sa vào trạng thái cảm thấy đời mình toàn phải làm lại.",
    outcome_summary:
      "Phá có hai lực sát — đại tu liên tục, đòi quý nhân để tái thiết.",
    archetype: "Bão phá nền — đổ vỡ rồi dựng, hoặc đổ vỡ rồi mất.",
  },

  // 11. Tham Lang Đà La
  {
    name: "Tham Lang Đà La",
    vi_label: "Tham Lang Đà La — cách trệ",
    category: "sat_chinh_tinh",
    subcategory: "tre",
    required_stars: ["Tham Lang", "Đà La"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Tham Lang Đà La là cách Tham Lang đồng cung Đà La. Tham Lang vốn là sao của dục vọng và sức bùng — đứng cùng Đà La (sát tinh kéo lùi) tạo khí của dục vọng bị nén lại không thoát ra. Cổ thư luận đây là cách trệ — khí khao khát có nhưng đường đi vòng vèo, hành động bị trì hoãn nhiều năm. Khác với Hỏa Tham phát đột ngột, Tham Lang Đà La nén lâu mà không bùng — dễ thành u uất hoặc tích thành những đam mê ngấm sâu khó dứt. Cách này thường biểu hiện ở những người có nhiều dự định lớn nhưng thực thi mất nhiều thời gian, hoặc có những đam mê khó thừa nhận công khai. Khi cách cục có Hóa Khoa hoặc Lộc giải, khí trệ chuyển thành sự kiên trì lâu dài. Khi thiếu giải, dễ thành nén u.",
    light_side:
      "Khi đắc thời, Tham Lang Đà La biểu hiện thành người có chiều sâu trong những điều mình theo đuổi — không lướt bề mặt, đào sâu nhiều năm vào một nghề hoặc một mối quan tâm. Có sức bền cảm xúc cao trong những đam mê dài. Trong nghệ thuật hoặc nghiên cứu chuyên sâu, đây là cấu hình có thể tích đủ thành tựu sau thời gian dài.",
    shadow_side:
      "Khi không đắc thời, Tham Lang Đà La dễ chuyển sang trạng thái dục vọng nén — muốn mà không hành động, để dòng chảy đó tích thành u uất hoặc bột phát muộn. Có thể chuyển sang vướng vào những thói quen khó dứt, hoặc các quan hệ kéo dài không lành. Trong sự nghiệp, dễ trễ thời điểm — chần chừ đến lúc cơ hội đã qua.",
    outcome_summary:
      "Dục vọng bị buộc chân — tích sâu hoặc nén u, tuỳ giải pháp.",
    archetype: "Khao khát chậm — chín lâu, hoặc kẹt lâu.",
  },

  // 12. Cự Hỏa
  {
    name: "Cự Hỏa",
    vi_label: "Cự Hỏa — Cự Môn đồng cung Hỏa Tinh",
    category: "sat_chinh_tinh",
    subcategory: "khau_thiet",
    required_stars: ["Cự Môn", "Hỏa Tinh"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Cự Hỏa là cách Cự Môn đồng cung Hỏa Tinh. Cự Môn là sao của lời nói, miệng, tranh luận, nghi kỵ — khí thiên về phân biệt và phán xét. Hỏa Tinh thêm vào tạo nhiệt độ, biến lời thành lời sắc bén có lửa. Cổ thư luận đây là cách khẩu thiệt — chuyên đề tranh chấp lời lẽ, kiện cáo, nghi kỵ qua lại. Cũng có mặt khác: hợp các nghề dùng lời mạnh — luật sư, biện luận, phát thanh phản biện, tranh tụng công khai. Khi cách cục có Hóa Lộc hoặc Hóa Khoa giải, khẩu thiệt chuyển thành tài hùng biện. Khi đứng đơn độc thiếu giải, lời sắc dễ thành lời hại — hại người và hại mình. Cách này phát huy rõ tại Tý Ngọ Mão Dậu và đặc biệt mạnh tại Thìn Tuất khi Cự Môn ở vị tối.",
    light_side:
      "Khi đắc thời và có Hóa cát giải, Cự Hỏa biểu hiện thành người có sức diễn đạt sắc bén — nói được điều khó nói, dám đụng vào đề tài kiêng kỵ. Trong nghề biện luận, có lực thuyết phục cao, không sợ phản biện. Có khả năng làm sáng tỏ những vùng mờ mà người khác né tránh.",
    shadow_side:
      "Khi không đắc thời, Cự Hỏa dễ chuyển sang khẩu thiệt — dễ vướng tranh cãi, kiện cáo, hiểu lầm lan rộng. Có thể chuyển sang nói lời gây sát thương mà không nhận ra, sinh nghi kỵ với người gần. Trong tâm lý, dễ sa vào trạng thái nghi ngờ kéo dài, đọc động cơ người khác qua lăng kính đen.",
    outcome_summary:
      "Lời có lửa — sức nói sắc, đòi tự kiểm để không thành sát.",
    archetype: "Cửa lớn có lửa — biện luận, hoặc tranh chấp.",
  },

  // 13. Cự Linh
  {
    name: "Cự Linh",
    vi_label: "Cự Linh — Cự Môn đồng cung Linh Tinh",
    category: "sat_chinh_tinh",
    subcategory: "khau_thiet_am",
    required_stars: ["Cự Môn", "Linh Tinh"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Cự Linh là cách Cự Môn đồng cung Linh Tinh. Cùng họ với Cự Hỏa nhưng khí âm hơn — Linh Tinh là âm Hỏa, ngấm chậm, không bùng ra ngoài như Hỏa Tinh. Cổ thư luận cách này thiên về khẩu thiệt ngầm — không cãi vã ầm ĩ mà tranh chấp âm thầm, hiểu lầm tích lâu, lời nói có sức ngấm dài hơn là gây sát ngay. Khí của Cự Linh thường biểu hiện ở những mâu thuẫn không nói ra, các mối quan hệ tích nghi ngờ qua nhiều năm, hoặc các vụ kiện kéo dài thời gian. Cũng có mặt khác: hợp các nghề điều tra, phân tích chiều sâu, viết bóc tách. Khi có Hóa Khoa hoặc Lộc giải, khí âm chuyển thành chiều sâu phân tích. Khi đứng đơn độc, dễ thành nghi kỵ kéo dài.",
    light_side:
      "Khi đắc thời và có giải, Cự Linh biểu hiện thành người có chiều sâu phân tích cao — nhìn ra động cơ ngầm, đọc giữa dòng, viết được những thứ tinh tế. Trong nghề điều tra, nghiên cứu, phân tích chính sách, đây là cấu hình mạnh. Có khả năng kiên nhẫn lần ra sự thật qua nhiều lớp.",
    shadow_side:
      "Khi không đắc thời, Cự Linh dễ chuyển sang nghi kỵ ngầm — không nói ra mà ngấm trong, đọc động cơ xấu vào hành vi người khác, sinh ngờ vực dài năm. Có thể chuyển sang trạng thái cô lập tâm lý — không tin được ai, ngại chia sẻ thật. Trong quan hệ, dễ duy trì những hiểu lầm không gỡ được vì cả hai bên đều không nói thẳng.",
    outcome_summary:
      "Lời ngấm chậm — sức phân tích sâu, hoặc nghi kỵ kéo dài.",
    archetype: "Cửa lớn có lửa âm — phân tích sâu, hoặc nghi ngầm.",
  },

  // 14. Liêm Trinh Hỏa
  {
    name: "Liêm Trinh Hỏa",
    vi_label: "Liêm Trinh Hỏa — Liêm Trinh đồng cung Hỏa Tinh",
    category: "sat_chinh_tinh",
    subcategory: "do_kep",
    required_stars: ["Liêm Trinh", "Hỏa Tinh"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Liêm Trinh Hỏa là cách Liêm Trinh đồng cung Hỏa Tinh. Liêm Trinh thuộc Âm Hỏa, là sao tù với khí tình cảm và kỷ luật xung đột; Hỏa Tinh là Dương Hỏa, sát tinh có khí bùng nhanh. Hai Hỏa đồng cung tạo khí 'đỏ + đỏ' — nhiệt độ rất cao, dễ bùng nổ. Cổ thư luận cách này hợp người có khí cảm xúc mạnh, dễ bùng dễ tắt; cũng là cấu hình của những giai đoạn dễ có biến cố liên quan đến lửa — sốt cao, viêm, va đập có yếu tố nóng. Khi cách cục có Hóa Khoa hoặc Lộc giải, khí Hỏa kép chuyển thành sức sáng tạo và đam mê công việc. Khi đứng đơn độc thiếu giải, dễ chuyển thành nóng nảy mãn tính hoặc các vấn đề sức khoẻ liên quan nhiệt.",
    light_side:
      "Khi đắc thời và có giải, Liêm Trinh Hỏa biểu hiện thành người có khí đam mê cao — yêu nghề, yêu việc, có sức bùng cao trong các dự án sáng tạo. Trong nghệ thuật, marketing, công việc đòi sức cảm xúc, đây là cấu hình giàu năng lượng. Có khả năng truyền lửa cho người xung quanh.",
    shadow_side:
      "Khi không đắc thời, Liêm Trinh Hỏa dễ chuyển sang nóng nảy bùng phát — dễ giận lớn rồi hối tiếc, các quan hệ tình cảm có nhiều giai đoạn cao trào. Có thể chuyển sang các vấn đề sức khoẻ liên quan nhiệt — sốt cao, viêm, mất ngủ vì khí nóng nội tâm. Trong tâm lý, dễ sa vào trạng thái căng dây cung, không buông được những việc đã qua.",
    outcome_summary:
      "Hai Hỏa cùng tụ — đam mê lớn, đòi giải để không bùng quá.",
    archetype: "Đỏ kép — yêu nồng, hoặc bùng nóng.",
  },

  // 15. Tử Vi gặp Sát Phá Lang
  {
    name: "Tử Vi gặp Sát Phá Lang",
    vi_label: "Tử Vi tam phương hội Thất Sát/Phá Quân/Tham Lang",
    category: "sat_chinh_tinh",
    subcategory: "vuong_giua_bien",
    required_stars: ["Tử Vi", "Thất Sát", "Phá Quân", "Tham Lang"],
    brightness_conditions: null,
    position_type: "tam_phuong",
    branch_constraints: null,
    description:
      "Tử Vi gặp Sát Phá Lang là cách Tử Vi tọa thủ Mệnh và tam phương tứ chính có Thất Sát, Phá Quân, Tham Lang hội chiếu. Tử Vi là Đế tinh giữ trục — vốn ưa cách cục cân bằng. Khi tam phương toàn các sao biến động (Sát Phá Lang vốn là vòng phá cũ dựng mới + dục vọng phát), khí Đế tinh bị đặt giữa môi trường thay đổi liên tục. Cổ thư luận đây là cách 'vua giữa biến' — Đế khí có nhưng phải dẫn dắt qua nhiều giai đoạn khủng hoảng và tái thiết. Hợp người làm lãnh đạo trong môi trường thay đổi nhanh — khởi nghiệp, công ty đang chuyển đổi lớn, các tổ chức trong giai đoạn cải tổ. Khi có quý nhân (Tả Hữu, Khôi Việt) đi cùng, khí vương vẫn giữ được trục giữa biến. Khi đứng đơn độc, Đế khí dễ bị xé bởi các luồng biến động.",
    light_side:
      "Khi có quý nhân và Hóa cát giải, Tử Vi gặp Sát Phá Lang biểu hiện thành người có khí lãnh đạo trong khủng hoảng — không hoảng khi mọi thứ thay đổi, biết giữ trục giữa biến. Hợp các vai cao trong giai đoạn chuyển đổi — CEO khởi nghiệp, lãnh đạo tổ chức đang cải tổ, người dẫn dắt cộng đồng qua giai đoạn thay đổi.",
    shadow_side:
      "Khi đứng đơn độc thiếu quý nhân, Tử Vi gặp Sát Phá Lang có khí của vua mệt — phải tự mình giữ trục trong khi xung quanh liên tục biến, sinh kiệt sức và cảm giác cô đơn trên đỉnh. Có thể chuyển sang trạng thái muốn buông trục mà không có người tin cậy thay thế. Trong sự nghiệp, dễ sa vào những giai đoạn dài bị cuốn theo biến động không kiểm soát được.",
    outcome_summary:
      "Đế khí giữa vòng biến — lãnh đạo qua khủng hoảng, đòi quý nhân.",
    archetype: "Vua trong bão — giữ trục giữa thay đổi.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// GROUP B — Tài lộc (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_B: CachCucRecord[] = [
  // 1. Lộc Mã giao trì
  {
    name: "Lộc Mã giao trì",
    vi_label: "Lộc Mã giao trì — Lộc Tồn + Thiên Mã đồng cung hoặc tam phương",
    category: "tai_loc",
    subcategory: "tai_dong",
    required_stars: ["Lộc Tồn", "Thiên Mã"],
    brightness_conditions: null,
    position_type: "tam_phuong",
    branch_constraints: { branches: ["Dần", "Thân", "Tỵ", "Hợi"] },
    description:
      "Lộc Mã giao trì là cách Lộc Tồn và Thiên Mã đồng cung hoặc gặp nhau trong tam phương tứ chính. Lộc Tồn là sao của tài tích trữ, Thiên Mã là sao của di chuyển — hai sao gặp nhau tạo khí 'tài đi cùng chân ngựa'. Cổ thư luận đây là cách tài động — của cải đến qua di chuyển, không qua ngồi yên một chỗ. Hợp các nghề có yếu tố di chuyển hoặc giao thương — kinh doanh xuyên vùng, xuất nhập khẩu, vận tải, du lịch, các vai phải đi nhiều. Đặc biệt mạnh khi Thiên Mã đứng tại tứ sinh (Dần Thân Tỵ Hợi). Khi cách cục có thêm Hóa Lộc hoặc Hóa Khoa hỗ trợ, khí tài lưu thông rõ. Khi đứng đơn độc, vẫn là cấu hình tài tốt nhưng cần chủ động vận động.",
    light_side:
      "Khi đắc thời, Lộc Mã giao trì biểu hiện thành người có duyên tài qua di chuyển — đi đến đâu mở được đến đó. Có khả năng nhận ra cơ hội ở những vùng đất mới, biến giao thương thành nguồn thu ổn định. Hợp người làm xuyên vùng, có quan hệ rộng. Trong tài chính, biết khi nào nên dịch chuyển vốn, không bám một chỗ quá lâu khi cơ hội đã chuyển.",
    shadow_side:
      "Khi không đắc thời, Lộc Mã giao trì dễ chuyển sang trạng thái phải đi suốt mới có tài — dừng lại là khí tài chững. Có thể chuyển sang mỏi mệt vì đường dài, gia đình ít gặp, sức khoẻ tổn vì nhịp di chuyển không nghỉ. Trong tâm lý, dễ sa vào cảm giác không có chỗ đứng cố định, mỗi khi muốn an định lại thấy thiếu hụt.",
    outcome_summary:
      "Tài đi cùng chân ngựa — của cải qua di chuyển và giao thương.",
    archetype: "Lộc trên lưng ngựa — đi mới có, dừng thì cạn.",
  },

  // 2. Song Lộc
  {
    name: "Song Lộc",
    vi_label: "Song Lộc — Lộc Tồn đồng cung Hóa Lộc",
    category: "tai_loc",
    subcategory: "loc_kep",
    required_stars: ["Lộc Tồn", "Hóa Lộc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Song Lộc là cách Lộc Tồn đồng cung với Hóa Lộc. Hai sao Lộc cùng tụ — một là Lộc cố định gắn với thiên can năm sinh, một là Lộc động đến từ Tứ Hóa. Cổ thư luận đây là cách lộc kép — khí tài tụ rõ ràng, có cả nguồn tích trữ chậm lẫn dòng tài đến qua hành động hoặc cơ hội mới. Hợp các vai có nhiều nguồn thu — kinh doanh có cả vốn cố định lẫn dự án mới, người làm nghề chuyên môn cao có cả lương cứng lẫn dự án ngoài. Khi đứng tại các cung tài (Tài Bạch, Điền Trạch, Quan Lộc), khí lộc kép phát huy rõ nhất. Khi đứng đơn độc thiếu chính tinh giữ trục, hai dòng lộc dễ thành dồi dào nhưng không tích đọng.",
    light_side:
      "Khi đắc thời, Song Lộc biểu hiện thành người có nhiều nguồn thu cùng lúc và biết quản lý chúng — không phụ thuộc một dòng. Có khí tài tự nhiên, không cần ép. Trong sự nghiệp, hợp người có nhiều dự án song song, biết phân bố rủi ro. Có khả năng tích lũy thực sự, không chỉ kiếm nhiều mà còn giữ được.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Song Lộc dễ chuyển sang trạng thái có nhiều nhưng không gọn — thu vào nhiều mà không kiểm soát được dòng ra, sinh tiêu pha tản. Có thể chuyển sang dựa vào lộc đến tự nhiên, lười rèn kỹ năng cốt lõi. Trong tâm lý, dễ sa vào ảo giác an toàn tài chính mà bỏ qua các rủi ro dài hạn.",
    outcome_summary:
      "Hai dòng lộc cùng tụ — tài dồi dào, đòi quản lý để không tản.",
    archetype: "Lộc kép — nguồn nhiều, đòi kỷ luật giữ.",
  },

  // 3. Tam hóa liên châu
  {
    name: "Tam hóa liên châu",
    vi_label: "Tam hóa liên châu — Hóa Lộc + Hóa Quyền + Hóa Khoa hội tam phương",
    category: "tai_loc",
    subcategory: "tam_hoa_cat",
    required_stars: ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa"],
    brightness_conditions: null,
    position_type: "tam_phuong",
    branch_constraints: null,
    description:
      "Tam hóa liên châu là cách ba Hóa cát (Lộc, Quyền, Khoa) hội tụ trong tam phương tứ chính của Mệnh — ba ngọc châu nối nhau. Tứ Hóa là khí lưu chuyển đến từ thiên can; ba Hóa cát cùng hội là cấu hình hiếm và rất thuận. Cổ thư luận đây là cách phú quý song toàn — có tài (Lộc), có quyền (Quyền), có danh (Khoa), khí ba mặt cùng nâng. Người sinh có cấu hình này thường được thuận chiều trong sự nghiệp, có khả năng đạt cả tài lẫn vị. Khi tam hóa nhập đúng các cung trọng yếu (Mệnh, Tài Bạch, Quan Lộc), khí tròn đầy nhất. Cách này không tự sinh kết quả — nó là cấu hình thuận khí, đòi người có sức rèn để dùng cho đúng. Khi đứng cách cục có sát tinh xen vào, ba lộc vẫn còn nhưng cường độ giảm.",
    light_side:
      "Khi đắc thời, Tam hóa liên châu biểu hiện thành người có khí thuận tự nhiên — việc làm thường có quý nhân hỗ trợ, danh và tài cùng đến. Có khả năng phát triển toàn diện, không chỉ giỏi một mặt. Trong sự nghiệp, hợp các vai cao đòi cả tài năng chuyên môn lẫn quan hệ rộng. Có sức tỏa tự nhiên, người khác tin và muốn hợp tác.",
    shadow_side:
      "Khi không đắc thời hoặc thiếu rèn cá nhân, Tam hóa liên châu dễ chuyển sang trạng thái thuận quá hóa lười — quen được nâng đỡ, không tích sức rèn cho chính mình. Khi gặp giai đoạn không có Hóa cát hỗ trợ, dễ thấy bản thân thiếu lực thật. Có thể chuyển sang dựa quan hệ thay vì năng lực, sinh phụ thuộc.",
    outcome_summary:
      "Ba ngọc châu nối nhau — tài quyền danh tụ, đòi sức rèn để dùng đúng.",
    archetype: "Liên châu — ba dòng cát thuận tay, hoặc lười nâng đỡ.",
  },

  // 4. Quyền Lộc giáp Mệnh
  {
    name: "Quyền Lộc giáp Mệnh",
    vi_label: "Quyền Lộc giáp Mệnh — Hóa Quyền + Hóa Lộc giáp hai bên Mệnh",
    category: "tai_loc",
    subcategory: "giap_cat",
    required_stars: ["Hóa Quyền", "Hóa Lộc"],
    brightness_conditions: null,
    position_type: "adjacent_palaces",
    branch_constraints: { palace: "Mệnh" },
    description:
      "Quyền Lộc giáp Mệnh là cách Hóa Quyền và Hóa Lộc đứng tại hai cung kề bên Mệnh — Phụ Mẫu và Huynh Đệ giáp Mệnh, hoặc Mệnh đặt giữa hai luồng Hóa cát. Khí của cách giáp này không chiếu thẳng vào Mệnh mà tạo môi trường hai bên thuận: một phía có quyền chống lưng, một phía có lộc đỡ. Cổ thư luận đây là cách có quý nhân ngầm — không hiện rõ trong Mệnh mà đến qua người thân, môi trường gốc, hoặc đối tác lâu năm. Hợp người có sự nghiệp được nâng qua quan hệ gia đình hoặc đồng môn, không qua nỗ lực đơn độc. Khi đứng cách cục có thêm Tả Hữu hoặc Khôi Việt hội chiếu, khí giáp tròn đầy.",
    light_side:
      "Khi đắc thời, Quyền Lộc giáp Mệnh biểu hiện thành người có duyên với người trợ — gia đình hỗ trợ giai đoạn đầu, đồng nghiệp tin cậy giai đoạn giữa, đối tác lâu năm giai đoạn sau. Không phải tự mình làm tất cả, biết nhận sự giúp đỡ và đáp lại. Trong sự nghiệp, các bước nhảy lớn thường có người đứng đằng sau hỗ trợ.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục cá nhân, Quyền Lộc giáp Mệnh dễ chuyển sang trạng thái phụ thuộc — quen được nâng đến mức không phát triển sức tự đứng. Khi giáp khí tạm rút (giai đoạn không có Hóa cát), dễ thấy bản thân không có lực thật. Có thể chuyển sang dựa vai vế gia đình hoặc quan hệ, sinh cảm giác mình không xứng đáng nếu mất nâng đỡ.",
    outcome_summary:
      "Hai luồng cát kẹp Mệnh — quý nhân ngầm hai bên, đòi sức tự đứng.",
    archetype: "Mệnh giữa hai dòng — đỡ ngầm, đòi sức gốc.",
  },

  // 5. Khoa Quyền Lộc tại Mệnh
  {
    name: "Khoa Quyền Lộc tại Mệnh",
    vi_label: "Khoa Quyền Lộc tại Mệnh — 3 Hóa cát tọa Mệnh",
    category: "tai_loc",
    subcategory: "tam_hoa_toa_menh",
    required_stars: ["Hóa Khoa", "Hóa Quyền", "Hóa Lộc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: { palace: "Mệnh" },
    description:
      "Khoa Quyền Lộc tại Mệnh là cách ba Hóa cát (Khoa, Quyền, Lộc) đều có sao mang Hóa đứng tại Mệnh — không phải ba Hóa cùng một sao mà ba sao mang ba Hóa khác nhau cùng tọa Mệnh. Cấu hình rất hiếm, đòi Mệnh phải có nhiều chính tinh hoặc kèm phụ tinh tương ứng. Cổ thư luận đây là cách Mệnh có khí cát ba mặt — danh, quyền, tài cùng đứng ngay trục bản thể, không cần đợi tam phương. Người sinh có cấu hình này thường có khí tỏa rõ từ sớm, được nhận diện sớm trong nghề hoặc cộng đồng. Cách phát huy rõ khi đi kèm chính tinh đắc thời và không có sát tinh nặng đồng cung. SME-verify: cấu hình thực tế cần đọc kèm chính tinh nào mang Hóa, để xác định chiều ưu thế.",
    light_side:
      "Khi đắc thời, Khoa Quyền Lộc tại Mệnh biểu hiện thành người có khí tỏa toàn diện — danh tiếng, quyền lực thực thi, tài chính cùng phát triển. Hợp các vai cao đòi cả ba mặt — lãnh đạo có chuyên môn, học giả có ảnh hưởng, doanh nhân có danh trong giới. Có khả năng được công nhận sớm và dài hạn.",
    shadow_side:
      "Khi không đắc thời hoặc thiếu rèn cá nhân, Khoa Quyền Lộc tại Mệnh dễ chuyển sang khí kiêu ngầm — quen được công nhận đến mức không chịu được phản hồi tiêu cực. Có thể chuyển sang lười sâu — danh có sẵn, lộc đến đều, không buộc phải đào sâu chuyên môn. Trong tâm lý, dễ sa vào trạng thái cần khán đài liên tục để giữ cảm giác có giá trị.",
    outcome_summary:
      "Ba Hóa cát tọa Mệnh — danh quyền tài tụ ngay trục, đòi rèn để giữ.",
    archetype: "Mệnh ba cát — toàn diện, đòi khiêm.",
  },

  // 6. Lộc tồn thủ Mệnh
  {
    name: "Lộc tồn thủ Mệnh",
    vi_label: "Lộc Tồn tọa thủ Mệnh",
    category: "tai_loc",
    subcategory: "loc_thu_menh",
    required_stars: ["Lộc Tồn"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: { palace: "Mệnh" },
    description:
      "Lộc tồn thủ Mệnh là cách Lộc Tồn đứng ngay tại Mệnh. Lộc Tồn là sao của tài tích trữ, gắn với thiên can năm sinh, đứng tại các vị cố định theo can. Khi tọa Mệnh, khí tài đi vào trực tiếp trục bản thể — có sự tích lũy âm thầm, không phô trương. Cổ thư luận đây là cách phú — của cải đến qua tích trữ, làm việc chăm chỉ, có nề nếp tài chính. Khác với Hóa Lộc (đến qua hành động, dự án mới), Lộc Tồn là dòng tài đều đặn, ít biến động. Hợp người làm nghề chuyên môn cao có lương ổn, người đầu tư dài hạn, hoặc người có sản nghiệp gia đình. Khi đứng cách cục đi cùng Tả Hữu hoặc Hóa Lộc, khí tài tăng cường. Khi bị Kình Đà giáp hoặc xung, khí tài bị đe dọa — phải bảo vệ kỹ.",
    light_side:
      "Khi đắc thời, Lộc tồn thủ Mệnh biểu hiện thành người có nề nếp tài chính tự nhiên — biết tích trữ, không tiêu pha hoang phí, có khả năng giữ tài qua nhiều giai đoạn. Trong nghề, có sức bền, không nhảy việc nhiều. Có khí tin cậy về tài chính — người khác giao tiền không sợ mất, hợp các vai quản lý ngân sách hoặc tài sản người khác.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Lộc tồn thủ Mệnh dễ chuyển sang ki bo — giữ tài quá chặt, không dám đầu tư hay chia sẻ, sinh cô đơn vì không cho. Có thể chuyển sang lo lắng tài chính mãn tính, đếm từng đồng đến mức không tận hưởng. Trong quan hệ, dễ tính toán quá rõ làm người gần ngại.",
    outcome_summary:
      "Lộc đứng ngay trục — tích trữ tự nhiên, đòi rộng để không cô.",
    archetype: "Lộc tại tâm — tích chặt, hoặc giữ chặt.",
  },

  // 7. Hóa Lộc thủ Mệnh
  {
    name: "Hóa Lộc thủ Mệnh",
    vi_label: "Hóa Lộc tọa thủ Mệnh",
    category: "tai_loc",
    subcategory: "hoa_loc_thu_menh",
    required_stars: ["Hóa Lộc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: { palace: "Mệnh" },
    description:
      "Hóa Lộc thủ Mệnh là cách Hóa Lộc (một trong Tứ Hóa) đứng tại Mệnh — sao chính tinh hoặc phụ tinh tại Mệnh được hóa thành Lộc theo thiên can năm sinh. Khác với Lộc Tồn là dòng tài tích trữ cố định, Hóa Lộc là dòng tài động — đến qua hành động, cơ hội mới, ý tưởng được kích hoạt. Cổ thư luận đây là cách có duyên với cơ hội — sinh ra đã có khí tài đi cùng các bước đi, không phải đợi nhiều. Hợp người sáng tạo, người đi đầu trong nghề, doanh nhân có ý tưởng. Cách phát huy mạnh nhất khi sao mang Hóa Lộc đắc thời — ví dụ Vũ Khúc Hóa Lộc tại vị Miếu, Tham Lang Hóa Lộc tại Mão Dậu, Thái Âm Hóa Lộc tại Hợi. Khi sao mang Hóa Lộc ở vị tối, khí tài có nhưng vận dụng khó hơn.",
    light_side:
      "Khi đắc thời, Hóa Lộc thủ Mệnh biểu hiện thành người có duyên với cơ hội — đi đến đâu mở được đến đó, có khả năng nhìn ra chỗ kiếm tiền mà người khác không thấy. Trong sự nghiệp, các bước nhảy thường đi kèm nguồn tài mới. Có khí thuận trong các quyết định liên quan tài chính — chọn dự án, chọn đối tác, chọn thời điểm.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Hóa Lộc thủ Mệnh dễ chuyển sang trạng thái có nhiều cơ hội nhưng không tích — đến rồi đi, không đọng lại. Có thể chuyển sang chạy theo các cơ hội mới mà bỏ dở những gì đang có. Trong tâm lý, dễ sa vào cảm giác bồn chồn — cần liên tục có gì mới để cảm thấy an, không chịu được giai đoạn yên.",
    outcome_summary:
      "Hóa Lộc tại trục — duyên cơ hội, đòi tích để không tản.",
    archetype: "Lộc động tại tâm — bước nào cũng có, đòi giữ.",
  },

  // 8. Tả Hữu giáp Lộc
  {
    name: "Tả Hữu giáp Lộc",
    vi_label: "Tả Hữu giáp Lộc — Tả Phù + Hữu Bật giáp Lộc Tồn",
    category: "tai_loc",
    subcategory: "quy_nhan_giap_loc",
    required_stars: ["Tả Phù", "Hữu Bật", "Lộc Tồn"],
    brightness_conditions: null,
    position_type: "adjacent_palaces",
    branch_constraints: null,
    description:
      "Tả Hữu giáp Lộc là cách Tả Phù và Hữu Bật đứng tại hai cung kề bên cung có Lộc Tồn — quý nhân kẹp lộc. Tả Phù Hữu Bật là cặp phụ tinh đại diện cho người trợ; khi đứng giáp cung Lộc Tồn, tạo cấu hình 'tài có người đỡ hai bên'. Cổ thư luận đây là cách rất tốt — của cải không chỉ đến qua nỗ lực cá nhân mà còn được người khác hỗ trợ tích lũy hoặc bảo vệ. Hợp người làm trong tổ chức có hệ thống tốt, doanh nhân có đối tác tin cậy lâu năm, hoặc người có gia đình hỗ trợ tài chính. Cách phát huy rõ khi cung có Lộc Tồn là Tài Bạch hoặc Điền Trạch. Khi đứng tại Mệnh, khí tài kèm khí có người — sự nghiệp được nâng đa chiều.",
    light_side:
      "Khi đắc thời, Tả Hữu giáp Lộc biểu hiện thành người có duyên với cộng tác — không phải làm tài một mình, có người chia sẻ và bảo vệ tài sản chung. Trong sự nghiệp, các giai đoạn quan trọng đều có người đồng hành tin cậy. Có khả năng xây dựng đội ngũ tốt, biết phân bổ trách nhiệm, không ôm hết.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục cá nhân, Tả Hữu giáp Lộc dễ chuyển sang trạng thái phụ thuộc đối tác — không tự đứng được khi đối tác rời. Có thể chuyển sang dựa vào người trợ đến mức không phát triển sức tự lập. Trong tâm lý, dễ sa vào lo lắng khi quan hệ cộng tác thay đổi.",
    outcome_summary:
      "Quý nhân kẹp lộc — tài có người đỡ, đòi sức tự đứng.",
    archetype: "Lộc giữa hai cánh — đa đỡ, đòi gốc.",
  },

  // 9. Vũ Khúc Lộc
  {
    name: "Vũ Khúc Lộc",
    vi_label: "Vũ Khúc Lộc — Vũ Khúc + Hóa Lộc / Lộc Tồn",
    category: "tai_loc",
    subcategory: "chinh_tai_tinh_loc",
    required_stars: ["Vũ Khúc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Vũ Khúc Lộc là cách Vũ Khúc đồng cung với Hóa Lộc hoặc Lộc Tồn. Vũ Khúc thuộc Âm Kim, là sao chính tài tinh trong Tử Vi Đẩu Số — gắn với hành động cụ thể và quản lý tài chính kỷ luật. Khi đi cùng Lộc, khí tài và khí Kim cộng hưởng — của cải đến qua công việc cụ thể, làm có nguyên tắc, tích lũy bằng kỷ luật. Cổ thư luận đây là một trong những cách tài chính mạnh nhất trong Tử Vi — không phải tài đột biến, mà tài bền — kiếm được và giữ được. Hợp các nghề liên quan tài chính, đầu tư, kinh doanh có nguyên tắc, kỹ thuật cao. Cách phát huy rõ khi Vũ Khúc đắc thời (Sửu Mùi Thìn Tuất). Khi đi cùng Hóa Lộc, khí năng động hơn — tài qua dự án mới; khi đi cùng Lộc Tồn, khí tích trữ rõ — tài qua nề nếp.",
    light_side:
      "Khi đắc thời, Vũ Khúc Lộc biểu hiện thành người có khả năng tài chính rất mạnh — kiếm tiền qua kỷ luật và chuyên môn, không qua may rủi. Trong nghề tài chính hoặc kinh doanh kỹ thuật cao, đây là cấu hình hàng đầu. Có khí tin cậy về tiền — biết khi nào đầu tư, khi nào giữ, khi nào dừng. Sản nghiệp tích lũy bền qua nhiều năm.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Vũ Khúc Lộc dễ chuyển sang khí Kim quá cứng — kỷ luật tài chính trở thành ám ảnh, đếm từng đồng, không dám tiêu cho người thân. Có thể chuyển sang lạnh nhạt cảm xúc vì coi trọng tiền hơn quan hệ. Trong tâm lý, dễ sa vào trạng thái nếu mất tiền là mất giá trị bản thân.",
    outcome_summary:
      "Tài tinh đi cùng lộc — của cải bền, đòi mềm để không lạnh.",
    archetype: "Kiếm vàng có lộc — tài bền, đòi tâm rộng.",
  },

  // 10. Thái Âm Lộc
  {
    name: "Thái Âm Lộc",
    vi_label: "Thái Âm Lộc — Thái Âm + Hóa Lộc",
    category: "tai_loc",
    subcategory: "am_tai",
    required_stars: ["Thái Âm", "Hóa Lộc"],
    brightness_conditions: { "Thái Âm": ["Miếu", "Vượng", "Đắc"] },
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Thái Âm Lộc là cách Thái Âm đồng cung với Hóa Lộc. Thái Âm là sao mặt trăng, thuộc Thủy, gắn với khí âm tài — của cải tích lũy chậm qua tài sản, đất đai, đầu tư dài hạn. Khi đi cùng Hóa Lộc, khí âm tài được kích hoạt — không phải kiếm nhanh mà kiếm sâu. Cổ thư luận đây là cấu hình thuận cho đầu tư bất động sản, sản nghiệp gia đình, tài sản truyền thống. Cách phát huy rõ nhất khi Thái Âm đắc thời tại Hợi Tý Sửu (vị sáng nhất theo Việt phái). Khi Thái Âm ở vị tối (Mão Thìn Tỵ Ngọ), Hóa Lộc vẫn có nhưng cường độ giảm — của cải có nhưng đến chậm hoặc bị hao ngầm. SME-verify: cách đọc kèm vị trí Thái Âm rất quan trọng — Hợi rất sáng khác Mão Hãm rõ rệt.",
    light_side:
      "Khi Thái Âm đắc thời và đi cùng Hóa Lộc, biểu hiện thành người có duyên với tài sản dài hạn — đất đai, bất động sản, sản phẩm đầu tư có tích lũy nhiều năm. Có sức kiên nhẫn cao trong tài chính — biết đợi đúng thời điểm. Trong gia đình, thường có sản nghiệp truyền thống hoặc duyên với tài sản từ phía mẹ.",
    shadow_side:
      "Khi Thái Âm ở vị tối hoặc bị sát tinh xung, Thái Âm Lộc dễ chuyển sang trạng thái tài có nhưng không thấy — của cải tồn ở dạng tài sản khó thanh khoản, hoặc bị hao ngầm qua nhiều năm. Có thể chuyển sang lo lắng âm thầm về tài chính dù bên ngoài đủ. Trong tâm lý, dễ tích u uất liên quan đến mẹ hoặc người phụ nữ trong gia đình về tiền bạc.",
    outcome_summary:
      "Mặt trăng có lộc — âm tài tích sâu, đòi đắc thời để hiện.",
    archetype: "Trăng có lộc — của tích đêm dài.",
  },

  // 11. Thiên Phủ Lộc
  {
    name: "Thiên Phủ Lộc",
    vi_label: "Thiên Phủ Lộc — Thiên Phủ + Lộc Tồn",
    category: "tai_loc",
    subcategory: "kho_co_loc",
    required_stars: ["Thiên Phủ", "Lộc Tồn"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Thiên Phủ Lộc là cách Thiên Phủ đồng cung với Lộc Tồn. Thiên Phủ là sao kho — chủ về tích trữ, dung chứa, sản nghiệp. Khi đi cùng Lộc Tồn, khí kho được mở khóa — của cải vào kho và ở lại trong kho. Cổ thư luận đây là cách rất tốt cho tài chính dài hạn — không phải kiếm bùng mà tích đầy. Hợp người làm chủ doanh nghiệp gia đình, người quản lý tài sản, người có sản nghiệp được giao quản. Khí của Thiên Phủ là khí của người giữ kho — biết phân bổ, biết bảo vệ, không hoang phí. Khi đi cùng Lộc Tồn, khả năng tích lũy được nhân lên. Cách phát huy mạnh nhất khi Thiên Phủ đắc thời (Tý Sửu Dần Mão Thìn). Khi đi cùng Tả Hữu hoặc Hóa Khoa, khí kho càng kín và dày.",
    light_side:
      "Khi đắc thời, Thiên Phủ Lộc biểu hiện thành người có khả năng tích lũy cao — kiếm được giữ được, không tiêu hoang. Có khí tin cậy về tài chính — hợp các vai quản lý tài sản người khác (kế toán trưởng, giám đốc tài chính, người quản trị quỹ). Trong gia đình, thường là người giữ trục tài chính, biết phân bổ cho mọi thành viên.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Thiên Phủ Lộc dễ chuyển sang giữ quá chặt — kho đầy mà không dám mở, không dám đầu tư, không dám cho. Có thể chuyển sang lo lắng tài chính dù dư dả, đếm tài sản liên tục. Trong tâm lý, dễ tích cảm giác sợ mất, dù thực tế tài chính rất ổn.",
    outcome_summary:
      "Kho có lộc — tích đầy, đòi rộng để mở.",
    archetype: "Phủ có lộc — kho đầy, đòi can đảm chia.",
  },

  // 12. Tham Lang Lộc
  {
    name: "Tham Lang Lộc",
    vi_label: "Tham Lang Lộc — Tham Lang + Hóa Lộc",
    category: "tai_loc",
    subcategory: "phu_quy_dong",
    required_stars: ["Tham Lang", "Hóa Lộc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Tham Lang Lộc là cách Tham Lang đồng cung Hóa Lộc. Tham Lang là sao của dục vọng, sức bùng, đam mê — đi cùng Hóa Lộc thì các đam mê được biến thành nguồn thu, dục vọng được kích hoạt thành hành động cụ thể. Cổ thư luận đây là cách phú quý nhưng khí động — của cải đến qua đam mê, không qua nghề ổn định. Hợp người làm sáng tạo, kinh doanh có yếu tố cảm xúc cao, các vai marketing, giải trí, dịch vụ cao cấp. Khác với Vũ Khúc Lộc (tài qua kỷ luật), Tham Lang Lộc là tài qua sự hứng khởi và khả năng nắm cơ hội. Cách phát huy mạnh khi Tham Lang đắc thời (Sửu Mùi Thìn Tuất là Miếu) và đi cùng Hỏa hoặc Linh để kích hoạt cách Hỏa Tham/Linh Tham + Lộc — phú quý đột biến.",
    light_side:
      "Khi đắc thời, Tham Lang Lộc biểu hiện thành người có khả năng kiếm tiền qua đam mê — yêu nghề mà nghề trả lại tốt. Có khí hứng khởi cao trong công việc, không cần ép mình. Hợp các vai sáng tạo, kết nối, dịch vụ — nơi cảm xúc và kỹ năng cùng phát huy. Có duyên với những cơ hội bất ngờ, biết nắm đúng thời điểm.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục giữ, Tham Lang Lộc dễ chuyển sang trạng thái kiếm nhanh tiêu nhanh — của cải đến qua đam mê thì cũng đi theo đam mê, không tích lại. Có thể chuyển sang chạy theo cảm xúc trong quyết định tài chính. Trong quan hệ, dễ vướng vào các cuộc tiêu pha lớn vì người khác hoặc vì sự hứng khởi tạm thời.",
    outcome_summary:
      "Đam mê có lộc — phú quý động, đòi trục giữ để tích.",
    archetype: "Tham có lộc — đam mê thành tài, hoặc đam mê tản tài.",
  },

  // 13. Lộc tại Tài Bạch
  {
    name: "Lộc tại Tài Bạch",
    vi_label: "Hóa Lộc đứng tại cung Tài Bạch",
    category: "tai_loc",
    subcategory: "loc_tai_tai_bach",
    required_stars: ["Hóa Lộc"],
    brightness_conditions: null,
    position_type: "dac_palace",
    branch_constraints: { palace: "Tài Bạch" },
    description:
      "Lộc tại Tài Bạch là cách Hóa Lộc đứng tại cung Tài Bạch — cung chuyên đề tài chính cá nhân. Khí Lộc đặt đúng vào nhà tài, là cấu hình rất thuận cho dòng tiền cá nhân. Cổ thư luận đây là cách tài thuận — kiếm được, dùng được, có khả năng quản lý dòng tiền. Hợp người làm các nghề thu trực tiếp — kinh doanh, dịch vụ chuyên môn cao, freelance, tự làm chủ. Khác với Lộc tại Điền Trạch (tài tích vào tài sản dài hạn), Lộc tại Tài Bạch là tài lưu thông — đến đi đều, không bị nén lại. Cách phát huy rõ khi sao mang Hóa Lộc tại Tài Bạch đắc thời. Khi cung Tài Bạch đi cùng Lộc Tồn, khí tài kép — vừa lưu thông vừa tích trữ.",
    light_side:
      "Khi đắc thời, Lộc tại Tài Bạch biểu hiện thành người có dòng tiền cá nhân thuận — không phải lo lắng cho từng tháng, có khả năng quản lý chi tiêu cân đối. Trong nghề, thuận cho người tự làm chủ hoặc có thu nhập trực tiếp từ kỹ năng. Có khả năng đầu tư khôn ngoan vào những kênh phù tính cá nhân.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Lộc tại Tài Bạch dễ chuyển sang trạng thái tiền vào tiền ra nhanh — không tích được dù kiếm được nhiều. Có thể chuyển sang phụ thuộc vào nguồn thu liên tục, sợ giai đoạn không có dòng vào. Trong tâm lý, dễ sa vào trạng thái coi tài chính cá nhân là thước đo giá trị bản thân.",
    outcome_summary:
      "Lộc tại nhà tiền — dòng tiền thuận, đòi tích để bền.",
    archetype: "Lộc tại Tài — tiền vào đều, đòi giữ.",
  },

  // 14. Lộc tại Điền Trạch
  {
    name: "Lộc tại Điền Trạch",
    vi_label: "Hóa Lộc đứng tại cung Điền Trạch",
    category: "tai_loc",
    subcategory: "loc_tai_dien_trach",
    required_stars: ["Hóa Lộc"],
    brightness_conditions: null,
    position_type: "dac_palace",
    branch_constraints: { palace: "Điền Trạch" },
    description:
      "Lộc tại Điền Trạch là cách Hóa Lộc đứng tại cung Điền Trạch — cung chuyên đề tài sản, nhà cửa, đất đai, sản nghiệp dài hạn. Khí Lộc đặt vào nhà tài sản tạo cấu hình tích lũy bền — của cải chuyển thành tài sản thực, không lưu thông trên mặt. Cổ thư luận đây là cách phú gia — của cải tích vào đất, vào nhà, vào sản nghiệp truyền thống. Hợp người đầu tư bất động sản, người có sản nghiệp gia đình, người làm nông nghiệp hoặc lâm nghiệp quy mô lớn. Khác với Lộc tại Tài Bạch (dòng tiền lưu thông), Lộc tại Điền Trạch là tài tích đọng — đến rồi ở lại lâu năm. Cách phát huy mạnh nhất khi sao mang Hóa Lộc tại Điền Trạch đắc thời và đi cùng Thiên Phủ hoặc Lộc Tồn.",
    light_side:
      "Khi đắc thời, Lộc tại Điền Trạch biểu hiện thành người có duyên với tài sản dài hạn — đất đai, nhà cửa, sản nghiệp đầu tư nhiều năm. Có sức kiên nhẫn tài chính cao — biết đợi giá lên, biết giữ tài sản qua các giai đoạn biến động. Trong gia đình, thường là người tích sản nghiệp cho thế hệ sau.",
    shadow_side:
      "Khi không đắc thời hoặc bị sát tinh xung, Lộc tại Điền Trạch dễ chuyển sang trạng thái tài bị khóa trong tài sản — đầy đất đai mà thiếu tiền mặt, dòng tiền cá nhân khó. Có thể chuyển sang ám ảnh sở hữu — tích tài sản đến mức không tận hưởng. Trong tâm lý, dễ tích cảm giác giá trị bản thân nằm trong sản nghiệp, sợ mất là sợ mất bản thân.",
    outcome_summary:
      "Lộc tại nhà đất — tích bền, đòi mở để không khóa.",
    archetype: "Lộc tại Điền — của tích vào đất, đòi cân thanh khoản.",
  },

  // 15. Hóa Lộc gặp Triệt
  {
    name: "Hóa Lộc gặp Triệt",
    vi_label: "Hóa Lộc gặp Triệt — phản cách",
    category: "tai_loc",
    subcategory: "phan_cach",
    required_stars: ["Hóa Lộc"],
    brightness_conditions: null,
    position_type: "same_palace",
    branch_constraints: null,
    description:
      "Hóa Lộc gặp Triệt là cách Hóa Lộc đứng tại cung có Triệt Lộ án ngữ. Triệt là sao án ngữ cắt khí — đặt biệt mạnh giai đoạn đầu đời (theo Thái Thứ Lang). Khi Hóa Lộc gặp Triệt, khí tài bị cắt — của cải có dấu hiệu nhưng khó vận dụng, đặc biệt giai đoạn trước 30. Cổ thư Việt phái luận đây là phản cách — không phải mất hết Lộc, nhưng Lộc bị chậm hoặc đi đường vòng. Có hai cách đọc: một là khí tài đến muộn (sau Triệt rút sức, thường sau 30-40), hai là khí tài có nhưng phải qua nhiều khúc cua. Cách thường biểu hiện ở những người sinh có cấu hình tài tốt nhưng giai đoạn đầu đời tài chính chật vật, sau 30-40 mới phát. SME-verify: cường độ Triệt cắt Lộc tuỳ thuộc vào can năm sinh (Việt phái), cần đọc kỹ.",
    light_side:
      "Khi giai đoạn Triệt rút sức (sau 30-40 theo Việt phái), Hóa Lộc gặp Triệt biểu hiện thành người có khí tài hậu vận — của cải đến muộn nhưng khi đến thì đậm. Đã đi qua giai đoạn khó nên có sức bền cao về tài chính, biết giá trị của từng đồng. Trong nghề, hợp những lĩnh vực đòi thời gian dài để khẳng định.",
    shadow_side:
      "Khi đứng cách cục giai đoạn đầu đời, Hóa Lộc gặp Triệt có khí của tài bị cắt — kiếm được mà giữ không nổi, hoặc cơ hội đến mà không nắm được. Có thể chuyển sang trạng thái tự nghi ngờ về khả năng tài chính của mình, mặc dù trong cấu hình thực có tiềm năng. Trong tâm lý, dễ tích cảm giác mình không có duyên tiền, dù thực tế chỉ là khí tài bị nén tạm thời.",
    outcome_summary:
      "Lộc bị án ngữ — tài đến muộn, đòi sức bền qua giai đoạn đầu.",
    archetype: "Lộc bị cắt — chín muộn, hoặc cơ hội đi vòng.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// All records
// ────────────────────────────────────────────────────────────────────────────

const RECORDS: CachCucRecord[] = [...GROUP_A, ...GROUP_B];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice + length sanity checks before live write
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "tai họa",
  "đau khổ",
  "Bắc phái",
  "Nam phái",
  "phái Việt",
  "Theo phái Việt",
  "Trung Châu phái",
  "Hợp đồng cung",
  "Không hợp gặp",
  "bay vào",
  "đáp vào",
  "rơi vào",
];

const BANNED_PATTERNS: RegExp[] = [
  // Phái compare leak
  /\btheo\s+phái\s+(Việt|Bắc|Trung|Nam)\b/i,
  /\bkhác\s+phái\s+(Việt|Bắc|Trung|Nam)\b/i,
  // Predict
  /\bsẽ\s+(giàu|ốm|cưới|phát|thành công|đổ vỡ|vượt qua|bệnh|chết|li hôn|mất)\b/i,
  /\btất\s+sẽ\s+\w+/i,
  /\bchắc\s+chắn\s+(sẽ|là|có|được)\b/i,
  // Hợp X / Không hợp Y (star-specific compatibility judgment in description)
  /\bHợp\s+(đồng cung|gặp|với|các cách)\b/i,
  /\bKhông\s+hợp\s+(đồng cung|gặp|với|khi)\b/i,
];

const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive|flow|export|save|delete|preview|import|loading|cancel|edit|fan của|stress|detail|serious|experience)\b/i;

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validateRecord(r: CachCucRecord): string[] {
  const issues: string[] = [];
  const desc = r.description;
  const lite = r.light_side;
  const shdw = r.shadow_side;
  const outc = r.outcome_summary;
  const all = `${desc}\n${lite}\n${shdw}\n${outc}`;
  const allLower = all.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (allLower.includes(banned.toLowerCase())) {
      issues.push(`prose chứa banned token "${banned}"`);
    }
  }
  for (const pat of BANNED_PATTERNS) {
    if (pat.test(all)) {
      issues.push(`prose match banned pattern ${pat}`);
    }
  }
  if (ENGLISH_LEAK.test(all)) {
    issues.push(`English leak detected`);
  }

  // Length checks (cách cục tend to be slightly shorter than chính tinh records)
  const dw = wordCount(desc);
  if (dw < 110 || dw > 230) {
    issues.push(`description ${dw} từ (target 130-180, soft 110-230)`);
  }
  const lw = wordCount(lite);
  if (lw < 45 || lw > 130) {
    issues.push(`light_side ${lw} từ (target 60-100, soft 45-130)`);
  }
  const sw = wordCount(shdw);
  if (sw < 45 || sw > 130) {
    issues.push(`shadow_side ${sw} từ (target 60-100, soft 45-130)`);
  }
  const ow = wordCount(outc);
  if (ow < 5 || ow > 30) {
    issues.push(`outcome_summary ${ow} từ (target 8-20)`);
  }

  // Closing question
  for (const text of [desc, lite, shdw, outc]) {
    const last = text.trim().slice(-1);
    if (last === "?") issues.push(`đoạn kết thúc bằng dấu hỏi`);
  }

  // Required fields
  if (!r.required_stars || r.required_stars.length === 0) {
    issues.push(`required_stars rỗng`);
  }
  if (!r.archetype.trim()) issues.push(`archetype rỗng`);
  if (!r.vi_label.trim()) issues.push(`vi_label rỗng`);

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 061 — CC2 cách cục sát+chính tinh + tài lộc — ${RECORDS.length} records`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));
  console.log(`Group A (sat_chinh_tinh): ${GROUP_A.length} records`);
  console.log(`Group B (tai_loc):        ${GROUP_B.length} records`);
  console.log("─".repeat(72));

  // 1. Validate
  let validationErrors = 0;
  for (const r of RECORDS) {
    const issues = validateRecord(r);
    if (issues.length) {
      validationErrors++;
      console.log(`  ✗ ${r.name}:`);
      issues.forEach((i) => console.log(`      · ${i}`));
    }
  }
  if (validationErrors > 0) {
    console.log("─".repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} records có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${RECORDS.length} records pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 2. Stats
  let totalDesc = 0, totalLight = 0, totalShadow = 0;
  for (const r of RECORDS) {
    totalDesc += r.description.length;
    totalLight += r.light_side.length;
    totalShadow += r.shadow_side.length;
  }
  console.log(`Total chars: description=${totalDesc}, light=${totalLight}, shadow=${totalShadow}`);
  console.log(`Combined chars across ${RECORDS.length} records: ${totalDesc + totalLight + totalShadow}`);
  console.log("─".repeat(72));

  // 3. Dry-run preview: print 2 sample records (Hỏa Tham + Lộc Mã giao trì)
  if (DRY_RUN) {
    const samples = RECORDS.filter(
      (r) => r.name === "Hỏa Tham" || r.name === "Mã đầu đới kiếm" || r.name === "Lộc Mã giao trì",
    );
    for (const sample of samples) {
      console.log(`SAMPLE — ${sample.name}:`);
      console.log("─".repeat(72));
      console.log(`name:               ${sample.name}`);
      console.log(`vi_label:           ${sample.vi_label}`);
      console.log(`category:           ${sample.category}`);
      console.log(`subcategory:        ${sample.subcategory}`);
      console.log(`required_stars:     ${JSON.stringify(sample.required_stars)}`);
      console.log(`position_type:      ${sample.position_type}`);
      console.log(`branch_constraints: ${JSON.stringify(sample.branch_constraints)}`);
      console.log(`brightness_cond:    ${JSON.stringify(sample.brightness_conditions)}`);
      console.log(`archetype:          ${sample.archetype}`);
      console.log(`description:        (${wordCount(sample.description)} từ)`);
      console.log(`  ${sample.description}`);
      console.log(`light_side:         (${wordCount(sample.light_side)} từ)`);
      console.log(`  ${sample.light_side}`);
      console.log(`shadow_side:        (${wordCount(sample.shadow_side)} từ)`);
      console.log(`  ${sample.shadow_side}`);
      console.log(`outcome_summary:    ${sample.outcome_summary}`);
      console.log("─".repeat(72));
    }

    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live (manual):");
    console.log("  npx tsx scripts/apply-migration-061-cc2-cach-cuc-sat-chinh-tai-loc.ts --live");
    console.log("─".repeat(72));
    return;
  }

  // 4. LIVE — read BEFORE state
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const names = RECORDS.map((r) => r.name);
  const beforeRes = await sb
    .from("tuvi_cach_cuc")
    .select("name, category, phai_authority, last_authored_at")
    .in("name", names);
  if (beforeRes.error) {
    console.error("Read BEFORE failed:", JSON.stringify(beforeRes.error, null, 2));
    process.exit(1);
  }
  const beforeMap = new Map((beforeRes.data ?? []).map((r) => [r.name, r]));
  console.log(`BEFORE state (${beforeRes.data?.length ?? 0}/${names.length} rows found):`);
  for (const n of names) {
    const r = beforeMap.get(n);
    if (!r) {
      console.log(`  ✗ ${n.padEnd(28)} — NOT FOUND (will INSERT via upsert)`);
    } else {
      console.log(
        `  · ${n.padEnd(28)} category=${r.category ?? "null"} phai=${r.phai_authority ?? "null"}`,
      );
    }
  }
  console.log("─".repeat(72));

  // 5. UPSERT
  const now = new Date().toISOString();
  const rows = RECORDS.map((r) => ({
    name: r.name,
    vi_label: r.vi_label,
    category: r.category,
    subcategory: r.subcategory,
    required_stars: r.required_stars,
    brightness_conditions: r.brightness_conditions,
    position_type: r.position_type,
    branch_constraints: r.branch_constraints,
    description: r.description,
    light_side: r.light_side,
    shadow_side: r.shadow_side,
    outcome_summary: r.outcome_summary,
    archetype: r.archetype,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang (canonical)",
    last_authored_at: now,
    authored_by: "claude-code-agent-cc2",
  }));

  const up = await sb.from("tuvi_cach_cuc").upsert(rows, { onConflict: "name" });
  if (up.error) {
    console.error("UPSERT failed:", JSON.stringify(up.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT applied — ${rows.length} rows.`);
  console.log("─".repeat(72));

  // 6. AFTER state
  const afterRes = await sb
    .from("tuvi_cach_cuc")
    .select("name, category, phai_authority, last_authored_at")
    .in("name", names);
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }
  console.log(`AFTER state (${afterRes.data?.length ?? 0}/${names.length} rows):`);
  for (const r of afterRes.data ?? []) {
    console.log(`  ✓ ${r.name.padEnd(28)} category=${r.category} phai=${r.phai_authority}`);
  }
  console.log("─".repeat(72));
  console.log("Done.");
})().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
