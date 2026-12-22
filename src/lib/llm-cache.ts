/**
 * LLM cache key builder + PROMPT_VERSION constant.
 *
 * Cache lives ONLY on Supabase (server-side). No localStorage anymore — single
 * source of truth, cross-device, no stale-version risk. This module just
 * exports the key shape + version so client + server agree on key format.
 */

const PROMPT_VERSION = "p7.28-can-xuong-nu"; // p7.28: Cân xương của lá số nữ đọc theo bài ca nữ. p7.27: Lai Nhân cung (khung, khía cạnh, cung) + Cân xương (khung). p7.26: lịch GMT+7 và đổi ngày Tý muộn. p7.25: tên Tử Vũ Phủ Tướng Liêm, Tử Vũ Liêm Sát Phá Tham, mỗi vòng một thẻ bộ. p7.24: cách chính tinh mọi cung theo tam hợp (8 bộ), vòng Thái Tuế 4 bộ, Mã ngộ Tràng Sinh, Tuần Triệt xung chiếu không tính. p7.23: rà câu chữ prompt và khối dữ liệu theo lời Tử Vi (bỏ năng lượng / nhịp vận hành / cộng hưởng / chữa lành / cơ chế, Thân cư Mệnh nói theo tiền vận hậu vận). p7.22: tiêu đề mục theo lời Tử Vi (lập thân, giữ thân, Thân cư và hậu vận). p7.21: bộ chính tinh + vòng Thái Tuế / Lộc Tồn + Tứ Linh xét mọi cung theo tam hợp, lời ca cân xương tiếng Việt. p7.20: 6 mục (Liên kết cách cục · Sao lẻ · 4 mục đời sống 5-8 câu), khối SAO LẺ, chip căn cứ bắt buộc trở lại. p7.19: đắc cách vòng Thái Tuế, vòng Lộc Tồn, Hóa Khoa cư Tật Ách. p7.18: đắc Tam Không là phản vi kỳ cách, thẻ vô chính diệu có Tuần/Triệt gộp vào. p7.17: loại Cách đặc biệt (Tuần Triệt đồng cung). p7.16: năm can chi / vận hạn mặc định theo mùng 1 Tết (lá số sinh giữa Tết và Lập Xuân đổi Cục, chính tinh), tầng mặc định Truyền thống, chữ "đòi" trong dữ kiện cách viết lại theo giọng Tử Vi. p7.15: bố cục 4 mục (chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước); mỗi cách một trạng thái cuối (cách gốc gộp vào biến thể, đắc cách hạn chế một thẻ), dòng đếm 5 loại mọi tier. p7.14: dedup + phá cách phái sinh + không ẩn dụ thơ. p7.13: dữ kiện "vì sao thành cách" thêm cung an Thân, tuổi (can / chi năm sinh), âm dương nam nữ; p7.12: dòng combo Đắc cách ×N · Phản vi kỳ cách ×M. p7.11: nhãn khối dữ liệu và hướng dẫn đổi cặp sáng / khuất cũ thành thuận / nghịch; p7.10: dữ kiện Tam Không viết bằng thuật ngữ Tử Vi, bỏ dạng (a)/(b) và trích nguồn trong câu luận; p7.9: bố cục theo đời sống, mục Xu hướng phía trước (nhân quả, nhiều nhánh, mốc vận hạn), dữ kiện chỉ làm điểm neo, giọng Tân Biên đậm hơn; p7.8: tầng Tâm linh dùng từ nhân quả / nghiệp duyên / phúc đức / tu tâm, bỏ khung cũ; p7.7: mỗi cách kèm "vì sao thành cách" (dữ kiện cụ thể theo lá số) và lý do xếp loại, Tuần Triệt tại Tật Ách là cứu giải (không phá cách); p7.6: cách cục mang hạng + loại (kinh điển / phụ, kỳ cách / phản vi kỳ cách / phá cách), detector Tuần Triệt theo độ sáng và ứng hợp tuổi; p7.5: đắc Tam Không dạng (a)/(b), cung khác Mệnh; p7.4: Tam Không Sơn Chu + lyso.vn làm chính, không lấy chính tinh xung chiếu làm tọa thủ khi đắc, Tân Biên bổ sung; p7.3: Tam Không theo Tân Biên, mượn chính tinh xung chiếu như lệ thường; p7.2: khối CÁCH TAM KHÔNG, không mượn chính tinh xung chiếu khi đắc Tam Không; p7.1: giọng Tràng Sinh; p7.0: đối chiếu TTL — Tử Phủ Vũ Tướng (Tử Vi tọa Mệnh), Sát Phá Tham là bộ sao, nghĩa gốc cung, Hỏa/Linh. p6.9: bỏ vòng Tướng Tiền + Thiên Vu/Thiên Nguyệt/Âm Sát, Kiếp Sát thành sao riêng, thêm Lưu Hà, Khôi Việt Canh → Ngọ/Dần. p6.8: an sao theo Thái Thứ Lang — Hỏa/Linh theo âm dương nam nữ, Thiên Quý nghịch, Thiên Trù Quý→Tuất, Giải Thần = Phượng Các, thêm Thiên Giải/Địa Giải/Thiên Y/Lưu Niên Văn Tinh/Đẩu Quân/Thiên La/Địa Võng, bỏ Phi Liêm phụ tinh. p6.7: thêm Cung Thân (than_cu) + 3 bài luận mới (body / menh-tai-quan / menh-tat-than), feed Thân vào 4 khía cạnh / vận hạn / luận cung / khung lá số. p6.6: thêm Vòng Tràng Sinh + sửa/bổ sung cách cục kinh điển. Trước: p6.5.1: fix bug merge phi hoa receive — landing entry trước đó dùng self-receive fallback (target=source), khi merge với outgoing entry thật phải re-fetch cross-palace receive meaning thay vì giữ self text.

export interface CacheKeyParts {
  chartId: string;
  scope: "palace" | "overview";
  layer: string;
  frame?: string;
  branch?: string;
  domain?: string;
  periodKey: string;
}

export function buildCacheKey(parts: CacheKeyParts): string {
  return [
    PROMPT_VERSION,
    parts.chartId,
    parts.scope,
    parts.frame ?? "lesson",
    parts.layer,
    parts.branch ?? "",
    parts.domain ?? "",
    parts.periodKey,
  ].join("|");
}

export { PROMPT_VERSION };
