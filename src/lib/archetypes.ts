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
    modern: "Người đứng đầu · người giữ trục",
    patterns: [
      { color: "#993C1D", title: "Cần được tự quyết", desc: "Khó chịu khi bị soi từng bước, làm tốt nhất khi được giao trọn việc cùng một mục tiêu rõ ràng." },
      { color: "#534AB7", title: "Đặt chuẩn cao cho chính mình", desc: "Thường khắt khe với bản thân hơn với người khác, và dễ đuối sức khi không có ai chia bớt gánh nặng." },
      { color: "#0F6E56", title: "Cần được ghi nhận", desc: "Có động lực mạnh khi vai trò được người xung quanh nhìn thấy, và dễ chùng xuống khi bị lờ đi." },
    ],
  },
  "Thiên Phủ": {
    modern: "Người tích luỹ · người giữ kho",
    patterns: [
      { color: "#993C1D", title: "Ưu tiên giữ an toàn", desc: "Quyết định thường dựa trên chuyện không để mất hơn là chuyện được nhiều nhất, nên hợp với việc quản lý tài sản, vận hành." },
      { color: "#0F6E56", title: "Ngăn nắp, có hệ thống", desc: "Sổ sách, lịch làm việc, chi tiêu đều có trật tự riêng. Mặt khuất là chậm xoay khi hoàn cảnh đã đổi." },
      { color: "#BA7517", title: "Cần cảm giác đầy đủ", desc: "Thấy bất an khi tiền bạc, quan hệ hay hiểu biết chỉ ở mức vừa đủ, nên đôi khi tích trữ nhiều hơn mức cần." },
    ],
  },
  "Thiên Tướng": {
    modern: "Người phò tá · người giữ lẽ phải",
    patterns: [
      { color: "#993C1D", title: "Thích hỗ trợ hơn đứng đầu", desc: "Thoải mái nhất khi làm cánh tay phải cho một người có tầm, không nhất thiết phải là người quyết định sau cùng." },
      { color: "#185FA5", title: "Coi trọng cách làm cho phải lẽ", desc: "Để ý việc có được làm đúng cách hay không, đôi khi cứng nhắc về thủ tục dù kết quả đã rõ." },
      { color: "#0F6E56", title: "Giữ thế trung dung", desc: "Ít khi đẩy việc đến cực đoan: đó là sức hoà giải, nhưng cũng là chỗ khó khi cần một quyết định dứt khoát." },
    ],
  },
  "Thiên Cơ": {
    modern: "Người tính kế · người hoạch định",
    patterns: [
      { color: "#534AB7", title: "Đầu óc linh hoạt, dễ xoay", desc: "Giỏi tìm phương án khác và hình dung nhiều kịch bản, đôi khi đổi ý quá nhanh mỗi khi có thông tin mới." },
      { color: "#185FA5", title: "Mê học hỏi và mô hình", desc: "Thích đọc, phân tích cách mọi thứ vận hành, có lúc mải mê lý thuyết đến mức chậm bắt tay vào việc." },
      { color: "#BA7517", title: "Hay lo nghĩ, khó ngủ sâu", desc: "Đầu óc chạy không ngừng; những lúc không có cách xả như viết, vận động hay tĩnh lặng thì dễ kiệt sức." },
    ],
  },
  "Thái Âm": {
    modern: "Người chăm sóc thầm lặng · người vun vén",
    patterns: [
      { color: "#0F6E56", title: "Nhạy với cảm xúc người khác", desc: "Cảm nhận tình huống bằng trực giác trước khi phân tích, hợp với việc chăm sóc, lắng nghe, sáng tạo." },
      { color: "#534AB7", title: "Cần khoảng riêng để hồi lại", desc: "Thấm cảm xúc của môi trường rất nhanh, nên dễ cạn sức khi thiếu thời gian ở một mình." },
      { color: "#A32D2D", title: "Hay giữ trong lòng", desc: "Buồn phiền thường giấu kín, người ngoài khó nhận ra. Mặt khuất là căng thẳng dồn lại đến lúc vỡ ra." },
    ],
  },
  "Thiên Đồng": {
    modern: "Người dễ chịu · người biết hưởng",
    patterns: [
      { color: "#185FA5", title: "Ôn hoà, không thích tranh giành", desc: "Ngại xung đột ra mặt, coi trọng sự êm thấm trong nhóm, đôi khi né cả những cuộc nói chuyện cần có." },
      { color: "#0F6E56", title: "Biết tận hưởng", desc: "Thích ăn ngon, nghệ thuật, thiên nhiên, và sống với hiện tại dễ hơn nhiều người." },
      { color: "#BA7517", title: "Thiếu sức ép thì dễ chùng", desc: "Làm tốt khi có hạn chót hoặc có người trông vào mình; trong môi trường quá thoải mái thì dễ trì trệ." },
    ],
  },
  "Thiên Lương": {
    modern: "Người che chở · người khuyên giải",
    patterns: [
      { color: "#534AB7", title: "Quan sát trước, làm sau", desc: "Thường nhìn kỹ rồi mới quyết, chậm hơn người khác nhưng ít khi hấp tấp." },
      { color: "#1D9E75", title: "Hay đứng ra gánh giúp", desc: "Người khác tìm đến khi gặp chuyện khó. Mặt khuất là dễ mệt vì ôm việc của người khác vào mình." },
      { color: "#BA7517", title: "Độc lập, hơi tách biệt", desc: "Thích suy ngẫm sâu, có lúc đứng ngoài những sinh hoạt xã hội thường ngày." },
    ],
  },
  "Thái Dương": {
    modern: "Người toả sáng · người cho đi",
    patterns: [
      { color: "#BA7517", title: "Cởi mở, dễ kết nối", desc: "Thoải mái giữa đông người, tự nhiên kéo người khác lại gần, hợp với vai trò đứng trước công chúng." },
      { color: "#993C1D", title: "Trọng công bằng", desc: "Khó chịu trước bất công, hay bênh người yếu thế, đôi khi can thiệp sâu hơn mức cần." },
      { color: "#A32D2D", title: "Cần chỗ để xả sức", desc: "Sức lực dồn nén dễ thành cáu bẳn; thể thao hay công việc nhiều vận động giúp nó có lối ra." },
    ],
  },
  "Cự Môn": {
    modern: "Người phản biện · người đào sâu",
    patterns: [
      { color: "#854F0B", title: "Phân tích sắc", desc: "Nhanh chóng thấy lỗ hổng trong lập luận hay trong một hệ thống, là sở trường trong luật, nghiên cứu, kiểm toán, kỹ thuật." },
      { color: "#A32D2D", title: "Lời nói có sức nặng", desc: "Nói thẳng dễ làm tổn thương người chưa hiểu mình; cùng một ý, cách nói quyết định người nghe đón nhận ra sao." },
      { color: "#534AB7", title: "Hoài nghi trước, tin sau", desc: "Khó tin lời hứa suông, cần bằng chứng và sự nhất quán: là thế mạnh khi điều tra, nhưng là rào cản trong quan hệ gần." },
    ],
  },
  "Liêm Trinh": {
    modern: "Người nguyên tắc · người cạnh tranh",
    patterns: [
      { color: "#993C1D", title: "Sống theo nguyên tắc rõ", desc: "Ranh giới đúng sai của riêng mình rất sắc; khi phải làm trái nguyên tắc thì căng thẳng kéo dài." },
      { color: "#A32D2D", title: "Ưa cạnh tranh", desc: "Bừng lên khi có đối thủ, có thứ hạng, có thử thách rõ ràng; kém hứng thú hơn với việc chỉ cần duy trì." },
      { color: "#185FA5", title: "Khó hài lòng với hiện tại", desc: "Luôn thấy chỗ có thể làm tốt hơn: đó là động lực tiến lên, nhưng cũng làm người xung quanh mệt." },
    ],
  },
  "Tham Lang": {
    modern: "Người đa tài · người ham trải nghiệm",
    patterns: [
      { color: "#854F0B", title: "Thích thử nhiều thứ", desc: "Học nhanh, chán cũng nhanh; dễ bắt đầu nhưng khó đi đến cùng khi không có khuôn khổ bên ngoài." },
      { color: "#534AB7", title: "Có sức hút tự nhiên", desc: "Dễ kết bạn và mở rộng quan hệ, một lợi thế trong kinh doanh, giao tiếp, sáng tạo." },
      { color: "#A32D2D", title: "Dễ bị cuốn theo ham muốn", desc: "Hay tìm cảm giác mạnh qua ăn uống, chi tiêu, mạng xã hội; sự tự chủ là thứ giữ cho tài năng không bị tản mát." },
    ],
  },
  "Vũ Khúc": {
    modern: "Người thực thi · người làm đến nơi",
    patterns: [
      { color: "#993556", title: "Quyết nhanh, làm gọn", desc: "Đã quyết thì triển khai ngay, nhất là trong tiền bạc, vận hành, kỹ thuật." },
      { color: "#0F6E56", title: "Trọng kết quả hơn quá trình", desc: "Ít để cảm xúc chen vào lúc làm việc; với người cộng tác, đó là sự tập trung chứ không phải lạnh lùng." },
      { color: "#BA7517", title: "Khó mở lòng sâu", desc: "Trong quan hệ gần, có xu hướng xử lý cảm xúc như một việc cần giải quyết hơn là ở lại cùng nó." },
    ],
  },
  "Thất Sát": {
    modern: "Người tiên phong · người mở đường",
    patterns: [
      { color: "#0F6E56", title: "Dám bước vào chỗ chưa biết", desc: "Khởi nghiệp, đổi ngành, chuyển đến nơi xa: những bước lớn này ít làm họ chùn chân hơn người khác." },
      { color: "#993C1D", title: "Dẫn dắt theo cách riêng", desc: "Khó ở dưới quyền người khác lâu dài; mạnh nhất khi được tự quyết và có mục tiêu rõ." },
      { color: "#A32D2D", title: "Hay một mình ở thời điểm quyết định", desc: "Những quyết định lớn thường tự đưa ra; chia sẻ trước khi kết luận là điều không tự nhiên với họ." },
    ],
  },
  "Phá Quân": {
    modern: "Người phá cũ · người làm mới",
    patterns: [
      { color: "#993556", title: "Phá đi rồi xây lại", desc: "Sự nghiệp, quan hệ, lối sống có xu hướng được dựng lại nhiều lần; họ lớn lên qua những lần chuyển đổi hơn là tích luỹ đều đặn." },
      { color: "#A32D2D", title: "Khó chịu khi mọi thứ đứng yên", desc: "Khi đời sống ổn định quá lâu, cảm giác bồn chồn muốn đổi khác trỗi lên; sáng tạo, thể thao, dự án mới là những lối ra lành." },
      { color: "#534AB7", title: "Nhạy với thời điểm", desc: "Cảm được lúc nào nên buông, lúc nào nên dấn, nhưng khó giải thích cho người khác vì sao." },
    ],
  },
};

export const EMPTY_PALACE_ARCHETYPE: Archetype = {
  modern: "Cung không có chính tinh",
  patterns: [
    { color: "#888780", title: "Mượn sao cung đối", desc: "Cung vô chính diệu được đọc qua các chính tinh ở đối cung xung chiếu sang, cùng với các phụ tinh đang đứng tại đây." },
    { color: "#888780", title: "Linh hoạt, ít khuôn định sẵn", desc: "Lĩnh vực của cung này thường biến đổi theo hoàn cảnh, không có một kiểu hình nổi trội." },
  ],
};

export function archetypeFor(starName: string | undefined): Archetype {
  if (!starName) return EMPTY_PALACE_ARCHETYPE;
  return STAR_ARCHETYPES[starName] ?? EMPTY_PALACE_ARCHETYPE;
}
