/**
 * Mô tả từng sao theo khung "xu hướng / trường năng lượng / lượng tử".
 *
 * Quy tắc viết:
 * - KHÔNG dùng "tốt/xấu/may/rủi/cát/hung/phú quý/bần tiện".
 * - Dùng "trường", "xu hướng", "tăng xác suất biểu hiện", "khi nghịch".
 * - Mỗi sao có hai thế — khi thuận và khi nghịch — đều là biểu hiện của cùng một trường, không phải 2 sao.
 * - Độ sáng điều tiết cường độ của trường, không đảo dấu giá trị.
 */

export interface StarDescription {
  essence: string;        // 1 dòng cô đặc — bản chất trường
  tendencies: string;     // 2-4 câu — khi thuận và khi nghịch biểu hiện
  brightnessNote?: string; // không bắt buộc — khi độ sáng ảnh hưởng rõ
}

const DESCRIPTIONS: Record<string, StarDescription> = {
  // ============================================================
  // 14 SAO CHÍNH
  // ============================================================

  "Tử Vi": {
    essence: "Trường tự chủ + định vị — phẩm chất 'làm chủ vị trí' của bản thể.",
    tendencies:
      "Khi trường này được kích hoạt, biểu hiện là khả năng giữ trục, đứng vững giữa biến động, tự đặt quy tắc cho mình. Khi thuận, tự chủ điềm đạm, có khả năng dung chứa người khác mà không bị cuốn theo. Khi nghịch, cô lập trên đỉnh, khó tiếp nhận giúp đỡ vì 'tự đủ', dễ sinh cảm giác 'hơn người' không nói ra.",
    brightnessNote: "Miếu (Tỵ, Ngọ, Dần, Thân) và Vượng (Thìn, Tuất): trục vững tự nhiên, không cần phải cố. Đắc (Sửu, Mùi): vững nhưng hay liều. Bình hòa (Hợi, Tý, Mão, Dậu): trục kém rực rỡ, uy lực giảm, cần chủ động nuôi hơn. Tân Biên không xếp Tử Vi vào Hãm địa.",
  },

  "Thiên Cơ": {
    essence: "Trường tư duy + chuyển động — tâm trí phân tích và thay đổi liên tục.",
    tendencies:
      "Trường này tăng xác suất quan sát các quan hệ tinh vi, kết nối các điểm mà người khác bỏ qua. Khi thuận, trí tuệ linh hoạt, hệ thống hóa nhanh, đọc người tinh. Khi nghịch, tâm trí không yên, suy nghĩ vòng vo, dễ kẹt trong phân tích mà không hành động.",
    brightnessNote: "Miếu: trí tuệ sắc, đi tới chiều sâu. Hãm: tư duy rối, khó tập trung, dễ rơi vào lo lắng vô hình.",
  },

  "Thái Dương": {
    essence: "Trường biểu đạt + soi sáng — năng lượng chiếu ra ngoài, làm rõ.",
    tendencies:
      "Trường này tăng xác suất biểu hiện rõ ràng, công khai, nhiệt thành. Khi thuận, cởi mở, ấm, dễ cho người khác thấy mình. Khi nghịch, cháy nhanh, cần được công nhận, dễ kiệt sức khi chiếu sáng cho quá nhiều người.",
    brightnessNote: "Miếu (Tỵ, Ngọ) và Vượng (Dần, Mão, Thìn): rạng rỡ, năng lượng dương ổn định, thuận hơn với người sinh ban ngày. Đắc (Sửu, Mùi). Hãm (Thân, Dậu, Tuất, Hợi, Tý): ánh sáng yếu, dễ cảm thấy bản thân 'không nổi', cần học chiếu sáng nội tâm trước khi chiếu ra ngoài.",
  },

  "Vũ Khúc": {
    essence: "Trường thực thi + nguyên tắc — hành động quyết đoán dứt khoát.",
    tendencies:
      "Trường này gia tăng năng lượng cắt-đứt, đi-thẳng, không quanh co. Khi thuận, hiệu quả, kỷ luật, đáng tin trong việc cụ thể (kể cả tài chính). Khi nghịch, cứng, khô, ít linh hoạt cảm xúc, dễ cô đơn vì 'thẳng quá'.",
    brightnessNote: "Miếu: thực thi sạch, không thừa. Hãm: nguyên tắc trở thành rào cản, va đụng lễ nghĩa và tình cảm.",
  },

  "Thiên Đồng": {
    essence: "Trường an định + hài hòa — phẩm chất 'như trẻ con' không bị tổn thương sâu.",
    tendencies:
      "Trường này có sức phục hồi cao, ít sa lầy trong hận thù. Khi thuận, hiền hòa, dễ tha thứ, niềm vui đơn giản. Khi nghịch, thụ động, ngại va chạm, có thể trốn tránh trưởng thành.",
    brightnessNote: "Miếu: an nhiên thật. Hãm: bề ngoài vui mà nội tâm trống, khó quyết.",
  },

  "Liêm Trinh": {
    essence: "Trường nguyên tắc cứng + nhiệt độ cảm xúc cao — 'lửa kỷ luật'.",
    tendencies:
      "Trường này tăng cường độ — cả trong cam kết, đam mê, lẫn xung đột. Khi thuận, liêm chính, không thỏa hiệp, dám đứng cho điều mình tin. Khi nghịch, cố chấp, tự thiêu vì lý tưởng, đôi khi thiếu uyển chuyển trong quan hệ.",
    brightnessNote: "Miếu: nguyên tắc + biết uyển chuyển. Hãm: lửa hóa thành tự dằn vặt, hay bùng vào người không liên quan.",
  },

  "Thiên Phủ": {
    essence: "Trường dung chứa + ổn định — kho lưu trữ tài nguyên (vật chất + cảm xúc).",
    tendencies:
      "Trường này gia tăng khả năng giữ — của cải, bí mật, tổn thương. Khi thuận, bao dung, đáng tin, không bay bổng. Khi nghịch, kho đóng kín, không cho ai chạm vào yếu mềm thật, dễ tích tụ ngầm.",
    brightnessNote: "Miếu/Vượng: kho rộng, dòng vào ổn. Bình: kho đủ chứ không dư, cần kỷ luật chi tiêu cảm xúc.",
  },

  "Thái Âm": {
    essence: "Trường nội tâm + tinh tế — chiều sâu thầm lặng, ánh trăng không chiếu thẳng.",
    tendencies:
      "Trường này tăng xác suất cảm nhận tinh, đọc người qua không-lời. Khi thuận, trực giác sắc, lòng từ ngầm, sáng tạo nội tại. Khi nghịch, dễ đắm trong tâm trạng, ngại bộc lộ, có thể tự cô lập về cảm xúc.",
    brightnessNote: "Miếu (Dậu, Tuất, Hợi) và Vượng (Thân, Tý): trăng sáng, năng lượng âm sâu mà rõ, thuận hơn với người sinh ban đêm. Đắc (Sửu, Mùi). Hãm (Dần, Mão, Thìn, Tỵ, Ngọ): trăng yếu, dễ rơi vào u uẩn không tên.",
  },

  "Tham Lang": {
    essence: "Trường khao khát + giao cảm — động cơ muốn (vật chất, người, trải nghiệm).",
    tendencies:
      "Trường này tăng cường nhu cầu kết nối, khám phá, sở hữu. Khi thuận, duyên xã hội cao, sống động, đa năng. Khi nghịch, thèm muốn không nguôi, dễ phân tâm, có thể đánh đổi chiều sâu lấy chiều rộng.",
    brightnessNote: "Miếu (Sửu, Mùi), Vượng (Thìn, Tuất), Đắc (Dần, Thân): khao khát gắn với uy quyền và tài lộc nhưng đa dục. Hãm (Tỵ, Hợi, Tý, Ngọ, Mão, Dậu): khao khát rối, đuổi theo nhiều thứ cùng lúc; Tân Biên cũng gắn Tham hãm với xu hướng xuất thế.",
  },

  "Cự Môn": {
    essence: "Trường phản biện + chiều sâu ngầm — lời nói và sự kín đáo, lúc mở lúc đóng.",
    tendencies:
      "Trường này tăng xác suất nhìn thấy điểm yếu của lập luận, đặt câu hỏi sắc. Khi thuận, phản biện chính xác, chuyên gia trong lĩnh vực ngách. Khi nghịch, thị phi xung quanh, lời nói gây hiểu lầm, nội tâm có 'cánh cửa' người khác khó vào.",
    brightnessNote: "Miếu: tiếng nói có sức nặng, được lắng nghe. Hãm: lời ra rắc rối, hay bị người diễn giải sai.",
  },

  "Thiên Tướng": {
    essence: "Trường khuôn phép + trợ tá — vai 'tể tướng', gián tiếp nhưng cốt lõi.",
    tendencies:
      "Trường này biểu hiện qua sự sắp xếp, lễ nghi, công bằng. Khi thuận, trung tín, có hệ thống, được tin giao việc trọng. Khi nghịch, phụ thuộc vào quy tắc, thiếu tự chủ khi không có cấu trúc, đôi khi thiếu tính 'liều' khi cần.",
    brightnessNote: "Miếu: cân bằng giữa quy tắc và uyển chuyển. Hãm: bị quy tắc trói, không dám phá lệ.",
  },

  "Thiên Lương": {
    essence: "Trường che chở + minh triết — phẩm chất 'người lớn tuổi' bên trong.",
    tendencies:
      "Trường này có sẵn sự khôn ngoan để hóa giải, hòa giải, kéo dài. Khi thuận, từ tâm, có khả năng giải nạn cho mình + người, ánh nhìn xa. Khi nghịch, cô độc của người 'biết quá nhiều', đôi khi quá xa cách thực tại đời thường.",
    brightnessNote: "Miếu (Ngọ, Thìn, Tuất), Vượng (Tý, Mão, Dần, Thân), Đắc (Sửu, Mùi): sự che chở rõ, hóa giải được cho mình và người. Hãm (Dậu, Tỵ, Hợi): lòng tốt dễ nhầm lẫn, thất thường, ham chơi.",
  },

  "Thất Sát": {
    essence: "Trường đứt gãy + độc lập — thanh kiếm cắt giữa cũ và mới.",
    tendencies:
      "Trường này tăng xác suất lột xác, tự đứng một mình, dứt khoát với người+việc cũ. Khi thuận, gan, tự lập sớm, đi đường riêng có chiều sâu. Khi nghịch, cô độc, khó tin người, có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại.",
    brightnessNote: "Miếu: đứt gãy có chủ đích. Hãm: đứt gãy đột ngột không kiểm soát, tổn thương lặp lại.",
  },

  "Phá Quân": {
    essence: "Trường tái tạo + lột xác — vòng tử-sinh-lại, không giữ nguyên trạng.",
    tendencies:
      "Trường này muốn phá vỡ cấu trúc cũ để xây mới. Khi thuận, khai phá, không sợ bắt đầu từ con số không, sáng tạo qua hủy diệt. Khi nghịch, phá hoại quan hệ ổn định để tránh 'tù túng' (cảm giác bên trong, không phải lỗi của hoàn cảnh), tiêu hao nhiều mà giữ ít.",
    brightnessNote: "Miếu: phá có nghệ thuật, kết quả là cái mới đẹp. Hãm: phá xong không tái tạo, để lại đổ nát.",
  },

  // ============================================================
  // 14 SAO PHỤ (Lục Cát + Lục Sát + Lộc Tồn + Thiên Mã)
  // ============================================================

  "Tả Phù": {
    essence: "Trợ tá đồng hành — người sát cánh, luôn xuất hiện đúng lúc.",
    tendencies:
      "Trường này tăng xác suất có người 'đứng cạnh' khi cần. Khi thuận, được nâng đỡ, làm việc nhóm hiệu quả. Khi nghịch, phụ thuộc, mất tự tin khi đơn độc.",
  },

  "Hữu Bật": {
    essence: "Trợ tá ngầm — sự giúp âm thầm, không phô trương.",
    tendencies:
      "Trường này biểu hiện qua những trợ giúp đến lặng lẽ, không tuyên bố. Khi thuận, được hỗ trợ ngầm bền lâu. Khi nghịch, dễ bỏ qua, không cảm thấy được 'thừa nhận'.",
  },

  "Văn Xương": {
    essence: "Trường tri thức cấu trúc — chữ viết, hệ thống, lý luận.",
    tendencies:
      "Trường này gia tăng khả năng sắp xếp ý thành chữ, học có hệ thống. Khi thuận, học giỏi, viết được, có khung tư duy rõ. Khi nghịch, lý thuyết suông, mất kết nối với cảm xúc thực.",
    brightnessNote: "Đắc (Thìn, Tuất, Sửu, Mùi, Tỵ, Hợi): chữ nghĩa có sức nặng. Ngoài các cung đó là Hãm: viết nhiều mà ít đọng. Sát tinh, Kỵ, Riêu hội hợp làm cảm hứng lệch sang đam mê.",
  },

  "Văn Khúc": {
    essence: "Trường nghệ thuật + biểu cảm — chiều sâu cảm xúc qua hình thức đẹp.",
    tendencies:
      "Trường này tăng tinh tế trong nghệ thuật, lời nói có duyên. Khi thuận, tài nghệ, thẩm mỹ, kể chuyện hay. Khi nghịch, dễ ủy mị, nghiêng cảm xúc hơn lý.",
    brightnessNote: "Đắc (Thìn, Tuất, Sửu, Mùi, Tỵ, Hợi): nghệ thuật chạm sâu. Ngoài các cung đó là Hãm: cảm xúc tràn không có hình.",
  },

  "Thiên Khôi": {
    essence: "Quý nhân hiển — người giúp xuất hiện công khai, có vai vế.",
    tendencies:
      "Trường này tăng xác suất gặp người dẫn dắt có tên tuổi. Khi thuận, cơ hội mở từ người có ảnh hưởng. Khi nghịch, dễ dựa, mất cảm giác 'tự làm được'.",
  },

  "Thiên Việt": {
    essence: "Quý nhân ẩn — duyên đến không báo trước, không cần xin.",
    tendencies:
      "Trường này biểu hiện qua những cơ hội rơi xuống đúng lúc. Khi thuận, vận may âm thầm. Khi nghịch, kỳ vọng 'duyên sẽ đến', không chủ động.",
  },

  "Hỏa Tinh": {
    essence: "Trường nhiệt độ cao, thâm trầm — lửa mạnh, khó kiểm soát hết.",
    tendencies:
      "Trường này tăng xác suất sự kiện đến nhanh và mạnh. Khi thuận, động lực lớn, hành động nhanh. Khi nghịch, nóng nảy, đốt người xung quanh. Một số sách tả Hỏa là lửa lộ ra ngoài, dễ thấy trước (\"Hỏa minh\").",
    brightnessNote: "Đắc (Dần, Mão, Thìn, Tỵ, Ngọ): lửa có hướng. Ngoài các cung đó là Hãm: bùng vào sai chỗ.",
  },

  "Linh Tinh": {
    essence: "Trường nhiệt độ cao, thâm trầm — lửa mạnh, khó kiểm soát hết.",
    tendencies:
      "Trường này tăng xác suất cảm xúc dồn nén và những biến động đến không báo trước. Khi thuận, bền bỉ, khó dập tắt. Khi nghịch, ức chế ngầm, có thể bùng đột ngột sau dồn nén. Một số sách tả Linh là lửa kín, bất ngờ (\"Linh ám\").",
    brightnessNote: "Đắc (Dần, Mão, Thìn, Tỵ, Ngọ): nhiệt nội bền, có hướng. Ngoài các cung đó là Hãm: chuyển thành nỗi buồn dai.",
  },

  "Kình Dương": {
    essence: "Trường sắc bén + đối đầu trực diện — thanh đao ra mặt.",
    tendencies:
      "Trường này tăng xác suất xung đột mở, không né. Khi thuận, dứt khoát, không bị bắt nạt. Khi nghịch, dễ va chạm, làm người ta đề phòng.",
    brightnessNote: "Đắc (Thìn, Tuất, Sửu, Mùi): sắc đúng việc, quả quyết. Ngoài các cung đó là Hãm: tự cắt mình, dễ liều lĩnh.",
  },

  "Đà La": {
    essence: "Trường vướng mắc + vòng vo — đường đi không thẳng.",
    tendencies:
      "Trường này tăng xác suất phải đi đường vòng. Khi thuận, học được nhiều qua từng đoạn quanh. Khi nghịch, mất thời gian, dễ rơi vào vòng lặp tổn thương.",
    brightnessNote: "Đắc (Thìn, Tuất, Sửu, Mùi): đường vòng có ý nghĩa, bền bỉ. Ngoài các cung đó là Hãm: vòng vô ích, mệt.",
  },

  "Địa Không": {
    essence: "Trường đứt gãy đột ngột — kế hoạch bị 'rỗng' bất ngờ.",
    tendencies:
      "Trường này tăng xác suất sự kiện đảo lộn không báo trước. Khi thuận, dạy không bám chấp vào kết quả cụ thể. Khi nghịch, tổn thất vật chất hoặc niềm tin nền.",
  },

  "Địa Kiếp": {
    essence: "Trường tổn hao đột ngột — cướp mất thứ tưởng đã có.",
    tendencies:
      "Trường này tăng xác suất mất đi điều mình tin sẽ giữ được. Khi thuận, ép buông, học vô thường. Khi nghịch, tổn thương lặp lại, mất niềm tin vào ổn định.",
  },

  "Lộc Tồn": {
    essence: "Trường tích lũy bền — của cải, phước, kỹ năng cộng dồn theo thời gian.",
    tendencies:
      "Trường này tăng xác suất tích trữ ổn định không phô trương. Khi thuận, bền, không dễ mất, an tâm tài chính. Khi nghịch, bảo thủ, khó liều, đôi khi ki bo.",
  },

  "Thiên Mã": {
    essence: "Trường di động + năng động — chân không yên, chuyển động vật lý hoặc tinh thần.",
    tendencies:
      "Trường này tăng xác suất di chuyển, du học, chuyển nghề, đổi môi trường. Khi thuận, linh hoạt, mở rộng. Khi nghịch, không bám rễ, tốn năng lượng cho chuyển dời không cần thiết.",
  },

  // ============================================================
  // SAO THẦN SÁT / TẠP DIỆU (~30 sao thường gặp)
  // ============================================================

  "Long Trì": {
    essence: "Trường ôn hòa thanh nhã — nguồn nước trong.",
    tendencies: "Tăng xu hướng thông minh, ôn hòa, vui vẻ. Tân Biên gắn Long Trì (Thủy) với chuyện cưới hỏi, sinh nở và nhà đất thêm cao đẹp. Khi thuận, dễ chịu, được lòng người. Khi nghịch, bình thường, ít bứt phá.",
  },

  "Phượng Các": {
    essence: "Trường nhã nhặn vui vẻ — gác phượng.",
    tendencies: "Tăng xu hướng thông minh, ôn hòa, vui vẻ. Phượng Các (Mộc đới Thổ) cùng Long Trì gắn với cưới hỏi, sinh nở; gặp Xương, Khúc, Khôi, Việt, Tả, Hữu thì thành bộ phò tá Tử, Phủ. Khi nghịch, nhẹ nhàng quá mức, thiếu sức đẩy.",
  },

  "Hoa Cái": {
    essence: "Trường vẻ uy nghi bên ngoài — cái lọng hoa che trên đầu.",
    tendencies: "Tăng xu hướng toát ra dáng vẻ đẹp đẽ, trang trọng, được nể. Khi thuận, uy nghi, hợp việc cầu công danh; gặp Long Trì, Phượng Các, Bạch Hổ thì thành bộ Tứ Linh. Khi nghịch, chú trọng vẻ ngoài, kiêu kỳ; gặp Mộc Dục, Thiên Riêu hội hợp thì nghiêng về đa tình.",
  },

  "Bạch Hổ": {
    essence: "Trường dũng mãnh bạo tợn — Bại tinh thuộc Kim.",
    tendencies: "Tăng xu hướng gặp việc cần đối đầu, mất mát, hao tài. Tân Biên xếp Bạch Hổ vào nhóm Bại tinh; gặp Tấu Thư thì thành 'Hổ đội hòm sắt', lợi cho học hành, thi cử, công danh; gặp Phi Liêm thành 'Hổ mọc cánh'. Khi thuận, dứt khoát, được nể. Khi nghịch, va chạm, tang thương, bệnh tật khi gặp nhiều sao mờ ám.",
  },

  "Thái Tuế": {
    essence: "Trường trục thời gian + sự thật — sao chủ năm.",
    tendencies: "Tăng xác suất gặp tranh luận, soi xét thật-giả. Khi thuận, bộ lọc sự giả, chân thật. Khi nghịch, thị phi, va chạm danh phận.",
  },

  "Tang Môn": {
    essence: "Trường mất mát — chuyện chia ly, xa cách.",
    tendencies: "Tăng xác suất cảm nhận sự kết thúc, mất người-vật quen. Khi thuận, dạy buông + biết ơn lúc còn. Khi nghịch, nỗi buồn dai, khó vượt qua.",
  },

  "Điếu Khách": {
    essence: "Trường nói năng phóng khoáng — khách đến thăm.",
    tendencies: "Tăng xu hướng hay khoe khoang, nói năng thiếu cẩn thận, ham chơi, hơi khinh người. Tân Biên gắn Điếu Khách (Hỏa) với bệnh tật, tai nạn, tang thương, nhất là khi gặp Tang, Hình. Khi thuận, hoạt bát, cởi mở. Khi nghịch, dễ phát ngôn gây hiểu lầm, dễ gặp việc buồn.",
  },

  "Quan Phù": {
    essence: "Trường pháp-quan + lễ luật — cấu trúc xã hội ràng buộc.",
    tendencies: "Tăng xác suất liên quan giấy tờ, luật lệ, quyền uy. Khi thuận, được công nhận chính thức. Khi nghịch, vướng kiện cáo, thị phi pháp lý.",
  },

  "Đại Hao": {
    essence: "Trường tổn hao lớn — dòng chảy ra mạnh.",
    tendencies: "Tăng xác suất chi tiêu lớn (vật chất hoặc cảm xúc). Khi thuận, học không tích trữ vô nghĩa. Khi nghịch, tổn thất khó kiểm soát.",
  },

  "Tiểu Hao": {
    essence: "Trường tổn hao nhỏ — rò rỉ chậm.",
    tendencies: "Tăng xác suất mất nhỏ tích lũy. Khi thuận, nhắc kiểm tra ngân sách. Khi nghịch, lượng nhỏ × thời gian dài = lớn.",
  },

  "Long Đức": {
    essence: "Trường ân điển — phước ngầm tự đến.",
    tendencies: "Tăng xác suất gặp giúp đỡ không cần xin. Khi thuận, an, được che. Khi nghịch, ỷ lại 'phước sẽ tới'.",
  },

  "Thiên Đức": {
    essence: "Trường đức trời — ân điển chính trực.",
    tendencies: "Tăng xác suất hành động đúng lương tâm được đền đáp. Khi thuận, an tâm. Khi nghịch, đôi khi quá tự tin vào 'đúng' của mình.",
  },

  "Phúc Đức": {
    essence: "Trường phước nền — gia sản tinh thần truyền đời.",
    tendencies: "Tăng nền tảng vô hình. Khi thuận, không thiếu căn bản. Khi nghịch, dễ quên đóng góp tiếp.",
  },

  "Thiên Khốc": {
    essence: "Trường tiếng khóc — cảm thức về vô thường.",
    tendencies: "Tăng xác suất cảm nhận chiều buồn của đời. Khi thuận, tinh tế, sâu sắc. Khi nghịch, u uẩn nền, khó vui thuần.",
  },

  "Thiên Hư": {
    essence: "Trường trống rỗng — cảm thức về tính ảo.",
    tendencies: "Tăng nhận thức về cái tạm. Khi thuận, không bám hình tướng. Khi nghịch, cảm giác 'mọi thứ đều vô nghĩa' nếu không cân bằng.",
  },

  "Thiên Hỷ": {
    essence: "Trường niềm vui thuần — vui không vì lý do cụ thể.",
    tendencies: "Tăng xác suất gặp tin vui, sự kiện hân hoan. Khi thuận, hoan hỉ tự nhiên. Khi nghịch, dễ phấn khích nông.",
  },

  "Hồng Loan": {
    essence: "Trường duyên lứa đôi — cộng hưởng tình cảm.",
    tendencies: "Tăng xác suất gặp người tạo cảm xúc lứa đôi. Khi thuận, duyên đến đúng. Khi nghịch, yêu nhanh quên cũng nhanh.",
  },

  "Hàm Trì": {
    essence: "Trường đa tình vui vẻ — Đào Hoa (Mộc).",
    tendencies: "Tăng xu hướng vui vẻ, mau mắn, đa tình. Tân Biên ghi Đào Hoa chủ mọi sự thuộc về phụ nữ, có ảnh hưởng đến chuyện vợ chồng, làm Tử, Phủ, Nhật, Nguyệt thêm rực rỡ; Mệnh hoặc Thân có Đào thủ thì dễ có hai lần duyên. Khi thuận, duyên, dễ được yêu mến. Khi nghịch, lụy tình, hoa nguyệt khi gặp Riêu, Đà, Kỵ.",
  },

  "Thiên Hình": {
    essence: "Trường dũng mãnh và kỷ luật — thanh kiếm của vị quan tòa.",
    tendencies: "Tăng xu hướng dũng mãnh, sát phạt, có oai phong; liên quan đến quân sự, giải phẫu. Tân Biên ghi Thiên Hình (Hỏa) chế được tính hoa nguyệt của Đào, Hồng; ở Dần đắc cách 'Hổ hàm kiếm'. Khi thuận, nguyên tắc rõ. Khi nghịch, tự phán xét quá nghiêm, hoặc gặp sát tinh thì thành va chạm gay gắt.",
  },

  "Thiên Riêu": {
    essence: "Trường đa nghi và say mê — sức hút khó cưỡng.",
    tendencies: "Tăng xu hướng đa nghi, huyễn hoặc, có tín ngưỡng. Tân Biên ghi Thiên Riêu (Thủy) đắc địa (Dần, Mão, Dậu, Tuất) thì chìm vào tửu sắc cũng không nhơ nhuốc, hãm địa thì nguy khốn vì tửu sắc. Khi thuận, đam mê sâu. Khi nghịch, lụy, mất tự chủ.",
  },

  "Thiên Diêu": {
    essence: "Trường mê đắm (biến thể của Thiên Riêu).",
    tendencies: "Tương tự Thiên Riêu — sức hút nguy hiểm + đam mê sâu.",
  },

  "Tam Thai": {
    essence: "Trường địa vị nâng đỡ — bậc thang xã hội.",
    tendencies: "Tăng xác suất được công nhận chính thức. Khi thuận, vị trí xã hội ổn. Khi nghịch, phụ thuộc vào danh phận.",
  },

  "Bát Tọa": {
    essence: "Trường ghế ngồi — chỗ đứng được giữ.",
    tendencies: "Tăng ổn định trong vai trò. Khi thuận, kiên định. Khi nghịch, an toàn quá, khó đột phá.",
  },

  "Ân Quang": {
    essence: "Trường ôn hòa trọng ân nghĩa.",
    tendencies: "Tăng xu hướng thông minh, vui vẻ, ôn hòa, trọng ân nghĩa. Tân Biên ghi Ân Quang (Mộc) cứu khổn phò nguy, chế được tính hoa nguyệt của Đào, Hồng. Khi thuận, được nhiều người quý. Khi nghịch, dễ coi nhẹ ân nhân.",
  },

  "Thiên Quý": {
    essence: "Trường quý nhân + tự thân quý — phẩm cách tự nó là quý.",
    tendencies: "Tăng xác suất được người trên giúp + bản thân được nhìn là quý. Khi thuận, phẩm + duyên đẹp. Khi nghịch, sống dựa vào 'được nhìn'.",
  },

  "Thiên Tài": {
    essence: "Trường điều tiết — làm nhẹ bớt sao đi cùng.",
    tendencies: "Tân Biên mô tả Thiên Tài (Thổ) giảm bớt ảnh hưởng của sao đi cùng, dù sao đó sáng hay mờ. Gặp Nhật hoặc Nguyệt sáng sủa thì che bớt ánh sáng, gặp Nhật hoặc Nguyệt mờ thì làm sáng tỏ. Khi thuận, hạ nhiệt điều quá cực. Khi nghịch, làm nhạt điều đang cần rực rỡ.",
  },

  "Thiên Thọ": {
    essence: "Trường tuổi thọ + bền sức — phước về thân.",
    tendencies: "Tăng nền tảng sinh học bền. Khi thuận, ít ốm nặng. Khi nghịch, lười chăm sóc cơ thể vì thấy nó tự ổn.",
  },

  "Cô Thần": {
    essence: "Trường cô độc lạnh lùng — đứng riêng.",
    tendencies: "Tăng xu hướng cô độc, lạnh lùng, khó tính, không thích giao thiệp. Tân Biên ghi Cô Thần (Thổ) giữ của bền vững nhưng bất lợi cho cưới hỏi và sự đoàn tụ của vợ chồng. Khi thuận, tự lập nội tâm. Khi nghịch, khó chia sẻ, ngại thân mật.",
  },

  "Quả Tú": {
    essence: "Trường cô độc lạnh lùng — đi cùng Cô Thần.",
    tendencies: "Tăng xu hướng cô độc, lạnh lùng, khó tính, không thích giao thiệp. Tân Biên ghi Quả Tú (Thổ) cùng Cô Thần giữ của bền vững nhưng bất lợi cho cưới hỏi và sự đoàn tụ. Khi thuận, tự tại. Khi nghịch, ngại thân mật.",
  },

  "Phá Toái": {
    essence: "Trường táo bạo chóng chán — phá ngang.",
    tendencies: "Tăng xu hướng táo bạo, chóng chán, làm dở rồi bỏ, gây trở ngại cho công việc. Tân Biên ghi Phá Toái (Hỏa đới Kim) có hao tán. Khi thuận, dám cắt bỏ. Khi nghịch, tổn thất nhỏ tích thành lớn.",
  },

  "Hỉ Thần": {
    essence: "Trường hân hoan — vị thần của tin vui.",
    tendencies: "Tăng xác suất sự kiện vui đến. Khi thuận, niềm vui hồn nhiên. Khi nghịch, phụ thuộc vào tin vui ngoài để giữ tâm trạng.",
  },

  "Tướng Quân": {
    essence: "Trường chỉ huy — vai dẫn đầu trận.",
    tendencies: "Tăng xác suất đứng vị trí ra quyết định. Khi thuận, dứt khoát. Khi nghịch, áp đặt.",
  },

  "Phục Binh": {
    essence: "Trường mai phục — sức ngầm đợi thời.",
    tendencies: "Tăng xác suất kế hoạch âm thầm + đối thủ ngầm. Khi thuận, kiên nhẫn chờ. Khi nghịch, hoài nghi, đề phòng quá.",
  },

  "Thanh Long": {
    essence: "Trường rồng xanh — sinh khí mới.",
    tendencies: "Tăng xác suất khởi đầu hứa hẹn. Khi thuận, năng lượng tươi. Khi nghịch, mạnh đầu, yếu cuối.",
  },

  "Tấu Thư": {
    essence: "Trường ăn nói khéo — lời nói và văn chương.",
    tendencies: "Tăng xu hướng vui vẻ, nói năng khôn khéo. Tân Biên ghi Tấu Thư (Kim) lợi cho làm văn, đàm luận và đàn hát. Khi thuận, diễn đạt có duyên. Khi nghịch, khéo lời hơn khéo việc.",
  },

  "Phi Liêm": {
    essence: "Trường nhanh nhẹn — mũi tên bay.",
    tendencies: "Tăng xu hướng vui vẻ, nhanh nhẹn; đi cùng sao nào thì đưa điều của sao đó đến nhanh. Tân Biên ghi Phi Liêm (Hỏa) không lợi cho sinh nở, ở Tử Tức hay Huynh Đệ làm giảm số con hoặc số anh chị em. Khi thuận, nhanh. Khi nghịch, vội, dễ đến cả điều không mong.",
  },

  "Lưu Hà": {
    essence: "Trường thâm trầm gay gắt — sao Thủy hay gây họa.",
    tendencies: "Tân Biên ghi Lưu Hà (Thủy) thâm trầm, gian hiểm, hay gây tai họa, nhất là khi gặp Kiếp Sát đồng cung. Khi thuận, cảnh giác với điều ngầm. Khi nghịch, dễ nghi kỵ, tự làm căng mình.",
  },

  "Giải Thần": {
    essence: "Trường hóa giải — gỡ rối từ bên trên.",
    tendencies: "Tăng xác suất tình huống xấu được hóa nhẹ. Khi thuận, nguy chuyển thành an. Khi nghịch, dựa vào 'sẽ qua' không học bài.",
  },

  "Đài Phụ": {
    essence: "Trường hiếu danh — chuộng hình thức bề ngoài.",
    tendencies: "Tăng xu hướng tự đắc, khoe khoang, hiếu danh, ưa hình thức. Tân Biên ghi Thai Phụ (Kim đới Thổ) lợi cho thi cử, cầu công danh. Khi thuận, được công nhận chính thức. Khi nghịch, gắn giá trị bản thân vào danh hiệu.",
  },

  "Phong Cáo": {
    essence: "Trường sắc phong — danh chính ngôn thuận.",
    tendencies: "Tăng xác suất được trao quyền chính thức. Khi thuận, vai trò rõ. Khi nghịch, cứng nhắc trong khuôn.",
  },

  "Thiên Quan": {
    essence: "Trường đức độ tín ngưỡng — Thiên Quan Quý Nhân.",
    tendencies: "Tăng xu hướng có đức độ, lòng tín ngưỡng, nhân hậu, từ thiện. Tân Biên ghi Thiên Quan (Hỏa) giải trừ bệnh tật, tai họa và gia tăng phúc thọ. Khi thuận, được nâng đỡ. Khi nghịch, ỷ lại vào phước.",
  },

  "Thiên Phúc": {
    essence: "Trường đức độ tín ngưỡng — Thiên Phúc Quý Nhân.",
    tendencies: "Tăng xu hướng có đức độ, lòng tín ngưỡng, nhân hậu, từ thiện. Tân Biên ghi Thiên Phúc (Thổ) giải trừ bệnh tật, tai họa và gia tăng phúc thọ. Khi thuận, an tâm sâu. Khi nghịch, ỷ lại 'phước có sẵn'.",
  },

  "Thiên Trù": {
    essence: "Trường bếp trời — nguồn nuôi dưỡng vật chất + tinh thần.",
    tendencies: "Tăng xác suất không thiếu căn bản. Khi thuận, được nuôi đủ. Khi nghịch, ăn no quên đói.",
  },

  "Thiên Hỷ ": {
    essence: "(xem Thiên Hỷ)",
    tendencies: "(xem Thiên Hỷ)",
  },

  "Thiên Thương": {
    essence: "Trường buồn thảm — vết xước âm thầm.",
    tendencies: "Tân Biên ghi Thiên Thương (Thổ) buồn thảm, gây tang thương, bệnh tật, ngăn trở công việc; gặp Xương, Khúc thì nặng thêm. Khi thuận, nhạy cảm tinh tế. Khi nghịch, dễ tổn thương dài.",
  },

  "Thiên Sứ": {
    essence: "Trường buồn thảm — đi cùng Thiên Thương.",
    tendencies: "Tân Biên ghi Thiên Sứ (Thủy) buồn thảm, đem lại điều không may, ngăn trở công việc. Khi thuận, chuẩn bị tâm trước. Khi nghịch, mang nỗi buồn của người khác.",
  },

  "Hoa Cái ": {
    essence: "(xem Hoa Cái)",
    tendencies: "(xem Hoa Cái)",
  },

  "Triệt Lộ": {
    essence: "Trường phanh đột ngột — Triệt Lộ Không Vong.",
    tendencies: "Tân Biên viết Triệt chỉ có ảnh hưởng mạnh từ lúc sinh đến năm 30 tuổi, sau đó kém dần. Sao sáng gặp Triệt thì bị che bớt, sao mờ (hãm) gặp Triệt lại thành sáng. Khi thuận, cơ hội rẽ hướng, lùi quan sát. Khi nghịch, chậm phát, đứt mạch.",
    brightnessNote: "Hai cung Triệt được đọc như một cặp — xem dấu 'Triệt ↔ X' trên ô cung.",
  },

  "Không Vong": {
    essence: "Trường rỗng-không — chi không ăn khớp với can.",
    tendencies: "Đây là cung đi cùng Triệt Lộ trong một cặp Triệt: một bên là điểm ngắt rõ, một bên là khoảng rỗng cần quan sát.",
  },

  "Tuần Không": {
    essence: "Trường án ngữ suốt đời — Tuần Trung Không Vong.",
    tendencies: "Tân Biên viết Tuần có ảnh hưởng mạnh mẽ suốt đời người, án ngữ hai cung kề. Sao sáng gặp Tuần thì bị che bớt ánh sáng, sao mờ (hãm) gặp Tuần lại thành sáng. Khi thuận, cơ hội lùi lại chiêm nghiệm. Khi nghịch, phát triển bị chậm.",
    brightnessNote: "Tuần án ngữ hai cung kề: một cung được an trực tiếp và một cung đi cùng để đọc thành cặp.",
  },

  "Thiên Vu": {
    essence: "Trường thầy thuốc — chữa lành.",
    tendencies: "Tăng xác suất tự chữa được thân-tâm. Khi thuận, bản năng chữa lành. Khi nghịch, mang gánh chữa cho người.",
  },

  "Thiên Nguyệt": {
    essence: "Trường mặt trăng nhỏ — bóng ảnh hưởng nữ tính + ngầm.",
    tendencies: "Tăng cảm thức nội tâm. Khi thuận, nhạy cảm. Khi nghịch, ảnh hưởng âm tính dai.",
  },

  "Âm Sát": {
    essence: "Trường âm khí — sát khí ngầm.",
    tendencies: "Tăng xác suất cảm thức không an. Khi thuận, cảnh giác hữu ích. Khi nghịch, hoài nghi quá mức.",
  },

  // ============================================================
  // Vòng Thái Tuế (suiqian12) — bổ sung
  // ============================================================

  "Quán Tác": {
    essence: "Trường ràng buộc — vòng dây trói tinh tế.",
    tendencies: "Tăng xác suất cảm thấy bị 'cột' — kỳ vọng, hợp đồng, vai trò không tự chọn. Khi thuận, học giữ cam kết. Khi nghịch, tự trói mình bằng những lý do không còn hợp.",
  },
  "Bệnh Phù": {
    essence: "Trường suy yếu nhẹ — bùa của bệnh nhỏ.",
    tendencies: "Tăng xác suất mệt mỏi nhẹ, suy giảm khí lực không nguy hiểm. Khi thuận, dấu hiệu cần nghỉ. Khi nghịch, kéo dài, ăn mòn dần năng lượng.",
  },
  "Tuế Kiện": {
    essence: "Trường thiết lập năm — cấu trúc trục thời gian.",
    tendencies: "Đánh dấu giai đoạn 'đứng được' — vai trò, danh phận trong năm. Khi thuận, định vị rõ. Khi nghịch, bị danh phận trói.",
  },
  "Hối Khí": {
    essence: "Trường u ám — khí âm không thông.",
    tendencies: "Tăng xác suất cảm thức ngột, tâm trạng trầm không lý do. Khi thuận, lắng nghe nội tâm cần gì. Khi nghịch, trầm dai, khó kéo lên.",
  },

  // ============================================================
  // Vòng Tướng Tiền (jiangqian12) — bổ sung
  // ============================================================

  "Tuế Dịch": {
    essence: "Trường di chuyển theo năm — trạm dịch của Thái Tuế.",
    tendencies: "Tăng xác suất chuyển dời (vật lý hoặc vai trò). Khi thuận, cơ hội đổi mới. Khi nghịch, bất ổn liên tục, không bám rễ.",
  },
  "Tức Thần": {
    essence: "Trường nghỉ ngơi — thần khí dừng, không tiến.",
    tendencies: "Cung này pha 'nghỉ' — không phải bệnh, là tạm dừng. Khi thuận, thời gian ngắn nghỉ-có-chủ-ý. Khi nghịch, trì trệ kéo dài.",
  },
  "Kiếp Sát": {
    essence: "Trường sát phạt — Địa Kiếp thứ hai.",
    tendencies: "Tân Biên ghi Kiếp Sát (Hỏa) sát phạt, gây tai họa, liên quan đến đâm chém, mổ cắt; tọa thủ Mệnh hoặc Tật Ách thì có đặc tính như Địa Kiếp. Khi thuận, dạy không bám chấp. Khi nghịch, tổn thương nặng nếu không phòng bị.",
  },
  "Tai Sát": {
    essence: "Trường tai họa — chuyện đến từ ngoài.",
    tendencies: "Tăng xác suất sự kiện không kiểm soát được. Khi thuận, rèn khả năng phục hồi. Khi nghịch, lo âu phòng bị quá mức.",
  },
  "Thiên Sát": {
    essence: "Trường sát-thiên — khắc nghiệt từ trên.",
    tendencies: "Tăng xác suất gặp tình huống cứng, không thương lượng. Khi thuận, rèn cứng cỏi. Khi nghịch, cảm thức 'đời không công bằng'.",
  },
  "Chỉ Bối": {
    essence: "Trường lưng-chỉ — bị nói sau lưng.",
    tendencies: "Tăng xác suất là chủ đề bàn tán không có mặt. Khi thuận, học không quan tâm dư luận. Khi nghịch, tổn thương danh dự, mất ngủ.",
  },
  "Nguyệt Sát": {
    essence: "Trường sát-nguyệt — ảnh trăng không lành.",
    tendencies: "Tăng xác suất biến động cảm xúc theo tháng. Khi thuận, nhận biết chu kỳ. Khi nghịch, cảm xúc nặng định kỳ.",
  },
  "Vong Thần": {
    essence: "Trường thần-vong — phách lìa, mất tập trung.",
    tendencies: "Tăng xác suất 'không còn ở đó', đãng trí, mất hồn. Khi thuận, có chỗ để chiêm nghiệm sâu. Khi nghịch, tan rã chú ý, làm rớt việc.",
  },
  "Tướng Tinh": {
    essence: "Trường ngôi-tướng — vai chỉ huy.",
    tendencies: "Tăng xác suất đứng đầu một nhóm hoặc đề tài. Khi thuận, lãnh đạo có khí. Khi nghịch, áp đặt, độc tài tinh thần.",
  },
  "Phan Án": {
    essence: "Trường leo-yên — vươn lên vị trí.",
    tendencies: "Tăng xác suất thăng tiến. Khi thuận, bậc thang lên rõ. Khi nghịch, bám danh, mất bản chất khi lên cao.",
  },

  // ============================================================
  // Vòng Bác Sĩ (boshi12) — bổ sung
  // ============================================================

  "Quan Phủ": {
    essence: "Trường công đường — pháp luật, kiện tụng.",
    tendencies: "Tăng xác suất liên quan giấy tờ pháp lý, kỷ luật chính thức. Khi thuận, được công nhận chính danh. Khi nghịch, kiện cáo, vướng pháp lý.",
  },

  "Thiên Y": {
    essence: "Trường cẩn thận sạch sẽ — cứu giải bệnh.",
    tendencies: "Tăng xu hướng sạch sẽ, cẩn thận. Tân Biên ghi Thiên Y (Thủy) cứu giải bệnh tật; gặp Thiên Hình, Lộc thì liên quan đến y dược. Khi thuận, chăm sóc thân thể kỹ. Khi nghịch, lo lắng về sức khỏe quá mức.",
  },

  "Thiên Giải": {
    essence: "Trường khoan hòa cứu khổn.",
    tendencies: "Tăng xu hướng có đức độ, khoan hòa, nhân hậu, từ thiện, cứu khổn phò nguy. Tân Biên ghi Thiên Giải (Hỏa) giải trừ bệnh tật, tai họa và gia tăng phúc thọ. Khi thuận, gỡ rối cho mình và người. Khi nghịch, ỷ lại 'sẽ có người gỡ'.",
  },

  "Địa Giải": {
    essence: "Trường khoan hòa cứu khổn — đi cùng Thiên Giải.",
    tendencies: "Tăng xu hướng có đức độ, khoan hòa, nhân hậu, từ thiện. Tân Biên ghi Địa Giải (Thổ) giải trừ bệnh tật, tai họa và gia tăng phúc thọ. Khi thuận, hóa giải. Khi nghịch, ngại va chạm.",
  },

  "Lưu Niên Văn Tinh": {
    essence: "Trường chuộng văn chương — sao Hỏa theo năm.",
    tendencies: "Tăng xu hướng thông minh, chuộng bằng sắc. Tân Biên ghi Lưu Niên Văn Tinh (Hỏa) lợi cho học hành, thi cử, cầu công danh. Khi thuận, học hành thuận. Khi nghịch, chuộng danh hơn thực học.",
  },

  "Đẩu Quân": {
    essence: "Trường nghiêm nghị khắc nghiệt — giữ của bền.",
    tendencies: "Tăng xu hướng nghiêm nghị, khắc nghiệt, giữ của bền vững. Tân Biên ghi Đẩu Quân (Hỏa) không lợi cho sinh nở; gặp nhiều sát tinh thì gian giả, quỷ quyệt; ở Quan Lộc gặp nhiều sao sáng, nhất là Tử, Phủ thì hiển đạt. Khi thuận, kỷ cương. Khi nghịch, cứng nhắc, xa cách.",
  },

  "Thiên La": {
    essence: "Trường kìm hãm ở Thìn — lưới trời.",
    tendencies: "Tân Biên ghi Thiên La (Thổ) kìm hãm, gây rắc rối, ngăn trở công việc, nghĩa gốc là bắt bớ giam cầm. Cố định ở cung Thìn. Khi thuận, dạy sự kiên nhẫn gỡ từng mối. Khi nghịch, cảm giác bị giữ lại, càng gắng càng chặt.",
  },

  "Địa Võng": {
    essence: "Trường kìm hãm ở Tuất — lưới đất.",
    tendencies: "Tân Biên ghi Địa Võng (Thổ) kìm hãm, gây rắc rối, ngăn trở công việc, nghĩa gốc là bắt bớ giam cầm. Cố định ở cung Tuất. Khi thuận, dạy sự kiên nhẫn gỡ từng mối. Khi nghịch, cảm giác bị giữ lại.",
  },

  "Thiếu Dương": {
    essence: "Trường vui vẻ hòa nhã — mặt trời nhỏ.",
    tendencies: "Tăng xu hướng thông minh, vui vẻ, hòa nhã, nhân hậu, từ thiện. Tân Biên ghi Thiếu Dương (Hỏa) giải trừ bệnh tật, tai họa nhỏ; đồng cung Nhật sáng sủa thì rất rực rỡ ('mặt trời thứ hai'). Khi thuận, ấm áp. Khi nghịch, nhẹ dạ.",
  },

  "Thiếu Âm": {
    essence: "Trường vui vẻ hòa nhã — mặt trăng nhỏ.",
    tendencies: "Tăng xu hướng thông minh, vui vẻ, hòa nhã, nhân hậu, từ thiện. Tân Biên ghi Thiếu Âm (Thủy) giải trừ bệnh tật, tai họa nhỏ; gặp Khoa thì thành bộ gia tăng phúc thọ, cứu khổn phò nguy. Khi thuận, dịu dàng. Khi nghịch, ngại va chạm.",
  },

  "Tử Phù": {
    essence: "Trường buồn thảm — Tử Phù (Hỏa).",
    tendencies: "Tân Biên ghi Tử Phù (Hỏa) buồn thảm, chủ tang thương, gây rắc rối, ngăn trở mọi việc. Khi thuận, nhắc nhớ sự hữu hạn. Khi nghịch, u uẩn kéo dài.",
  },

  "Trực Phù": {
    essence: "Trường buồn thảm — Trực Phù (Hỏa).",
    tendencies: "Tân Biên ghi Trực Phù (Hỏa) buồn thảm, chủ tang thương, gây rắc rối, ngăn trở mọi việc. Khi thuận, nhắc nhớ sự hữu hạn. Khi nghịch, u uẩn kéo dài.",
  },

  "Tuế Phá": {
    essence: "Trường ngang ngược phá tán — Tuế Phá (Hỏa).",
    tendencies: "Tăng xu hướng ngang ngược, phá tán. Tân Biên ghi Tuế Phá tọa thủ Mệnh hoặc Thân thì răng xấu, hay đau. Khi thuận, dám phá lệ. Khi nghịch, phá luôn điều đang tốt.",
  },

  "Nguyệt Đức": {
    essence: "Trường đức độ đoan chính.",
    tendencies: "Tăng xu hướng có đức độ, đoan chính, nhân hậu. Tân Biên ghi Nguyệt Đức (Hỏa) chế được tính hoa nguyệt của Đào, Hồng và giải trừ bệnh tật nhỏ. Khi thuận, ngay thẳng. Khi nghịch, quá tự tin vào cái 'đúng' của mình.",
  },

  "Quốc Ấn": {
    essence: "Trường giữ chức vị quyền hành.",
    tendencies: "Tân Biên ghi Quốc Ấn (Thổ) lợi cho thi cử, cầu công danh, gìn giữ chức vị quyền hành; gặp Tuần, Triệt án ngữ thì ngăn trở công việc. Khi thuận, vai trò rõ. Khi nghịch, cứng nhắc trong khuôn.",
  },

  "Thiên Không": {
    essence: "Trường hoang hủy — rỗng ruột.",
    tendencies: "Tân Biên ghi Thiên Không (Hỏa) hoang hủy, phá tán, gian hùng, quỷ quyệt nhưng chẳng làm nên việc gì. Ở Mệnh đồng cung Đào thì xảo trá đa mưu, đồng cung Hồng thì thích ẩn dật, tu hành. Khi thuận, không bám hình tướng. Khi nghịch, bỏ dở, thiếu kết quả.",
  },

  "Đường Phù": {
    essence: "Trường đường bệ uy nghi.",
    tendencies: "Tăng xu hướng đường bệ, uy nghi. Tân Biên ghi Đường Phù (Mộc) lợi cho cầu công danh và việc tậu nhà đất; đồng cung Hổ thì có chuyện bắt bớ. Khi thuận, có phong thái. Khi nghịch, nặng về hình thức.",
  },

  "Bác Sĩ": {
    essence: "Trường thông minh khoan hòa — vòng Bác Sĩ.",
    tendencies: "Tăng xu hướng thông minh, khoan hòa, nhân hậu. Tân Biên ghi Bác Sỹ (Thủy) lợi cho học hành, thi cử và giải trừ bệnh tật. Khi thuận, hiểu biết, dễ gần. Khi nghịch, thiên về nghĩ hơn làm.",
  },

  "Lực Sĩ": {
    essence: "Trường sức khỏe mạnh bạo — vòng Bác Sĩ.",
    tendencies: "Tăng xu hướng có sức khỏe, mạnh bạo, nhanh nhẹn, hay ăn uống, chủ uy lực. Tân Biên ghi Lực Sỹ (Hỏa) đi cùng sao nào thì đưa điều của sao đó đến nhanh. Khi thuận, làm việc dồn sức. Khi nghịch, nóng vội, kéo cả điều không mong đến sớm.",
  },

  // Vòng Tràng Sinh (12 stages)
  "Tràng Sinh": { essence: "Sinh khí đầu nguồn, hành Thủy.", tendencies: "Cung được nuôi bằng khí mới: dễ có người nâng đỡ, dễ học, còn nhiều chỗ lớn thêm, chưa vội gặt." },
  "Mộc Dục": { essence: "Khí tắm gội, hành Thủy.", tendencies: "Cung mang nhịp lột vỏ: nhạy cảm, dễ đổi thay, hay bỏ dở; gặp Đào, Hồng, Riêu, Cái thì nghiêng về sắc tình." },
  "Quan Đới": { essence: "Khí đội mũ mặc áo, hành Kim.", tendencies: "Cung thiên về lập danh phận, thể diện và khuôn phép; gặp bại tinh thì danh phận thành sợi dây ràng." },
  "Lâm Quan": { essence: "Khí sắp nhậm chức, hành Kim.", tendencies: "Cung có đà tiến: đủ tư cách, muốn nhận trọng trách và được nhìn thấy; dễ phô và vội khi chưa chín." },
  "Đế Vượng": { essence: "Vượng khí cực thịnh, hành Kim.", tendencies: "Cung ở thế mạnh nhất của vòng: sức đầy, uy nghi, đứng giữa; cần biết lùi vì đỉnh không kéo dài." },
  "Suy": { essence: "Suy khí sau thế vượng, hành Thủy.", tendencies: "Cung giảm tốc: ít tranh giành, nhiều điềm đạm; gặp bại tinh thì thành mỏi mòn, mất đà." },
  "Bệnh": { essence: "Khí nhược, chỗ vướng lộ ra, hành Hỏa.", tendencies: "Cung là nơi giới hạn lộ rõ: cần nghỉ, chăm và để ý; đây là trạng thái khí, không phải bệnh cụ thể." },
  "Tử": { essence: "Khí khép vòng, thu về, hành Thủy.", tendencies: "Cung có nhịp khép: việc cũ trọn, khí lắng sâu, kín đáo; không phải cái chết mà là dừng để nhường chỗ." },
  "Mộ": { essence: "Khí nhập kho, thu tàng, hành Thổ.", tendencies: "Cung giữ nhiều hơn mở: tích lũy, kín đáo, có chiều sâu; gặp bại tinh thì khí kho thành mê muội." },
  "Tuyệt": { essence: "Khí đứt nối giữa hai vòng, hành Thổ.", tendencies: "Cung vắng điểm tựa nhưng tỉnh táo, tự lập; cần chính diệu sinh Bản Mệnh để nối mạch, cổ thư gọi là tuyệt xứ phùng sinh." },
  "Thai": { essence: "Khí thụ thai, mầm còn kín, hành Thổ.", tendencies: "Cung đang ấp ủ: ý tưởng, kế hoạch chưa nên phô; gặp Tuần, Triệt hay bại tinh thì mầm khó vững." },
  "Dưỡng": { essence: "Khí nuôi dưỡng, hành Mộc.", tendencies: "Cung mang nhịp vun trồng: chu đáo, kiên nhẫn, nâng đỡ; chăm quá dễ thành bao bọc, khó buông." },
};

// Tên phái Việt (sau vietnamize) → key mô tả (một số key còn theo tên iztro cũ).
const ALIASES: Record<string, string> = {
  "Triệt": "Triệt Lộ",
  "Tuần": "Tuần Không",
  "Bác Sỹ": "Bác Sĩ",
  "Lực Sỹ": "Lực Sĩ",
  "Hỷ Thần": "Hỉ Thần",
  "Đào Hoa": "Hàm Trì",
  "Thiên Riêu": "Thiên Diêu",
  "Thai Phụ": "Đài Phụ",
  "Thái Tuế": "Tuế Kiện",
};

export function descriptionOf(starName: string): StarDescription | null {
  const direct = DESCRIPTIONS[starName];
  if (direct) return direct;
  const alias = ALIASES[starName];
  if (alias) return DESCRIPTIONS[alias] ?? null;
  return null;
}

export function listAllStarsWithDescription(): string[] {
  return Object.keys(DESCRIPTIONS).filter((k) => !k.endsWith(" "));
}
