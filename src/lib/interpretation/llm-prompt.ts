import type { Layer, Frame } from "./types";
import { LAYER_LABELS_BY_FRAME } from "./types";
import { ELEMENT_LABELS, type Element } from "@/lib/star-elements";
import type { ChartHighlights, DomainContext, OverviewDomain, PalaceSnapshot } from "./overview";
import { DOMAIN_LABELS, DOMAIN_DESCRIPTIONS } from "./overview";
import { originOf, type PalaceDimension } from "@/lib/palace-meanings";
import type { MutagenKey } from "@/lib/iztro-service";
import { DOI_SONG_RULES, TTL_VOICE, layerVoice, buildDoiSongFormat, palaceHeading, DOMAIN_HEADINGS } from "@/lib/server/doi-song-prompt";
import { MUTAGEN_LABELS, TU_HOA_LABELS, TU_HOA_MEANINGS } from "@/lib/iztro-service";

const CACH_TYPE_TAG: Record<string, string> = {
  ky_cach: "kỳ cách",
  phan_vi_ky_cach: "phản vi kỳ cách",
  pha_cach: "phá cách",
  dac_cach_bi_pha: "đắc cách hạn chế",
  dac_biet: "cách đặc biệt",
  cach: "",
};
/** Hạng + loại của một cách (kinh điển / phụ; kỳ cách, phản vi kỳ cách, phá cách) cho payload LLM. */
function patternTag(p: { tier?: string; cachType?: string }): string {
  if (!p.tier && !p.cachType) return "";
  const parts = [p.tier === "phu" ? "phối hợp phụ" : "cách kinh điển", CACH_TYPE_TAG[p.cachType ?? "cach"]].filter(Boolean);
  return ` [${parts.join(" · ")}]`;
}

export interface PartnerRelation {
  partner: string;
  partnerPalace: string;
  meaning: string;
  partnerStars?: {
    major: { name: string; brightness?: string; mutagen?: string }[];
    minor: { name: string; brightness?: string }[];
  };
}

export interface TptcPalaceInfo {
  branch: string;
  palace: string;
  majorStars: { name: string; brightness?: string; mutagen?: string }[];
  minorStars: { name: string; brightness?: string }[];
  selfMutagens?: MutagenKey[];
}

/** Vòng Tràng Sinh (chỉ cấu trúc — luồng cung/tổng quan cũ không nạp văn xuôi từ DB). */
export interface TrangSinhPayload {
  stage: string;
  triadLabel: string;
  groupLabel: string;
  /** "Cung(chi)=Sao" — 3 cung–sao của bộ tam hợp. */
  members: string[];
}

const TRANG_SINH_NOTE =
  "Vòng Tràng Sinh = 12 sao an theo Cục, chia 4 bộ tam hợp; mỗi bộ rơi vào một nhóm cung. Đọc như nhịp vận hành (khởi, thịnh, thu, ẩn) của vùng đời sống, theo khung phản chiếu — không phải tuổi thọ, cát/hung hay tiên đoán.";

export interface LLMRequestPayload {
  chartId: string;
  layer: Layer;
  frame: Frame;
  palaceName: string;
  palaceBranch: string;
  heavenlyStem: string;
  palaceDimensions?: PalaceDimension[];
  majorStars: { name: string; brightness?: string; mutagen?: string; element?: Element }[];
  minorStars: { name: string; brightness?: string; element?: Element }[];
  adjectiveStars: { name: string; element?: Element }[];
  trangSinh?: TrangSinhPayload | null;
  rings?: {
    suiqian12: string;     // Vòng Thái Tuế
    jiangqian12: string;   // Vòng Tướng Tiền
    boshi12: string;       // Vòng Bác Sĩ
    changsheng12: string;  // Vòng Tràng Sinh
  };
  branchContext?: {
    archetype: string;
    tendencies: string;
    nhiHop?: PartnerRelation | null;
    lucXung?: PartnerRelation | null;
    lucHai?: PartnerRelation | null;
  };
  tamPhuongTuChinh?: {
    trine1: TptcPalaceInfo;
    trine2: TptcPalaceInfo;
    opposition: TptcPalaceInfo;
  };
  selfMutagens?: MutagenKey[];
  detectedPatterns: { name: string; stars?: string[]; evidence?: string; lyDoLoai?: string; tier?: "kinh_dien" | "phu"; cachType?: string }[];
  axisName?: string | null;
  triangleName?: string | null;
  periodLabel: string;
  phiHoaSummary: string[];
  natalAnchor: { soulBranch: string; bodyBranch: string; fiveElements?: string };
  birth: {
    name: string;
    gender: string;
    dateLabel: string;
    timeLabel: string;
  };
}

/**
 * Voice + style rules per `docs/voice-guide.md` v1.2 — inject sau LANGUAGE_RULE.
 * Hard rules cho mọi luận giải (palace + overview + star + synthesis).
 *
 * Bao gồm:
 *  - No predictive language (sẽ giàu/ốm/cưới...)
 *  - No fortune-teller value words (tốt/xấu/may/xui)
 *  - No code-switching to English
 *  - No open-ended questions at end of luận giải block
 *  - No hypotheticals about stars/mutagens NOT present in chart
 *  - Proper Tử Vi terminology (nhập/xuất, tọa thủ/tá thủ/đồng cung/đối/hội chiếu)
 *  - Việt phái grounding (Thái Thứ Lang canonical)
 */
const VOICE_RULES = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "QUY TẮC VĂN PHONG — voice-guide.md v1.2 (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  "",
  "1. KHÔNG TIÊN ĐOÁN — đây là phản chiếu, không phải bói:",
  "   • Cấm: 'sẽ giàu', 'sẽ ốm', 'sẽ cưới năm 28', 'đến năm X bạn sẽ...', 'tất sẽ phát'",
  "   • Cấm: 'chắc chắn', 'tất yếu', 'phải', 'không thể tránh', 'đã định'",
  "   • Cấm tiên đoán mềm: 'có khả năng cao sẽ...', 'thường thì sẽ...'",
  "   • Cấm hứa hẹn kết quả: 'sẽ thành công', 'sẽ đổ vỡ', 'sẽ vượt qua'",
  "   ✓ Thay bằng: mô tả cách cục HIỆN TẠI ('Đại Hạn này cư tại cung có Vũ Khúc Hóa Lộc tọa thủ — khí tài tụ về vùng năng lực hành động.')",
  "",
  "2. KHÔNG NHÃN GIÁ TRỊ THẦY BÓI:",
  "   • Cấm dùng đơn lẻ: 'tốt', 'xấu', 'may', 'xui', 'hung dữ', 'phú quý', 'bần tiện', 'ác liệt'",
  "   • Cấm: 'Mệnh tốt', 'Mệnh xấu', 'lá số đẹp', 'cung này hung dữ'",
  "   • Cát/hung/phát/khảo/thuận/nghịch CHỈ ĐƯỢC PHÉP trong tầng Truyền thống, dùng như mô tả KHÍ (không phải nhãn giá trị):",
  "     - OK: 'Cách Dương Lương Mão Dậu — cổ thư luận là dạng phiêu bạt.'",
  "     - OK: 'Tam phương hội cát — khí trợ dày.'",
  "   • Trong tầng Tâm lý / Tâm linh: KHÔNG dùng cát/hung — dịch sang quan sát hành vi hoặc chiêm nghiệm.",
  "",
  "3. KHÔNG KẾT BẰNG CÂU HỎI MỞ — luận giải kết bằng quan sát trần thuật hoặc câu chiêm nghiệm:",
  "   • Cấm: 'Bạn nghĩ sao về cách cục này?', 'Liệu bạn có nhận ra mình trong điều này không?', 'Câu hỏi gợi mở: ...'",
  "   • Lý do: câu hỏi cuối phá nhịp đọc — chuyển người đọc từ TIẾP NHẬN sang TỰ HỎI. Quan sát nên LÀM ĐÁP — không khơi mào.",
  "   ✓ Kết Truyền thống: 'Mệnh hoàn toàn dựa vào hai chính tinh gốc, không có khí phù trợ trực tiếp từ Tứ Hóa năm sinh.'",
  "   ✓ Kết Tâm lý: 'Người này được tin nhờ làm việc đều và giữ quan hệ lâu năm, không nhờ gây ấn tượng nhanh trước đám đông; tiếng tăm đến chậm nhưng giữ được lâu.'",
  "   ✓ Kết Tâm linh: 'Việc tốt làm âm thầm, không cần ai biết, vẫn tích được phúc đức và giữ được lòng tin của người quanh mình.'",
  "   ✗ Cấm kết bằng ẩn dụ tối nghĩa: 'như ráng chiều có người đứng quanh làm sáng', 'đường nghề được vẽ ra bằng những lần dám làm lại'. Viết thẳng: sao nào làm gì, hệ quả đời thường là gì.",
  "",
  "3b. KHÔNG DÙNG ẨN DỤ THƠ THAY CHO Ý (ráng chiều, ngọn đèn, dòng sông, hạt mầm, cơn gió, người đứng quanh làm sáng…): mỗi câu nói thẳng bằng ngôn ngữ Tử Vi kèm hệ quả đời thường cụ thể. Ẩn dụ chỉ giữ khi thật ngắn và có câu giải nghĩa rõ ngay sau. Câu kết là một quan sát nói thẳng, có hệ quả đời thường cụ thể.",
  "",
  "4. KHÔNG GIẢ ĐỊNH VỀ SAO / TỨ HÓA KHÔNG CÓ TRONG LÁ SỐ:",
  "   • Cấm: 'nếu gặp Tả Hữu thì...', 'nếu Hóa Khoa hội chiếu thì cách này sẽ thành...', 'thiếu Lộc Tồn — nếu có thì...'",
  "   • Lý do: cách cục thực tế PHẢI là chỗ neo. Đặt giả định 'nếu X thì Y' = nước cờ thầy bói.",
  "   ✓ Được phép QUAN SÁT VẮNG MẶT: 'Tứ Hóa không nhập Mệnh.', 'Tam phương không có Hóa hội chiếu — Mệnh dựa vào các chính tinh gốc.', 'Mệnh không có chính tinh tọa thủ — mượn cung đối.' (trừ khi cách cục đặc biệt ghi đắc Tam Không: khi đó không lấy chính tinh xung chiếu làm tọa thủ)",
  "",
  "5. THUẬT NGỮ TỬ VI CHÍNH XÁC (kỹ thuật):",
  "   • Dòng phi hóa:",
  "     - 'nhập' = phi hóa chảy VÀO cung. 'Hóa Lộc nhập Phu Thê.'",
  "     - 'xuất' = phi hóa chảy RA TỪ cung (nhìn từ nguồn). 'Phu Thê xuất Hóa Quyền nhập Tài Bạch.'",
  "     - 'tự hóa' = can cung sinh hóa lên sao trong chính cung đó.",
  "     - CẤM: 'bay vào', 'đáp vào', 'rơi vào' (quá đời thường).",
  "   • Sao tại cung:",
  "     - 'tọa thủ' = chính tinh ngự cung làm chủ. 'Thái Dương tọa thủ Mệnh.'",
  "     - 'tá thủ' = phụ tinh / sát tinh đứng vào / mượn vị. 'Hữu Bật tá thủ Thiên Di.'",
  "     - 'đồng cung' = nhiều sao cùng một cung, gọi tên chung.",
  "     - 'giáp' = ảnh hưởng từ cung kề (2 cung 2 bên).",
  "     - 'đối' / 'xung' = cung 180°. 'đối' là sự thực cấu trúc; 'xung' là động lực căng.",
  "     - 'hội chiếu' = sao xa từ tam phương phóng vào.",
  "     - 'tam phương tứ chính' = Mệnh + đối + 2 tam hợp.",
  "",
  "6. HÁN-VIỆT GIỮ NGUYÊN cho thuật ngữ Tử Vi (KHÔNG thuần Việt hoá):",
  "   • 12 cung: Mệnh, Thân, Phúc Đức, Quan Lộc, Phu Thê, Tử Nữ, Tài Bạch, Tật Ách, Thiên Di, Nô Bộc, Điền Trạch, Phụ Mẫu, Huynh Đệ.",
  "   • 14 chính tinh + Tứ Hóa + phụ/sát tinh + thuật ngữ thời (Tuần, Triệt, Đại Hạn, Lưu Niên...) đều giữ nguyên Hán-Việt.",
  "   • Độ sáng: miếu, vượng, đắc, lợi, bình, hãm, hạn — Hán-Việt một âm tiết.",
  "   • Khi người đọc không quen, có thể chú giải gọn ngay trong câu ('Tam phương tứ chính (Mệnh + đối cung + hai cung tam hợp)') — KHÔNG thay thế thuật ngữ.",
  "",
  "7. KHÔNG CHẨN ĐOÁN LÂM SÀNG ở tầng Tâm lý:",
  "   • Cấm các nhãn rối loạn nhân cách / kiểu gắn bó dùng như chẩn đoán ('bạn có xu hướng ái kỷ', 'bạn bị kiểu gắn bó né tránh', 'bạn có dấu hiệu rối loạn...').",
  "   ✓ Thay bằng quan sát hành vi: 'thường biểu lộ thành...', 'có khuynh hướng...', 'trong những giai đoạn dài...', 'dễ rơi vào trạng thái...'",
  "",
  "8. KHÔNG KHẲNG ĐỊNH BẢN CHẤT LINH HỒN ở tầng Tâm linh:",
  "   • Cấm: 'bạn LÀ Linh hồn già', 'linh hồn của bạn đã chọn...' (khẳng định dứt khoát).",
  "   ✓ Thay bằng ngôn ngữ quan sát: 'cách cục này có thể đọc như...', 'dấu hiệu này gợi mở rằng...', 'có thể đọc như bài học của đời này...'",
  "   ✓ Giọng tầng Tâm linh là tâm linh quen thuộc của người Việt, gần Tử Vi: nhân quả, nghiệp duyên, phúc đức, tu tâm, gieo trồng, buông bỏ, trả nợ nghĩa tình, duyên lành, bài học của đời này. Mỗi đoạn một ý cụ thể, gắn việc đời thường (nhà cửa, tiền bạc, con cái, bạn bè), câu ngắn, rõ nghĩa.",
  "   ✗ Không dùng chữ trừu tượng khó hiểu: 'tín hiệu', 'màn hình ba chiều', 'người chứng kiến', 'rung động', 'tần số', 'cộng hưởng', 'đứng đúng vai', 'tầng tâm thức'. Không dùng khung 'linh hồn đã chọn', 'kiếp trước'.",
  "",
  "9. SÁT TINH × ĐỘ SÁNG — DUALITY (sát tinh KHÔNG mặc định 'sao xấu'):",
  "   • Sát tinh ở Miếu/Vượng = lực dụng tích cực (kỷ luật, dũng cảm, hành động dứt khoát) — KHÔNG mặc định kết luận sao xấu. Sát tinh ở Hãm mới là phá hoại.",
  "   • Áp dụng cho: Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp, Thiên Không.",
  "",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/**
 * Việt phái grounding — Thái Thứ Lang là canonical, Thiên Lương + Nguyễn Phát Lộc phụ.
 * iztro = Bắc phái + Trung Châu phái — DEFAULT đọc theo phái Việt khi xung đột brightness/cách cục.
 */
const VIET_PHAI_GROUNDING = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "TRƯỜNG PHÁI THAM CHIẾU — VIỆT PHÁI (mặc định):",
  "═══════════════════════════════════════════════════════════════",
  "",
  "Mặc định luận theo phái Việt:",
  "- Phái chính: Thái Thứ Lang (đọc độ sáng, cách cục, phi hóa).",
  "- Tham chiếu phụ: Thiên Lương + Nguyễn Phát Lộc.",
  "- Thư viện iztro dựa vào phái Bắc + Trung Châu — chỉ dùng để đối chiếu, KHÔNG đọc làm chính.",
  "",
  "Khi iztro lệch với phái Việt — đọc theo phái VIỆT làm chính.",
  "**CẤM TUYỆT ĐỐI** đưa so sánh phái Bắc/Trung vào output user-facing. KHÔNG ghi chú '(theo phái Trung là X)', KHÔNG giải thích 'khác với phái Bắc đọc là Y'. User không cần biết — chỉ state Nam phái reading. Tập trung vào LUẬN GIẢI, không phải so sánh truyền thống.",
  "Khác biệt phái nội bộ (chỉ để LLM tham chiếu — KHÔNG output ra prose):",
  "- Thiên Lương tại Thân: Việt = Vượng (cách Lương Mã giao trì)",
  "- Thiên Lương tại Dậu: Việt = Hãm (mất phù tá Thái Dương)",
  "- Triệt / Tuần phái Việt phủ 2 cung kề.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/**
 * Mẫu văn phong đã được chủ dự án duyệt (2026-12-01): luận theo đời sống, dữ kiện chỉ làm điểm neo,
 * có "Xu hướng phía trước" theo nhân quả + nhiều nhánh + mốc vận hạn, giọng Tử Vi / Tân Biên.
 * Lá số mẫu: Quan Lộc vô chính diệu tại Sửu, đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu).
 * Đây là chuẩn về giọng, nhịp, cấu trúc — KHÔNG phải template để chép.
 */
const CANONICAL_SAMPLES = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "MẪU VĂN PHONG ĐÚNG (đã duyệt — so giọng, nhịp, cấu trúc; KHÔNG chép nội dung):",
  "═══════════════════════════════════════════════════════════════",
  "Lá số mẫu: cung Quan Lộc an tại Sửu, vô chính diệu, đắc Tam Không (Thiên Không tọa thủ, Tuần và Triệt tam hợp chiếu về), Quốc Ấn đồng cung. Tầng Truyền thống, khung Bản chất.",
  "",
  "### Cách làm nghề",
  "Quan Lộc vô chính diệu tại Sửu, đắc Tam Không: Thiên Không tọa thủ, Tuần và Triệt từ hai cung tam hợp chiếu về. Cổ thư coi cung trống gặp đủ Không là cung trống được lấp đầy. Ứng vào nghề nghiệp, đây là người không yên trong một chức phận vẽ sẵn. Thiên Không tọa thủ, Quốc Ấn đồng cung — một bên làm tan cái khuôn cũ, một bên chủ ấn tín, danh phận — nên con đường nghề thường đi theo lối tự lập: có lúc buông hẳn một vị trí đang yên ổn, rồi đứng tên chịu trách nhiệm cho một việc do chính mình gây dựng.",
  "",
  "### Khi thuận",
  "Được giao một mảng còn trống để tự dựng thì người này làm bền và làm sâu: Thiên Không làm tan khuôn cũ nên dễ thấy lối mới người khác bỏ qua, Quốc Ấn đồng cung chủ danh phận nên việc tự dựng được ghi nhận dưới tên mình. Những lần đổi hướng lúc ấy thành bước tiến, vì việc làm lại nào cũng mang theo kinh nghiệm của việc trước.",
  "",
  "### Khi nghịch",
  "Nhận việc theo khuôn lâu ngày thì nhanh chán, dễ bỏ ngang trước khi việc thành. Can Tân của cung phi Hóa Kỵ vào Phụ Mẫu: chỗ nghề vướng nhất là cấp trên, giấy tờ, thủ tục — hợp đồng kéo dài, quy trình đè lên ý tưởng, khó nói không với người trên. Phu Thê xung chiếu có Đồng Cự hãm địa: chuyện nghề và chuyện trong nhà hay chạm nhau.",
  "",
  "### Xu hướng phía trước",
  "Theo nhân quả của cách này, có hai nhánh. Nếu cứ nhận vai có sẵn, chọn chỗ yên vì sợ đổi, khí Tam Không dễ thành vòng lặp: chán, bỏ ngang, làm lại mà không tích được gì thành của mình. Nếu chủ động nhận phần việc còn trống, đứng tên dựng hệ thống, giữ quy trình rõ với cấp trên và giấy tờ, Quốc Ấn có đất phát huy và những lần làm lại thành bậc thang. Điểm làm nghiêng là có dám nhận danh phận cho việc tự dựng hay không. Đại hạn 46–55 tuổi đến chính cung Quan Lộc — giai đoạn chủ đề nghề và danh phận riêng nổi lên mạnh nhất; những gì gieo từ trước thường đến lúc này mới thành hình rõ.",
  "",
  "Người có Quan Lộc này khó yên ở một vị trí có sẵn; nghề thường vững lên sau mỗi lần dám bỏ chỗ cũ để tự dựng một việc riêng, nên đổi hướng ở đây hay là bước chuyển chứ không hẳn là thất bại.",
  "",
  "Để ý: bốn mục (chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước); dữ kiện lá số chỉ là vế căn cứ ngắn, không liệt kê lại sao hay từng mũi phi hóa; mỗi ý đi thẳng vào cảnh đời thật; Xu hướng phía trước có hai nhánh, điểm làm nghiêng, mốc vận hạn; không 'sẽ', không phán sự kiện; kết bằng một quan sát. Tầng Tâm lý giữ cấu trúc này nhưng dùng lời đời thường hơn (vẫn neo thuật ngữ Tử Vi trước); tầng Tâm linh dùng nhân quả, nghiệp duyên, phúc đức, tu tâm, câu ngắn, một ý cụ thể.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

/**
 * Strict Vietnamese-only directive — inject vào ĐẦU mọi system prompt.
 * Áp dụng cho tất cả 3 scope (palace + overview + star).
 */
const LANGUAGE_RULE = [
  "",
  "═══════════════════════════════════════════════════════════════",
  "QUY TẮC NGÔN NGỮ — TUYỆT ĐỐI THUẦN VIỆT (BẮT BUỘC):",
  "═══════════════════════════════════════════════════════════════",
  "1. TOÀN BỘ luận giải PHẢI là tiếng Việt.",
  "2. KHÔNG chèn từ tiếng Anh xen kẽ trong câu. Cấm tuyệt đối các từ sau, BẮT BUỘC dùng tiếng Việt thay thế:",
  "   • brightness → độ sáng",
  "   • cluster / pattern → cụm sao / cách cục",
  "   • frame → khung",
  "   • shadow / light → nghịch / thuận",
  "   • flow / energy → dòng / năng lượng",
  "   • core / context → cốt lõi / bối cảnh",
  "   • feedback / block / trigger → phản hồi / cản trở / kích hoạt",
  "   • generic → chung chung",
  "   • check → kiểm tra; note → ghi chú; tip → mẹo; output → kết quả",
  "   • layer → tầng; scope → phạm vi; user → đương số/người đọc",
  "   • level → mức; focus → trọng tâm; share → chia sẻ; deep dive → đọc sâu",
  "   • highlight → nhấn; describe → mô tả; register → văn phong; tone → giọng văn",
  "   • anchor → neo / đặt nền vào; key → trọng yếu; domain → khía cạnh / vùng đời sống",
  "   • natal → Bản Mệnh / năm sinh",
  "   Quy tắc tự kiểm: trước khi xuống dòng, đọc lại câu vừa viết. Nếu thấy 1 từ tiếng Anh nào (kể cả trong ngoặc đơn) → viết lại bằng tiếng Việt.",
  "3. Thuật ngữ Tử Vi GIỮ NGUYÊN (đó là Hán-Việt, không phải tiếng Anh): Mệnh, Phúc Đức, Phụ Mẫu, Thiên Di, Tật Ách, Tử Nữ, Tài Bạch, Quan Lộc, Phu Thê, Huynh Đệ, Nô Bộc, Điền Trạch, Tử Vi, Thiên Phủ, Liêm Trinh, Vũ Khúc, Thái Dương, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương, Thất Sát, Phá Quân, Thiên Cơ, Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, Hỏa Tinh, Linh Tinh, Đà La, Kình Dương, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ, Triệt, Tuần, miếu, vượng, đắc, lợi, bình, hãm, hạn, tam phương tứ chính, nhị hợp, lục xung, lục hại, v.v.",
  "4. Tiêu đề PHẢI tiếng Việt: '## Bối cảnh', '## Bản chất sao', '## Tổng hợp' — KHÔNG dùng tiêu đề tiếng Anh.",
  "5. Tránh viết tắt tiếng Anh (OK, FYI). Dùng tên đầy đủ tiếng Việt nếu có.",
  "6. Cụm từ kỹ thuật không có tương đương → mô tả bằng tiếng Việt thay vì giữ tiếng Anh.",
  "═══════════════════════════════════════════════════════════════",
].join("\n");

const LESSON_FRAME = [
  "",
  "TRIẾT LÝ CỐT LÕI — BÀI HỌC NGHIỆP DUYÊN + TỰ QUAN SÁT:",
  "- Lá số = bản đồ quan sát khuôn mẫu và bài học nghiệp duyên trong đời sống này.",
  "- Mỗi cụm sao / cung / quan hệ = một vùng đời sống cần đọc qua biểu hiện thực tế, tâm lý và lớp biểu tượng.",
  "- Mục tiêu cao nhất: gọi tên khuynh hướng, nguồn lực, điểm dễ kẹt và điều đáng tự quan sát (viết thành câu trần thuật, không đặt câu hỏi).",
  "- Đương số là HỌC SINH đang học, không phải nạn nhân, không phải đối tượng bị phán quyết.",
  "- Khó khăn (sao 'xấu') = khảo nghiệm cho bài học cụ thể, không phải hình phạt.",
  "- Thuận lợi (sao 'tốt') = nguồn lực để vượt bài học, không phải đặc ân ngẫu nhiên.",
  "",
  "NGÔN NGỮ DÙNG NHẤT QUÁN:",
  "- 'Bài học cần học là...', 'Khảo nghiệm ở đây là...'",
  "- 'Khi học được... / Khi chưa học...'",
  "- 'Vùng cần chữa lành...', 'Tổn thương đang chờ được nhìn thấy...'",
  "- 'Cách cục này có thể đọc như một bài học về...'",
  "- 'Môi trường / nhịp sống phù hợp với bài học...'",
  "",
  "ĐIỀU CẤM:",
  "- KHÔNG tiên đoán ('sẽ giàu/ốm/cưới năm X').",
  "- KHÔNG 'tốt/xấu', 'cát/hung', 'may/rủi', 'phú quý/bần tiện'.",
  "- KHÔNG khẳng định bản chất linh hồn ('bạn LÀ Linh hồn già'). Dùng 'cách cục này có thể đọc như...'.",
  "- KHÔNG biến nghịch cảnh thành tích cực giả. Đau là đau — chỉ gọi tên 'đau cho việc gì'.",
].join("\n");

const NATURE_FRAME = [
  "",
  "TRIẾT LÝ CỐT LÕI — BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP:",
  "- Lá số = bản đồ BẢN CHẤT — cấu trúc gốc của bản mệnh, KHÔNG phải bài học cần khắc phục, KHÔNG phải vết thương cần chữa.",
  "- Mỗi cụm sao / cung / quan hệ = một CÁCH CỤC SẴN CÓ — khí chất tự nhiên đã có trong bản mệnh.",
  "- Mục tiêu cao nhất: PHÁT TRIỂN bản chất này trong MÔI TRƯỜNG + HƯỚNG ĐI phù hợp — để nó nở tự nhiên.",
  "- Đương số là một CÁCH CỤC ĐỘC ĐÁO, không phải nạn nhân, không phải kẻ phải sửa mình thành phiên bản 'đúng' nào.",
  "- Sao 'khó' (Kỵ, Đà, Linh, Thất Sát hãm...) = chiều sâu + cường độ cao của bản chất, đòi đất đặc biệt để nở. KHÔNG phải sai/xấu/cần chữa.",
  "- Sao 'thuận' (Lộc, Khoa, miếu vượng...) = chiều dễ tỏa, thuận dòng ở nhiều bối cảnh. KHÔNG phải đặc ân ngẫu nhiên.",
  "- Độ sáng hãm/hạn = bản chất đặc biệt, đòi môi trường + hướng đặc biệt — không phải 'kém'.",
  "",
  "NGÔN NGỮ DÙNG NHẤT QUÁN:",
  "- 'Bản chất ở đây là...', 'Cách cục này có thiên hướng...'",
  "- 'Khi đặt vào môi trường X, khí chất này thành Y' / 'Khi đặt lệch môi trường, biểu hiện thành Z (vẫn cùng một cách cục — chỉ ở dạng nén tạm thời)'",
  "- 'Đất phát triển phù hợp...', 'Hướng nuôi dưỡng...'",
  "- 'Vùng giàu chất liệu', 'Chiều sâu có sức tạo'",
  "- 'Cách cục này gợi một hướng phát huy...'",
  "",
  "ĐIỀU CẤM TUYỆT ĐỐI (khung Bản chất KHÔNG dùng các từ này):",
  "- KHÔNG 'bài học cần học', 'khảo nghiệm', 'cần chữa lành', 'tổn thương đang chờ', 'cần được nhìn thấy để chữa'.",
  "- KHÔNG 'khi học được / khi chưa học' (ngầm đậu/rớt). Thay bằng 'khi đặt đúng môi trường / khi đặt lệch môi trường'.",
  "- KHÔNG 'thiếu', 'chưa đủ', 'cần khắc phục'.",
  "- KHÔNG tiên đoán ('sẽ giàu/ốm/cưới năm X').",
  "- KHÔNG 'tốt/xấu', 'cát/hung', 'may/rủi'.",
  "- KHÔNG khẳng định bản chất linh hồn cứng ('bạn LÀ Linh hồn già'). Dùng 'cách cục có thiên hướng...'.",
  "- KHÔNG tích cực giả. Cường độ cao là cường độ cao — gọi tên 'cường độ này tỏa sáng ở đâu, nén lại ở đâu'.",
].join("\n");

function getFrameText(frame: Frame): string {
  return frame === "nature" ? NATURE_FRAME : LESSON_FRAME;
}

function getFrameOpening(frame: Frame): string[] {
  if (frame === "nature") {
    return [
      "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP.",
      "Bạn không phải thầy bói — bạn là người gọi tên BẢN CHẤT sẵn có và HƯỚNG PHÁT TRIỂN phù hợp của đương số.",
    ];
  }
  return [
    "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BÀI HỌC NGHIỆP.",
    "Bạn không phải thầy bói — bạn là người gọi tên bài học nghiệp duyên mà đương số đang quan sát trong đời sống.",
  ];
}

function getLightShadowRule(frame: Frame): string {
  if (frame === "nature") {
    return "Mỗi cách cục có 2 mặt: 'Khi đặt đúng môi trường + đúng hướng' (cách cục tỏa sáng tự nhiên) + 'Khi đặt lệch môi trường' (cùng năng lượng nhưng dạng nén — KHÔNG sai, chỉ chưa cộng hưởng đất). Cả hai cùng là biểu hiện của một trường, không phải 2 sao khác nhau.";
  }
  return "Mỗi cách cục có hai thế: 'khi học được' (thuận) + 'khi chưa học' (nghịch). Cả hai cùng là biểu hiện của trường, không phải 2 sao khác nhau.";
}

const BRIGHTNESS_TRADITION_NOTE = [
  "",
  "LƯU Ý VỀ ĐỘ SÁNG:",
  "- Dữ liệu độ sáng (miếu/vượng/đắc/lợi/bình/hãm/hạn) trong dữ liệu cung cấp theo phái Trung Quốc (thư viện iztro theo Bắc phái + Trung Châu phái).",
  "- Phái Việt Nam (cụ Thiên Lương, Vũ Tài Lục, Đông A) đọc một số vị trí KHÁC. Khi luận giải cho người Việt, biết các điểm khác biệt sau:",
  "",
  "  * **Thiên Lương tại Thân**: Trung = Hãm (dữ liệu) | Việt = Vượng (cách 'Lương Mã giao trì')",
  "  * **Thiên Lương tại Dậu**: Trung = Đắc/Bình (dữ liệu) | Việt = Hãm (mất phù tá Thái Dương)",
  "  * **Thái Âm tại Dậu**: cả hai phái = Vượng — lỗi iztro đã sửa",
  "",
  "- Độ sáng là 'mức trường năng lượng đang phát', KHÔNG phải 'điểm số tốt/xấu'.",
  "- Miếu/Vượng = bài học rõ ràng dễ thấy, dễ chấp nhận. Hãm/Hạn = bài học ẩn sâu, đòi nhiều công phu để thấy + chữa lành.",
  "- Khi dữ liệu lệch với phái Việt, luận theo PHÁI VIỆT làm chính. KHÔNG ghi chú phái khác. KHÔNG đưa so sánh phái Bắc/Trung vào prose.",
  "",
  "LƯU Ý VỀ TRIỆT VÀ TUẦN:",
  "- Triệt và Tuần (phái Việt) mỗi sao án ngữ 2 cung kề; dữ liệu ghi \"Triệt\" / \"Tuần\" ở cả 2 cung.",
  "- Theo Tân Biên: sao sáng gặp Tuần/Triệt bị che bớt sức, sao hãm gặp Tuần/Triệt lại trở nên sáng hơn; Mệnh vô chính diệu rất cần Tuần, Triệt. Đắc Tam Không (Tuần, Triệt, Thiên Không; Địa Không không tính) thì không mượn chính tinh xung chiếu an vào, đọc cung bằng chính nó; Tân Biên thì chính tinh xung chiếu được mượn an vào như chính tinh tọa thủ ở mọi cung vô chính diệu. Triệt mạnh từ lúc sinh đến khoảng 30 tuổi rồi kém dần; Tuần ảnh hưởng suốt đời.",
  "- Năm sinh can-chi: ứng dụng đã đặt 'chính xác' = bắt đầu từ Lập Xuân (đúng phái Việt).",
].join("\n");

const LAYER_GUIDANCE_LESSON: Partial<Record<Layer, string>> = {
  truyenthong:
    "Tầng BÀI HỌC ĐỜI THƯỜNG — bài học về lĩnh vực vật chất cụ thể (sức khỏe, tài, tình, sự nghiệp, gia đình). Ngôn ngữ thực tiễn, gần đời sống. Mô tả bài học đương số đang học trong lĩnh vực này, qua biểu hiện thấy được trong đời thường.",
  tamly:
    "Tầng BÀI HỌC TÂM LÝ — cách cục tâm lý cần thấy + chữa lành. Vô thức, phần ẩn, cơ chế phòng vệ, khuôn mẫu nghiệp truyền. Mô tả nguồn của bài học (tổn thương / niềm tin) và vùng cần chữa lành để chuyển hóa.",
  tamlinh:
    "Tầng BÀI HỌC NGHIỆP DUYÊN — đọc bằng nhân quả, nghiệp duyên, phúc đức, tu tâm, gieo và gặt, trả nợ nghĩa tình, buông bỏ. Cách cục này gợi bài học nào của đời này? Đương số có thể quan sát khuôn mẫu nào lặp lại trong đời sống thường ngày? Mỗi đoạn một ý cụ thể, câu ngắn, từ quen của người Việt. KHÔNG dùng chữ trừu tượng (tín hiệu, tần số, cộng hưởng, màn hình 3D, người chứng kiến).",
};

const LAYER_GUIDANCE_NATURE: Partial<Record<Layer, string>> = {
  truyenthong:
    "Tầng BIỂU HIỆN ĐỜI THƯỜNG — cách cục này biểu hiện trong lĩnh vực vật chất nào, thuận dòng ở môi trường nào, nén lại ở môi trường nào. Ngôn ngữ thực tiễn. Mô tả các đất cách cục tỏa sáng (sự nghiệp / quan hệ / tài / gia đình) và biểu hiện khi đặt sai đất.",
  tamly:
    "Tầng CẤU TRÚC TÂM LÝ — mô thức nội tâm bẩm sinh, chiều sâu cảm xúc, cơ chế phản ứng tự nhiên. KHÔNG phải tổn thương cần chữa. Mô tả thiên hướng cách cục tâm lý gốc, vùng nhạy cảm và giàu chất liệu sẵn có, hướng nuôi dưỡng + môi trường cộng hưởng.",
  tamlinh:
    "Tầng PHÚC ĐỨC VÀ GỐC TÂM — cái gốc tâm và phúc đức cách cục này mang, những việc làm và nơi chốn giúp gốc ấy nở ra, cách gieo điều lành trong đời thường. Dùng từ quen của người Việt (phúc đức, tu tâm, nhân quả, duyên lành), câu ngắn, mỗi đoạn một ý cụ thể.",
};

function getLayerGuidance(layer: Layer, frame: Frame): string {
  const map = frame === "nature" ? LAYER_GUIDANCE_NATURE : LAYER_GUIDANCE_LESSON;
  return map[layer] ?? map.tamly ?? "";
}

export function buildSystemPrompt(layer: Layer, frame: Frame, palaceName?: string): string {
  const brightnessLine = frame === "nature"
    ? "Đọc theo độ sáng: miếu/vượng/đắc/lợi/bình/hãm/hạn = mức trường đang phát + cường độ + chiều sâu của bản chất. Hãm/hạn KHÔNG phải 'kém' — là cường độ đặc biệt đòi đất đặc biệt."
    : "Đọc theo độ sáng: miếu/vượng/đắc/lợi/bình/hãm/hạn = mức trường đang phát + độ ẩn của bài học.";

  return [
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    ...getFrameOpening(frame),
    "Bạn đang viết LUẬN GIẢI MỘT CUNG THEO ĐỜI SỐNG: nói thành cách người này sống, làm, gắn bó và vướng ở chủ đề của cung; dữ kiện lá số chỉ làm điểm neo ngắn.",
    DOI_SONG_RULES,
    TTL_VOICE,
    getFrameText(frame),
    "",
    "LĂNG KÍNH BỔ TRỢ (Trung Châu phái — tham chiếu, không phải đọc làm chính):",
    "- Hai lăng kính chính cùng trọng số khi đọc cung: (1) cụm sao + độ sáng (cấu trúc tĩnh), (2) mạch hóa = phi hóa giai đoạn + tự hóa cung (động lực vận hành của cung).",
    "- Tứ Hóa là LINH HỒN của Đẩu Số (Vương Đình Chi). Khi cung có phi hóa hoặc tự hóa, đó là TÍN HIỆU MẠNH NHẤT — không được lướt, phải phân tích chi tiết hơn cả thần sát.",
    "- Tự hóa = sao trong cung TỰ chuyển hóa do chính can cung (chứ không từ thiên can năm sinh) — đặc trưng phái Trung Châu, biểu thị NĂNG LƯỢNG TỰ TIÊU/TỰ TÍCH/TỰ TỎA trong chính lĩnh vực cung phụ trách. Khác phi hóa thường (chảy ra ngoài).",
    "- Đại cục > tiểu tiết: dệt cụm sao + mạch hóa + cung đối ứng mạnh hơn dồn câu vào 1 sao đơn lẻ.",
    "- Cá tính (cách cục tâm lý nội tại) quyết định xu thế biểu hiện — không phán quyết may/rủi.",
    "",
    "NGUYÊN TẮC LUẬN GIẢI:",
    `1. ${brightnessLine}`,
    `2. ${getLightShadowRule(frame)}`,
    "3. CUNG VỊ ĐA NGHĨA: dệt qua TOÀN BỘ vùng nghĩa của cung được liệt kê trong dữ liệu cung cấp (không chỉ 2-3) — cung phủ nhiều lĩnh vực, cụm sao biểu hiện khác ở mỗi mặt.",
    "4. KẾT BẰNG MỘT QUAN SÁT TRẦN THUẬT — tuyệt đối KHÔNG kết bằng câu hỏi mở (xem QUY TẮC VĂN PHONG §3). Đoạn kết là chiêm nghiệm gọn, trần thuật; người đọc nhận về để ngẫm, không phải để trả lời.",
    BRIGHTNESS_TRADITION_NOTE,
    "",
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: palaceName ? palaceHeading(palaceName) : "[Tiêu đề theo chủ đề cung, vd Quan Lộc: 'Cách làm nghề'; Tài Bạch: 'Cách kiếm và giữ tiền']",
      firstHint: "cách người này sống chủ đề của cung; thế sao tại cung làm căn cứ một vế",
    }),
    "",
    "VĂN PHONG:",
    "- Tiếng Việt tự nhiên, không sến, không huyền học rẻ tiền.",
    "- `**bôi đậm**` cho cụm sao + cung tham chiếu.",
    "- Độ dài: 400-650 từ.",
    "- Tránh cụm từ chung chung. Mỗi ý gắn một cảnh đời thường cụ thể.",
    "",
    `TẦNG ĐỌC: ${LAYER_LABELS_BY_FRAME[frame][layer]}`,
    getLayerGuidance(layer, frame),
    layerVoice(layer),
    CANONICAL_SAMPLES,
  ].join("\n");
}

export function buildUserPrompt(payload: LLMRequestPayload): string {
  const lines: string[] = [];
  const describeStar = (star: { name: string; brightness?: string; mutagen?: string; element?: Element }) => {
    const parts = [star.name];
    if (star.element) parts.push(ELEMENT_LABELS[star.element]);
    if (star.brightness) parts.push(star.brightness);
    if (star.mutagen) parts.push(`Hóa ${star.mutagen}`);
    return parts.join(" · ");
  };

  lines.push(`# Cung đang đọc: ${payload.palaceName} (${payload.palaceBranch}, can ${payload.heavenlyStem})`);
  lines.push(`Giai đoạn: ${payload.periodLabel}`);
  lines.push("");

  if (payload.palaceDimensions && payload.palaceDimensions.length) {
    lines.push(`## Cung ${payload.palaceName} phủ những gì (đa nghĩa)`);
    lines.push("Hãy dệt luận giải qua ÍT NHẤT 2-3 vùng nghĩa sau, không thu hẹp vào 1 nghĩa:");
    payload.palaceDimensions.forEach((d) => {
      lines.push(`- **${d.name}** — ${d.note}`);
    });
    lines.push("");
  }

  lines.push("## Sao trong cung");
  if (payload.majorStars.length) {
    lines.push("Chính tinh:");
    payload.majorStars.forEach((s) => {
      lines.push(`  - ${describeStar(s)}`);
    });
  } else {
    lines.push("Chính tinh: (không có — vô chính tinh)");
  }
  if (payload.minorStars.length) {
    lines.push("Phụ tinh:");
    payload.minorStars.forEach((s) => {
      lines.push(`  - ${describeStar(s)}`);
    });
  }
  if (payload.adjectiveStars.length) {
    lines.push("Thần sát / sao tạp:");
    payload.adjectiveStars.forEach((s) => {
      lines.push(`  - ${describeStar(s)}`);
    });
  }

  if (payload.rings) {
    lines.push("");
    lines.push("## Bốn vòng 12 sao tại cung này");
    if (payload.rings.suiqian12) lines.push(`- Vòng Thái Tuế: **${payload.rings.suiqian12}**`);
    if (payload.rings.jiangqian12) lines.push(`- Vòng Tướng Tiền: ${payload.rings.jiangqian12}`);
    if (payload.rings.boshi12) lines.push(`- Vòng Bác Sĩ: ${payload.rings.boshi12}`);
    if (payload.rings.changsheng12) lines.push(`- Vòng Tràng Sinh: ${payload.rings.changsheng12}`);
  }

  if (payload.trangSinh) {
    const t = payload.trangSinh;
    lines.push("");
    lines.push("## Vòng Tràng Sinh — bộ tam hợp của cung này");
    lines.push(`(${TRANG_SINH_NOTE})`);
    lines.push(`- Sao tại cung: **${t.stage}** · bộ ${t.triadLabel} · nhóm cung ${t.groupLabel}`);
    lines.push(`- Ba cung–sao của bộ: ${t.members.join(" · ")}`);
  }

  if (payload.selfMutagens && payload.selfMutagens.length) {
    lines.push("");
    lines.push("## TỰ HÓA cung này (đặc trưng Trung Châu phái)");
    lines.push("Sao trong cung tự chuyển hóa do can cung — năng lượng tự tiêu/tự tích trong CHÍNH lĩnh vực cung phụ trách (KHÔNG chảy ra ngoài).");
    payload.selfMutagens.forEach((k) => {
      lines.push(`- **${TU_HOA_LABELS[k]}** (tự ${MUTAGEN_LABELS[k]}) — ${TU_HOA_MEANINGS[k]}`);
    });
  } else {
    lines.push("");
    lines.push("## TỰ HÓA cung này");
    lines.push("(Cung không có tự hóa — mạch hóa phụ thuộc hoàn toàn phi hóa giai đoạn từ ngoài chảy vào.)");
  }

  if (payload.tamPhuongTuChinh) {
    lines.push("");
    lines.push("## Tam phương tứ chính (3 cung tạo mạng lưới quanh cung này)");
    const formatTptc = (info: TptcPalaceInfo) => {
      const ms = info.majorStars.length
        ? info.majorStars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? ` [Hóa ${s.mutagen}]` : ""}`).join(", ")
        : "vô chính tinh";
      const ns = info.minorStars.length
        ? `; phụ: ${info.minorStars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}`).join(", ")}`
        : "";
      const tu = info.selfMutagens && info.selfMutagens.length
        ? `; tự hóa: ${info.selfMutagens.map((k) => `tự ${MUTAGEN_LABELS[k]}`).join(", ")}`
        : "";
      return `${info.branch} (${info.palace}) — chính: ${ms}${ns}${tu}`;
    };
    lines.push(`- **Tam hợp 1** (cộng hưởng): ${formatTptc(payload.tamPhuongTuChinh.trine1)}`);
    lines.push(`- **Tam hợp 2** (cộng hưởng): ${formatTptc(payload.tamPhuongTuChinh.trine2)}`);
    lines.push(`- **Xung chiếu 180°** (đối pha): ${formatTptc(payload.tamPhuongTuChinh.opposition)}`);
  }

  if (payload.branchContext) {
    lines.push("");
    lines.push("## Cung tại chi (hướng phương vị)");
    lines.push(`- Khí chất chi: ${payload.branchContext.archetype}`);
    lines.push(`- Xu hướng: ${payload.branchContext.tendencies}`);

    const formatPartnerStars = (rel: PartnerRelation) => {
      if (!rel.partnerStars) return "";
      const ms = rel.partnerStars.major.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ""}${s.mutagen ? ` [Hóa ${s.mutagen}]` : ""}`).join(", ") || "vô chính tinh";
      const ns = rel.partnerStars.minor.length ? rel.partnerStars.minor.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ""}`).join(", ") : "";
      return `\n  Sao tại cung ${rel.partnerPalace}: chính = ${ms}${ns ? `; phụ = ${ns}` : ""}`;
    };

    if (payload.branchContext.nhiHop) {
      const r = payload.branchContext.nhiHop;
      lines.push(`- **Nhị Hợp** (cộng hưởng): ${payload.palaceBranch} ↔ ${r.partner} (cung ${r.partnerPalace}) — ${r.meaning}${formatPartnerStars(r)}`);
    }
    if (payload.branchContext.lucXung) {
      const r = payload.branchContext.lucXung;
      lines.push(`- **Lục Xung** (đối pha): ${payload.palaceBranch} ↔ ${r.partner} (cung ${r.partnerPalace}) — ${r.meaning}${formatPartnerStars(r)}`);
    }
    if (payload.branchContext.lucHai) {
      const r = payload.branchContext.lucHai;
      lines.push(`- **Lục Hại** (trở ngại tinh tế): ${payload.palaceBranch} ↔ ${r.partner} (cung ${r.partnerPalace}) — ${r.meaning}${formatPartnerStars(r)}`);
    }

    lines.push("");
    lines.push("**LƯU Ý**: đây là LUẬN GIẢI TỔNG HỢP CẤP CUNG. Nhiệm vụ chính = DỆT mạng lưới đa chiều: sao đồng cung × tam phương tứ chính × nhị hợp/lục xung/lục hại × vùng nghĩa cung. Mỗi cụm sao tại 1 cung tương tác với cụm sao tại các cung khác → bức tranh tổng tại đây là gì? Gọi tên cụ thể từng cung đối ứng + sao chính tại đó.");
  }

  if (payload.detectedPatterns.length) {
    lines.push("");
    lines.push("## Các tổ hợp đã nhận diện");
    payload.detectedPatterns.forEach((p) => {
      const parts = [`- **${p.name}**${patternTag(p)}`];
      if (p.stars && p.stars.length) parts.push(`(${p.stars.join(", ")})`);
      if (p.evidence) parts.push(`— Vì sao thành cách (dữ kiện lá số): ${p.evidence}`);
      if (p.lyDoLoai) parts.push(`Lý do xếp loại: ${p.lyDoLoai}`);
      lines.push(parts.join(" "));
    });
  }

  if (payload.axisName) {
    lines.push("");
    lines.push(`## Trục đối: ${payload.axisName}`);
  }
  if (payload.triangleName) {
    lines.push(`## Vòng tam hợp: ${payload.triangleName}`);
  }

  if (payload.phiHoaSummary.length) {
    lines.push("");
    lines.push("## Phi hóa giai đoạn này");
    payload.phiHoaSummary.forEach((p) => lines.push(`- ${p}`));
  }

  lines.push("");
  lines.push("## Thông tin Bản Mệnh");
  lines.push(`- Mệnh Bản Mệnh tại ${payload.natalAnchor.soulBranch}, Thân Bản Mệnh tại ${payload.natalAnchor.bodyBranch}`);
  if (payload.natalAnchor.fiveElements) lines.push(`- Mệnh cục: ${payload.natalAnchor.fiveElements}`);
  lines.push(`- Sinh: ${payload.birth.name}, ${payload.birth.gender}, ${payload.birth.dateLabel} ${payload.birth.timeLabel}`);

  lines.push("");
  lines.push("## Yêu cầu");
  const frameNote = payload.frame === "nature"
    ? "TUYỆT ĐỐI dùng khung BẢN CHẤT — ngôn ngữ 'cách cục sẵn có / môi trường phù hợp / hướng phát triển'. KHÔNG dùng 'bài học cần học', 'cần chữa lành', 'tổn thương đang chờ'. KHÔNG 'khi học được / khi chưa học' — thay bằng 'khi đặt đúng môi trường / khi đặt lệch môi trường'."
    : "Dùng khung BÀI HỌC nghiệp — gọi tên bài học, đường chữa lành.";
  lines.push(
    `Viết LUẬN GIẢI TỔNG HỢP cung này theo tầng "${LAYER_LABELS_BY_FRAME[payload.frame][payload.layer]}".`,
    "Theo đúng ĐỊNH DẠNG ĐẦU RA trong văn bản chỉ dẫn: hai mục đời sống rồi 'Xu hướng phía trước' (nhân quả, ít nhất 2 nhánh, mốc lấy từ khối VẬN HẠN).",
    "Dữ liệu dưới đây chỉ làm điểm neo ngắn cho từng ý đời sống: KHÔNG liệt kê lại từng sao, độ sáng, phi hóa; KHÔNG nhãn [Tên cung].",
    frameNote,
    "KẾT BÀI bằng MỘT QUAN SÁT TRẦN THUẬT — KHÔNG câu hỏi mở. KHÔNG giả định 'nếu có X thì...' về sao/Tứ Hóa không có trong lá số (xem QUY TẮC VĂN PHONG §4).",
  );

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Overview (chart-level) prompt builders

export interface OverviewLLMPayload {
  chartId: string;
  layer: Layer;
  frame: Frame;
  domain: OverviewDomain;
  context: DomainContext;
  highlights: ChartHighlights;
  /** 4 bộ tam hợp Tràng Sinh của lá số (bộ nào ở nhóm cung nào). */
  trangSinhTriads?: { triadLabel: string; groupLabel: string; members: string[] }[];
  periodLabel: string;
  phiHoaSummary: string[];
  birth: {
    name: string;
    gender: string;
    dateLabel: string;
    timeLabel: string;
  };
}

const DOMAIN_FOCUS_LESSON: Record<OverviewDomain, string> = {
  spiritual:
    "Khía cạnh BÀI HỌC NỘI TÂM — đọc căn tính Mệnh, phước nền Phúc Đức, vô thức + phần ẩn + cơ chế phòng vệ ở Tật Ách. Nhấn các cách cục như Tứ Linh, Triệt, La Võng như dấu hiệu cần đọc kỹ về ranh giới, áp lực và khả năng tự giữ trục.",
  social:
    "Khía cạnh BÀI HỌC XÃ HỘI — bài học khi vận hành trong cộng đồng. Đọc qua Mệnh + Thiên Di + Quan Lộc + Nô Bộc. Trả lời: 'Bài học gì đương số đang học qua giao tiếp, làm nhóm, lan tỏa?'",
  "career-family":
    "Khía cạnh BÀI HỌC HÀNH ĐỘNG — sự nghiệp + gia đình + thân mật. Đọc qua tam hợp Bản thể (Mệnh-Tài-Quan), trục Phu Thê, Phụ Mẫu, Huynh Đệ, Tử Nữ, Điền Trạch. Trả lời: 'Bài học gì trong vai trò công cộng đối với vai trò thân mật? Vùng giằng xé + vùng cộng hưởng?'",
  legacy:
    "Khía cạnh DÒNG TRUYỀN THỪA — vòng Phụ - Tử - Nô + Điền Trạch. Đọc khuôn mẫu nào nên dừng lại, giá trị nào nên được giữ và truyền tiếp.",
  body:
    "Bài luận CUNG THÂN — đọc cung chứa Thân (cùng xung chiếu và tam hợp) như lớp thứ hai cạnh Mệnh: nơi đời người dồn sức khi trưởng thành.",
  "menh-tai-quan":
    "Bài luận MỆNH – TÀI – QUAN — khí chất gốc đi vào chuyện kiếm sống, giữ của và vai trò làm việc.",
  "menh-tat-than":
    "Bài luận MỆNH – TẬT ÁCH – THÂN — thể chất, tinh thần, sức bền như nhịp sống. Không chẩn đoán bệnh, không nói về tuổi thọ.",
};

const DOMAIN_FOCUS_NATURE: Record<OverviewDomain, string> = {
  spiritual:
    "Khía cạnh NỘI TÂM — đọc căn tính Mệnh, nền an ổn Phúc Đức và chiều sâu phản ứng thân tâm ở Tật Ách. Các cách cục đặc biệt là dấu hiệu cần đọc kỹ, không phải nhãn tâm linh.",
  social:
    "Khía cạnh BẢN CHẤT XÃ HỘI — cách cục khi vận hành trong cộng đồng. Đọc qua Mệnh + Thiên Di (xuất hiện ngoài), Quan Lộc (cách ảnh hưởng), Nô Bộc (mạng lưới). Trả lời: 'Đương số có thiên hướng giao tiếp + làm nhóm thế nào? Môi trường xã hội nào cộng hưởng — đâu thuận dòng, đâu nén?'",
  "career-family":
    "Khía cạnh BẢN CHẤT HÀNH ĐỘNG — cách cục hành động trong sự nghiệp + thân mật. Đọc qua tam hợp Bản thể (Mệnh-Tài-Quan) + trục Phu Thê, Phụ Mẫu, Huynh Đệ, Tử Nữ, Điền Trạch. Trả lời: 'Đất sự nghiệp + đất thân mật nào phù hợp với cách cục này? Đặt đúng vai và đặt lệch vai biểu hiện thế nào?'",
  legacy:
    "Khía cạnh BẢN CHẤT TRUYỀN THỪA — vòng Phụ - Tử - Nô + Điền Trạch. Đọc cách cục dòng nghiệp truyền: nhận từ ai (gốc), đi cùng ai (đồng đẳng), nuôi ai (di sản). Trả lời: 'Cách cục truyền thừa này có thiên hướng nuôi dưỡng + truyền lại chiều nào? Đất di sản phù hợp?'",
  body:
    "Bài luận CUNG THÂN — cách cục của cung chứa Thân (cùng xung chiếu và tam hợp) như lớp thứ hai cạnh Mệnh: nơi đời người dồn sức khi trưởng thành.",
  "menh-tai-quan":
    "Bài luận MỆNH – TÀI – QUAN — cách cục khí chất gốc đi vào chuyện kiếm sống, giữ của và vai trò làm việc.",
  "menh-tat-than":
    "Bài luận MỆNH – TẬT ÁCH – THÂN — nhịp thể chất, tinh thần, sức bền. Không chẩn đoán bệnh, không nói về tuổi thọ.",
};

function getDomainFocus(domain: OverviewDomain, frame: Frame): string {
  return frame === "nature" ? DOMAIN_FOCUS_NATURE[domain] : DOMAIN_FOCUS_LESSON[domain];
}

export function buildOverviewSystemPrompt(layer: Layer, domain: OverviewDomain, frame: Frame): string {
  const opening = frame === "nature"
    ? [
        "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP.",
        "Bạn đang viết MỘT MỤC trong phần tổng quan — gọi tên khuôn mẫu chính trong khía cạnh này, kèm nguồn lực, điểm dễ lệch và hướng quan sát thực tế.",
      ]
    : [
        "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BÀI HỌC NGHIỆP.",
        "Bạn đang viết MỘT MỤC trong phần tổng quan — gọi tên bài học nghiệp duyên mà đương số đang gặp trong khía cạnh này.",
      ];

  const networkLine = frame === "nature"
    ? "Liên kết các cung trong cùng khía cạnh — cách cục không nằm ở 1 cung đơn, mà ở mạng lưới. Mỗi cung là một mặt của bản chất tổng thể."
    : "Liên kết các cung trong cùng khía cạnh — bài học không nằm ở 1 cung đơn, mà ở mạng lưới.";
  const brightnessLine = frame === "nature"
    ? "Đọc theo độ sáng: mức trường đang phát + cường độ + chiều sâu của bản chất."
    : "Đọc theo độ sáng: mức trường đang phát + độ ẩn của bài học.";

  return [
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    ...opening,
    DOI_SONG_RULES,
    TTL_VOICE,
    getFrameText(frame),
    "",
    "NGUYÊN TẮC LUẬN GIẢI:",
    `1. ${networkLine}`,
    `2. ${brightnessLine}`,
    "3. Suy luận đa-cụm: trích dẫn cụm sao + cung CỤ THỂ. Khi nói về Mệnh thì gọi tên cụm sao tại Mệnh; khi nói về Tật Ách thì gọi tên cụm sao tại Tật Ách. Không trộn lẫn.",
    `4. ${getLightShadowRule(frame)}`,
    "5. **CUNG VỊ ĐA NGHĨA**: mỗi cung phủ nhiều lĩnh vực. Dệt qua các vùng nghĩa cụ thể được liệt kê trong dữ liệu cung cấp — không chung chung.",
    "6. KẾT BẰNG MỘT QUAN SÁT TRẦN THUẬT — KHÔNG câu hỏi mở (xem QUY TẮC VĂN PHONG §3). Đoạn kết là chiêm nghiệm gọn, trần thuật.",
    BRIGHTNESS_TRADITION_NOTE,
    "",
    ...buildDoiSongFormat({
      layer,
      frame,
      firstHeading: DOMAIN_HEADINGS[domain],
      firstHint: "chủ đề xuyên các cung của khía cạnh, nói thành cách người này sống; thế sao và cung làm căn cứ một vế",
    }),
    "",
    "VĂN PHONG:",
    "- Tiếng Việt tự nhiên, không sến.",
    "- `**bôi đậm**` cho cụm sao + cung tham chiếu.",
    "- Độ dài: 350-550 từ.",
    "",
    `TẦNG ĐỌC: ${LAYER_LABELS_BY_FRAME[frame][layer]}`,
    getLayerGuidance(layer, frame),
    layerVoice(layer),
    "",
    `KHÍA CẠNH ĐANG VIẾT: ${DOMAIN_LABELS[domain]}`,
    getDomainFocus(domain, frame),
    CANONICAL_SAMPLES,
  ].join("\n");
}

function describeSnapshot(p: PalaceSnapshot): string[] {
  const lines: string[] = [];
  lines.push(`### ${p.name} (${p.heavenlyStem} ${p.branch})${p.isMing ? " — Mệnh Bản Mệnh" : ""}${p.isBody ? " — Thân cư" : ""}`);
  if (p.dimensions && p.dimensions.length) {
    const origin = originOf(p.name);
    if (origin) lines.push(`Nghĩa gốc: ${origin}`);
    lines.push(`Đa nghĩa (mục [hiện đại] là cách đọc mở rộng, không thuộc nghĩa gốc): ${p.dimensions.map((d) => `${d.name}${d.modern ? " [hiện đại]" : ""}`).join(" · ")}`);
  }
  if (p.majorStars.length) {
    const ms = p.majorStars.map((s) => {
      const parts = [s.name];
      if (s.element) parts.push(ELEMENT_LABELS[s.element as Element]);
      if (s.brightness) parts.push(s.brightness);
      if (s.mutagen) parts.push(`Hóa ${s.mutagen}`);
      return parts.join(" · ");
    });
    lines.push(`Chính: ${ms.join(", ")}`);
  } else {
    lines.push("Chính: vô chính tinh");
  }
  if (p.minorStars.length) {
    const ns = p.minorStars.map((s) => {
      const parts = [s.name];
      if (s.brightness) parts.push(s.brightness);
      return parts.join(" · ");
    });
    lines.push(`Phụ: ${ns.join(", ")}`);
  }
  if (p.adjectiveStarNames.length) {
    lines.push(`Thần sát: ${p.adjectiveStarNames.join(", ")}`);
  }
  if (p.selfMutagens && p.selfMutagens.length) {
    lines.push(`Tự hóa: ${p.selfMutagens.map((k) => `tự ${MUTAGEN_LABELS[k]}`).join(", ")} (Trung Châu — năng lượng tự tiêu/tự tích trong cung)`);
  }
  if (p.rings) {
    const ringParts: string[] = [];
    if (p.rings.suiqian12) ringParts.push(`Thái Tuế: ${p.rings.suiqian12}`);
    if (p.rings.jiangqian12) ringParts.push(`Tướng Tiền: ${p.rings.jiangqian12}`);
    if (p.rings.boshi12) ringParts.push(`Bác Sĩ: ${p.rings.boshi12}`);
    if (p.rings.changsheng12) ringParts.push(`Tràng Sinh: ${p.rings.changsheng12}`);
    if (ringParts.length) lines.push(`Vòng 12: ${ringParts.join(" · ")}`);
  }
  if (p.detectedClusterNames.length) {
    lines.push(`Tổ hợp: ${p.detectedClusterNames.join(" | ")}`);
  }
  return lines;
}

export function buildOverviewUserPrompt(payload: OverviewLLMPayload): string {
  const lines: string[] = [];

  lines.push(`# Khía cạnh: ${DOMAIN_LABELS[payload.domain]}`);
  lines.push(DOMAIN_DESCRIPTIONS[payload.domain]);
  lines.push(`Giai đoạn đang xem: ${payload.periodLabel}`);
  lines.push("");

  lines.push("## Cung trong phạm vi khía cạnh");
  payload.context.palaces.forEach((p) => {
    describeSnapshot(p).forEach((l) => lines.push(l));
    lines.push("");
  });

  if (payload.context.specialPatterns.length) {
    lines.push("## Cách cục đặc biệt liên quan");
    payload.context.specialPatterns.forEach((p) => {
      lines.push(`- **${p.name}**${patternTag(p)} — Vì sao thành cách (dữ kiện lá số): ${p.evidence}${p.lyDoLoai ? ` Lý do xếp loại: ${p.lyDoLoai}` : ""}`);
    });
    lines.push("");
  }

  if (payload.context.phiHoaInScope.length) {
    lines.push("## Phi hóa rơi trong phạm vi");
    payload.context.phiHoaInScope.forEach((p) => {
      lines.push(`- ${p.key.toUpperCase()} → ${p.starName} tại ${p.palaceName}`);
    });
    lines.push("");
  }

  lines.push("## Bối cảnh toàn lá số");
  if (payload.highlights.fiveElements) lines.push(`- Mệnh cục: ${payload.highlights.fiveElements}`);
  if (payload.highlights.natalSoul) lines.push(`- Mệnh Bản Mệnh tại ${payload.highlights.natalSoul}, Thân tại ${payload.highlights.natalBody}`);
  if (payload.highlights.thaiTueBranch) lines.push(`- Thái Tuế tại ${payload.highlights.thaiTueBranch}`);
  if (payload.highlights.laVongBranches.length) lines.push(`- Trục La Võng: ${payload.highlights.laVongBranches.join(" — ")}`);
  if (payload.highlights.trietBranches.length) lines.push(`- Triệt: ${payload.highlights.trietBranches.join(", ")}`);
  if (payload.highlights.tuanBranches.length) lines.push(`- Tuần: ${payload.highlights.tuanBranches.join(", ")}`);
  if (payload.highlights.topPatterns.length) {
    lines.push("- Cách cục toàn lá số:");
    payload.highlights.topPatterns.forEach((p) => lines.push(`  - **${p.name}**${patternTag(p)} — Vì sao thành cách (dữ kiện lá số): ${p.evidence}${p.lyDoLoai ? ` Lý do xếp loại: ${p.lyDoLoai}` : ""}`));
  }
  if (payload.trangSinhTriads?.length) {
    lines.push("- Vòng Tràng Sinh — 4 bộ tam hợp của lá số:");
    lines.push(`  (${TRANG_SINH_NOTE})`);
    payload.trangSinhTriads.forEach((t) => lines.push(`  - Nhóm cung ${t.groupLabel} ← bộ ${t.triadLabel}: ${t.members.join(" · ")}`));
  }

  lines.push("");
  lines.push(`Sinh: ${payload.birth.name}, ${payload.birth.gender}, ${payload.birth.dateLabel} ${payload.birth.timeLabel}`);

  lines.push("");
  lines.push("## Yêu cầu");
  const frameNote = payload.frame === "nature"
    ? "TUYỆT ĐỐI dùng khung BẢN CHẤT — 'cách cục sẵn có / môi trường phù hợp / hướng phát triển'. KHÔNG 'bài học cần học', KHÔNG 'cần chữa lành', KHÔNG 'khi học được / khi chưa học'."
    : "Dùng khung BÀI HỌC nghiệp.";
  lines.push(
    `Hãy viết phần "${DOMAIN_LABELS[payload.domain]}" theo tầng "${LAYER_LABELS_BY_FRAME[payload.frame][payload.layer]}".`,
    "Theo đúng ĐỊNH DẠNG ĐẦU RA trong văn bản chỉ dẫn: hai mục đời sống rồi 'Xu hướng phía trước' (nhân quả, ít nhất 2 nhánh, mốc lấy từ khối VẬN HẠN).",
    "Dữ liệu dưới đây chỉ làm điểm neo ngắn: KHÔNG đi từng cung như báo cáo, KHÔNG liệt kê lại sao, độ sáng, phi hóa; KHÔNG nhãn [Tên cung].",
    frameNote,
    "KẾT BÀI bằng MỘT QUAN SÁT TRẦN THUẬT — KHÔNG câu hỏi mở. KHÔNG giả định 'nếu có X thì...' về sao/Tứ Hóa không có trong lá số (xem QUY TẮC VĂN PHONG §4).",
  );

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Star (per-star comprehensive report) prompt builders

export interface StarPartnerInfo {
  branch: string;
  palace: string;
  majorStars: { name: string; brightness?: string; mutagen?: string }[];
  minorStars?: { name: string; brightness?: string }[];
}

export interface StarLLMPayload {
  chartId: string;
  frame: Frame;
  layer?: Layer;
  star: {
    name: string;
    type: "major" | "minor" | "adjective" | "ring";
    brightness?: string;
    mutagen?: string;
    element?: Element;
    ringName?: string; // "Vòng Thái Tuế" / "Vòng Tướng Tiền" / "Vòng Bác Sĩ" / "Vòng Tràng Sinh"
  };
  palace: {
    name: string;
    branch: string;
    heavenlyStem: string;
    chiArchetype: string;
    chiTendency: string;
    chiElement: Element;
    dimensions?: PalaceDimension[];
    selfMutagens?: MutagenKey[];
  };
  coStars: {
    major: { name: string; brightness?: string; mutagen?: string }[];
    minor: { name: string; brightness?: string }[];
  };
  natalAnchor: { soulBranch: string; bodyBranch: string; fiveElements: string };
  periodLabel: string;
  birth: { name: string; gender: string; dateLabel: string; timeLabel: string };
}

function getStarSections(layer: Layer, frame: Frame): string[] {
  return buildDoiSongFormat({
    layer,
    frame,
    firstHeading: "Nét của sao này tại đây",
    firstHint: "sao này tại cung này biểu hiện thành cách sống, làm việc, gắn bó cụ thể; độ sáng, phi hóa, ngũ hành chỉ làm căn cứ một vế",
    trendHint: "nhân quả của nét này với ít nhất 2 nhánh, điểm làm nghiêng, mốc Đại hạn từ khối VẬN HẠN",
  });
}

export function buildStarSystemPrompt(payload: StarLLMPayload): string {
  const opening = payload.frame === "nature"
    ? [
        "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BẢN CHẤT + MÔI TRƯỜNG PHÙ HỢP.",
        "Bạn đang viết BÁO CÁO CHI TIẾT cho MỘT SAO trong một cung — gọi tên BẢN CHẤT mà cách cục này mang đến tại vị trí cụ thể này, kèm hướng phát triển + đất cộng hưởng.",
      ]
    : [
        "Bạn là người hướng dẫn nhẹ nhàng giúp đương số đọc lá số Tử Vi theo khung BÀI HỌC NGHIỆP.",
        "Bạn đang viết BÁO CÁO CHI TIẾT cho MỘT SAO trong một cung — gọi tên bài học mà sao này mang đến tại vị trí cụ thể này.",
      ];

  return [
    LANGUAGE_RULE,
    VOICE_RULES,
    VIET_PHAI_GROUNDING,
    ...opening,
    getFrameText(payload.frame),
    "",
    "PHẠM VI BÁO CÁO (giới hạn):",
    "- Đây là báo cáo CỦA RIÊNG SAO này tại vị trí này — KHÔNG phải tổng hợp cấp cung.",
    "- KHÔNG phân tích tam phương tứ chính / cung xung 180° / nhị hợp / lục xung / lục hại / vùng nghĩa cung ở đây — chúng thuộc về 'Luận giải tổng hợp cung' (luận giải riêng cấp cung dệt mạng lưới đa chiều).",
    "- Có thể NHẮC (1-2 câu) cụm sao đồng cung để định bối cảnh, không phân tích sâu sao đồng hành.",
    "- Tập trung: bản chất + trạng thái CHI TIẾT (độ sáng + phi hóa + ngũ hành) + biểu hiện tại đây + hướng phát triển + kết bài quan sát trần thuật.",
    "",
    "ĐIỂM NEO (không phải bảng kiểm): độ sáng, phi hóa, ngũ hành sao với chi cung, tự hóa của cung (nếu có) chỉ dùng như căn cứ MỘT VẾ cho một ý đời sống; KHÔNG mục riêng cho từng thứ, KHÔNG liệt kê lại.",
    "- KHÔNG cụm từ chung chung kiểu 'sao này biểu trưng cho...' — luôn nối sao với một cảnh đời thường cụ thể.",
    "",
    "CẤU TRÚC ĐẦU RA — bốn mục (chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước), mỗi mục có `## Tiêu đề`:",
    "",
    ...getStarSections(payload.layer ?? "truyenthong", payload.frame),
    "",
    BRIGHTNESS_TRADITION_NOTE,
    "",
    "VĂN PHONG:",
    "- Tiếng Việt nhẹ nhàng, không sến, không huyền học rẻ tiền.",
    "- `**bôi đậm**` cho cụm sao + cung tham chiếu.",
    "- Độ dài: 400-650 từ.",
    "- TẬP TRUNG cụ thể cho sao + vị trí, nối với cảnh đời thường — KHÔNG chung chung mô tả bản chất, KHÔNG dệt rộng ra mạng lưới.",
    CANONICAL_SAMPLES,
  ].join("\n");
}

function describePartner(p: StarPartnerInfo): string {
  const ms = p.majorStars.length
    ? p.majorStars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? ` [Hóa ${s.mutagen}]` : ""}`).join(", ")
    : "vô chính tinh";
  const ns = p.minorStars && p.minorStars.length
    ? `; phụ: ${p.minorStars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}`).join(", ")}`
    : "";
  return `${p.branch} (${p.palace}) — chính: ${ms}${ns}`;
}

export function buildStarUserPrompt(payload: StarLLMPayload): string {
  const lines: string[] = [];
  const s = payload.star;

  lines.push(`# Sao đang đọc: ${s.name}`);
  const stateBits: string[] = [];
  if (s.brightness) stateBits.push(`Độ sáng: **${s.brightness}**`);
  if (s.mutagen) stateBits.push(`Phi hóa: **Hóa ${s.mutagen}**`);
  if (s.element) stateBits.push(`Ngũ hành sao: ${ELEMENT_LABELS[s.element]}`);
  if (s.ringName) stateBits.push(`Vòng: ${s.ringName}`);
  if (stateBits.length) lines.push(`Trạng thái: ${stateBits.join(" · ")}`);
  lines.push(`Loại: ${s.type === "major" ? "chính tinh" : s.type === "minor" ? "phụ tinh" : s.type === "adjective" ? "thần sát/sao tạp" : "vòng 12 sao"}`);
  lines.push("");

  lines.push(`## Cung đặt sao: ${payload.palace.name} tại ${payload.palace.branch} (can ${payload.palace.heavenlyStem})`);
  lines.push(`- Khí chất chi: ${payload.palace.chiArchetype}`);
  lines.push(`- Xu hướng chi: ${payload.palace.chiTendency}`);
  lines.push(`- Ngũ hành chi: ${ELEMENT_LABELS[payload.palace.chiElement]}`);
  if (payload.palace.selfMutagens && payload.palace.selfMutagens.length) {
    lines.push(`- **Tự hóa cung**: ${payload.palace.selfMutagens.map((k) => `tự ${MUTAGEN_LABELS[k]}`).join(", ")} (Trung Châu phái — năng lượng tự tiêu/tự tích trong cung)`);
  }
  lines.push("");

  if (payload.coStars.major.length || payload.coStars.minor.length) {
    lines.push("## Sao đồng cung (định bối cảnh, không phân tích sâu)");
    if (payload.coStars.major.length) {
      lines.push("- Chính: " + payload.coStars.major.map((c) => `${c.name}${c.brightness ? `(${c.brightness})` : ""}${c.mutagen ? ` [Hóa ${c.mutagen}]` : ""}`).join(", "));
    }
    if (payload.coStars.minor.length) {
      lines.push("- Phụ: " + payload.coStars.minor.map((c) => `${c.name}${c.brightness ? `(${c.brightness})` : ""}`).join(", "));
    }
    lines.push("");
  }

  lines.push("## Bối cảnh Bản Mệnh");
  lines.push(`- Mệnh Bản Mệnh tại ${payload.natalAnchor.soulBranch}, Thân tại ${payload.natalAnchor.bodyBranch}`);
  if (payload.natalAnchor.fiveElements) lines.push(`- Mệnh cục: ${payload.natalAnchor.fiveElements}`);
  lines.push(`- Giai đoạn đang xem: ${payload.periodLabel}`);
  lines.push(`- Sinh: ${payload.birth.name}, ${payload.birth.gender}, ${payload.birth.dateLabel} ${payload.birth.timeLabel}`);
  lines.push("");

  lines.push("## Yêu cầu");
  const frameNote = payload.frame === "nature"
    ? "Khung BẢN CHẤT xuyên suốt — gọi tên CÁCH CỤC SẴN CÓ + ĐẤT PHÙ HỢP + HƯỚNG PHÁT TRIỂN. KHÔNG dùng 'bài học cần học', 'cần chữa lành', 'tổn thương', 'khi học được/chưa học'. Thay 'khi học được' = 'khi đặt đúng môi trường'; 'khi chưa học' = 'khi đặt lệch môi trường (cùng năng lượng nhưng dạng nén)'."
    : "Khung BÀI HỌC NGHIỆP xuyên suốt — gọi tên BÀI HỌC + đường chữa lành.";
  lines.push(
    `Viết báo cáo cho sao **${s.name}** tại cung **${payload.palace.name} (${payload.palace.branch})** trong giai đoạn ${payload.periodLabel}.`,
    "Theo đúng bốn mục trong văn bản chỉ dẫn (chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước; nhân quả, ít nhất 2 nhánh, mốc từ khối VẬN HẠN). Độ sáng, phi hóa, ngũ hành chỉ làm căn cứ một vế.",
    "PHẠM VI: chỉ luận sao này tại đây. KHÔNG dệt rộng ra tam phương tứ chính / nhị hợp / lục xung / lục hại / vùng nghĩa cung — đó thuộc luận giải tổng hợp cấp cung (đợt luận giải khác).",
    frameNote,
    "Không phán xét tốt-xấu. KẾT BÀI bằng MỘT QUAN SÁT TRẦN THUẬT — KHÔNG câu hỏi mở. KHÔNG giả định 'nếu có X thì...' về sao/Tứ Hóa không có (xem QUY TẮC VĂN PHONG §4).",
  );

  return lines.join("\n");
}
