/**
 * Major star archetypes for Tử Vi Đẩu Số readings.
 * Written as observational behavioral patterns, not predictions.
 */

export interface Archetype {
  modern: string;
  patterns: { color: string; title: string; desc: string }[];
}

export const STAR_ARCHETYPES: Record<string, Archetype> = {
  "Tử Vi": {
    modern: "Lãnh đạo bẩm sinh · người đứng đầu",
    patterns: [
      { color: "#993C1D", title: "Khao khát tự chủ và quyền tự quyết", desc: "Khó chịu khi bị quản lý vi mô, làm việc tốt nhất khi được giao trọn quyền và mục tiêu rõ ràng." },
      { color: "#534AB7", title: "Tự áp đặt tiêu chuẩn cao", desc: "Thường khắc nghiệt với chính mình hơn với người khác — dễ kiệt sức nếu không có đối tác cân bằng." },
      { color: "#0F6E56", title: "Nhu cầu được công nhận", desc: "Động lực mạnh khi vai trò được xã hội nhận biết, có thể chùn lại khi thiếu sự nhìn nhận." },
    ],
  },
  "Thiên Phủ": {
    modern: "Người tích luỹ · người gìn giữ",
    patterns: [
      { color: "#993C1D", title: "Khuynh hướng bảo toàn và an toàn", desc: "Quyết định dựa trên 'không mất mát' nhiều hơn 'tối đa hoá' — phù hợp với vai trò quản trị tài sản, vận hành." },
      { color: "#0F6E56", title: "Tổ chức tốt, ngăn nắp", desc: "Hệ thống cá nhân chặt chẽ — sổ sách, lịch trình, ngân sách. Mặt trái: chậm thay đổi khi hoàn cảnh đòi hỏi." },
      { color: "#BA7517", title: "Cần cảm giác đầy đủ", desc: "Bất an khi tài nguyên (tiền, mối quan hệ, kiến thức) ở mức 'vừa đủ' — có thể tích trữ quá mức." },
    ],
  },
  "Thiên Tướng": {
    modern: "Cố vấn trung thành · cánh tay phải",
    patterns: [
      { color: "#993C1D", title: "Xu hướng phục vụ và hỗ trợ", desc: "Thoải mái nhất ở vị trí 'cánh tay phải' của một lãnh đạo có tầm — không nhất thiết phải là người ra quyết định cuối." },
      { color: "#185FA5", title: "Coi trọng quy trình và đúng đắn", desc: "Quan tâm đến cách làm có 'phải lẽ' không, đôi khi cứng nhắc về thủ tục dù đã rõ kết quả." },
      { color: "#0F6E56", title: "Phong cách trung dung", desc: "Hiếm khi đẩy đến cực đoan — vừa là sức mạnh hoà giải, vừa là điểm yếu khi cần ra quyết định gay gắt." },
    ],
  },
  "Thiên Cơ": {
    modern: "Nhà chiến lược · người lập mưu",
    patterns: [
      { color: "#534AB7", title: "Tư duy linh hoạt, dễ thích nghi", desc: "Giỏi tìm phương án thay thế và mô phỏng kịch bản — đôi khi đổi ý quá nhanh khi có thông tin mới." },
      { color: "#185FA5", title: "Hấp dẫn bởi học hỏi và mô hình", desc: "Thích đọc, phân tích hệ thống — có thể bị cuốn vào lý thuyết đến mức trì hoãn hành động cụ thể." },
      { color: "#BA7517", title: "Lo nghĩ nhiều, ngủ không sâu", desc: "Tâm trí hoạt động liên tục; cần kỹ năng buông bỏ chủ động (thiền, viết, vận động) để không kiệt sức." },
    ],
  },
  "Thái Âm": {
    modern: "Người chăm sóc thầm lặng · người nuôi dưỡng",
    patterns: [
      { color: "#0F6E56", title: "Nhạy cảm với cảm xúc người khác", desc: "Đọc tình huống bằng cảm giác trước khi bằng lý trí — phù hợp với công việc chăm sóc, tư vấn, sáng tạo cảm xúc." },
      { color: "#534AB7", title: "Cần không gian riêng để hồi phục", desc: "Hấp thụ cảm xúc môi trường nhanh, dễ kiệt sức nếu không có thời gian một mình." },
      { color: "#A32D2D", title: "Khuynh hướng nội tâm hoá", desc: "Buồn phiền thường giấu kín — người ngoài khó nhận ra. Mặt trái: tích tụ căng thẳng đến lúc bùng nổ." },
    ],
  },
  "Thiên Đồng": {
    modern: "Người hài lòng · tâm hồn an nhiên",
    patterns: [
      { color: "#185FA5", title: "Tính tình ôn hoà, không bon chen", desc: "Khó chịu với xung đột công khai, ưu tiên sự hài hoà trong nhóm — đôi khi né tránh các cuộc nói chuyện cần thiết." },
      { color: "#0F6E56", title: "Đời sống tinh thần phong phú", desc: "Thưởng thức ăn uống, nghệ thuật, thiên nhiên — có khả năng tận hưởng hiện tại tốt hơn nhiều người." },
      { color: "#BA7517", title: "Thiếu áp lực có thể mất động lực", desc: "Hoạt động tốt khi có thời hạn hoặc trách nhiệm với người khác; dễ trì trệ trong môi trường quá thoải mái." },
    ],
  },
  "Thiên Lương": {
    modern: "Người tư vấn · bậc hiền triết",
    patterns: [
      { color: "#534AB7", title: "Phân tích trước, hành động sau", desc: "Có xu hướng quan sát kỹ lưỡng, đôi khi chậm ra quyết định nhưng ít sai lầm lớn." },
      { color: "#1D9E75", title: "Hấp dẫn vai trò 'cứu hộ'", desc: "Người khác tìm đến khi gặp khó khăn. Mặt trái: dễ kiệt sức vì ôm việc của người khác." },
      { color: "#BA7517", title: "Khuynh hướng độc lập, hơi cô độc", desc: "Thiên hướng chiêm nghiệm sâu, đôi khi xa rời sinh hoạt xã hội thông thường." },
    ],
  },
  "Thái Dương": {
    modern: "Người toả sáng · người rực rỡ",
    patterns: [
      { color: "#BA7517", title: "Cởi mở, dễ kết nối", desc: "Thoải mái ở giữa đám đông, hấp dẫn người khác đến với mình một cách tự nhiên — phù hợp vai trò công khai." },
      { color: "#993C1D", title: "Tinh thần công bằng mạnh", desc: "Khó chịu với bất công, có xu hướng bênh vực người yếu thế — đôi khi can thiệp vượt quá cần thiết." },
      { color: "#A32D2D", title: "Cần có nơi để 'đốt cháy' năng lượng", desc: "Năng lượng dồn nén dễ chuyển thành cáu kỉnh; thể thao, công việc đòi hỏi nhiều giúp giải toả." },
    ],
  },
  "Cự Môn": {
    modern: "Nhà phản biện · người mổ xẻ",
    patterns: [
      { color: "#854F0B", title: "Năng lực phân tích sắc bén", desc: "Phát hiện điểm yếu trong lập luận và hệ thống nhanh — kỹ năng quý cho luật, học thuật, kiểm toán, kỹ thuật." },
      { color: "#A32D2D", title: "Lời nói có sức nặng, dễ gây hiểu lầm", desc: "Phát biểu thẳng thắn có thể làm tổn thương người không hiểu mình — học cách 'đóng gói' phản hồi quan trọng." },
      { color: "#534AB7", title: "Nghi ngờ là chế độ mặc định", desc: "Khó tin lời cam kết suông; cần bằng chứng và nhất quán — vừa là điểm mạnh trong điều tra, vừa là rào cản trong quan hệ." },
    ],
  },
  "Liêm Trinh": {
    modern: "Người nguyên tắc · chiến binh có nguyên tắc",
    patterns: [
      { color: "#993C1D", title: "Sống có nguyên tắc rõ ràng", desc: "Đường ranh đạo đức cá nhân vạch sắc; vi phạm nguyên tắc gây căng thẳng lâu dài." },
      { color: "#A32D2D", title: "Năng lượng cạnh tranh cao", desc: "Phát huy tốt trong môi trường có đối thủ, bảng xếp hạng, thử thách rõ ràng — kém hơn trong vai trò 'duy trì'." },
      { color: "#185FA5", title: "Khó hài lòng với hiện trạng", desc: "Luôn nhìn ra điểm có thể cải thiện — động lực tăng trưởng nhưng cũng gây mệt mỏi cho người xung quanh." },
    ],
  },
  "Tham Lang": {
    modern: "Người đa tài · người đa năng",
    patterns: [
      { color: "#854F0B", title: "Sở thích rộng, thử nhiều thứ", desc: "Học nhanh, chán nhanh — dễ bắt đầu nhưng khó hoàn thành nếu thiếu cấu trúc bên ngoài." },
      { color: "#534AB7", title: "Sức hút xã hội tự nhiên", desc: "Dễ kết bạn, mở rộng mạng lưới — kỹ năng quan trọng cho kinh doanh, ngoại giao, sáng tạo." },
      { color: "#A32D2D", title: "Cần kiểm soát cám dỗ", desc: "Khuynh hướng tìm kích thích (ăn uống, chi tiêu, mạng xã hội); kỷ luật cá nhân là biên giới quyết định thành bại." },
    ],
  },
  "Vũ Khúc": {
    modern: "Người thực thi · người ra tay",
    patterns: [
      { color: "#993556", title: "Hành động dứt khoát, ít do dự", desc: "Một khi đã quyết, triển khai nhanh — đặc biệt mạnh trong tài chính, vận hành, kỹ thuật." },
      { color: "#0F6E56", title: "Coi trọng kết quả hơn quá trình", desc: "Ít quan tâm đến cảm xúc trong khi làm; người cộng tác cần biết đây không phải lạnh lùng mà là tập trung." },
      { color: "#BA7517", title: "Khó kết nối cảm xúc sâu", desc: "Trong quan hệ thân thiết cần học cách 'ở lại' với cảm xúc thay vì giải quyết chúng như vấn đề kỹ thuật." },
    ],
  },
  "Thất Sát": {
    modern: "Người tiên phong · kẻ mở đường",
    patterns: [
      { color: "#0F6E56", title: "Sẵn sàng đi vào lãnh địa chưa biết", desc: "Khởi nghiệp, chuyển ngành, di cư — các quyết định lớn ít gây sợ hãi hơn so với người trung bình." },
      { color: "#993C1D", title: "Phong cách lãnh đạo độc lập", desc: "Khó làm việc dưới quyền lâu dài; phát huy nhất khi có quyền tự quyết và mục tiêu rõ ràng." },
      { color: "#A32D2D", title: "Khả năng cô đơn trong giai đoạn quan trọng", desc: "Quyết định lớn thường tự đưa ra một mình; đôi khi phải học cách chia sẻ trước khi kết luận, không sau." },
    ],
  },
  "Phá Quân": {
    modern: "Người phá đổ · kẻ phá vỡ",
    patterns: [
      { color: "#993556", title: "Chu kỳ phá-xây liên tục", desc: "Đời sống có xu hướng đập đi xây lại — sự nghiệp, mối quan hệ, lối sống. Tăng trưởng đến từ chuyển đổi, không từ tích luỹ tuyến tính." },
      { color: "#A32D2D", title: "Không chịu được sự đứng yên", desc: "Khi mọi thứ ổn định, có cảm giác bồn chồn cần thay đổi — cần kênh xả lành mạnh (sáng tạo, thể thao, dự án mới)." },
      { color: "#534AB7", title: "Trực giác mạnh về thời điểm", desc: "Khả năng cảm nhận khi nào nên buông bỏ, khi nào nên đẩy mạnh — thường đúng nhưng khó giải thích cho người khác." },
    ],
  },
};

export const EMPTY_PALACE_ARCHETYPE: Archetype = {
  modern: "Cung không có sao chính",
  patterns: [
    { color: "#888780", title: "Cung 'mượn' — đọc qua đối cung", desc: "Khi không có sao chính, đọc cung này dựa trên các sao của cung đối diện (xung chiếu) và các phụ tinh tại đây." },
    { color: "#888780", title: "Tính cách đa dạng, ít định hình", desc: "Lĩnh vực tương ứng với cung này có biểu hiện linh hoạt theo hoàn cảnh, không có khuôn mẫu chủ đạo." },
  ],
};

export function archetypeFor(starName: string | undefined): Archetype {
  if (!starName) return EMPTY_PALACE_ARCHETYPE;
  return STAR_ARCHETYPES[starName] ?? EMPTY_PALACE_ARCHETYPE;
}
