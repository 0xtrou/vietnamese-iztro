#!/usr/bin/env -S npx tsx
/**
 * Migration 051 — C6b: Hóa Lộc RECEIVE × 144 rows × Nam Phái rewrite (Thái Thứ Lang).
 *
 * Sprint 2 — bulk rewrite phi hóa receive content theo Việt phái + voice-guide v1.2.
 * Đối ứng với C6a (emit). Cùng 144 cặp (12 source × 12 target × mutagen=loc) trong
 * `tuvi_phi_hoa_receive`, nhưng perspective ngược: focus vào TARGET palace nhận khí,
 * không phải SOURCE palace phát.
 *
 * Frame:
 *   EMIT  (C6a): "[Source] xuất khí Lộc đến [Target]" — bản thể source phát.
 *   RECEIVE (C6b): "[Target] nhận khí Lộc từ [Source]" — target được nuôi/tô bồi.
 *
 * Voice nhấn:
 *   - Target: nhận gì, vùng đời sống nào được tô bồi
 *   - Source: nguồn từ đâu (qualifier riêng cho source palace)
 *
 * Voice rules — STRICT (theo voice-guide v1.2):
 *   - Register 30/70 (Hán-Việt ~30% cho tên cung/sao/Tứ Hóa, tiếng Việt hiện đại ~70%)
 *   - Phi hóa verb: nhập / xuất (KHÔNG bay/đáp/rơi vào context Hóa)
 *   - "lĩnh vực / vùng đời sống" cho palace
 *   - KHÔNG predict, KHÔNG English, KHÔNG phái compare
 *   - KHÔNG banned tokens: "tinh diệu", "chính diệu", "phận Mệnh", "cấu hình",
 *     "miếu địa", "hãm địa", "đăng đàn", "lạc hãm tột"
 *   - KHÔNG moralize "Lộc = tốt" — Lộc là dòng chảy thuận, có mặt sáng + mặt khuất
 *
 * Cấu trúc mỗi meaning (4 đoạn, 280-380 từ):
 *   1. Headline + dòng đến: "**Phi Lộc nhập [Target] ← [Source]** — ..." (hoặc tự hóa)
 *   2. Cách đắc khí: lĩnh vực target được tô bồi đúng tần số
 *   3. Cách lệch hướng: dòng chảy thành lệ thuộc / thâu mà không tỏa
 *   4. Tự xét: 1-2 quan sát declarative, KHÔNG kết bằng câu hỏi
 *
 * Tracking columns:
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c6b'
 *
 * Composite key UPSERT: (target_palace, source_palace, mutagen_key)
 * Idempotent: re-run safe.
 *
 * Usage:
 *   npx tsx scripts/apply-migration-051-c6b-phi-hoa-loc-receive-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-051-c6b-phi-hoa-loc-receive-nam-phai.ts             # apply live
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
const MUTAGEN: "loc" = "loc";

// ────────────────────────────────────────────────────────────────────────────
// 12 palaces — receive-side definitions
// ────────────────────────────────────────────────────────────────────────────

type Palace =
  | "Mệnh" | "Phụ Mẫu" | "Phúc Đức" | "Điền Trạch"
  | "Quan Lộc" | "Nô Bộc" | "Thiên Di" | "Tật Ách"
  | "Tài Bạch" | "Phu Thê" | "Huynh Đệ" | "Tử Nữ";

const PALACES: Palace[] = [
  "Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch",
  "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách",
  "Tài Bạch", "Phu Thê", "Huynh Đệ", "Tử Nữ",
];

// ────────────────────────────────────────────────────────────────────────────
// TARGET nature — khi cung này NHẬN Lộc, cái gì được tô bồi
// ────────────────────────────────────────────────────────────────────────────

interface TargetSpec {
  name: Palace;
  /** Vùng đời sống — short label for prose. */
  domain: string;
  /** Khi nhận Lộc, cốt cách / lĩnh vực này được nuôi gì. 1 câu, ~20-30 từ. */
  receivedAs: string;
  /** Cách đắc khí target — vai người nhận đúng. ~25-40 từ. */
  rightVoice: string;
  /** Cách lệch hướng target — neo tự ngã / phòng vệ ở đâu khi quá no. ~25-40 từ. */
  driftVoice: string;
  /** Câu tự xét chốt — declarative, không dấu hỏi. ~15-25 từ. */
  closingObservation: string;
}

const TARGETS: Record<Palace, TargetSpec> = {
  "Mệnh": {
    name: "Mệnh",
    domain: "bản thể-cốt cách-cái tôi gốc",
    receivedAs:
      "bản thể được rót khí nuôi cốt cách, dòng chảy đến tô bồi chính cái tôi gốc — không qua trung gian, không cần điều kiện ngoài",
    rightVoice:
      "khí gốc dày tự nhiên, chủ thể đứng vững mà không gồng. Vai người sống đúng dáng mình, ít cần chứng minh; cốt cách càng dùng càng rõ, càng được tin",
    driftVoice:
      "Lộc đầy ở Mệnh thành tự thoả nội tại — chủ thể no rồi không thấy phải vận động, neo tự ngã vào cảm giác đủ. Phòng vệ kiểu trú trong cái tôi đã rõ, ngại bước ra phần đời còn chưa khai",
    closingObservation:
      "khi Mệnh tự đầy, cốt cách cần một vùng để chảy ra — nếu không, dòng phước thành ao tù êm trong",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    domain: "lớp người trên-cha mẹ-thầy-quyền uy",
    receivedAs:
      "lớp quan hệ với người trên được tô bồi, dòng nuôi từ phía dưới rót lên — con với cha mẹ, học trò với thầy, người dưới với cấp trên dày tình hơn",
    rightVoice:
      "tương tác với người trên có hơi ấm, ít va chạm gay gắt. Vai người con/người học có duyên với người dạy mình; bằng cấp-công nhận-quyền thẩm định đến qua kênh thuận chứ không phải tranh giành",
    driftVoice:
      "lộc đến lớp cha-mẹ thành ràng buộc nuôi ngược — chủ thể lo cho người trên đến mức quên phần đời mình, neo tự ngã vào vai người-con-có-hiếu. Phòng vệ kiểu giữ uy quyền trên cao, không dám vượt khuôn người dạy",
    closingObservation:
      "Lộc về Phụ Mẫu nuôi đường truyền nghiệp — bản thể có gốc thì mới đi xa được; bản thể bị gốc giữ chân thì không đi được",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    domain: "phước nền-an lạc nội tâm-tâm linh",
    receivedAs:
      "vùng phước nền và đời sống bên trong được tô bồi, dòng chảy thấm vào tầng sâu — nơi cảm giác đủ và an cư trú, không phải nơi vận động bên ngoài",
    rightVoice:
      "an khí thuận, không phải gắng tu mà tâm vẫn lành. Vai người có duyên với tinh thần-thiền-tịnh, sống được trong yên mà không cần kích thích. Phước tổ tiên bồi đắp lặng, đến qua kênh nội",
    driftVoice:
      "Lộc về Phúc Đức thành an lạc trốn việc — chủ thể dùng cảm giác đủ để né phần đời cần va đập, neo tự ngã vào hình ảnh người-tu-tâm. Phòng vệ kiểu rút vào tầng sâu, để mặc tầng nông tự xoay",
    closingObservation:
      "phước được nuôi mà không dùng thì tắc — Phúc Đức cần Mệnh-Tài-Quan để khí tĩnh chuyển thành dụng",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    domain: "tổ ấm-bất động sản-kho tích",
    receivedAs:
      "vùng địa thế-không gian sống-kho tích được tô bồi, dòng chảy đáp xuống nơi chốn mình giữ — nhà có khí, đất sinh đất, kho dày qua thời gian",
    rightVoice:
      "tổ ấm có hơi ấm, kho không hụt. Vai người có chốn ổn để rút về sau ngày dài; càng ở nơi mình lâu càng thấm, đất và người cùng dày lên một nhịp. Tài sản tích tụ tự nhiên, không phải ép",
    driftVoice:
      "Lộc về Điền Trạch thành thâu mà không tỏa — chủ thể trú trong bốn bức tường, neo tự ngã vào tài sản. Phòng vệ kiểu dọn-sửa-mua-thêm để cảm thấy đủ, mà cảm giác đủ không bao giờ ra khỏi cửa",
    closingObservation:
      "kho đầy là khí dày — khí dày mà không có vùng để chảy ra thì thành nặng, không thành bồi",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    domain: "sự nghiệp-vai trò công cộng-thanh danh",
    receivedAs:
      "vùng sự nghiệp và vai trò công khai được tô bồi, dòng chảy rót vào sân khấu mình đứng — vai diễn được công nhận, kênh đóng góp mở dễ hơn",
    rightVoice:
      "công việc có dòng, vai trò ngày càng vừa khít chủ thể. Vai người làm đúng việc của mình, được người khác tin giao; thanh danh đến tự nhiên qua sản phẩm chứ không qua tự đánh bóng",
    driftVoice:
      "Lộc về Quan Lộc thành nghiện sân khấu — chủ thể neo tự ngã vào title và lời khen, không dám rời vai. Phòng vệ kiểu lấp lịch để cảm thấy có giá trị; khi không có việc, cảm giác mình tan",
    closingObservation:
      "vai trò là kênh khí ra — kênh thông thì người nhẹ, kênh tắc thì người chật trong vai mình tự dựng",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    domain: "bạn bè-mạng lưới-cộng sự-quý nhân",
    receivedAs:
      "vùng mạng lưới ngoài huyết thống được tô bồi, dòng chảy đến qua người không cùng máu — bạn, đối tác, quý nhân rót vào vòng giao tiếp một cách thuận",
    rightVoice:
      "vòng quan hệ ngoài có khí ấm, gặp người đúng lúc. Vai người được mạng lưới đỡ, không phải chen mới có chỗ; lộc đi qua kênh giới thiệu-hợp tác-đãi đằng, không phải qua sòng phẳng tính lời",
    driftVoice:
      "Lộc về Nô Bộc thành lệ thuộc đám đông — chủ thể đo giá trị bằng số người quanh mình, neo tự ngã vào vai-có-mạng-lưới-rộng. Phòng vệ kiểu cứ phải đầy lịch hẹn, sợ vắng người là vắng giá trị",
    closingObservation:
      "mạng lưới là chiếc cầu, không phải chỗ ở — Lộc về Nô Bộc dày mà gốc Mệnh mỏng thì cầu không có hai bờ",
  },
  "Thiên Di": {
    name: "Thiên Di",
    domain: "đường ngoài-di chuyển-người lạ-vận hội xa",
    receivedAs:
      "vùng ngoài vùng quen được tô bồi, dòng chảy đến từ phía bên ngoài — đường xa có duyên, người lạ thiện chí, vận hội ngoài cánh cửa quen mở dễ hơn",
    rightVoice:
      "đi xa thuận, ra ngoài nhẹ. Vai người ở đường có khí, gặp ai cũng có chỗ ngồi; di chuyển không phải chạy trốn mà là mở rộng. Khí phước tới qua kênh dịch chuyển-công tác-du học-định cư",
    driftVoice:
      "Lộc về Thiên Di thành nghiện đi không nghỉ — chủ thể không yên trong vùng quen, neo tự ngã vào hình ảnh người-luôn-trên-đường. Phòng vệ kiểu cứ đi để khỏi đối diện mình ở nơi tĩnh",
    closingObservation:
      "đường ngoài đẹp khi có chỗ về — không có chốn neo, đường dài thành chạy, không thành đi",
  },
  "Tật Ách": {
    name: "Tật Ách",
    domain: "thân-vô thức-bóng tối-tổn thương sâu",
    receivedAs:
      "vùng thân thể và lưu vực dưới được tô bồi, dòng chảy thấm xuống tầng cơ thể-vô thức — sức khỏe có nền, phản ứng cơ thể với áp lực dịu, vùng tổn thương được nuôi từ trong",
    rightVoice:
      "thân có khí dày, ít bệnh nặng; tâm có chỗ chạm vào bóng tối mà không sợ. Vai người sống được với mặt khuất của mình, biết tự chữa qua thời gian. Lộc thấm vào lớp sâu, không phải lớp diễn ra ngoài",
    driftVoice:
      "Lộc về Tật Ách thành dưỡng bệnh thành thói — chủ thể neo tự ngã vào vai-người-yếu-được-chiều. Phòng vệ kiểu giữ tổn thương cũ làm giấy thông hành, lấy bệnh nhẹ làm cớ rút khỏi việc khó",
    closingObservation:
      "thân được nuôi mà không dùng cho việc đáng thì khí thừa thành nặng — Tật Ách dày phải có Mệnh khoẻ song hành",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    domain: "dòng tiền-tài sản di động-quan hệ với vật chất",
    receivedAs:
      "vùng dòng tài và quan hệ với tiền được tô bồi, dòng chảy đến qua kênh tiền lưu chuyển — thu nhập đều, tiêu cũng nhẹ, niềm tin về tiền bớt căng",
    rightVoice:
      "tiền có dòng, không phải săn từng đồng. Vai người làm việc thật và tiền tự đến theo, không phải gọi; khả năng giữ và dùng tiền song hành, không lệch một bên. Khí tài dày mà không khoe",
    driftVoice:
      "Lộc về Tài Bạch thành tin tiền tự đến mãi — chủ thể buông tay khỏi gốc tạo, neo tự ngã vào cảm giác đủ tài. Phòng vệ kiểu tiêu để cảm thấy giàu, hoặc tích để cảm thấy an, không cái nào chạm vào dụng thật",
    closingObservation:
      "tiền là feedback của dòng phước — dòng còn chảy thì tiền còn đến; khi dòng khô, tích bao nhiêu cũng cạn",
  },
  "Phu Thê": {
    name: "Phu Thê",
    domain: "hôn nhân-bạn đời-đối tác cam kết sâu",
    receivedAs:
      "vùng quan hệ thân mật cam kết được tô bồi, dòng chảy đến qua bạn đời — hôn nhân có khí, partner mở đường cho cốt cách phát huy, không phải đối kháng nhau",
    rightVoice:
      "có người cùng đi cùng nhịp, kết nối thân mật là nguồn nội lực chứ không phải gánh. Vai người bạn đời có duyên đỡ vai chủ thể; tình cảm đến qua kênh sâu-bền, không qua kích thích bề mặt",
    driftVoice:
      "Lộc về Phu Thê thành dựa quá vào bạn đời — chủ thể neo tự ngã vào vai có-người-yêu/có-vợ-chồng. Phòng vệ kiểu chỉ thật khi có partner, thiếu partner thì cảm giác mình mất hình; có thể chiều partner để giữ, mà chiều quá thì mất ranh",
    closingObservation:
      "Lộc qua bạn đời nuôi gốc khi hai người cùng đứng — khi một bên dựa cả vào bên kia, dòng chảy thành đường một chiều",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    domain: "anh chị em-bạn cốt cán-đồng đẳng tình nghĩa",
    receivedAs:
      "vùng quan hệ ngang vai gốc được tô bồi, dòng chảy đến qua anh chị em ruột và bạn-như-anh-em — vòng đồng đẳng huyết thống/cốt cán dày tình",
    rightVoice:
      "có người cùng tầng để dựa, vòng trong tin cậy được. Vai người có chỗ đỡ cảm xúc nguyên thủy, không cô đơn ngầm. Lộc đi qua kênh tình ngang vai, không qua sòng phẳng dụng-lợi; chia ngọt sẻ bùi tự nhiên",
    driftVoice:
      "Lộc về Huynh Đệ thành cả nể trong nhà — chủ thể neo tự ngã vào vai người-đứng-ra-lo-cho-anh-em. Phòng vệ kiểu đặt vòng trong lên trên giới hạn cá nhân, lo cho cả nhóm đến mức phần mình hụt",
    closingObservation:
      "tình ngang vai dày khi có biên giới rõ — không có biên thì tình thành dây, không thành chỗ dựa",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    domain: "con cái-học trò-dự án sinh ra từ mình-sáng tạo",
    receivedAs:
      "vùng kế thừa và sinh lực sáng tạo được tô bồi, dòng chảy đến qua con-học trò-sản phẩm sinh ra từ mình — phần nuôi dưỡng cái mới có khí",
    rightVoice:
      "thứ mình sinh ra có dòng tự đi, không phải gồng để giữ. Vai người nuôi dưỡng có biên giới lành, biết khi nào buông tay cho con/dự án tự đứng. Sáng tạo và sinh khí dày, có chỗ tỏa ra",
    driftVoice:
      "Lộc về Tử Nữ thành kiểm soát cái mình sinh — chủ thể neo tự ngã vào vai cha-mẹ-người-tạo, không buông được. Phòng vệ kiểu coi con/dự án là phần kéo dài của mình, thay vì phần tự đứng",
    closingObservation:
      "sinh ra rồi phải buông được mới gọi là nuôi — giữ chặt thì khí dồn ngược, đứa con cũng không lớn được",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// SOURCE qualifier — cung này XUẤT Lộc thì khí mang dáng gì
// ────────────────────────────────────────────────────────────────────────────

interface SourceSpec {
  name: Palace;
  /** Vùng nguồn — danh từ thuần (không prefix "khí"/"từ"). ~5-12 từ. */
  flavor: string;
  /** Kênh nguồn — qua đường nào. ~15-25 từ. */
  channel: string;
}

const SOURCES: Record<Palace, SourceSpec> = {
  "Mệnh": {
    name: "Mệnh",
    flavor: "bản thể-cốt cách-cái tôi gốc",
    channel: "qua chính chủ thể, qua bản thể đặt vào việc — không qua trung gian, không cần điều kiện ngoài",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    flavor: "lớp người trên-cha mẹ-người dạy",
    channel: "qua cha mẹ, mentor, thầy, lớp người dạy — kênh thừa kế, ơn nghĩa, công nhận chính thức",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    flavor: "phước nền lặng-đời sống tinh thần",
    channel: "qua phước báu tổ tiên và đời sống tinh thần — không hiện rõ kênh, đến qua tích lũy lâu dài",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    flavor: "nơi chốn-kho tích-địa thế",
    channel: "qua nhà cửa, đất đai, không gian sống và tài sản tích lũy — kênh địa lý",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    flavor: "sự nghiệp-vai trò công cộng-thanh danh",
    channel: "qua công việc, vai trò công cộng, sản phẩm và đóng góp được công nhận",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    flavor: "mạng lưới-quý nhân-cộng sự",
    channel: "qua bạn bè, đối tác, người ngoài huyết thống — kênh giới thiệu, đãi đằng, hợp tác",
  },
  "Thiên Di": {
    name: "Thiên Di",
    flavor: "đường ngoài-vận hội xa-người không quen",
    channel: "qua di chuyển, người lạ, môi trường ngoài vùng quen — kênh vận hành ngoại lai",
  },
  "Tật Ách": {
    name: "Tật Ách",
    flavor: "tầng sâu-vô thức-thân thể",
    channel: "qua thân, qua phần khuất, qua việc đối diện tổn thương cũ — kênh chuyển hoá nội tại",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    flavor: "dòng tiền-vật chất lưu chuyển",
    channel: "qua thu nhập, tài sản di động, các giao dịch tiền bạc — kênh vật chất rõ ràng",
  },
  "Phu Thê": {
    name: "Phu Thê",
    flavor: "bạn đời-quan hệ thân mật cam kết",
    channel: "qua vợ/chồng/người yêu sâu — kênh hai người cùng đi, kết nối thân mật làm dòng dẫn",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    flavor: "anh chị em-vòng đồng đẳng cốt cán",
    channel: "qua anh chị em ruột và bạn-như-anh-em — kênh tình ngang vai, vòng trong huyết thống/cốt cán",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    flavor: "thứ sinh ra từ mình-sáng tạo-kế thừa",
    channel: "qua con cái, học trò, dự án mình ấp ủ — kênh nuôi dưỡng cái mới, sinh lực và truyền dạy",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Generator — compose 1 meaning row
// ────────────────────────────────────────────────────────────────────────────

interface MeaningRow {
  target_palace: Palace;
  source_palace: Palace;
  mutagen_key: "loc";
  meaning: string;
}

function composeMeaning(target: Palace, source: Palace): string {
  const T = TARGETS[target];
  const S = SOURCES[source];
  const isSelf = target === source;

  if (isSelf) {
    // Tự hóa Lộc — vùng tự sinh tự dưỡng
    const headline = `**${target} tự hóa Lộc**`;
    const opening =
      `${headline} — thiên can ${target} hóa Lộc tại sao tọa thủ chính cung ${target}, lộc khí phát ra từ ${T.domain} rồi quay lại chính nó. Vùng đời sống này tự rót khí cho chính mình — vòng nội tại trong cùng một lĩnh vực, không lan ra ngoài.`;

    const right =
      `Cách đắc khí: ${T.rightVoice}. Khí Lộc thấm vào tầng sâu của ${T.domain}, nuôi dưỡng được bên trong; vai người không cần kéo từ vùng khác về, có khả năng tự tạo dòng phước trong ranh giới quen.`;

    const drift =
      `Cách lệch hướng: ${T.driftVoice}. Lộc xoay tròn trong một vùng thành tự thoả nhỏ — vùng đời sống này no riêng mà các vùng khác hụt; khí dày một chỗ không chuyển hoá thành dụng cho cốt cách tổng thể.`;

    const close =
      `Tự xét: ${T.closingObservation}. Lộc tự hóa nuôi gốc, mà gốc cần chảy ra thành dòng để khí không thành ao tù.`;

    return [opening, "", right, "", drift, "", close].join("\n");
  }

  // Inter-palace — Phi Lộc nhập [Target] ← [Source]
  const headline = `**Phi Lộc nhập ${target} ← ${source}**`;
  const opening =
    `${headline} — thiên can ${source} hóa Lộc tại sao tọa thủ chính cung ${source}, lộc khí từ ${S.flavor} nhập vào ${T.domain}. ${capitalize(T.receivedAs)}; nguồn đến ${S.channel}.`;

  const right =
    `Cách đắc khí: ${T.rightVoice}. Khí từ ${source} thấm sang ${target} một cách thuận chiều — vai người nhận lộc qua kênh ${shortChannel(source)}, không gồng cũng có dòng. ${target}-${source} tương khí, hai vùng đời sống cùng dày lên một nhịp.`;

  const drift =
    `Cách lệch hướng: ${T.driftVoice}. Khi nguồn từ ${source} mạnh quá, ${target} dễ thành nơi phụ thuộc kênh ấy — lộc đầy mà chân không tự đứng được, một cánh cửa khoá thì cả vùng hụt khí. Phòng vệ kiểu phải giữ kênh ${shortChannel(source)} cho khỏi đứt, mà giữ quá thì kênh thành dây ràng, không còn là dòng chảy.`;

  const close =
    `Tự xét: ${T.closingObservation}. Khi ${target} đủ đầy nhờ ${source}, vai người vẫn cần một gốc tự lập ngoài kênh ấy — Lộc đi qua mới là dòng, Lộc neo lại thành lệ.`;

  return [opening, "", right, "", drift, "", close].join("\n");
}

/** Helper — capitalize first character of a clause (after period). */
function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Helper — short channel label dùng trong mệnh đề. */
function shortChannel(source: Palace): string {
  switch (source) {
    case "Mệnh": return "bản thể-cốt cách";
    case "Phụ Mẫu": return "người trên-cha mẹ-thầy";
    case "Phúc Đức": return "phước nền-tinh thần";
    case "Điền Trạch": return "địa thế-nơi chốn";
    case "Quan Lộc": return "sự nghiệp-vai trò";
    case "Nô Bộc": return "mạng lưới-quý nhân";
    case "Thiên Di": return "đường ngoài-vận hội xa";
    case "Tật Ách": return "thân-tầng sâu";
    case "Tài Bạch": return "dòng tiền-vật chất";
    case "Phu Thê": return "bạn đời-thân mật";
    case "Huynh Đệ": return "anh chị em-vòng cốt cán";
    case "Tử Nữ": return "thứ sinh ra từ mình-sáng tạo";
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Generate 144 rows
// ────────────────────────────────────────────────────────────────────────────

function generateAllRows(): MeaningRow[] {
  const rows: MeaningRow[] = [];
  for (const target of PALACES) {
    for (const source of PALACES) {
      rows.push({
        target_palace: target,
        source_palace: source,
        mutagen_key: MUTAGEN,
        meaning: composeMeaning(target, source),
      });
    }
  }
  return rows;
}

// ────────────────────────────────────────────────────────────────────────────
// Validation — voice/length sanity checks
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "cấu hình",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "đăng đàn",
  "lạc hãm tột",
];

const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
  // also check "Lộc bay" / "Lộc đáp" / "Lộc rơi" without explicit "Hóa"
  /\bLộc\s+(bay|đáp xuống|rơi vào)\b/i,
];

const PREDICTIVE_PATTERNS: RegExp[] = [
  /\bsẽ\s+(giàu|nghèo|ốm|cưới|phát|đổ vỡ|thành công|thất bại)\b/i,
  /\bchắc chắn\b/i,
  /\btất yếu\b/i,
  /\btất sẽ\b/i,
];

const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;

const MORALIZE_LOC: RegExp[] = [
  /\bLộc\s*=\s*tốt\b/i,
  /\bLộc\s+là\s+(điều\s+)?tốt\b/i,
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

interface ValidationIssue {
  target: Palace;
  source: Palace;
  reason: string;
}

function validateRow(row: MeaningRow): string[] {
  const issues: string[] = [];
  const m = row.meaning;
  const lower = m.toLowerCase();

  for (const banned of BANNED_TOKENS) {
    if (lower.includes(banned.toLowerCase())) {
      issues.push(`banned token "${banned}"`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(m)) issues.push(`phi hóa casual verb (cần nhập/xuất)`);
  }
  for (const pat of PREDICTIVE_PATTERNS) {
    if (pat.test(m)) issues.push(`predictive language detected`);
  }
  if (ENGLISH_LEAK.test(m)) issues.push(`English leak detected`);
  for (const pat of MORALIZE_LOC) {
    if (pat.test(m)) issues.push(`moralize Lộc=tốt`);
  }

  // length
  const wc = wordCount(m);
  if (wc < 180 || wc > 420) {
    issues.push(`length ${wc} từ (target 220-380, soft 180-420)`);
  }

  // headline shape
  if (!m.startsWith("**")) {
    issues.push(`headline thiếu **bold** mở đầu`);
  }

  // closing không kết bằng dấu hỏi
  const trimmed = m.trim();
  if (trimmed.endsWith("?")) issues.push(`đoạn kết thúc bằng dấu hỏi`);

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 051 — C6b Hóa Lộc RECEIVE × Nam Phái`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  // 1. Generate
  const rows = generateAllRows();
  console.log(`Generated ${rows.length} rows (expected 144 = 12 target × 12 source × Lộc).`);
  if (rows.length !== 144) {
    console.error(`✗ Expected 144 rows, got ${rows.length}`);
    process.exit(1);
  }

  // 2. Validate offline
  const allIssues: ValidationIssue[] = [];
  for (const r of rows) {
    const issues = validateRow(r);
    for (const reason of issues) {
      allIssues.push({ target: r.target_palace, source: r.source_palace, reason });
    }
  }
  if (allIssues.length > 0) {
    console.log(`✗ Validation failed — ${allIssues.length} issues across ${rows.length} rows:`);
    for (const issue of allIssues.slice(0, 30)) {
      console.log(`  · ${issue.target} ← ${issue.source}: ${issue.reason}`);
    }
    if (allIssues.length > 30) console.log(`  · ... +${allIssues.length - 30} more`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all 144 rows pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 3. Length stats
  const lengths = rows.map((r) => wordCount(r.meaning));
  const minLen = Math.min(...lengths);
  const maxLen = Math.max(...lengths);
  const avgLen = Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length);
  console.log(`Length stats: min=${minLen} từ, max=${maxLen} từ, avg=${avgLen} từ`);
  console.log("─".repeat(72));

  // 4. Sample preview — print 5 distinct combos covering variety
  if (DRY_RUN) {
    const samples: [Palace, Palace][] = [
      ["Tài Bạch", "Mệnh"],          // task spec sample 1
      ["Mệnh", "Phu Thê"],            // task spec sample 2
      ["Phúc Đức", "Quan Lộc"],       // task spec sample 3
      ["Tử Nữ", "Tử Nữ"],             // self-tự-hóa sample
      ["Điền Trạch", "Phụ Mẫu"],     // inheritance flavor
    ];
    for (const [t, s] of samples) {
      const r = rows.find((x) => x.target_palace === t && x.source_palace === s)!;
      console.log(`\n──── SAMPLE: ${t} ← ${s} (${wordCount(r.meaning)} từ) ────`);
      console.log(r.meaning);
    }
    console.log("\n" + "─".repeat(72));
  }

  // 5. Connect Supabase + read BEFORE
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const beforeRes = await sb
    .from("tuvi_phi_hoa_receive")
    .select("target_palace, source_palace, mutagen_key, phai_authority, authored_by, meaning")
    .eq("mutagen_key", MUTAGEN);
  if (beforeRes.error) {
    console.error("Read BEFORE failed:", JSON.stringify(beforeRes.error, null, 2));
    process.exit(1);
  }
  const beforeRows = beforeRes.data ?? [];
  console.log(`BEFORE state: ${beforeRows.length} rows in tuvi_phi_hoa_receive where mutagen_key='loc'`);
  const c6bAuthored = beforeRows.filter((r) => r.authored_by === "claude-code-agent-c6b").length;
  const oldAuthored = beforeRows.filter((r) => r.authored_by !== "claude-code-agent-c6b").length;
  console.log(`  · already by c6b: ${c6bAuthored}`);
  console.log(`  · other authors / null: ${oldAuthored}`);
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-051-c6b-phi-hoa-loc-receive-nam-phai.ts");
    return;
  }

  // 6. UPSERT (live)
  const now = new Date().toISOString();
  const upsertRows = rows.map((r) => ({
    target_palace: r.target_palace,
    source_palace: r.source_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6b",
  }));

  // Batch upsert in chunks to avoid payload limits.
  const BATCH = 36;
  let totalUpserted = 0;
  for (let i = 0; i < upsertRows.length; i += BATCH) {
    const chunk = upsertRows.slice(i, i + BATCH);
    const up = await sb
      .from("tuvi_phi_hoa_receive")
      .upsert(chunk, { onConflict: "target_palace,source_palace,mutagen_key" });
    if (up.error) {
      console.error(`UPSERT batch ${i}-${i + chunk.length} failed:`, JSON.stringify(up.error, null, 2));
      process.exit(1);
    }
    totalUpserted += chunk.length;
    console.log(`  · upserted batch ${i / BATCH + 1} (${totalUpserted}/${upsertRows.length})`);
  }
  console.log(`✓ UPSERT applied — ${totalUpserted} rows.`);
  console.log("─".repeat(72));

  // 7. AFTER state
  const afterRes = await sb
    .from("tuvi_phi_hoa_receive")
    .select("target_palace, source_palace, mutagen_key, phai_authority, authored_by, last_authored_at")
    .eq("mutagen_key", MUTAGEN);
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }
  const afterRows = afterRes.data ?? [];
  const okCount = afterRows.filter(
    (r) => r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c6b",
  ).length;
  console.log(`AFTER state: ${afterRows.length} rows mutagen_key='loc'`);
  console.log(`  · phai=thai_thu_lang, authored_by=c6b: ${okCount}`);

  if (afterRows.length === 144 && okCount === 144) {
    console.log("─".repeat(72));
    console.log(`✓ Migration 051 complete — 144 rows × Hóa Lộc receive × Nam Phái (c6b).`);
  } else {
    console.log(`✗ AFTER check failed — expected 144/144 ok, got ${okCount}/${afterRows.length}.`);
    process.exit(1);
  }
})();
