#!/usr/bin/env -S npx tsx
/**
 * Migration 062 — CC4 retry: Cách cục vòng Thái Tuế (~40 records).
 *
 * Sprint 3 Batch CC4. UPSERT vào `tuvi_cach_cuc` theo `name` UNIQUE.
 *
 * 4 vòng (10 records mỗi vòng):
 *   1) Đức tinh         — Thiên Đức / Long Đức / Phúc Đức / Trực Phù
 *   2) Tang Tuế Điếu    — Tang Môn / Tuế Phá / Điếu Khách
 *   3) Tuế Hổ Phù       — Thái Tuế / Bạch Hổ / Phục Binh
 *   4) Đào Không Sát    — Đào Hoa / Thiên Không / Kiếp Sát
 *
 * Voice rules — STRICT:
 *   ✅ Register 30/70 thuần Việt — KHÔNG English code-switch
 *   ✅ NATURE only: khí + season metaphor (đức=xuân, tang=thu, hổ=đông, đào không=giao chuyển)
 *   ✅ KHÔNG predict, KHÔNG moralize ("tai họa", "đau khổ", "chết chóc")
 *   ✅ Tang/Tuế = pha tự nhiên của vận, không phải sao "xấu"
 *   ❌ Banned: tinh diệu, chính diệu, phận Mệnh, cấu hình, miếu địa, hãm địa,
 *      "Hợp X", "Không hợp", "Theo phái Việt", phái Bắc/Nam compare,
 *      "tai họa", "đau khổ", English code-switch
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-062-cc4-cach-cuc-vong-thai-tue.ts --dry-run
 *   npx tsx scripts/apply-migration-062-cc4-cach-cuc-vong-thai-tue.ts             # apply live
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
interface CachCucRecord {
  name: string;
  vi_label: string;
  category: string;
  subcategory: string;
  required_stars: string[];
  position_type: string;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
  phai_authority: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 40 records
// ────────────────────────────────────────────────────────────────────────────
const RECORDS: CachCucRecord[] = [
  // ═══════════════════════════════════════════════════════════════════════
  // VÒNG 1 — Đức tinh (10 records)
  // ═══════════════════════════════════════════════════════════════════════
  {
    name: "tam_duc_hoi_tu",
    vi_label: "Tam Đức hội tụ",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Thiên Đức", "Long Đức", "Phúc Đức"],
    position_type: "cung_menh",
    description:
      "Khí của ba đức tinh — Thiên Đức, Long Đức, Phúc Đức — cùng tụ về một vùng. Đây là pha xuân của vận: đất đã ấm, mạch nước đã thông, cây gì gieo xuống cũng có chỗ bám rễ. Khí chung là khí được che chắn nhẹ nhàng, không phô trương, không cần gồng. Người mang vòng này thường đi qua va đập với độ nảy mềm hơn người khác — ngã rồi đứng lên không thành sẹo lớn.",
    light_side:
      "Có nét bao dung tự nhiên, không cần học mới có. Đến chỗ căng thẳng thì khí dịu xuống, người xung quanh thấy dễ thở. Trong nhóm thường giữ vai làm trầm — không to tiếng vẫn được lắng nghe. Khi gặp khó, hay có chỗ dựa bất ngờ: người giúp, cơ duyên, lối thoát mở đúng lúc.",
    shadow_side:
      "Khí được che nhiều quá có thể thành ỷ lại — thấy việc dễ nên ít khi đẩy mình tới giới hạn. Lâu ngày dễ rơi vào trạng thái phẳng lặng, thiếu khao khát rõ. Khi đời êm quá, có thể không nhận ra mình đang lùi.",
    outcome_summary:
      "Vận đi mềm, va đập nhẹ, có chỗ dựa âm thầm. Bài học là biết dùng nền êm để gieo việc lớn, không nằm trong êm mà ngủ.",
    archetype: "Người được che — đi giữa đời với nền đất ấm.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "duc_tinh_giap_menh",
    vi_label: "Đức tinh giáp Mệnh",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Thiên Đức", "Long Đức"],
    position_type: "giap_menh",
    description:
      "Hai đức tinh đứng kề hai bên cung Mệnh, không trực tiếp tọa nhưng kẹp giữ. Khí giống cây non được hai bờ rào che gió — bản thân chưa chắc, nhưng môi trường xung quanh đã ấm sẵn. Đây là pha cuối xuân, khi đất đã có hơi ấm dù mầm chưa nhô cao.",
    light_side:
      "Hay có người đỡ đúng lúc — người thân, bạn cũ, người dưng cũng giúp. Khi tự thân chưa đủ vững, vẫn có hai bên kè để không rơi quá xa. Đi đường dài thấy có duyên với những người tử tế.",
    shadow_side:
      "Vì luôn có chỗ đỡ, có thể chậm trưởng thành ở phần tự lập. Quen với việc được giúp, đến lúc phải đứng một mình thì hơi loạng choạng. Bài học là dần rút bớt hai bên rào để cây tự đứng.",
    outcome_summary:
      "Môi trường êm hơn nội lực. Cần học cách tự đứng trước khi nền đỡ rút đi.",
    archetype: "Cây non giữa hai bờ rào — được che hơn là tự che.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "long_duc_thien_duc_cong_huong",
    vi_label: "Long Đức Thiên Đức cộng hưởng",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Long Đức", "Thiên Đức"],
    position_type: "tam_phuong",
    description:
      "Long Đức và Thiên Đức nằm ở hai cung tam hợp với Mệnh, tạo thành dòng khí xoay vòng xuân — không tụ một chỗ, mà luân chuyển qua ba cung. Đây là pha vận có nhịp đều, không cao trào nhưng cũng không hẫng. Khí đến từ xa, qua nhiều lớp trung gian.",
    light_side:
      "Trong các giai đoạn dài, hay có chuỗi việc thuận liền nhau — cái này chưa xong cái khác đã mở. Quan hệ xã hội có nét đằm, người gặp lâu rồi vẫn giữ. Có khả năng kéo việc dài hạn tốt hơn việc ngắn.",
    shadow_side:
      "Vì khí đi vòng nên đôi lúc thấy 'có gì đó đang giúp mình' nhưng không nắm được chính xác. Có thể sinh ỷ vào cảm giác may mắn ngầm, ít khi đo lường rõ ràng. Khi cần dứt khoát một cú lớn, dễ chần chừ vì quen nhịp đều.",
    outcome_summary:
      "Vận chảy đều theo vòng, không bùng nổ. Bài là biết khi nào dùng đường dài, khi nào cần một cú dứt.",
    archetype: "Dòng nước chảy vòng — đến chỗ nào cũng tưới một ít.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "phuc_duc_hoa_loc",
    vi_label: "Phúc Đức Hóa Lộc",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Phúc Đức", "Hóa Lộc"],
    position_type: "cung_menh",
    description:
      "Phúc Đức gặp Hóa Lộc trong cùng một vùng. Khí Phúc Đức là nền êm, Hóa Lộc là dòng chảy mở — hai khí cộng lại thành mạch suối ấm chảy qua đất ấm. Pha vận này thuận với việc gieo lâu, gặt từ từ, ít chỗ cho lối cướp giật ngắn hạn.",
    light_side:
      "Thu nhập đến qua các kênh tự nhiên — quan hệ, lòng tin, công việc làm tử tế lâu năm. Hay có người trả ơn cũ, có dòng tiền đến lặng. Sống đủ mà không phải gồng mình kiếm.",
    shadow_side:
      "Vì đến mềm nên dễ tiêu mềm — tiền vào không ghi nhận thì cũng ra không ghi nhận. Có nét hơi thoải mái với vật chất, đến lúc cần dồn lực thì không có quỹ. Cũng có thể quá tin người, để dòng chảy bị rò.",
    outcome_summary:
      "Có dòng chảy êm vào đời. Bài là học giữ — biết phần nào để chảy, phần nào để giữ.",
    archetype: "Suối ấm chảy qua đất ấm — đủ tưới nhưng cần biết đắp bờ.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "thien_duc_hoa_khoa",
    vi_label: "Thiên Đức Hóa Khoa",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Thiên Đức", "Hóa Khoa"],
    position_type: "cung_menh",
    description:
      "Thiên Đức gặp Hóa Khoa trong cùng vùng. Khí Thiên Đức là che, Hóa Khoa là tên — hai khí lại thành tiếng tốt đến trong êm, không phải nhờ đẩy. Đây là pha vận của người được nhắc đến mà không phải tự nhắc.",
    light_side:
      "Có nét được biết đến qua người khác — bạn giới thiệu, đồng nghiệp khen, cơ hội đến qua tai miệng. Học hành, thi cử, viết lách thường có nền thuận. Khi đứng trước đám đông, khí ra đằm, không khoe.",
    shadow_side:
      "Vì tên đến qua người, có thể quá phụ thuộc vào đánh giá ngoài. Khi không được nhắc, dễ thấy hụt như mất cân bằng. Bài học là làm việc vì việc, không vì tiếng.",
    outcome_summary:
      "Tên tuổi đi nhẹ, không phô. Cần phân biệt làm vì giá trị với làm vì lời khen.",
    archetype: "Tiếng vọng từ xa — đến rồi đi, không phải để giữ.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "long_duc_hong_loan",
    vi_label: "Long Đức Hồng Loan",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Long Đức", "Hồng Loan"],
    position_type: "cung_menh",
    description:
      "Long Đức gặp Hồng Loan. Khí Long Đức là che mềm, Hồng Loan là duyên gặp — hai khí lại thành nền cho các quan hệ thân mật bén dễ. Đây là pha vận hợp với cưới hỏi, gặp người, mở duyên mới.",
    light_side:
      "Trong các giai đoạn có vòng này, quan hệ thân mật hay có bước tiến tự nhiên — không phải đẩy, không phải toan tính. Người gặp có nét hợp khí. Có nét thẩm mỹ tốt, cách đối đãi đằm.",
    shadow_side:
      "Khí mềm quá có thể sinh nhẹ dạ — duyên đến nhanh thì cũng đi nhanh nếu không có gốc. Có thể quá lý tưởng hóa người mới gặp, đến khi sống chung mới thấy khác hình dung ban đầu.",
    outcome_summary:
      "Pha duyên mở. Bài là phân biệt giữa duyên gặp với duyên ở lâu.",
    archetype: "Hoa nở đúng mùa — đẹp mà cần có gốc để giữ qua đông.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "truc_phu_tu_vi",
    vi_label: "Trực Phù Tử Vi",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Trực Phù", "Tử Vi"],
    position_type: "cung_menh",
    description:
      "Trực Phù gặp Tử Vi. Trực Phù là khí giữ trật tự trong vòng đức, Tử Vi là khí đứng đầu — hai khí lại thành người giữ vai chủ một cách nghiêm. Pha vận này hợp các vai cần uy nghi, cần được nhìn nhận chính thức.",
    light_side:
      "Có nét đường hoàng tự nhiên, không cần phô vẫn được nể. Trong các vị trí lãnh đạo nhỏ hoặc vừa, biết giữ luật chung và đi đúng quy trình. Khi đứng ra giải quyết tranh chấp, lời nói có sức nặng.",
    shadow_side:
      "Khi giữ luật quá chặt, có thể thành cứng — không khoan dung với cái khác mình. Trong quan hệ thân mật, dễ mang khí công vụ về nhà, làm người gần thấy lạnh. Bài là tách giữa vai và người.",
    outcome_summary:
      "Vai chính thức rõ. Cần học chuyển khí công sang khí thân khi về với người gần.",
    archetype: "Người giữ ấn — uy mà cần biết khi nào đặt ấn xuống.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "truc_phu_tai_menh",
    vi_label: "Trực Phù tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Trực Phù"],
    position_type: "cung_menh",
    description:
      "Trực Phù tọa thủ tại Mệnh đơn độc. Khí Trực Phù là khí giữ phép, ghi sổ, đứng giữa vòng đức để giữ trật tự. Một mình tọa thủ thì khí thiên về kỷ luật nội tâm — tự đặt ra luật cho bản thân, tự kiểm sổ.",
    light_side:
      "Có nét cẩn thận, ghi nhớ chi tiết, làm việc gì có quy trình thì hơn người. Trong môi trường cần độ chính xác — kế toán, hành chính, soạn văn bản — khí này là lợi thế. Lời nói giữ chữ.",
    shadow_side:
      "Khí giữ phép quá chặt có thể thành khô — chuyện gì cũng đo, cũng cân, mất tính tự nhiên. Hay tự kiểm điểm bản thân quá mức, sinh áp lực ngầm. Trong quan hệ thân mật, cần học buông bớt sổ.",
    outcome_summary:
      "Kỷ luật là gốc. Bài là biết khi nào đóng sổ, để cảm xúc có chỗ thở.",
    archetype: "Người ghi sổ — cẩn mà cần biết khi nào gấp sổ lại.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "long_tri_phuong_cac_duc_tinh",
    vi_label: "Long Trì Phượng Các đức tinh",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Long Trì", "Phượng Các", "Thiên Đức"],
    position_type: "cung_menh",
    description:
      "Long Trì Phượng Các (cặp văn quý) gặp thêm Thiên Đức. Khí Long Trì là nước trong, Phượng Các là dáng đẹp, Thiên Đức là che — ba khí lại thành nền cho các vai nghệ thuật, văn chương, thẩm mỹ. Pha vận hợp người làm việc liên quan đến cái đẹp.",
    light_side:
      "Có gu thẩm mỹ tự nhiên, nhìn ra cái đẹp chỗ người khác bỏ qua. Hợp các vai liên quan đến trình bày, viết, thiết kế, biểu diễn. Quan hệ với người làm văn nghệ thường thuận, có cơ hội qua giới này.",
    shadow_side:
      "Vì gu cao nên dễ khó tính với cái không hoàn hảo — bao gồm cả bản thân. Có thể chậm hoàn thành vì cứ chỉnh mãi. Trong quan hệ, dễ chú ý hình thức hơn nội dung lúc đầu.",
    outcome_summary:
      "Cái đẹp là sân chính. Bài là biết khi nào đủ đẹp, để cho ra đời.",
    archetype: "Người chăm hoa — chăm kỹ mà phải biết khi nào hoa đã đẹp.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "duc_tinh_tuan_triet",
    vi_label: "Đức tinh Tuần Triệt",
    category: "vong_thai_tue",
    subcategory: "duc_tinh",
    required_stars: ["Thiên Đức", "Tuần"],
    position_type: "cung_menh",
    description:
      "Phản cách. Đức tinh (Thiên Đức hoặc Long Đức) gặp Tuần hoặc Triệt án ngữ. Khí che bị khí cắt làm gián đoạn — như mái che bị thủng một góc, vẫn che được phần lớn nhưng không liền mạch. Pha vận này có nét được giúp nhưng giúp không tới nơi.",
    light_side:
      "Vì không được che kín, người mang cách này thường trưởng thành sớm hơn — biết là không thể dựa hết, phải tự đứng. Khi vận đỡ thật sự đến, biết quý hơn. Có nét hiểu đời sớm.",
    shadow_side:
      "Hay có cảm giác 'đúng lúc cần thì không có ai' — không phải không có người, mà sự đỡ bị ngắt giữa chừng. Có thể sinh nét nghi ngờ thiện ý của người khác, hoặc tự phòng ngừa quá đà. Bài là phân biệt đỡ bị cắt với đỡ không có.",
    outcome_summary:
      "Mái che thủng một góc. Cần học tự đứng phần thiếu, nhận đỡ phần còn.",
    archetype: "Cây dưới mái thủng — biết chỗ nào ướt, chỗ nào khô.",
    phai_authority: "thai_thu_lang",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // VÒNG 2 — Tang Tuế Điếu (10 records)
  // ═══════════════════════════════════════════════════════════════════════
  {
    name: "tang_tue_dieu_hoi_menh",
    vi_label: "Tang Tuế Điếu hội Mệnh",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn", "Tuế Phá", "Điếu Khách"],
    position_type: "cung_menh",
    description:
      "Tang Môn, Tuế Phá, Điếu Khách cùng tụ về vùng Mệnh. Đây là pha thu của vận — lá vàng rụng xuống, mạch nước rút, đất chuẩn bị nghỉ. Khí chung là khí của giai đoạn buông cũ, không phải khí của bùng phát. Người mang vòng này thường có nét trầm sớm, thấy đời theo cách đã đi qua một mùa thu rồi.",
    light_side:
      "Có nét sâu, hiểu mất mát mà không bị nó kéo. Trong nhóm thường giữ vai người lắng nghe khi người khác đau. Hợp các vai liên quan đến chăm sóc người, làm việc với đời sống tinh thần, hoặc cần độ thấm. Lời nói có chiều, không hời.",
    shadow_side:
      "Khí thu nặng có thể chuyển thành u — nhìn đâu cũng thấy phần đang phai. Dễ ngại bắt đầu cái mới vì biết trước cũng sẽ qua. Trong quan hệ thân mật, có nét giữ khoảng cách, không cho bám sâu vì sợ mất.",
    outcome_summary:
      "Pha thu — buông cũ, chưa gieo mới. Bài là sống đủ với mùa thu mà không trốn vào đông.",
    archetype: "Người mặc áo thu — nhìn lá rụng mà không khóc.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tang_mon_tai_menh",
    vi_label: "Tang Môn tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn"],
    position_type: "cung_menh",
    description:
      "Tang Môn tọa thủ tại Mệnh đơn độc. Khí Tang Môn là khí cửa thu, đứng giữa vòng nhắc về sự buông. Một mình tọa thủ thì khí thiên về phần đời sống nội tâm — biết về mất sớm, đôi khi từ tuổi nhỏ.",
    light_side:
      "Có chiều sâu cảm xúc, không hời hợt. Khi người xung quanh đau, biết cách ngồi cạnh mà không phải nói nhiều. Hợp các vai liên quan đến văn chương, trầm ngâm, công việc cần độ lắng. Có nét trưởng thành sớm.",
    shadow_side:
      "Hay mang khí trầm vào nơi đáng ra phải vui. Có thể tự cô lập vì thấy mình khác đám đông. Trong các giai đoạn nặng, dễ chìm vào cảm giác đời là chuỗi mất mát. Bài là cho phép niềm vui có chỗ.",
    outcome_summary:
      "Trầm sớm là vốn. Cần học không lẫn trầm với buồn.",
    archetype: "Người gác cửa thu — biết mùa, biết khi nào có người đi qua.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tue_pha_tai_menh",
    vi_label: "Tuế Phá tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tuế Phá"],
    position_type: "cung_menh",
    description:
      "Tuế Phá tọa thủ tại Mệnh. Khí Tuế Phá là khí phá nhịp năm — như cơn gió cắt ngang giữa mùa, làm cũ phải gãy để mới có chỗ. Một mình tọa thủ thì khí thiên về các giai đoạn chuyển đổi đột — thay việc, thay nơi ở, thay vai.",
    light_side:
      "Không sợ thay đổi như người khác. Khi cần dứt một thứ đã hết hạn, dứt được. Hợp các giai đoạn cần phá khuôn cũ — chuyển nghề, ra khỏi quan hệ kiệt, tái cấu trúc. Có nét can đảm với cái gãy.",
    shadow_side:
      "Hay phá khi chưa cần phá — đang yên lại tự khuấy. Có thể đổi việc, đổi quan hệ liên tục, không cho cái gì kịp lớn. Trong các năm có Tuế Phá trùng pha, dễ có sự kiện ngoài tầm dự định.",
    outcome_summary:
      "Cơn gió cắt — lúc cần thì hữu ích, lúc không cần thì làm rối. Bài là biết khi nào nên gãy, khi nào nên giữ.",
    archetype: "Người mang kéo — biết cắt mà cần biết khi nào không cắt.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dieu_khach_tai_phu_mau",
    vi_label: "Điếu Khách tại Phụ Mẫu",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Điếu Khách"],
    position_type: "cung_phu_mau",
    description:
      "Điếu Khách đóng tại cung Phụ Mẫu. Khí Điếu Khách là khí khách viếng — người đến thăm, lời chia, tin từ xa. Đặt ở cung Phụ Mẫu, khí này nhuốm sang quan hệ với cha mẹ và các vai bậc trên.",
    light_side:
      "Có duyên với người lớn tuổi — thầy, mentor, người đỡ đầu. Hay nhận được lời khuyên đúng lúc từ phía bậc trên. Trong các giai đoạn nhẹ, có thể có khách quý đến thăm gia đình, mở duyên mới qua người trên.",
    shadow_side:
      "Quan hệ với cha mẹ có nét cách quãng — gần mà không liền, có lúc xa lúc gần theo nhịp. Trong các giai đoạn nặng, hay có tin từ xa liên quan đến người thân lớn tuổi. Bài là giữ liên lạc đều, không để khí khách lấn khí thân.",
    outcome_summary:
      "Vai bậc trên đến và đi theo nhịp khách. Cần chủ động giữ liên lạc.",
    archetype: "Khách đến nhà — có lúc ở lại lâu, có lúc qua nhanh.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tang_mon_pha_quan",
    vi_label: "Tang Môn Phá Quân",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn", "Phá Quân"],
    position_type: "cung_menh",
    description:
      "Tang Môn gặp Phá Quân. Tang Môn là khí buông, Phá Quân là khí phá — hai khí lại thành đợt sóng cuốn cái cũ đi mạnh. Pha vận này có cường độ chuyển đổi cao, không phải pha xây nền.",
    light_side:
      "Trong các giai đoạn cần lột xác, vòng này là nhiên liệu — khí có sẵn để bỏ cái cũ. Hợp với các nghề liên quan đến tái thiết, sửa chữa, làm mới hệ thống đã hỏng. Có nét can đảm khi đối diện cái phải bỏ.",
    shadow_side:
      "Khi không có việc lớn để phá, khí này dễ phá vào quan hệ — cãi cọ, dứt liên lạc, đốt cầu. Có thể bỏ việc, bỏ người đang giữa chừng vì khí đẩy. Bài là hướng khí phá vào việc thay vì vào người.",
    outcome_summary:
      "Sóng phá có nhiên liệu. Cần đối tượng phá đúng — hệ thống cũ, không phải người gần.",
    archetype: "Sóng cuốn — dùng đúng thì rửa đất, dùng sai thì cuốn nhà.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tang_mon_hoa_ky",
    vi_label: "Tang Môn Hóa Kỵ",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn", "Hóa Kỵ"],
    position_type: "cung_menh",
    description:
      "Tang Môn gặp Hóa Kỵ. Tang Môn là khí buông, Hóa Kỵ là khí kẹt — hai khí lại thành nỗi buồn không có chỗ thoát. Pha vận này thuận với các giai đoạn cần lắng, ít chỗ cho các giai đoạn cần phô.",
    light_side:
      "Có khả năng đi sâu vào những vấn đề nội tâm mà người khác né. Hợp các vai liên quan đến tâm lý, viết lách thuộc tầng sâu, chăm sóc người trong khủng hoảng. Hiểu nỗi đau từ trong, không phải từ ngoài.",
    shadow_side:
      "Khí kẹt cộng khí buông tạo nét trầm dài. Có thể có giai đoạn tự khép, không muốn tiếp xúc. Hay nhai lại các sự kiện cũ. Bài là tìm cửa cho khí kẹt ra — viết, nói với người tin được, vận động cơ thể.",
    outcome_summary:
      "Trầm sâu, cần cửa thoát. Bài là không để kẹt thành đóng băng.",
    archetype: "Giếng sâu — có nước nhưng cần gàu để múc lên.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tang_mon_giap_menh",
    vi_label: "Tang Môn giáp Mệnh",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn"],
    position_type: "giap_menh",
    description:
      "Tang Môn đứng kề một bên cung Mệnh. Khí Tang Môn không trực tiếp tọa nhưng kẹp ngoài — như mùa thu đang ở sát vách, chưa vào nhưng đã thấy lá rơi qua cửa sổ. Pha vận này có nét trầm bên cạnh, không phải trầm bên trong.",
    light_side:
      "Hiểu được khi nào người khác đang trải qua giai đoạn buông, mà không cần tự mình đi qua. Có nét nhạy với mùa, biết khi nào nên đẩy, khi nào nên nghỉ. Hợp các vai cần đọc thời điểm.",
    shadow_side:
      "Vì khí trầm ở sát, đôi lúc thấm vào không hay. Hay có nét hơi nặng nề khi nghĩ về tương lai mà không có lý do rõ. Bài là phân biệt khí của mình với khí từ bên cạnh.",
    outcome_summary:
      "Mùa thu ở sát vách. Cần biết khí nào của mình, khí nào của môi trường.",
    archetype: "Người ngồi gần cửa sổ thu — thấy lá mà không phải đi nhặt.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tue_pha_hoa_loc",
    vi_label: "Tuế Phá Hóa Lộc",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tuế Phá", "Hóa Lộc"],
    position_type: "cung_menh",
    description:
      "Phản cách — Hóa Lộc cứu Tuế Phá. Tuế Phá là khí phá nhịp, Hóa Lộc là khí mở dòng — khi hai khí gặp, cơn gió cắt được tưới mềm, gãy nhưng không khô. Pha vận này có nét đổi mà có cửa, không phải đổi mất trắng.",
    light_side:
      "Trong các giai đoạn chuyển — đổi việc, đổi nơi ở, đổi vai — vẫn có dòng tiền hoặc cơ hội mới mở ra. Khí phá đi cùng khí lộc, nên cái mất hay đi kèm cái được. Hợp các vai khởi nghiệp, làm việc cần liên tục đổi mô hình.",
    shadow_side:
      "Vì có Lộc cứu, dễ phá liên tục mà không sợ — phá cái này được cái khác. Lâu ngày sinh thói quen không xây dài hạn. Bài là biết khi nào dùng nhiên liệu phá, khi nào tích để xây.",
    outcome_summary:
      "Đổi mà có cửa. Cần phân biệt đổi vì cần với đổi vì quen.",
    archetype: "Cơn gió tưới mưa — cắt mà cây không khô.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dieu_khach_hong_loan",
    vi_label: "Điếu Khách Hồng Loan",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Điếu Khách", "Hồng Loan"],
    position_type: "cung_menh",
    description:
      "Điếu Khách gặp Hồng Loan. Điếu Khách là khí khách viếng, Hồng Loan là khí duyên gặp — hai khí lại thành duyên đến qua người ngoài, qua giới thiệu, qua cơ hội bất ngờ.",
    light_side:
      "Hay gặp người mới qua các sự kiện ngoài dự định — đám tang, đám cưới, hội họp gia đình. Có nét duyên với người ở xa hoặc khác giới. Trong các giai đoạn có vòng này, quan hệ thân mật có thể có bước tiến qua trung gian.",
    shadow_side:
      "Vì duyên đến qua người ngoài, đôi khi quan hệ có nét thoáng — đến nhanh đi nhanh, gặp ở dịp nào thì cũng dễ tan ở dịp khác. Có thể có nét dễ xao động khi gặp người mới. Bài là phân biệt duyên dịp với duyên gốc.",
    outcome_summary:
      "Duyên đến qua khách. Cần thời gian để biết duyên có gốc không.",
    archetype: "Khách lạ trong tiệc — gặp dễ, ở lại khó.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tang_tue_dieu_tuan",
    vi_label: "Tang Tuế Điếu Tuần",
    category: "vong_thai_tue",
    subcategory: "tang_tue_dieu",
    required_stars: ["Tang Môn", "Tuế Phá", "Điếu Khách", "Tuần"],
    position_type: "cung_menh",
    description:
      "Vòng Tang Tuế Điếu hội đủ thêm Tuần án ngữ. Tuần là khí làm chậm, dài hơi — khi gặp pha thu, khí thu được kéo dài thêm, đi sâu hơn nhưng cũng ít cường độ hơn. Pha vận này nghiêng về thấm chứ không nghiêng về biến cố.",
    light_side:
      "Tuần làm dịu cường độ của vòng thu — không có sóng mạnh, chỉ có dòng chảy chậm. Hợp các giai đoạn cần ngấm, cần học từ trải nghiệm dài. Có nét trầm bền, không phải trầm bùng. Lời nói có độ chín.",
    shadow_side:
      "Vì khí được kéo dài, một số trạng thái có thể ở lâu hơn cần thiết — tiếc nuối kéo, buồn không có hạn. Hay có cảm giác 'cái gì cũng xa xa, không tới'. Bài là biết khi nào đủ thấm, để đứng dậy.",
    outcome_summary:
      "Pha thu được kéo dài. Cần đặt cột mốc cho mình, không để chậm thành đứng.",
    archetype: "Mùa thu kéo dài qua tháng giêng — đẹp mà cần biết khi nào đông tới.",
    phai_authority: "thai_thu_lang",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // VÒNG 3 — Tuế Hổ Phù (10 records)
  // ═══════════════════════════════════════════════════════════════════════
  {
    name: "tue_ho_phu_hoi_menh",
    vi_label: "Tuế Hổ Phù hội Mệnh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Thái Tuế", "Bạch Hổ", "Phục Binh"],
    position_type: "cung_menh",
    description:
      "Thái Tuế, Bạch Hổ, Phục Binh cùng tụ về vùng Mệnh. Đây là pha đông của vận — đất đóng, gió cắt, người phải co lại để giữ ấm. Khí chung là khí của đối kháng, đụng độ, phải đứng vững giữa lực ép. Người mang vòng này thường có nét cứng sớm, biết va đập từ tuổi nhỏ.",
    light_side:
      "Có sức chịu đựng cao, không gãy ở áp lực mà người khác đã gãy. Khi vào việc cần đối đầu — kiện tụng, đàm phán cứng, công việc cạnh tranh — khí này là vốn. Lời nói có lực, không thoái lui khi bị ép.",
    shadow_side:
      "Khí đối kháng nhiều quá có thể chuyển thành nhìn đâu cũng thấy địch. Hay có tranh chấp ngầm với người gần, lời qua lời lại. Trong các quan hệ thân mật, dễ mang khí chiến vào nhà. Bài là phân biệt đối thủ thật với người chỉ khác mình.",
    outcome_summary:
      "Pha đông — phải đứng vững giữa gió. Bài là không xem mọi cơn gió đều là kẻ thù.",
    archetype: "Người mặc áo đông — biết lạnh mà không khóc.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "bach_ho_tai_menh",
    vi_label: "Bạch Hổ tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Bạch Hổ"],
    position_type: "cung_menh",
    description:
      "Bạch Hổ tọa thủ tại Mệnh đơn độc. Khí Bạch Hổ là khí hổ trắng phương Tây, đứng giữa vòng đông để giữ uy lực và biên giới. Một mình tọa thủ thì khí thiên về cá tính cứng — biết nói không, biết đặt ranh giới sớm.",
    light_side:
      "Có nét uy không cần phô. Khi đứng trong nhóm, người khác tự nhường vai chính khi cần đối đầu. Hợp các vai cần nói thẳng, đứng đầu một mảng nhỏ, làm việc với người khó. Lời nói có sức ép vừa đủ.",
    shadow_side:
      "Khí cứng có thể chuyển thành sắc — lời nói cắt không cần thiết. Hay làm người gần thấy ngợp. Trong các giai đoạn nặng, có nét hung dễ bột phát. Bài là học chuyển uy thành nội lực, không phải vũ khí.",
    outcome_summary:
      "Uy là vốn. Cần học chỉ rút khi cần, không phô khi không cần.",
    archetype: "Hổ trong rừng — không gầm thì không ai biết, gầm rồi không thu được.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "phuc_binh_tai_menh",
    vi_label: "Phục Binh tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Phục Binh"],
    position_type: "cung_menh",
    description:
      "Phục Binh tọa thủ tại Mệnh. Khí Phục Binh là khí lính phục, đứng giữa vòng đông để chờ thời. Một mình tọa thủ thì khí thiên về kín đáo — biết khi nào lộ, biết khi nào ẩn, có nội tâm sâu hơn vẻ ngoài.",
    light_side:
      "Có nét tĩnh quan sát, biết đợi điểm chín. Trong các vai cần kiên nhẫn — nghiên cứu, tình báo, phân tích chiều sâu — khí này là lợi. Không phô bày kế hoạch sớm, ra tay đúng lúc.",
    shadow_side:
      "Khí ẩn quá có thể thành che kín — người gần không biết mình đang nghĩ gì. Có thể giữ ấm ức trong lòng lâu, đến lúc bùng thì khó kiểm. Trong quan hệ thân mật, dễ thiếu kết nối vì không bộc lộ.",
    outcome_summary:
      "Ẩn là vốn. Cần biết khi nào mở để người gần không lạc.",
    archetype: "Lính phục trong bụi — biết đợi mà cũng cần biết khi nào ra.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "bach_ho_tu_vi",
    vi_label: "Bạch Hổ Tử Vi",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Bạch Hổ", "Tử Vi"],
    position_type: "cung_menh",
    description:
      "Bạch Hổ gặp Tử Vi. Bạch Hổ là khí uy đông, Tử Vi là khí chủ — hai khí lại thành người đứng đầu có sức nặng, biết dùng uy lực để giữ trật tự. Pha vận này hợp các vai lãnh đạo trong môi trường cạnh tranh.",
    light_side:
      "Có khả năng đứng giữa các bên đối lập mà không bị kéo về một phía. Lời quyết có lực, người khác phục. Trong các vai cần ra phán quyết — quản lý, hòa giải, đứng trên tranh chấp — đây là cách hợp.",
    shadow_side:
      "Khí uy cộng khí chủ có thể chuyển thành áp đặt cao — không nghe ai, dùng vai để dẹp tiếng nói khác. Hay sinh đối thủ ngầm vì không cho chỗ cho ý kiến trái. Bài là dùng uy có giới hạn.",
    outcome_summary:
      "Đứng đầu giữa cạnh tranh. Cần học mở chỗ cho ý khác mình.",
    archetype: "Vua ngồi trên hổ — uy đủ, mà cần biết khi nào xuống đi bộ.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "bach_ho_that_sat",
    vi_label: "Bạch Hổ Thất Sát",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Bạch Hổ", "Thất Sát"],
    position_type: "cung_menh",
    description:
      "Bạch Hổ gặp Thất Sát. Bạch Hổ là khí uy, Thất Sát là khí tướng cầm quân — hai khí cùng cứng, lại thành cá tính dữ dội, không sợ va đập. Pha vận này hợp các vai cần đối đầu trực diện.",
    light_side:
      "Trong các môi trường khắc nghiệt — quân đội, công an, thể thao đối kháng, kinh doanh cạnh tranh — khí này là vốn. Không lùi trước áp lực, dứt khoát khi cần ra tay. Có nét anh hùng tự nhiên.",
    shadow_side:
      "Hai khí cứng cộng nhau dễ thành sát khí — phản ứng nhanh quá, không kịp suy. Hay có va chạm thân thể, tai nạn nhẹ trong các giai đoạn nặng. Trong quan hệ thân mật, lời sắc làm tổn thương không cố ý. Bài là học làm chậm phản ứng nửa nhịp.",
    outcome_summary:
      "Khí cứng cao. Cần khoảng nghỉ nửa nhịp giữa kích thích và hành động.",
    archetype: "Tướng trên ngựa — phóng nhanh mà cần dây cương.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "bach_ho_hoa_quyen",
    vi_label: "Bạch Hổ Hóa Quyền",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Bạch Hổ", "Hóa Quyền"],
    position_type: "cung_menh",
    description:
      "Bạch Hổ gặp Hóa Quyền. Bạch Hổ là khí uy, Hóa Quyền là khí cầm — hai khí lại thành người có thực quyền và biết dùng. Pha vận này hợp các giai đoạn lên chức, mở vai chính, đứng tên trong dự án lớn.",
    light_side:
      "Có lực thực thi, nói được làm được. Trong các vai quản lý, biết phân công và đòi kết quả. Khí uy cộng khí quyền tạo nét đứng đắn trong công việc — không bốc đồng, không buông tay giữa chừng.",
    shadow_side:
      "Quyền cộng uy cao có thể chuyển thành cứng — không khoan dung với sai sót, đòi hỏi cao với người dưới. Hay sinh oán ngầm trong nhóm. Bài là biết khi nào dùng quyền, khi nào dùng đồng cảm.",
    outcome_summary:
      "Có thực quyền. Cần biết quyền không phải đòn bẩy duy nhất.",
    archetype: "Người cầm ấn lệnh — uy đủ, mà cần biết người dưới cũng là người.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "phuc_binh_hoa_linh",
    vi_label: "Phục Binh Hỏa Linh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Phục Binh", "Hỏa Tinh", "Linh Tinh"],
    position_type: "cung_menh",
    description:
      "Phục Binh gặp cả Hỏa Tinh và Linh Tinh. Phục Binh là khí ẩn, Hỏa Linh là hai sao bùng — khí ẩn cộng khí bùng tạo nét nội nhiệt, ngoài tĩnh trong sôi. Pha vận này có cường độ cảm xúc cao mà không lộ ngay.",
    light_side:
      "Có khả năng giữ tĩnh khi xung quanh hỗn loạn — bên trong sôi, bên ngoài vẫn quan sát. Hợp các vai cần độ căng cao mà phải kín — cấp cứu, đàm phán khủng hoảng, các nghề có rủi ro cần phản xạ kín. Khi ra tay thì rất nhanh.",
    shadow_side:
      "Vì sôi trong mà không có cửa thoát, dễ bùng đột ngột — qua lời nói cắt, qua hành động bột phát. Hay có nội tâm phức, không dễ hiểu kể cả với người gần. Bài là tìm kênh xả khí — vận động, viết, người tin được để nói.",
    outcome_summary:
      "Trong sôi ngoài tĩnh. Cần kênh xả đều, không để dồn rồi nổ.",
    archetype: "Núi lửa ngủ — bên ngoài đá, bên trong nóng.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "phuc_binh_giap_menh",
    vi_label: "Phục Binh giáp Mệnh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Phục Binh"],
    position_type: "giap_menh",
    description:
      "Phục Binh đứng kề một bên cung Mệnh. Khí Phục Binh không trực tiếp tọa nhưng kẹp ngoài — như có người đang quan sát ở bên cạnh, không ra mặt nhưng cũng không đi. Pha vận này có nét đề phòng ngầm trong môi trường.",
    light_side:
      "Có khả năng cảm nhận khi có ai đó để ý mình mà không lộ. Hợp các vai cần nhạy với tín hiệu ngầm — bán hàng, đàm phán, đọc người trong nhóm. Khí này dạy cách đi giữa các tầng quan hệ.",
    shadow_side:
      "Vì khí phục ở sát, đôi lúc thấy bị quan sát ngay cả khi không có ai. Có nét đa nghi với người mới. Trong các môi trường mới, dễ co lại. Bài là phân biệt nhạy cảm với phòng ngừa quá đà.",
    outcome_summary:
      "Khí ngầm ở sát. Cần phân biệt tín hiệu thật với phóng chiếu của mình.",
    archetype: "Người ngồi gần cửa sổ tối — thấy bóng mà không phải đuổi.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tue_ho_giap_menh",
    vi_label: "Tuế Hổ giáp Mệnh",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Thái Tuế", "Bạch Hổ"],
    position_type: "giap_menh",
    description:
      "Thái Tuế và Bạch Hổ đứng kề hai bên cung Mệnh. Khí đông không trực tiếp tọa nhưng kẹp giữ — như đứng giữa hai vách đá, có chỗ chắn nhưng cũng có chỗ ép. Pha vận này có nét môi trường cứng, người mềm.",
    light_side:
      "Vì có hai khí cứng kẹp, người mang cách này thường được đẩy phải vững — không có cửa mềm, phải tự cứng lên. Trưởng thành sớm trong môi trường có áp lực. Có nét hiểu đời thực tế hơn lứa cùng tuổi.",
    shadow_side:
      "Áp lực kẹp lâu có thể tạo nét căng — luôn trong tư thế đề phòng, khó thư giãn. Có thể sinh các phản ứng cơ thể như đau cổ, đau đầu khi căng dài. Bài là tìm khoảng nghỉ thường xuyên, không để khí kẹp thành thường trực.",
    outcome_summary:
      "Áp lực hai bên. Cần khoảng nghỉ định kỳ để không thành căng kinh niên.",
    archetype: "Cây giữa hai vách đá — chỗ chắn cũng là chỗ ép.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "tue_ho_phu_triet",
    vi_label: "Tuế Hổ Phù Triệt",
    category: "vong_thai_tue",
    subcategory: "tue_ho_phu",
    required_stars: ["Thái Tuế", "Bạch Hổ", "Phục Binh", "Triệt"],
    position_type: "cung_menh",
    description:
      "Vòng Tuế Hổ Phù hội đủ thêm Triệt án ngữ. Triệt là khí cắt đột — khi gặp pha đông, khí đông bị cắt làm gián đoạn, cường độ giảm nhưng nhịp lại có nét bất ngờ. Pha vận này có nét đối kháng nhưng không liên tục.",
    light_side:
      "Triệt cắt cường độ của vòng đông — không phải áp lực thường trực, mà có lúc có lúc không. Hợp các giai đoạn cần đối đầu cụ thể, có thời điểm kết thúc rõ. Khi đợt qua, có khoảng phục hồi. Trẻ tuổi đi qua dạng này hay có sức bật tốt hơn lứa.",
    shadow_side:
      "Vì cắt đột, cường độ khi đến rất nhanh — không có thời gian chuẩn bị. Hay có sự kiện bất ngờ trong các năm trùng pha. Cần học làm chậm phản ứng để không quyết khi đang căng. Bài là chuẩn bị nội lực, không phải dự đoán sự kiện.",
    outcome_summary:
      "Đối kháng đứt đoạn. Cần nội lực sẵn để đón đợt khi đến.",
    archetype: "Cơn bão nhanh — đến rồi đi, để lại đất rửa.",
    phai_authority: "thai_thu_lang",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // VÒNG 4 — Đào Không Sát (10 records)
  // ═══════════════════════════════════════════════════════════════════════
  {
    name: "dao_khong_sat_hoi_menh",
    vi_label: "Đào Không Sát hội Mệnh",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Thiên Không", "Kiếp Sát"],
    position_type: "cung_menh",
    description:
      "Đào Hoa, Thiên Không, Kiếp Sát cùng tụ về vùng Mệnh. Đây là pha giao chuyển của vận — không thuộc xuân, không thuộc thu, mà là chỗ các mùa giao nhau, khí đổi nhanh. Khí chung là khí của hấp dẫn cộng với khí của đứt — gặp dễ, mất dễ. Người mang vòng này thường có nét lôi cuốn nhưng đời sống tình cảm có nhịp đứt đoạn.",
    light_side:
      "Có sức hút tự nhiên — người khác chú ý mà không cần phô. Trong các vai liên quan đến giao tiếp, nghệ thuật, công việc cần thẩm mỹ và năng lượng cảm xúc, đây là vốn. Có nét nhạy với thời điểm chín của các mối quan hệ.",
    shadow_side:
      "Đào cộng Không Sát tạo nét gặp dễ — đi cũng dễ. Quan hệ thân mật có nhịp lên xuống nhanh, khó giữ một mối lâu ổn định. Có thể đi qua nhiều bước thử trước khi gặp được mối có gốc. Bài là phân biệt hấp dẫn với gắn bó.",
    outcome_summary:
      "Pha giao mùa — gặp dễ, giữ khó. Bài là đi chậm khi quan hệ mới có dấu hiệu sâu.",
    archetype: "Hoa trong gió — nở đẹp mà cần nơi không gió để đậu.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "thien_khong_tai_menh",
    vi_label: "Thiên Không tại Mệnh",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Thiên Không"],
    position_type: "cung_menh",
    description:
      "Thiên Không tọa thủ tại Mệnh. Khí Thiên Không là khí trống — không phải mất, mà là chỗ dành cho cái chưa hình. Một mình tọa thủ thì khí thiên về phần triết lý — sớm đặt câu hỏi về ý nghĩa, không dễ thỏa mãn với câu trả lời sẵn.",
    light_side:
      "Có chiều sâu suy tư, không hời hợt. Hợp các vai liên quan đến triết học, tôn giáo, nghệ thuật trừu tượng, các nghề cần đặt câu hỏi gốc. Có nét không bám chấp vào vật chất theo nghĩa thường, biết buông khi cần.",
    shadow_side:
      "Khí trống nhiều quá có thể chuyển thành mơ hồ — không định được đích cụ thể, dễ thấy mọi cái đều phù du nên không bắt tay vào việc. Có giai đoạn rỗng cảm xúc, không thấy gì có ý nghĩa. Bài là gieo việc cụ thể để khí trống có chỗ chứa.",
    outcome_summary:
      "Chỗ trống là vốn cho cái chưa hình. Cần gieo việc thật để không thành rỗng.",
    archetype: "Người nhìn trời rộng — biết xa mà cần biết đứng đâu trên đất.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dao_hoa_thien_khong",
    vi_label: "Đào Hoa Thiên Không",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Thiên Không"],
    position_type: "cung_menh",
    description:
      "Đào Hoa gặp Thiên Không. Đào Hoa là khí hấp dẫn, Thiên Không là khí trống — hai khí lại thành người có sức hút mà không bám vào hấp dẫn. Pha vận này tạo nét lãng mạn nhưng có khoảng cách tinh thần.",
    light_side:
      "Có nét đẹp pha chiều sâu — không phải đẹp bề mặt, mà có gì đó để người khác muốn đến gần để hiểu. Hợp các vai nghệ thuật, sáng tác, văn chương. Trong quan hệ thân mật, biết khi nào nên gần, khi nào nên cho không gian.",
    shadow_side:
      "Vì có khoảng trống, các quan hệ thân mật hay có nét không trọn vẹn — đối phương cảm thấy không nắm hết được mình. Có thể có chuỗi quan hệ ngắn, dừng ở giai đoạn thân quen mà không đi tới gắn bó dài. Bài là biết khi nào nên đóng cửa trống lại.",
    outcome_summary:
      "Hấp dẫn pha không. Bài là biết khi nào cần lấp khoảng trống cho người gần.",
    archetype: "Hoa nở trên núi xa — đẹp mà ít người đến được.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "kiep_sat_hoa_ky",
    vi_label: "Kiếp Sát Hóa Kỵ",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Kiếp Sát", "Hóa Kỵ"],
    position_type: "cung_menh",
    description:
      "Kiếp Sát gặp Hóa Kỵ. Kiếp Sát là khí cướp — không theo nghĩa đen, mà là khí mất đột ngột. Hóa Kỵ là khí kẹt — hai khí lại thành nét đời sống có những vùng phải buông không tự nguyện. Pha vận này nặng cảm xúc, đòi hỏi học chấp nhận sớm.",
    light_side:
      "Vì đi qua các đoạn phải buông sớm, người mang cách này thường có chiều sâu hiểu đời. Biết cái gì là quan trọng thực sự, không phí thời gian vào cái phụ. Có nét trầm tĩnh trước biến cố mà người khác hoảng.",
    shadow_side:
      "Hai khí nặng cộng nhau tạo các giai đoạn khó — có thể có mất mát về tài chính, quan hệ, hoặc sức khỏe trong các năm trùng pha. Hay có nét lo trước khi việc đến. Bài là không lẫn dự đoán với hiện tại — sống đủ ở giây hiện tại.",
    outcome_summary:
      "Có vùng phải buông. Bài là học chấp nhận mà không co lại.",
    archetype: "Người đứng trước bãi biển sau bão — biết nhặt còn lại.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dao_khong_sat_tang_tue_dieu",
    vi_label: "Đào Không Sát Tang Tuế Điếu",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Thiên Không", "Kiếp Sát", "Tang Môn", "Tuế Phá", "Điếu Khách"],
    position_type: "cung_menh",
    description:
      "Hai vòng cùng tụ về vùng Mệnh — vòng Đào Không Sát và vòng Tang Tuế Điếu. Pha giao mùa cộng pha thu tạo nét đời sống có nhiều đoạn chuyển — quan hệ đến đi nhanh, mất mát đi cùng với gặp gỡ. Đây là cách phức, đòi hỏi bản thể đủ vững để đi qua.",
    light_side:
      "Có chiều sâu trải nghiệm hiếm — đi qua nhiều dạng quan hệ, hiểu nhiều tầng cảm xúc. Hợp các vai liên quan đến nghệ thuật, viết lách, tâm lý, công việc cần độ thấm sâu. Lời nói có chất, không hời.",
    shadow_side:
      "Hai vòng cùng nặng tạo các giai đoạn dày cảm xúc — có thể có chuỗi sự kiện đan xen làm khó phục hồi giữa hai đợt. Quan hệ thân mật có nhịp ngắn, hay có cảm giác đời mình nhiều biến hơn người. Bài là cho mình khoảng nghỉ giữa các đợt.",
    outcome_summary:
      "Đời nhiều biến đan xen. Bài là biết đặt khoảng phục hồi để không cạn.",
    archetype: "Người đi qua nhiều mùa — biết mỗi mùa có vị riêng.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "thien_khong_tu_vi",
    vi_label: "Thiên Không Tử Vi",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Thiên Không", "Tử Vi"],
    position_type: "cung_menh",
    description:
      "Thiên Không gặp Tử Vi. Thiên Không là khí trống, Tử Vi là khí chủ — hai khí lại thành người đứng đầu mà không bám vào vai. Pha vận này tạo nét lãnh đạo có chiều triết, không ham quyền theo nghĩa thường.",
    light_side:
      "Có khả năng đứng vai chính mà không lệ thuộc vào nó — biết khi nào nên giữ, khi nào nên buông. Hợp các vai cần đứng đầu mà cũng cần độ buông — nghệ sĩ trưởng nhóm, người dẫn dắt cộng đồng tinh thần, nhà giáo cấp cao.",
    shadow_side:
      "Khí trống làm khí chủ không tròn — có thể thấy vai mình đang giữ là rỗng, sinh nét không thiết tha. Hay đi qua các giai đoạn từ chức bất ngờ, đổi hướng lớn. Bài là phân biệt buông đúng lúc với buông vì chán.",
    outcome_summary:
      "Đứng đầu mà không bám. Cần phân biệt buông trí tuệ với buông cảm tính.",
    archetype: "Vua ngồi trên ngai trống — biết ngai chỉ là chỗ ngồi.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "thien_khong_vu_khuc",
    vi_label: "Thiên Không Vũ Khúc",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Thiên Không", "Vũ Khúc"],
    position_type: "cung_menh",
    description:
      "Thiên Không gặp Vũ Khúc. Thiên Không là khí trống, Vũ Khúc là khí tài tinh — hai khí lại thành người làm tài chính mà không bám vào tiền theo nghĩa thường. Pha vận này tạo nét tài lộc có nhịp, không liên tục.",
    light_side:
      "Có cái nhìn về tiền có chiều — biết tiền là phương tiện, không phải đích. Hợp các vai liên quan đến tài chính có triết — quản lý quỹ với mục tiêu, đầu tư có giá trị, công việc liên quan đến cho đi. Khi giàu thì biết dùng, khi nghèo cũng không hoảng.",
    shadow_side:
      "Khí trống làm tài tinh không bám đất — tiền vào ra theo nhịp, có giai đoạn thiếu hụt bất ngờ. Có thể đầu tư vào việc người khác thấy mơ hồ. Hay có giai đoạn cho đi rồi không thu lại đủ. Bài là biết khi nào cần giữ.",
    outcome_summary:
      "Tài có chiều, không có mặt đất bám. Cần học giữ phần tối thiểu.",
    archetype: "Người chở thuyền chứa vàng — biết vàng quý mà không chìm theo.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dao_khong_sat_triet",
    vi_label: "Đào Không Sát Triệt",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Thiên Không", "Kiếp Sát", "Triệt"],
    position_type: "cung_menh",
    description:
      "Phản cách. Vòng Đào Không Sát hội đủ thêm Triệt án ngữ. Triệt là khí cắt đột — khi gặp pha giao chuyển, khí đổi mùa bị cắt thành các đoạn rời, không liền. Pha vận này có nét quan hệ đến đi rõ ràng từng đợt.",
    light_side:
      "Triệt cắt cường độ của vòng — không phải hấp dẫn liên tục, mà có chu kỳ rõ. Trẻ tuổi đi qua dạng này hay học nhanh về quan hệ, vì các đợt có ranh giới rõ. Khi một đợt khép, có thời gian phục hồi rõ trước đợt sau.",
    shadow_side:
      "Cắt đột làm các quan hệ kết thúc bất ngờ — không có giai đoạn nguội từ từ. Có thể có nét thất vọng với cách quan hệ bị cắt khi chưa muốn. Bài là biết các đợt đến đi không phụ thuộc hoàn toàn vào mình, không tự trách.",
    outcome_summary:
      "Quan hệ theo đợt, có ranh giới rõ. Bài là không lẫn cắt bên ngoài với lỗi bên trong.",
    archetype: "Hoa nở rồi rụng theo gió — không phải lỗi của hoa.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dao_khong_sat_tuan",
    vi_label: "Đào Không Sát Tuần",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Thiên Không", "Kiếp Sát", "Tuần"],
    position_type: "cung_menh",
    description:
      "Vòng Đào Không Sát hội đủ thêm Tuần án ngữ. Tuần là khí làm chậm — khi gặp pha giao mùa, khí đổi mùa được kéo dài, không cắt nhưng cũng không nhanh. Pha vận này có nét quan hệ đi chậm, ít cường độ cao.",
    light_side:
      "Tuần làm dịu cường độ vòng — quan hệ đến từ từ, mất từ từ, có thời gian thấm. Hợp các giai đoạn cần học từ trải nghiệm dài. Có nét chín hơn so với cường độ thường của vòng. Trong các vai sáng tác, có chất chiều sâu.",
    shadow_side:
      "Vì khí được kéo dài, các giai đoạn lẽ ra phải khép lại bị giữ lâu hơn cần — quan hệ đã hết duyên mà không dứt được, cảm xúc đã qua mà chưa buông. Hay có nét nuối tiếc kéo. Bài là biết đặt cột mốc cho mình.",
    outcome_summary:
      "Quan hệ kéo dài. Bài là biết khi nào đủ, để đứng dậy.",
    archetype: "Hoa cuối mùa — đẹp mà cần biết khi mùa đã qua.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "dao_hoa_kiep_sat_giap_menh",
    vi_label: "Đào Hoa Kiếp Sát giáp Mệnh",
    category: "vong_thai_tue",
    subcategory: "dao_khong_sat",
    required_stars: ["Đào Hoa", "Kiếp Sát"],
    position_type: "giap_menh",
    description:
      "Đào Hoa và Kiếp Sát đứng kề hai bên cung Mệnh. Hai khí không trực tiếp tọa nhưng kẹp giữ — như hấp dẫn ở một bên, đứt ở bên kia. Pha vận này có nét môi trường nhiều cám dỗ và rủi ro, người ở giữa.",
    light_side:
      "Vì có hai khí kẹp ở ngoài, người mang cách này thường nhạy với cả mặt sáng và mặt khuất của các quan hệ ngay từ sớm. Có khả năng đọc tình huống — biết khi nào người tiếp cận có ý tốt, khi nào có ý lợi dụng. Trưởng thành sớm trong các quan hệ.",
    shadow_side:
      "Hai khí ở sát có thể làm bản thân thấy lưỡng lự — vừa muốn đến gần vừa thấy có gì đó cần đề phòng. Trong các giai đoạn nặng, hay có người tiếp cận với mục đích không rõ ràng. Bài là tin trực giác, không phớt lờ tín hiệu nhỏ.",
    outcome_summary:
      "Môi trường có hấp dẫn lẫn rủi ro. Cần tin tín hiệu nhỏ ngay từ đầu.",
    archetype: "Người đi giữa hai bờ — bên hoa, bên đá ngầm.",
    phai_authority: "thai_thu_lang",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// voice validator
// ────────────────────────────────────────────────────────────────────────────
const BANNED_TOKENS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\btinh diệu\b/i, label: "tinh diệu" },
  { pattern: /\bchính diệu\b/i, label: "chính diệu" },
  { pattern: /\bphận Mệnh\b/i, label: "phận Mệnh" },
  { pattern: /\bcấu hình\b/i, label: "cấu hình" },
  { pattern: /\bmiếu địa\b/i, label: "miếu địa" },
  { pattern: /\bhãm địa\b/i, label: "hãm địa" },
  { pattern: /\bHợp [A-ZÀ-Ỹ]/, label: "Hợp X" },
  { pattern: /\bKhông hợp\b/i, label: "Không hợp" },
  { pattern: /\bTheo phái Việt\b/i, label: "Theo phái Việt" },
  { pattern: /\bphái Bắc\b/i, label: "phái Bắc" },
  { pattern: /\bphái Nam\b/i, label: "phái Nam" },
  { pattern: /\btai họa\b/i, label: "tai họa" },
  { pattern: /\bđau khổ\b/i, label: "đau khổ" },
  { pattern: /\bchết chóc\b/i, label: "chết chóc" },
  // English code-switch — common ones
  { pattern: /\b(the|and|with|will|that|this|when|where|what|how|why|who|because|however|therefore|moreover|although|while)\b/i, label: "English code-switch" },
  { pattern: /\b(person|people|life|love|career|family|destiny|fate|character|nature|energy|element|spirit|soul|mind|heart|body)\b/i, label: "English code-switch" },
];

function validateVoice(records: CachCucRecord[]): { ok: boolean; violations: Array<{ name: string; field: string; token: string; snippet: string }> } {
  const violations: Array<{ name: string; field: string; token: string; snippet: string }> = [];
  const fields: Array<keyof CachCucRecord> = ["description", "light_side", "shadow_side", "outcome_summary", "archetype", "vi_label"];
  for (const rec of records) {
    for (const field of fields) {
      const text = String(rec[field] ?? "");
      for (const { pattern, label } of BANNED_TOKENS) {
        const m = pattern.exec(text);
        if (m) {
          const start = Math.max(0, m.index - 20);
          const end = Math.min(text.length, m.index + m[0].length + 20);
          violations.push({
            name: rec.name,
            field: String(field),
            token: label,
            snippet: text.slice(start, end),
          });
        }
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────
async function main() {
  console.log("─".repeat(72));
  console.log("Migration 062 — CC4 Cách cục vòng Thái Tuế");
  console.log(`  Mode: ${DRY_RUN ? "DRY-RUN (no DB hit)" : "LIVE"}`);
  console.log(`  Records: ${RECORDS.length}`);
  console.log("─".repeat(72));

  // 1. Voice validation
  const v = validateVoice(RECORDS);
  if (!v.ok) {
    console.error(`\n✗ Voice validator: ${v.violations.length} violations`);
    for (const vio of v.violations) {
      console.error(`  [${vio.name}] field=${vio.field} token="${vio.token}" :: ...${vio.snippet}...`);
    }
    process.exit(1);
  }
  console.log(`✓ ${RECORDS.length} records validated, 0 banned tokens`);

  // 2. Schema sanity
  const subcategoryCount = RECORDS.reduce<Record<string, number>>((acc, r) => {
    acc[r.subcategory] = (acc[r.subcategory] ?? 0) + 1;
    return acc;
  }, {});
  console.log("\nBy subcategory:");
  for (const [sub, n] of Object.entries(subcategoryCount)) {
    console.log(`  ${sub.padEnd(20)} ${n} records`);
  }

  // 3. Print records summary
  console.log("\nRecords:");
  for (const r of RECORDS) {
    console.log(`  [${r.subcategory.padEnd(15)}] ${r.vi_label.padEnd(40)} stars=[${r.required_stars.join(", ")}]`);
  }

  if (DRY_RUN) {
    console.log("\n─".repeat(72));
    console.log("DRY-RUN complete — không hit DB.");
    console.log("Live apply: npx tsx scripts/apply-migration-062-cc4-cach-cuc-vong-thai-tue.ts");
    console.log("─".repeat(72));
    return;
  }

  // 4. Live apply
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    console.error("✗ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY/PUBLISHABLE_KEY in .env.local");
    process.exit(1);
  }
  const sb = createClient(url, key);

  let upserted = 0;
  let failed = 0;
  for (const r of RECORDS) {
    const { error } = await sb
      .from("tuvi_cach_cuc")
      .upsert(
        {
          name: r.name,
          vi_label: r.vi_label,
          category: r.category,
          subcategory: r.subcategory,
          required_stars: r.required_stars,
          position_type: r.position_type,
          description: r.description,
          light_side: r.light_side,
          shadow_side: r.shadow_side,
          outcome_summary: r.outcome_summary,
          archetype: r.archetype,
          phai_authority: r.phai_authority,
          last_authored_at: new Date().toISOString(),
          authored_by: "claude-code-agent-cc4",
        },
        { onConflict: "name" },
      );
    if (error) {
      console.error(`✗ [${r.name}] ${error.message}`);
      failed++;
    } else {
      upserted++;
    }
  }

  console.log("\n─".repeat(72));
  console.log(`✓ Upserted: ${upserted}`);
  if (failed > 0) console.log(`✗ Failed:   ${failed}`);
  console.log("─".repeat(72));
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
