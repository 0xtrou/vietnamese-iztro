#!/usr/bin/env -S npx tsx
/**
 * Migration 052 — C6c batch: Hóa Quyền emit + receive (288 rows: 144 + 144)
 * × Nam Phái rewrite (Thái Thứ Lang canonical).
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái. Voice: register
 * 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope C6c: 12 cung × 12 cung × 2 chiều (emit + receive) = 288 rows.
 *
 * Hóa Quyền nature (Việt phái — Thái Thứ Lang):
 *   Khí kiểm soát / quyền lực / tự chủ / định hướng / chi phối lĩnh vực /
 *   có sức ép tích cực. Không phải khí phú quý (đó là Lộc), không phải khí
 *   danh tiếng (đó là Khoa), không phải khí ám tắc (đó là Kỵ). Quyền là
 *   khí có lực đẩy + có hướng + có khả năng định hình.
 *
 * Frames:
 *   - EMIT: "Source xuất khí Quyền đến Target" — bản thể source GIA TĂNG
 *     kiểm soát / chi phối lên lĩnh vực target. Source là chủ thể đặt khung.
 *   - RECEIVE: "Target nhận khí Quyền từ Source" — target BỊ CHI PHỐI / được
 *     ĐỊNH HÌNH bởi source. Target là vùng chịu lực, được source dựng khung.
 *   - TỰ HÓA (cùng cung): khí Quyền phát ra rồi quay lại nén vào chính nó —
 *     vùng đời sống ấy tự đặt áp lực lên chính mình, không có trục ngoài.
 *
 * Voice rules — STRICT (per voice-guide.md v1.2):
 *   ✅ Phi hóa verbs: nhập / xuất (đúng kỹ thuật)
 *   ✅ Thuần Việt 100% — KHÔNG English (energy, vibe, level, focus, frame)
 *   ✅ Register 30/70 — Hán-Việt cho tên cung + Tứ Hóa, modern Vietnamese cho prose
 *   ❌ KHÔNG dùng: bay / đáp / rơi (casual phi hóa); tinh diệu / chính diệu;
 *      "Hợp X / Không hợp Y"; value words (tốt / xấu / hung / cát); cấu hình;
 *      phận Mệnh; cốt cách (riêng từ này dùng giới hạn cho prose Mệnh)
 *   ✅ Quyền specific: emphasize CHI PHỐI / ĐỊNH HÌNH / DỰNG KHUNG / NẮM —
 *      KHÔNG "tốt / xấu", chỉ trạng thái khí: đắc thế hay nén thành cứng
 *   ❌ KHÔNG predictive ("sẽ giàu / sẽ thành công")
 *   ❌ KHÔNG kết bằng câu hỏi mở
 *   ✅ Mỗi block kết bằng quan sát declarative
 *
 * Schema (UPSERT theo composite key source_palace + target_palace + mutagen_key):
 *   tuvi_phi_hoa_emit:
 *     - source_palace, target_palace, mutagen_key='quyen', meaning,
 *       phai_authority='thai_thu_lang', viet_source, last_authored_at, authored_by='claude-code-agent-c6c'
 *   tuvi_phi_hoa_receive: same but target_palace + source_palace ordering convention.
 *
 * Idempotent: re-run safe (UPSERT theo PK).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-052-c6c-phi-hoa-quyen-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-052-c6c-phi-hoa-quyen-nam-phai.ts             # apply live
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
// types + 12 cung
// ────────────────────────────────────────────────────────────────────────────

type PalaceName =
  | "Mệnh"
  | "Phụ Mẫu"
  | "Phúc Đức"
  | "Điền Trạch"
  | "Quan Lộc"
  | "Nô Bộc"
  | "Thiên Di"
  | "Tật Ách"
  | "Tài Bạch"
  | "Phu Thê"
  | "Huynh Đệ"
  | "Tử Nữ";

const PALACES: PalaceName[] = [
  "Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc",
  "Thiên Di", "Tật Ách", "Tài Bạch", "Phu Thê", "Huynh Đệ", "Tử Nữ",
];

// ────────────────────────────────────────────────────────────────────────────
// Per-palace personas — vai trò trong Hóa Quyền dynamics
// ────────────────────────────────────────────────────────────────────────────
//
// Mỗi cung có:
//   - shortLabel: tag ngắn dùng trong prose ("bản thể", "kho", "vai công")
//   - emitPersona: khi cung này XUẤT Quyền — nó dùng cái gì để dựng khung
//   - receivePersona: khi cung này NHẬN Quyền — vùng nó là gì, nó được định hình ở mặt nào
//   - selfMutaged: prose riêng cho tự hóa Quyền

interface PalacePersona {
  shortLabel: string;        // ngắn — dùng giữa câu
  domainNoun: string;         // danh từ chính của vùng đời sống
  emitForce: string;          // mệnh đề mô tả nguồn đặt khung khi xuất Quyền — không có dấu chấm cuối
  receiveBecome: string;      // mệnh đề mô tả vùng nhận Quyền chuyển hóa thế nào — không có dấu chấm cuối
  emitLight: string;          // 1 câu light side khi xuất Quyền đắc thế (kết bằng dấu chấm)
  emitShadow: string;         // 1 câu shadow side khi xuất Quyền nén thành áp đặt (kết bằng dấu chấm)
  receiveLight: string;       // 1 câu light side khi nhận Quyền — được dựng khung lành
  receiveShadow: string;      // 1 câu shadow side khi nhận Quyền — bị siết quá tay
}

const P: Record<PalaceName, PalacePersona> = {
  "Mệnh": {
    shortLabel: "bản thể",
    domainNoun: "căn tính",
    emitForce: "ý chí và khí chất bản thể trở thành nguồn đặt khung",
    receiveBecome: "căn tính được dựng khung từ ngoài",
    emitLight: "Người mang có chủ tâm, biết mình muốn gì, đặt nếp sống theo cốt cách thay vì bị môi trường cuốn theo.",
    emitShadow: "Khi nén thành cứng, bản thể áp đặt theo gu cá nhân, không cho người đi cùng khoảng thở.",
    receiveLight: "Căn tính có khung định hình rõ, bản thể đứng vững vì có trục chi phối lành.",
    receiveShadow: "Bản thể bị đè, không tự chọn được cách xuất hiện, sống theo khuôn áp từ ngoài xuống.",
  },
  "Phụ Mẫu": {
    shortLabel: "uy quyền truyền",
    domainNoun: "dòng quyền uy",
    emitForce: "uy quyền cha mẹ và dòng giáo dưỡng làm nguồn đặt khung",
    receiveBecome: "dòng quyền uy được dựng khung mới",
    emitLight: "Có nếp truyền vững, kế thừa khôn ngoan, biết tiếp nhận và biết khi nào đặt lại khung cho thế hệ sau.",
    emitShadow: "Khi nén thành cứng, mang giọng cha mẹ vào nơi không thuộc cha mẹ, áp đặt theo kiểu trên-xuống.",
    receiveLight: "Dòng học và uy quyền có cốt rõ, biết theo ai và biết phản biện ai, không phục tùng mù.",
    receiveShadow: "Bị áp khuôn lên cách tiếp nhận quyền uy, lặp lại lối mòn không qua tỉnh.",
  },
  "Phúc Đức": {
    shortLabel: "nguồn an",
    domainNoun: "phước nền",
    emitForce: "nội an và trục giá trị nền tảng làm nguồn đặt khung",
    receiveBecome: "phước nền và nguồn an được định hình mới",
    emitLight: "Có gốc tinh thần vững, đặt nhịp đời theo nguyên lý sâu, không bị xáo trộn ngoại cảnh kéo đi.",
    emitShadow: "Khi nén thành cứng, áp luân lý và niềm tin riêng lên người khác, biến bài học thành răn dạy.",
    receiveLight: "Nội an có khung định hình, biết mình tựa vào đâu để giữ thăng bằng, không phải mò mẫm.",
    receiveShadow: "An lạc nội tâm bị neo vào điều kiện ngoại cảnh phải đúng, mất tự chủ tinh thần.",
  },
  "Điền Trạch": {
    shortLabel: "kho",
    domainNoun: "lãnh địa",
    emitForce: "kho tích lũy và không gian sống làm nguồn đặt khung",
    receiveBecome: "lãnh địa và không gian sống được dựng khung mới",
    emitLight: "Có chốn vững, sắp xếp đời qua không gian, dùng nhà và kho làm nền cho mọi mặt khác đi tiếp.",
    emitShadow: "Khi nén thành cứng, lấy luật của nhà áp lên người khác, đòi mọi thứ phải theo nếp riêng trong tường.",
    receiveLight: "Kho và chốn có cấu trúc rõ, biết dựng nơi ở thế nào, tích sản theo lộ trình nào.",
    receiveShadow: "Không gian sống bị siết theo khuôn ngoài, mất quyền tự định cách bài trí và tích lũy.",
  },
  "Quan Lộc": {
    shortLabel: "vai công",
    domainNoun: "sự nghiệp",
    emitForce: "vai trò công cộng và lực thực thi làm nguồn đặt khung",
    receiveBecome: "sự nghiệp và vị trí công khai được định hình mới",
    emitLight: "Có vai rõ, biết đứng đâu làm gì, dụng năng lực thực thi để đặt nếp có sức lên người khác.",
    emitShadow: "Khi nén thành cứng, mang giọng văn phòng vào nơi không thuộc văn phòng, biến vai diễn thành mệnh lệnh.",
    receiveLight: "Vai trò xã hội có khung định hình, biết mình đứng vai gì và đứng vai đó vì lý do nào.",
    receiveShadow: "Sự nghiệp bị siết theo khuôn ngoài áp xuống, đóng vai mà không chọn được kịch bản.",
  },
  "Nô Bộc": {
    shortLabel: "mạng lưới",
    domainNoun: "mạng quan hệ vận hành",
    emitForce: "mạng lưới đồng nghiệp-đối tác và lực vận hành làm nguồn đặt khung",
    receiveBecome: "mạng lưới vận hành được định hình mới",
    emitLight: "Có vai trong nhóm, biết dụng người, dựng đội, đặt khung cho tập thể vận hành quanh mình có lực.",
    emitShadow: "Khi nén thành cứng, biến quan hệ thành cấu trúc dùng-bị dùng, áp khung tổ chức lên nơi không thuộc tổ chức.",
    receiveLight: "Mạng lưới có nếp rõ, biết chọn ai vận hành cùng, không bị cuốn theo phong trào.",
    receiveShadow: "Vòng quan hệ bị siết theo khuôn ngoài, mất tự chủ trong việc chọn người đi cùng.",
  },
  "Thiên Di": {
    shortLabel: "đường ra",
    domainNoun: "trường ngoài",
    emitForce: "trường ngoài và lực dịch chuyển làm nguồn đặt khung",
    receiveBecome: "đường ra và môi trường ngoài được định hình mới",
    emitLight: "Có sức tỏa khi ra ngoài, đặt nếp cho trường vận hành rộng, không bị môi trường lạ áp lại.",
    emitShadow: "Khi nén thành cứng, mang luật của mình áp lên đất khách, đòi nơi đến chuyển theo cách mình quen.",
    receiveLight: "Đường ra có khung rõ, biết đi đâu vì lý do gì, không di chuyển theo trào lưu hoặc tránh né.",
    receiveShadow: "Trường ngoài bị siết theo khuôn ngoài, mất tự do dịch chuyển và mở rộng theo nhịp riêng.",
  },
  "Tật Ách": {
    shortLabel: "phần khuất",
    domainNoun: "vô thức và cơ thể",
    emitForce: "vô thức, cơ thể và phần khuất làm nguồn đặt khung",
    receiveBecome: "vô thức và cơ thể được định hình mới",
    emitLight: "Biết dùng tín hiệu cơ thể và phần khuất làm la bàn, không gồng, không phớt lờ tiếng kêu nội tại.",
    emitShadow: "Khi nén thành cứng, để lo âu hoặc phòng vệ vô thức áp lên nơi khác, biến căng thẳng thành luật ngầm.",
    receiveLight: "Phần khuất có khung định hình, biết mình phản ứng thế nào với áp lực, có nếp tự chăm.",
    receiveShadow: "Vô thức bị siết theo khuôn ngoài, cơ thể nén áp lực đến từ đó thành bệnh hoặc kẹt.",
  },
  "Tài Bạch": {
    shortLabel: "dòng tài",
    domainNoun: "tiền và vật chất",
    emitForce: "dòng tài và lực kiếm-giữ làm nguồn đặt khung",
    receiveBecome: "dòng tiền và quan hệ vật chất được định hình mới",
    emitLight: "Có chủ động về tiền, biết kiếm thế nào giữ thế nào, dùng tiền làm công cụ đặt khung có lực.",
    emitShadow: "Khi nén thành cứng, đo mọi thứ qua tiền, áp lên người khác chuẩn vật chất khô, mất chiều sâu.",
    receiveLight: "Dòng tài có cấu trúc rõ, biết tiền tới từ đâu và đi đâu, không phụ thuộc may rủi.",
    receiveShadow: "Lĩnh vực tài chính bị siết theo khuôn ngoài, mất quyền tự định cách tạo và tiêu.",
  },
  "Phu Thê": {
    shortLabel: "vai bạn đời",
    domainNoun: "thân mật cam kết",
    emitForce: "trục thân mật cam kết và vai bạn đời làm nguồn đặt khung",
    receiveBecome: "quan hệ vợ chồng-người yêu được định hình mới",
    emitLight: "Biết đặt nếp đôi, cùng dựng cấu trúc sống chung, vai bạn đời có cốt mà không lấn.",
    emitShadow: "Khi nén thành cứng, áp khung hôn nhân lên người khác, biến tình thân thành luật và đòi hỏi.",
    receiveLight: "Quan hệ thân mật có cấu trúc rõ, biết mình muốn gì ở bạn đời và cộng hưởng quanh trục nào.",
    receiveShadow: "Vai bạn đời bị siết theo khuôn ngoài, mất tự chủ trong việc chọn cách yêu và sống chung.",
  },
  "Huynh Đệ": {
    shortLabel: "vòng cốt cán",
    domainNoun: "đồng đẳng gốc",
    emitForce: "vòng anh em ruột-bạn cốt cán và tình ngang vai làm nguồn đặt khung",
    receiveBecome: "vòng đồng đẳng gốc được định hình mới",
    emitLight: "Có vai trong vòng cốt, biết phân vai trưởng thứ, đặt nếp cho tình ngang hàng có cấu trúc.",
    emitShadow: "Khi nén thành cứng, lấy logic anh em chia phần áp lên người khác, biến tình thành sổ sách.",
    receiveLight: "Vòng cốt cán có khung rõ, biết đứng vai nào với anh em và bạn thân, không tranh ngầm.",
    receiveShadow: "Tình ngang vai bị siết theo khuôn ngoài, mất sự tự nhiên của vòng cốt gốc.",
  },
  "Tử Nữ": {
    shortLabel: "vùng kế thừa",
    domainNoun: "kế thừa và nuôi dưỡng",
    emitForce: "trục con cái-dự án-học trò và lực sinh ra làm nguồn đặt khung",
    receiveBecome: "vùng nuôi dưỡng và sản phẩm sinh ra được định hình mới",
    emitLight: "Biết dựng vai cha mẹ-tác giả-thầy có biên giới, chăm mà không lấn, hướng mà không áp.",
    emitShadow: "Khi nén thành cứng, đặt áp lực sản xuất lên người khác, đòi đứa con-dự án phải đi đường mình vẽ.",
    receiveLight: "Vùng kế thừa có nếp rõ, biết nuôi dưỡng theo lộ trình nào, không bốc đồng đẻ-bỏ.",
    receiveShadow: "Vai nuôi dưỡng bị siết theo khuôn ngoài, mất quyền tự định cách dựng đứa con-dự án.",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Generators — emit + receive
// ────────────────────────────────────────────────────────────────────────────

function emitMeaning(source: PalaceName, target: PalaceName): string {
  const s = P[source];
  const t = P[target];

  if (source === target) {
    // Tự hóa Quyền — khí Quyền vòng nội tại
    return [
      `**${source} tự hóa Quyền** — thiên can ${source} hóa Quyền, khí kiểm soát phát ra từ vùng ${s.domainNoun} rồi quay về nén vào chính nó. Không có trục ngoài để hướng tới: ${s.emitForce}, nhưng lực ấy không lan ra cung khác mà tự đè trên ${s.shortLabel}.`,
      `Cách đắc khí: ${s.emitLight} Khi vận hành lành, vùng ${s.domainNoun} có nếp tự thân, không cần ai phong vai mà tự dựng khung cho chính mình. Quyền nội tại đi qua kỷ luật riêng, không phô trương.`,
      `Cách lệch hướng: ${s.emitShadow} Khi không đắc thế, sức nắm xoay tròn trong vùng ấy thành tự siết, bản nhân tự đòi hỏi cao với chính ${s.shortLabel}, áp luật riêng lên chính phần đời lẽ ra để buông. Vòng tự kỷ luật biến thành vòng tự đè.`,
      `Tự xét: khí Quyền nội tại đang dựng nếp lành cho ${s.shortLabel}, hay đang nén vùng tổn thương qua việc kiểm soát chính mình.`,
    ].join("\n\n");
  }

  return [
    `**${source} xuất Hóa Quyền nhập ${target}** — thiên can ${source} hóa Quyền, ${s.emitForce} cho vùng ${t.domainNoun}. ${source} là nguồn đặt khung, ${target} là vùng được định hình; ${t.shortLabel} chịu lực điều phối từ ${s.shortLabel}.`,
    `Cách đắc khí: ${s.emitLight} ${target} được dựng cấu trúc rõ qua trục ${source}; ${t.receiveLight} Hai vùng cộng hưởng, Quyền đi qua nền chứ không qua tiếng to.`,
    `Cách lệch hướng: ${s.emitShadow} ${target} bị siết theo khuôn ${source} áp xuống, mất khoảng thở riêng. ${t.receiveShadow} Khí Quyền dội vào ${target} thành căng, người đứng trong vai ${target} mệt vì luôn phải vận hành theo logic ${source}.`,
    `Tự xét: lực Quyền từ ${source} đang dựng khung lành cho ${target}, hay đang đè quá tay lên vùng vốn không cần đến mức đó.`,
  ].join("\n\n");
}

function receiveMeaning(target: PalaceName, source: PalaceName): string {
  const s = P[source];
  const t = P[target];

  if (source === target) {
    // Tự hóa Quyền — receive variant cho ma trận đầy đủ
    return [
      `**${target} nhận Hóa Quyền từ chính ${target}** — thiên can ${target} hóa Quyền, vùng ${t.domainNoun} tự đặt khung lên chính nó. Không có nguồn ngoài: ${s.emitForce} rồi quay lại nén vào ${t.shortLabel}, vòng năng lượng kiểm soát đóng kín trong cùng một vùng đời sống.`,
      `Cách đắc khí: ${t.receiveLight} Khi đắc thế, ${t.shortLabel} có cốt tự thân, tự dựng nếp, tự đặt nguyên tắc, không cần phong từ ngoài. Quyền nội tại đi qua kỷ luật riêng, không phô trương.`,
      `Cách lệch hướng: ${t.receiveShadow} Khi nén thành cứng, vùng ${t.domainNoun} tự ép chính nó phải đúng theo khung tự dựng, kiểm tra mãi sửa mãi không buông. Vòng tự kỷ luật chuyển thành vòng tự đè, người mang gồng trong chính phần đời lẽ ra để thở.`,
      `Tự xét: ${t.shortLabel} đang tự dựng cấu trúc lành, hay đang tự siết để khỏi đối diện phần chưa định bên trong.`,
    ].join("\n\n");
  }

  return [
    `**${target} nhận Hóa Quyền từ ${source}** — thiên can ${source} hóa Quyền, ${t.receiveBecome} qua trục ${source}. ${target} là vùng chịu lực, ${source} là nguồn đặt khung; ${s.shortLabel} dựng cấu trúc cho ${t.shortLabel}.`,
    `Cách đắc khí: ${t.receiveLight} Người mang dụng lực điều phối từ ${source} để định hình ${target}; ${s.emitLight} Hai vùng cộng hưởng, ${target} có chỗ đứng vững vì có trục ${source} làm nền.`,
    `Cách lệch hướng: ${t.receiveShadow} Vùng ${t.domainNoun} bị siết theo khuôn ${source} áp xuống, mất tự chủ trong việc tự định khung. ${s.emitShadow} Khí Quyền từ ${source} dội vào ${target} thành nén, vùng nhận lực gồng vì luôn phải theo logic không phải của mình.`,
    `Tự xét: ${target} đang được ${source} dựng khung lành, hay đang bị ${source} áp khuôn mà chính ${t.shortLabel} không cần đến mức đó.`,
  ].join("\n\n");
}

// ────────────────────────────────────────────────────────────────────────────
// Banned tokens validator (per voice-guide v1.2)
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS: { token: string; reason: string }[] = [
  { token: "tinh diệu", reason: "vocab modernization §3.1" },
  { token: "chính diệu", reason: "vocab modernization §3.1" },
  { token: "tạp diệu", reason: "vocab modernization §3.1" },
  { token: "thất thời", reason: "vocab modernization §3.1" },
  { token: "phận Mệnh", reason: "vocab modernization §3.1" },
  // phi hóa casual verbs
  { token: "bay vào", reason: "phi hóa verbs — dùng nhập" },
  { token: "đáp vào", reason: "phi hóa verbs — dùng nhập" },
  { token: "đáp xuống", reason: "phi hóa verbs — dùng nhập" },
  { token: "rơi vào", reason: "phi hóa verbs — dùng nhập" },
  { token: "bắn", reason: "phi hóa verbs — dùng xuất" },
  // value words (standalone)
  { token: " tốt.", reason: "value word — fortune-teller register" },
  { token: " xấu.", reason: "value word — fortune-teller register" },
  { token: " hung dữ", reason: "value word" },
  { token: "may mắn", reason: "value word" },
  // English code-switch (sample probes)
  { token: "energy", reason: "English code-switch §2.1.3" },
  { token: "vibe", reason: "English code-switch" },
  { token: "level", reason: "English code-switch" },
  { token: "focus", reason: "English code-switch" },
  { token: "frame", reason: "English code-switch" },
  { token: "pattern", reason: "English code-switch" },
  { token: "share", reason: "English code-switch" },
  { token: "insight", reason: "English code-switch" },
  // phái compare
  { token: "Bắc phái", reason: "no phái compare in user-facing §v1.2" },
  { token: "Trung phái", reason: "no phái compare in user-facing §v1.2" },
  { token: "Việt phái", reason: "no phái compare in user-facing §v1.2" },
  { token: "phái Bắc", reason: "no phái compare in user-facing §v1.2" },
  { token: "phái Trung", reason: "no phái compare in user-facing §v1.2" },
  { token: "phái Việt", reason: "no phái compare in user-facing §v1.2" },
  // hợp / không hợp judgment
  { token: "Hợp ", reason: "no hợp/không-hợp formation judgments §v1.2" },
  { token: "không hợp", reason: "no hợp/không-hợp formation judgments §v1.2" },
  { token: "Không hợp", reason: "no hợp/không-hợp formation judgments §v1.2" },
  // open-ended question at end
  // (handled separately — check ending punctuation)
];

function checkBanned(text: string): { token: string; reason: string }[] {
  const hits: { token: string; reason: string }[] = [];
  for (const b of BANNED_TOKENS) {
    if (text.includes(b.token)) hits.push(b);
  }
  // Question-mark ending check
  const trimmed = text.trim();
  if (trimmed.endsWith("?")) {
    hits.push({ token: "trailing ?", reason: "no questions at end of luận giải §2.1.7" });
  }
  return hits;
}

// ────────────────────────────────────────────────────────────────────────────
// Build all 288 rows
// ────────────────────────────────────────────────────────────────────────────

interface EmitRow {
  source_palace: PalaceName;
  target_palace: PalaceName;
  mutagen_key: "quyen";
  meaning: string;
}
interface ReceiveRow {
  target_palace: PalaceName;
  source_palace: PalaceName;
  mutagen_key: "quyen";
  meaning: string;
}

function buildEmit(): EmitRow[] {
  const rows: EmitRow[] = [];
  for (const s of PALACES) {
    for (const t of PALACES) {
      rows.push({
        source_palace: s,
        target_palace: t,
        mutagen_key: "quyen",
        meaning: emitMeaning(s, t),
      });
    }
  }
  return rows;
}

function buildReceive(): ReceiveRow[] {
  const rows: ReceiveRow[] = [];
  for (const t of PALACES) {
    for (const s of PALACES) {
      rows.push({
        target_palace: t,
        source_palace: s,
        mutagen_key: "quyen",
        meaning: receiveMeaning(t, s),
      });
    }
  }
  return rows;
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log("Migration 052 — C6c: Hóa Quyền emit + receive × Nam Phái");
  console.log(DRY_RUN ? "Mode: DRY-RUN" : "Mode: LIVE");
  console.log("─".repeat(72));

  // 1. Build rows
  const emitRows = buildEmit();
  const receiveRows = buildReceive();
  console.log(`Built ${emitRows.length} emit rows + ${receiveRows.length} receive rows = ${emitRows.length + receiveRows.length} total.`);
  console.log("─".repeat(72));

  // 2. Validate — every meaning passes banned-token check
  let bannedHits = 0;
  const bannedSamples: string[] = [];
  for (const r of [...emitRows, ...receiveRows]) {
    const hits = checkBanned(r.meaning);
    if (hits.length > 0) {
      bannedHits += hits.length;
      const tag = "source_palace" in r && "target_palace" in r
        ? `${(r as EmitRow).source_palace} → ${(r as EmitRow).target_palace}`
        : `${(r as ReceiveRow).target_palace} ← ${(r as ReceiveRow).source_palace}`;
      bannedSamples.push(`  ${tag}: [${hits.map((h) => h.token).join(", ")}]`);
    }
  }
  if (bannedHits > 0) {
    console.log(`✗ BANNED TOKEN check: ${bannedHits} hits`);
    bannedSamples.slice(0, 10).forEach((s) => console.log(s));
    process.exit(1);
  }
  console.log(`✓ BANNED TOKEN check: 0 hits across ${emitRows.length + receiveRows.length} rows.`);
  console.log("─".repeat(72));

  // 3. Word-count check (target 80–250 từ per cell)
  const charLens = [...emitRows, ...receiveRows].map((r) => r.meaning.length);
  const minLen = Math.min(...charLens);
  const maxLen = Math.max(...charLens);
  const avgLen = Math.round(charLens.reduce((a, b) => a + b, 0) / charLens.length);
  console.log(`Char length: min=${minLen} max=${maxLen} avg=${avgLen}`);
  console.log("─".repeat(72));

  // 4. Print 6 sample combos (3 emit + 3 receive)
  const samplesEmit: [PalaceName, PalaceName][] = [
    ["Mệnh", "Quan Lộc"],
    ["Phụ Mẫu", "Mệnh"],
    ["Tài Bạch", "Mệnh"],
  ];
  const samplesReceive: [PalaceName, PalaceName][] = [
    ["Mệnh", "Quan Lộc"], // target ← source
    ["Phu Thê", "Mệnh"],
    ["Quan Lộc", "Phụ Mẫu"],
  ];

  console.log("=== SAMPLE EMIT (3 cells) ===");
  for (const [src, tgt] of samplesEmit) {
    const r = emitRows.find((x) => x.source_palace === src && x.target_palace === tgt)!;
    console.log(`\n[${src} xuất → ${tgt}]`);
    console.log(r.meaning);
  }
  console.log("\n=== SAMPLE RECEIVE (3 cells) ===");
  for (const [tgt, src] of samplesReceive) {
    const r = receiveRows.find((x) => x.target_palace === tgt && x.source_palace === src)!;
    console.log(`\n[${tgt} ← nhận từ ${src}]`);
    console.log(r.meaning);
  }
  console.log("\n" + "─".repeat(72));

  // 5. Live BEFORE state — count current Quyền rows
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const beforeEmit = await sb
    .from("tuvi_phi_hoa_emit")
    .select("authored_by", { count: "exact" })
    .eq("mutagen_key", "quyen");
  const beforeRec = await sb
    .from("tuvi_phi_hoa_receive")
    .select("authored_by", { count: "exact" })
    .eq("mutagen_key", "quyen");
  console.log(`BEFORE state: emit=${beforeEmit.count}, receive=${beforeRec.count} (mutagen_key=quyen)`);
  const beforeAuthorsEmit = new Set((beforeEmit.data ?? []).map((r) => r.authored_by ?? "null"));
  const beforeAuthorsRec = new Set((beforeRec.data ?? []).map((r) => r.authored_by ?? "null"));
  console.log(`  emit authored_by distinct: ${[...beforeAuthorsEmit].join(", ")}`);
  console.log(`  receive authored_by distinct: ${[...beforeAuthorsRec].join(", ")}`);
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-052-c6c-phi-hoa-quyen-nam-phai.ts");
    return;
  }

  // 6. UPSERT — emit batch
  const now = new Date().toISOString();
  const emitPayload = emitRows.map((r) => ({
    source_palace: r.source_palace,
    target_palace: r.target_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6c",
  }));

  const upEmit = await sb
    .from("tuvi_phi_hoa_emit")
    .upsert(emitPayload, { onConflict: "source_palace,target_palace,mutagen_key" });
  if (upEmit.error) {
    console.error("UPSERT emit failed:", JSON.stringify(upEmit.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT emit: ${emitPayload.length} rows.`);

  // 7. UPSERT — receive batch
  const recPayload = receiveRows.map((r) => ({
    target_palace: r.target_palace,
    source_palace: r.source_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6c",
  }));

  const upRec = await sb
    .from("tuvi_phi_hoa_receive")
    .upsert(recPayload, { onConflict: "target_palace,source_palace,mutagen_key" });
  if (upRec.error) {
    console.error("UPSERT receive failed:", JSON.stringify(upRec.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT receive: ${recPayload.length} rows.`);
  console.log("─".repeat(72));

  // 8. AFTER state
  const afterEmit = await sb
    .from("tuvi_phi_hoa_emit")
    .select("authored_by", { count: "exact" })
    .eq("mutagen_key", "quyen")
    .eq("authored_by", "claude-code-agent-c6c");
  const afterRec = await sb
    .from("tuvi_phi_hoa_receive")
    .select("authored_by", { count: "exact" })
    .eq("mutagen_key", "quyen")
    .eq("authored_by", "claude-code-agent-c6c");
  console.log(`AFTER state: emit c6c=${afterEmit.count}/144, receive c6c=${afterRec.count}/144`);

  if (afterEmit.count === 144 && afterRec.count === 144) {
    console.log(`✓ Migration 052 complete — 288 rows (144 emit + 144 receive) authored by claude-code-agent-c6c, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER count check failed.`);
    process.exit(1);
  }
})();
