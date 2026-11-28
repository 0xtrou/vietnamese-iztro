/**
 * Mô tả từng sao theo khung "xu hướng / trường năng lượng / lượng tử".
 *
 * Quy tắc viết:
 * - KHÔNG dùng "tốt/xấu/may/rủi/cát/hung/phú quý/bần tiện".
 * - Dùng "trường", "xu hướng", "tăng xác suất biểu hiện", "mặt khuất".
 * - Mỗi sao có 2 mặt — mặt sáng (mặt sáng) và mặt khuất (mặt khuất) — đều là biểu hiện của cùng một trường, không phải 2 sao.
 * - Độ sáng điều tiết cường độ của trường, không đảo dấu giá trị.
 */

export interface StarDescription {
  essence: string;        // 1 dòng cô đặc — bản chất trường
  tendencies: string;     // 2-4 câu — mặt sáng và mặt khuất biểu hiện
  brightnessNote?: string; // không bắt buộc — khi độ sáng ảnh hưởng rõ
}

const DESCRIPTIONS: Record<string, StarDescription> = {
  // ============================================================
  // 14 SAO CHÍNH
  // ============================================================

  "Tử Vi": {
    essence: "Trường tự chủ + định vị — phẩm chất 'làm chủ vị trí' của bản thể.",
    tendencies:
      "Khi trường này được kích hoạt, biểu hiện là khả năng giữ trục, đứng vững giữa biến động, tự đặt quy tắc cho mình. Mặt sáng: tự chủ điềm đạm, có khả năng dung chứa người khác mà không bị cuốn theo. Mặt khuất: cô lập trên đỉnh, khó tiếp nhận giúp đỡ vì 'tự đủ', dễ sinh cảm giác 'hơn người' không nói ra.",
    brightnessNote: "Miếu/Vượng: trục vững tự nhiên, không cần phải cố. Hãm: bị động ngồi vào vai trò không hợp, cảm giác mệt khi phải 'làm vua' miễn cưỡng.",
  },

  "Thiên Cơ": {
    essence: "Trường tư duy + chuyển động — tâm trí phân tích và thay đổi liên tục.",
    tendencies:
      "Trường này tăng xác suất quan sát các quan hệ tinh vi, kết nối các điểm mà người khác bỏ qua. Mặt sáng: trí tuệ linh hoạt, hệ thống hóa nhanh, đọc người tinh. Mặt khuất: tâm trí không yên, suy nghĩ vòng vo, dễ kẹt trong phân tích mà không hành động.",
    brightnessNote: "Miếu: trí tuệ sắc, đi tới chiều sâu. Hãm: tư duy rối, khó tập trung, dễ rơi vào lo lắng vô hình.",
  },

  "Thái Dương": {
    essence: "Trường biểu đạt + soi sáng — năng lượng chiếu ra ngoài, làm rõ.",
    tendencies:
      "Trường này tăng xác suất biểu hiện rõ ràng, công khai, nhiệt thành. Mặt sáng: cởi mở, ấm, dễ cho người khác thấy mình. Mặt khuất: cháy nhanh, cần được công nhận, dễ kiệt sức khi chiếu sáng cho quá nhiều người.",
    brightnessNote: "Miếu (Mão-Tỵ-Ngọ): rạng rỡ, năng lượng dương ổn định. Hãm (Tuất-Hợi-Tý): ánh sáng yếu, dễ cảm thấy bản thân 'không nổi', cần học cách chiếu sáng nội tâm trước khi chiếu ra ngoài.",
  },

  "Vũ Khúc": {
    essence: "Trường thực thi + nguyên tắc — hành động quyết đoán dứt khoát.",
    tendencies:
      "Trường này gia tăng năng lượng cắt-đứt, đi-thẳng, không quanh co. Mặt sáng: hiệu quả, kỷ luật, đáng tin trong việc cụ thể (kể cả tài chính). Mặt khuất: cứng, khô, ít linh hoạt cảm xúc, dễ cô đơn vì 'thẳng quá'.",
    brightnessNote: "Miếu: thực thi sạch, không thừa. Hãm: nguyên tắc trở thành rào cản, va đụng lễ nghĩa và tình cảm.",
  },

  "Thiên Đồng": {
    essence: "Trường an định + hài hòa — phẩm chất 'như trẻ con' không bị tổn thương sâu.",
    tendencies:
      "Trường này có sức phục hồi cao, ít sa lầy trong hận thù. Mặt sáng: hiền hòa, dễ tha thứ, niềm vui đơn giản. Mặt khuất: thụ động, ngại va chạm, có thể trốn tránh trưởng thành.",
    brightnessNote: "Miếu: an nhiên thật. Hãm: bề ngoài vui mà nội tâm trống, khó quyết.",
  },

  "Liêm Trinh": {
    essence: "Trường nguyên tắc cứng + nhiệt độ cảm xúc cao — 'lửa kỷ luật'.",
    tendencies:
      "Trường này tăng cường độ — cả trong cam kết, đam mê, lẫn xung đột. Mặt sáng: liêm chính, không thỏa hiệp, dám đứng cho điều mình tin. Mặt khuất: cố chấp, tự thiêu vì lý tưởng, đôi khi thiếu uyển chuyển trong quan hệ.",
    brightnessNote: "Miếu: nguyên tắc + biết uyển chuyển. Hãm: lửa hóa thành tự dằn vặt, hay bùng vào người không liên quan.",
  },

  "Thiên Phủ": {
    essence: "Trường dung chứa + ổn định — kho lưu trữ tài nguyên (vật chất + cảm xúc).",
    tendencies:
      "Trường này gia tăng khả năng giữ — của cải, bí mật, tổn thương. Mặt sáng: bao dung, đáng tin, không bay bổng. Mặt khuất: kho đóng kín, không cho ai chạm vào yếu mềm thật, dễ tích tụ ngầm.",
    brightnessNote: "Miếu/Vượng: kho rộng, dòng vào ổn. Bình: kho đủ chứ không dư, cần kỷ luật chi tiêu cảm xúc.",
  },

  "Thái Âm": {
    essence: "Trường nội tâm + tinh tế — chiều sâu thầm lặng, ánh trăng không chiếu thẳng.",
    tendencies:
      "Trường này tăng xác suất cảm nhận tinh, đọc người qua không-lời. Mặt sáng: trực giác sắc, lòng từ ngầm, sáng tạo nội tại. Mặt khuất: dễ đắm trong tâm trạng, ngại bộc lộ, có thể tự cô lập về cảm xúc.",
    brightnessNote: "Miếu (Hợi-Tý-Sửu): trăng tròn, năng lượng âm sâu mà sáng. Hãm (Mão-Tỵ-Ngọ): trăng yếu, dễ rơi vào u uẩn không tên.",
  },

  "Tham Lang": {
    essence: "Trường khao khát + giao cảm — động cơ muốn (vật chất, người, trải nghiệm).",
    tendencies:
      "Trường này tăng cường nhu cầu kết nối, khám phá, sở hữu. Mặt sáng: duyên xã hội cao, sống động, đa năng. Mặt khuất: thèm muốn không nguôi, dễ phân tâm, có thể đánh đổi chiều sâu lấy chiều rộng.",
    brightnessNote: "Miếu: khao khát hướng vào sáng tạo + tu tập. Hãm: khao khát rời rạc, đuổi theo nhiều thứ cùng lúc.",
  },

  "Cự Môn": {
    essence: "Trường phản biện + chiều sâu ngầm — tiếng nói + cánh cửa đóng-mở.",
    tendencies:
      "Trường này tăng xác suất nhìn thấy điểm yếu của lập luận, đặt câu hỏi sắc. Mặt sáng: phản biện chính xác, chuyên gia trong lĩnh vực ngách. Mặt khuất: thị phi xung quanh, lời nói gây hiểu lầm, nội tâm có 'cánh cửa' người khác khó vào.",
    brightnessNote: "Miếu: tiếng nói có sức nặng, được lắng nghe. Hãm: lời ra rắc rối, hay bị người diễn giải sai.",
  },

  "Thiên Tướng": {
    essence: "Trường khuôn phép + trợ tá — vai 'tể tướng', gián tiếp nhưng cốt lõi.",
    tendencies:
      "Trường này biểu hiện qua sự sắp xếp, lễ nghi, công bằng. Mặt sáng: trung tín, có hệ thống, được tin giao việc trọng. Mặt khuất: phụ thuộc vào quy tắc, thiếu tự chủ khi không có cấu trúc, đôi khi thiếu tính 'liều' khi cần.",
    brightnessNote: "Miếu: cân bằng giữa quy tắc và uyển chuyển. Hãm: bị quy tắc trói, không dám phá lệ.",
  },

  "Thiên Lương": {
    essence: "Trường che chở + minh triết — phẩm chất 'người lớn tuổi' bên trong.",
    tendencies:
      "Trường này có sẵn sự khôn ngoan để hóa giải, hòa giải, kéo dài. Mặt sáng: từ tâm, có khả năng giải nạn cho mình + người, ánh nhìn xa. Mặt khuất: cô độc của người 'biết quá nhiều', đôi khi quá xa cách thực tại đời thường.",
    brightnessNote:
      "Cách đọc hiện tại: Vượng tại Thân khi tạo thành cách Lương Mã giao trì; Hãm tại Dậu khi mất phù tá Thái Dương.",
  },

  "Thất Sát": {
    essence: "Trường đứt gãy + độc lập — thanh kiếm cắt giữa cũ và mới.",
    tendencies:
      "Trường này tăng xác suất lột xác, tự đứng một mình, dứt khoát với người+việc cũ. Mặt sáng: gan, tự lập sớm, đi đường riêng có chiều sâu. Mặt khuất: cô độc, khó tin người, có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại.",
    brightnessNote: "Miếu: đứt gãy có chủ đích. Hãm: đứt gãy đột ngột không kiểm soát, tổn thương lặp lại.",
  },

  "Phá Quân": {
    essence: "Trường tái tạo + lột xác — vòng tử-sinh-lại, không giữ nguyên trạng.",
    tendencies:
      "Trường này muốn phá vỡ cấu trúc cũ để xây mới. Mặt sáng: khai phá, không sợ bắt đầu từ con số không, sáng tạo qua hủy diệt. Mặt khuất: phá hoại quan hệ ổn định để tránh 'tù túng' (cảm giác bên trong, không phải lỗi của hoàn cảnh), tiêu hao nhiều mà giữ ít.",
    brightnessNote: "Miếu: phá có nghệ thuật, kết quả là cái mới đẹp. Hãm: phá xong không tái tạo, để lại đổ nát.",
  },

  // ============================================================
  // 14 SAO PHỤ (Lục Cát + Lục Sát + Lộc Tồn + Thiên Mã)
  // ============================================================

  "Tả Phù": {
    essence: "Trợ tá đồng hành — người sát cánh, luôn xuất hiện đúng lúc.",
    tendencies:
      "Trường này tăng xác suất có người 'đứng cạnh' khi cần. Mặt sáng: được nâng đỡ, làm việc nhóm hiệu quả. Mặt khuất: phụ thuộc, mất tự tin khi đơn độc.",
  },

  "Hữu Bật": {
    essence: "Trợ tá ngầm — sự giúp âm thầm, không phô trương.",
    tendencies:
      "Trường này biểu hiện qua những trợ giúp đến lặng lẽ, không tuyên bố. Mặt sáng: được hỗ trợ ngầm bền lâu. Mặt khuất: dễ bỏ qua, không cảm thấy được 'thừa nhận'.",
  },

  "Văn Xương": {
    essence: "Trường tri thức cấu trúc — chữ viết, hệ thống, lý luận.",
    tendencies:
      "Trường này gia tăng khả năng sắp xếp ý thành chữ, học có hệ thống. Mặt sáng: học giỏi, viết được, có khung tư duy rõ. Mặt khuất: lý thuyết suông, mất kết nối với cảm xúc thực.",
    brightnessNote: "Đắc/Vượng: chữ nghĩa có sức nặng. Hãm: viết nhiều mà ít đọng.",
  },

  "Văn Khúc": {
    essence: "Trường nghệ thuật + biểu cảm — chiều sâu cảm xúc qua hình thức đẹp.",
    tendencies:
      "Trường này tăng tinh tế trong nghệ thuật, lời nói có duyên. Mặt sáng: tài nghệ, thẩm mỹ, kể chuyện hay. Mặt khuất: dễ ủy mị, nghiêng cảm xúc hơn lý.",
    brightnessNote: "Đắc/Vượng: nghệ thuật chạm sâu. Hãm: cảm xúc tràn không có hình.",
  },

  "Thiên Khôi": {
    essence: "Quý nhân hiển — người giúp xuất hiện công khai, có vai vế.",
    tendencies:
      "Trường này tăng xác suất gặp người dẫn dắt có tên tuổi. Mặt sáng: cơ hội mở từ người có ảnh hưởng. Mặt khuất: dễ dựa, mất cảm giác 'tự làm được'.",
  },

  "Thiên Việt": {
    essence: "Quý nhân ẩn — duyên đến không báo trước, không cần xin.",
    tendencies:
      "Trường này biểu hiện qua những cơ hội rơi xuống đúng lúc. Mặt sáng: vận may âm thầm. Mặt khuất: kỳ vọng 'duyên sẽ đến', không chủ động.",
  },

  "Hỏa Tinh": {
    essence: "Trường nhiệt độ cao + bùng phát — lửa rực không kiểm soát hết.",
    tendencies:
      "Trường này tăng xác suất sự kiện đến nhanh và mạnh. Mặt sáng: động lực bùng, hành động nhanh. Mặt khuất: nóng nảy, cháy nhanh, đốt người xung quanh.",
    brightnessNote: "Miếu: lửa có hướng. Hãm: bùng vào sai chỗ.",
  },

  "Linh Tinh": {
    essence: "Trường âm ỉ + uất tích — lửa cháy ngầm dai dẳng.",
    tendencies:
      "Trường này tăng xác suất cảm xúc tích tụ, không bùng ra. Mặt sáng: bền bỉ, khó dập tắt. Mặt khuất: ức chế ngầm, có thể bùng đột ngột sau dồn nén.",
    brightnessNote: "Miếu: nhiệt nội bền vững. Hãm: chuyển thành nỗi buồn dai.",
  },

  "Kình Dương": {
    essence: "Trường sắc bén + đối đầu trực diện — thanh đao ra mặt.",
    tendencies:
      "Trường này tăng xác suất xung đột mở, không né. Mặt sáng: dứt khoát, không bị bắt nạt. Mặt khuất: dễ va chạm, làm người ta đề phòng.",
    brightnessNote: "Miếu: sắc đúng việc. Hãm: tự cắt mình.",
  },

  "Đà La": {
    essence: "Trường vướng mắc + vòng vo — đường đi không thẳng.",
    tendencies:
      "Trường này tăng xác suất phải đi đường vòng. Mặt sáng: học được nhiều qua từng đoạn quanh. Mặt khuất: mất thời gian, dễ rơi vào vòng lặp tổn thương.",
    brightnessNote: "Miếu: vòng có ý nghĩa. Hạn: vòng vô ích, mệt.",
  },

  "Địa Không": {
    essence: "Trường đứt gãy đột ngột — kế hoạch bị 'rỗng' bất ngờ.",
    tendencies:
      "Trường này tăng xác suất sự kiện đảo lộn không báo trước. Mặt sáng: dạy không bám chấp vào kết quả cụ thể. Mặt khuất: tổn thất vật chất hoặc niềm tin nền.",
  },

  "Địa Kiếp": {
    essence: "Trường tổn hao đột ngột — cướp mất thứ tưởng đã có.",
    tendencies:
      "Trường này tăng xác suất mất đi điều mình tin sẽ giữ được. Mặt sáng: ép buông, học vô thường. Mặt khuất: tổn thương lặp lại, mất niềm tin vào ổn định.",
  },

  "Lộc Tồn": {
    essence: "Trường tích lũy bền — của cải, phước, kỹ năng cộng dồn theo thời gian.",
    tendencies:
      "Trường này tăng xác suất tích trữ ổn định không phô trương. Mặt sáng: bền, không dễ mất, an tâm tài chính. Mặt khuất: bảo thủ, khó liều, đôi khi ki bo.",
  },

  "Thiên Mã": {
    essence: "Trường di động + năng động — chân không yên, chuyển động vật lý hoặc tinh thần.",
    tendencies:
      "Trường này tăng xác suất di chuyển, du học, chuyển nghề, đổi môi trường. Mặt sáng: linh hoạt, mở rộng. Mặt khuất: không bám rễ, tốn năng lượng cho chuyển dời không cần thiết.",
  },

  // ============================================================
  // SAO THẦN SÁT / TẠP DIỆU (~30 sao thường gặp)
  // ============================================================

  "Long Trì": {
    essence: "Trường nguồn nước thanh — phẩm chất tinh tế từ chiều sâu.",
    tendencies: "Tăng xác suất biểu hiện cao quý ngầm, khiếu thẩm mỹ riêng. Mặt sáng: phẩm hạnh, đài các. Mặt khuất: kiêu ngầm, khó hòa nhập với đám đông.",
  },

  "Phượng Các": {
    essence: "Trường vương miện — nghi lễ, hình thức cao đẹp.",
    tendencies: "Tăng xác suất sống trong môi trường có chuẩn mực. Mặt sáng: thanh nhã, trật tự. Mặt khuất: hình thức quá nặng, không thực.",
  },

  "Hoa Cái": {
    essence: "Trường tán thiêng — cô độc của người có thị hiếu khác biệt.",
    tendencies: "Tăng xu hướng nghiêng về tâm linh, nghệ thuật, độc đáo. Mặt sáng: chiều sâu tinh thần. Mặt khuất: cô độc, khó tìm được người thật sự đồng điệu.",
  },

  "Bạch Hổ": {
    essence: "Trường sát khí + uy lực — không phô nhưng có sức răn.",
    tendencies: "Tăng xác suất gặp việc cần đối đầu hoặc xung đột pháp lý. Mặt sáng: uy nghiêm, được nể. Mặt khuất: dễ liên quan kiện tụng, tranh chấp.",
  },

  "Thái Tuế": {
    essence: "Trường trục thời gian + sự thật — sao chủ năm.",
    tendencies: "Tăng xác suất gặp tranh luận, soi xét thật-giả. Mặt sáng: bộ lọc sự giả, chân thật. Mặt khuất: thị phi, va chạm danh phận.",
  },

  "Tang Môn": {
    essence: "Trường mất mát — cánh cửa của chia ly.",
    tendencies: "Tăng xác suất cảm nhận sự kết thúc, mất người-vật quen. Mặt sáng: dạy buông + biết ơn lúc còn. Mặt khuất: nỗi buồn dai, khó vượt qua.",
  },

  "Điếu Khách": {
    essence: "Trường viếng-thăm — đến gặp lúc người khác đang khó.",
    tendencies: "Tăng xác suất ở vai 'người an ủi'. Mặt sáng: lòng từ. Mặt khuất: dễ hấp thu năng lượng nặng từ người khác.",
  },

  "Quan Phù": {
    essence: "Trường pháp-quan + lễ luật — cấu trúc xã hội ràng buộc.",
    tendencies: "Tăng xác suất liên quan giấy tờ, luật lệ, quyền uy. Mặt sáng: được công nhận chính thức. Mặt khuất: vướng kiện cáo, thị phi pháp lý.",
  },

  "Đại Hao": {
    essence: "Trường tổn hao lớn — dòng chảy ra mạnh.",
    tendencies: "Tăng xác suất chi tiêu lớn (vật chất hoặc cảm xúc). Mặt sáng: học không tích trữ vô nghĩa. Mặt khuất: tổn thất khó kiểm soát.",
  },

  "Tiểu Hao": {
    essence: "Trường tổn hao nhỏ — rò rỉ chậm.",
    tendencies: "Tăng xác suất mất nhỏ tích lũy. Mặt sáng: nhắc kiểm tra ngân sách. Mặt khuất: lượng nhỏ × thời gian dài = lớn.",
  },

  "Long Đức": {
    essence: "Trường ân điển — phước ngầm tự đến.",
    tendencies: "Tăng xác suất gặp giúp đỡ không cần xin. Mặt sáng: an, được che. Mặt khuất: ỷ lại 'phước sẽ tới'.",
  },

  "Thiên Đức": {
    essence: "Trường đức trời — ân điển chính trực.",
    tendencies: "Tăng xác suất hành động đúng lương tâm được đền đáp. Mặt sáng: an tâm. Mặt khuất: đôi khi quá tự tin vào 'đúng' của mình.",
  },

  "Phúc Đức": {
    essence: "Trường phước nền — gia sản tinh thần truyền đời.",
    tendencies: "Tăng nền tảng vô hình. Mặt sáng: không thiếu căn bản. Mặt khuất: dễ quên đóng góp tiếp.",
  },

  "Thiên Khốc": {
    essence: "Trường tiếng khóc — cảm thức về vô thường.",
    tendencies: "Tăng xác suất cảm nhận chiều buồn của đời. Mặt sáng: tinh tế, sâu sắc. Mặt khuất: u uẩn nền, khó vui thuần.",
  },

  "Thiên Hư": {
    essence: "Trường trống rỗng — cảm thức về tính ảo.",
    tendencies: "Tăng nhận thức về cái tạm. Mặt sáng: không bám hình tướng. Mặt khuất: cảm giác 'mọi thứ đều vô nghĩa' nếu không cân bằng.",
  },

  "Thiên Hỷ": {
    essence: "Trường niềm vui thuần — vui không vì lý do cụ thể.",
    tendencies: "Tăng xác suất gặp tin vui, sự kiện hân hoan. Mặt sáng: hoan hỉ tự nhiên. Mặt khuất: dễ phấn khích nông.",
  },

  "Hồng Loan": {
    essence: "Trường duyên lứa đôi — cộng hưởng tình cảm.",
    tendencies: "Tăng xác suất gặp người tạo cảm xúc lứa đôi. Mặt sáng: duyên đến đúng. Mặt khuất: yêu nhanh quên cũng nhanh.",
  },

  "Hàm Trì": {
    essence: "Trường nước đào hoa — sức hút lãng mạn.",
    tendencies: "Tăng sức hút giới tính + nghệ thuật. Mặt sáng: duyên, vẻ đẹp. Mặt khuất: lụy tình, dễ bị lôi.",
  },

  "Thiên Hình": {
    essence: "Trường giới luật + tự khắc — vị quan tòa nội tâm.",
    tendencies: "Tăng kỷ luật tự thân. Mặt sáng: nguyên tắc rõ. Mặt khuất: tự ngược đãi, phán xét bản thân quá nghiêm.",
  },

  "Thiên Riêu": {
    essence: "Trường mê đắm — sức hấp dẫn nguy hiểm.",
    tendencies: "Tăng xác suất chìm vào điều ham. Mặt sáng: đam mê sâu. Mặt khuất: lụy, mất tự chủ.",
  },

  "Thiên Diêu": {
    essence: "Trường mê đắm (biến thể của Thiên Riêu).",
    tendencies: "Tương tự Thiên Riêu — sức hút nguy hiểm + đam mê sâu.",
  },

  "Tam Thai": {
    essence: "Trường địa vị nâng đỡ — bậc thang xã hội.",
    tendencies: "Tăng xác suất được công nhận chính thức. Mặt sáng: vị trí xã hội ổn. Mặt khuất: phụ thuộc vào danh phận.",
  },

  "Bát Tọa": {
    essence: "Trường ghế ngồi — chỗ đứng được giữ.",
    tendencies: "Tăng ổn định trong vai trò. Mặt sáng: kiên định. Mặt khuất: an toàn quá, khó đột phá.",
  },

  "Ân Quang": {
    essence: "Trường ân điển ngầm — phước báu từ Văn Xương lan tỏa.",
    tendencies: "Tăng xác suất nhận được điều tốt mà không xin. Mặt sáng: ân ngầm bền. Mặt khuất: dễ coi nhẹ ân nhân.",
  },

  "Thiên Quý": {
    essence: "Trường quý nhân + tự thân quý — phẩm cách tự nó là quý.",
    tendencies: "Tăng xác suất được người trên giúp + bản thân được nhìn là quý. Mặt sáng: phẩm + duyên đẹp. Mặt khuất: sống dựa vào 'được nhìn'.",
  },

  "Thiên Tài": {
    essence: "Trường năng khiếu — tài tự nhiên không cần học hết.",
    tendencies: "Tăng tài năng bẩm sinh. Mặt sáng: làm dễ thứ người khác phải vật lộn. Mặt khuất: lười luyện, đứng yên một chỗ.",
  },

  "Thiên Thọ": {
    essence: "Trường tuổi thọ + bền sức — phước về thân.",
    tendencies: "Tăng nền tảng sinh học bền. Mặt sáng: ít ốm nặng. Mặt khuất: lười chăm sóc cơ thể vì thấy nó tự ổn.",
  },

  "Cô Thần": {
    essence: "Trường cô đơn nam — đứng riêng, không hòa.",
    tendencies: "Tăng xác suất cảm thấy 'không thuộc về'. Mặt sáng: tự lập nội tâm. Mặt khuất: cô đơn dai, khó chia sẻ.",
  },

  "Quả Tú": {
    essence: "Trường cô đơn nữ — phẩm chất 'một mình' đặc trưng.",
    tendencies: "Tăng xác suất chọn ở một mình. Mặt sáng: tự tại. Mặt khuất: ngại thân mật.",
  },

  "Phá Toái": {
    essence: "Trường vỡ vụn — cấu trúc tan thành mảnh.",
    tendencies: "Tăng xác suất sự kiện tan rã. Mặt sáng: dạy chấp nhận đổ nát như chu kỳ. Mặt khuất: tổn thất nhỏ tích thành lớn.",
  },

  "Hỉ Thần": {
    essence: "Trường hân hoan — vị thần của tin vui.",
    tendencies: "Tăng xác suất sự kiện vui đến. Mặt sáng: niềm vui hồn nhiên. Mặt khuất: phụ thuộc vào tin vui ngoài để giữ tâm trạng.",
  },

  "Tướng Quân": {
    essence: "Trường chỉ huy — vai dẫn đầu trận.",
    tendencies: "Tăng xác suất đứng vị trí ra quyết định. Mặt sáng: dứt khoát. Mặt khuất: áp đặt.",
  },

  "Phục Binh": {
    essence: "Trường mai phục — sức ngầm đợi thời.",
    tendencies: "Tăng xác suất kế hoạch âm thầm + đối thủ ngầm. Mặt sáng: kiên nhẫn chờ. Mặt khuất: hoài nghi, đề phòng quá.",
  },

  "Thanh Long": {
    essence: "Trường rồng xanh — sinh khí mới.",
    tendencies: "Tăng xác suất khởi đầu hứa hẹn. Mặt sáng: năng lượng tươi. Mặt khuất: mạnh đầu, yếu cuối.",
  },

  "Tấu Thư": {
    essence: "Trường văn thư — giấy tờ + giao tiếp chính thức.",
    tendencies: "Tăng xác suất thư từ, thông báo, tin tức. Mặt sáng: kết nối hành chính suôn. Mặt khuất: rườm rà, vướng giấy tờ.",
  },

  "Phi Liêm": {
    essence: "Trường truyền tin nhanh — gió đưa tin xa.",
    tendencies: "Tăng xác suất tin lan tỏa nhanh (đúng hoặc sai). Mặt sáng: tiếng vang. Mặt khuất: tin đồn không kiểm chứng.",
  },

  "Lưu Hà": {
    essence: "Trường dòng chảy ngầm — chảy qua mà không hiện rõ.",
    tendencies: "Tăng xác suất ảnh hưởng từ xa, không nhìn thấy nguồn. Mặt sáng: được trợ ngầm. Mặt khuất: bị tác động mà không biết.",
  },

  "Giải Thần": {
    essence: "Trường hóa giải — gỡ rối từ bên trên.",
    tendencies: "Tăng xác suất tình huống xấu được hóa nhẹ. Mặt sáng: nguy chuyển thành an. Mặt khuất: dựa vào 'sẽ qua' không học bài.",
  },

  "Đài Phụ": {
    essence: "Trường danh hiệu — bằng cấp, chức vị chính thức.",
    tendencies: "Tăng xác suất đạt được danh phận. Mặt sáng: được công nhận. Mặt khuất: gắn giá trị bản thân vào danh hiệu.",
  },

  "Phong Cáo": {
    essence: "Trường sắc phong — danh chính ngôn thuận.",
    tendencies: "Tăng xác suất được trao quyền chính thức. Mặt sáng: vai trò rõ. Mặt khuất: cứng nhắc trong khuôn.",
  },

  "Thiên Quan": {
    essence: "Trường quan trên — quyền uy cao.",
    tendencies: "Tăng xác suất gặp người có quyền giúp. Mặt sáng: quan hệ cấp cao. Mặt khuất: phụ thuộc cấp trên.",
  },

  "Thiên Phúc": {
    essence: "Trường phước thần — ân điển từ cao.",
    tendencies: "Tăng xác suất được che chở tinh thần. Mặt sáng: an tâm sâu. Mặt khuất: ỷ lại 'phước có sẵn'.",
  },

  "Thiên Trù": {
    essence: "Trường bếp trời — nguồn nuôi dưỡng vật chất + tinh thần.",
    tendencies: "Tăng xác suất không thiếu căn bản. Mặt sáng: được nuôi đủ. Mặt khuất: ăn no quên đói.",
  },

  "Thiên Hỷ ": {
    essence: "(xem Thiên Hỷ)",
    tendencies: "(xem Thiên Hỷ)",
  },

  "Thiên Thương": {
    essence: "Trường tổn thương — vết xước âm thầm.",
    tendencies: "Tăng xác suất cảm xúc bị chạm. Mặt sáng: nhạy cảm tinh tế. Mặt khuất: dễ tổn thương dài.",
  },

  "Thiên Sứ": {
    essence: "Trường sứ giả của tổn — tin xấu đến.",
    tendencies: "Tăng xác suất nghe tin không vui. Mặt sáng: chuẩn bị tâm. Mặt khuất: mang nỗi buồn của người khác.",
  },

  "Hoa Cái ": {
    essence: "(xem Hoa Cái)",
    tendencies: "(xem Hoa Cái)",
  },

  "Triệt Lộ": {
    essence: "Trường phanh đột ngột — cắt dòng năng lượng.",
    tendencies: "Tăng xác suất chuyện đang đi bị 'ngắt' tạm. Mặt sáng: cơ hội rẽ hướng, lùi quan sát. Mặt khuất: chậm phát, đứt mạch.",
    brightnessNote: "Hai cung Triệt được đọc như một cặp — xem dấu 'Triệt ↔ X' trên ô cung.",
  },

  "Không Vong": {
    essence: "Trường rỗng-không — chi không ăn khớp với can.",
    tendencies: "Đây là cung đi cùng Triệt Lộ trong một cặp Triệt: một bên là điểm ngắt rõ, một bên là khoảng rỗng cần quan sát.",
  },

  "Tuần Không": {
    essence: "Trường không-tuần — chi không nằm trong Hoa Giáp tuần.",
    tendencies: "Tăng xác suất giai đoạn 'lửng' — chưa có gì rõ. Mặt sáng: thời gian chiêm nghiệm. Mặt khuất: phát triển bị chậm.",
    brightnessNote: "Tuần làm chậm khí ở hai cung kề: một cung được an trực tiếp và một cung đi cùng để đọc thành cặp.",
  },

  "Thiên Vu": {
    essence: "Trường thầy thuốc — chữa lành.",
    tendencies: "Tăng xác suất tự chữa được thân-tâm. Mặt sáng: bản năng chữa lành. Mặt khuất: mang gánh chữa cho người.",
  },

  "Thiên Nguyệt": {
    essence: "Trường mặt trăng nhỏ — bóng ảnh hưởng nữ tính + ngầm.",
    tendencies: "Tăng cảm thức nội tâm. Mặt sáng: nhạy cảm. Mặt khuất: ảnh hưởng âm tính dai.",
  },

  "Niên Giải": {
    essence: "Trường giải nạn theo năm — hóa giải tạm.",
    tendencies: "Tăng xác suất qua được hạn từng năm. Mặt sáng: phước nhỏ tích. Mặt khuất: hóa tạm, không gốc.",
  },

  "Âm Sát": {
    essence: "Trường âm khí — sát khí ngầm.",
    tendencies: "Tăng xác suất cảm thức không an. Mặt sáng: cảnh giác hữu ích. Mặt khuất: hoài nghi quá mức.",
  },

  // ============================================================
  // Vòng Thái Tuế (suiqian12) — bổ sung
  // ============================================================

  "Quán Tác": {
    essence: "Trường ràng buộc — vòng dây trói tinh tế.",
    tendencies: "Tăng xác suất cảm thấy bị 'cột' — kỳ vọng, hợp đồng, vai trò không tự chọn. Mặt sáng: học giữ cam kết. Mặt khuất: tự trói mình bằng những lý do không còn hợp.",
  },
  "Bệnh Phù": {
    essence: "Trường suy yếu nhẹ — bùa của bệnh nhỏ.",
    tendencies: "Tăng xác suất mệt mỏi nhẹ, suy giảm khí lực không nguy hiểm. Mặt sáng: dấu hiệu cần nghỉ. Mặt khuất: kéo dài, ăn mòn dần năng lượng.",
  },
  "Tuế Kiện": {
    essence: "Trường thiết lập năm — cấu trúc trục thời gian.",
    tendencies: "Đánh dấu giai đoạn 'đứng được' — vai trò, danh phận trong năm. Mặt sáng: định vị rõ. Mặt khuất: bị danh phận trói.",
  },
  "Hối Khí": {
    essence: "Trường u ám — khí âm không thông.",
    tendencies: "Tăng xác suất cảm thức ngột, tâm trạng trầm không lý do. Mặt sáng: lắng nghe nội tâm cần gì. Mặt khuất: trầm dai, khó kéo lên.",
  },

  // ============================================================
  // Vòng Tướng Tiền (jiangqian12) — bổ sung
  // ============================================================

  "Tuế Dịch": {
    essence: "Trường di chuyển theo năm — trạm dịch của Thái Tuế.",
    tendencies: "Tăng xác suất chuyển dời (vật lý hoặc vai trò). Mặt sáng: cơ hội đổi mới. Mặt khuất: bất ổn liên tục, không bám rễ.",
  },
  "Tức Thần": {
    essence: "Trường nghỉ ngơi — thần khí dừng, không tiến.",
    tendencies: "Cung này pha 'nghỉ' — không phải bệnh, là tạm dừng. Mặt sáng: thời gian ngắn nghỉ-có-chủ-ý. Mặt khuất: trì trệ kéo dài.",
  },
  "Kiếp Sát": {
    essence: "Trường cướp đoạt — mất đột ngột không báo.",
    tendencies: "Tăng xác suất mất đi (vật chất, người, niềm tin). Mặt sáng: dạy không bám chấp. Mặt khuất: tổn thương nặng nếu không phòng bị.",
  },
  "Tai Sát": {
    essence: "Trường tai họa — chuyện đến từ ngoài.",
    tendencies: "Tăng xác suất sự kiện không kiểm soát được. Mặt sáng: rèn khả năng phục hồi. Mặt khuất: lo âu phòng bị quá mức.",
  },
  "Thiên Sát": {
    essence: "Trường sát-thiên — khắc nghiệt từ trên.",
    tendencies: "Tăng xác suất gặp tình huống cứng, không thương lượng. Mặt sáng: rèn cứng cỏi. Mặt khuất: cảm thức 'đời không công bằng'.",
  },
  "Chỉ Bối": {
    essence: "Trường lưng-chỉ — bị nói sau lưng.",
    tendencies: "Tăng xác suất là chủ đề bàn tán không có mặt. Mặt sáng: học không quan tâm dư luận. Mặt khuất: tổn thương danh dự, mất ngủ.",
  },
  "Nguyệt Sát": {
    essence: "Trường sát-nguyệt — ảnh trăng không lành.",
    tendencies: "Tăng xác suất biến động cảm xúc theo tháng. Mặt sáng: nhận biết chu kỳ. Mặt khuất: cảm xúc nặng định kỳ.",
  },
  "Vong Thần": {
    essence: "Trường thần-vong — phách lìa, mất tập trung.",
    tendencies: "Tăng xác suất 'không còn ở đó', đãng trí, mất hồn. Mặt sáng: cánh cửa để chiêm nghiệm sâu. Mặt khuất: tan rã chú ý, làm rớt việc.",
  },
  "Tướng Tinh": {
    essence: "Trường ngôi-tướng — vai chỉ huy.",
    tendencies: "Tăng xác suất đứng đầu một nhóm hoặc đề tài. Mặt sáng: lãnh đạo có khí. Mặt khuất: áp đặt, độc tài tinh thần.",
  },
  "Phan Án": {
    essence: "Trường leo-yên — vươn lên vị trí.",
    tendencies: "Tăng xác suất thăng tiến. Mặt sáng: bậc thang lên rõ. Mặt khuất: bám danh, mất bản chất khi lên cao.",
  },

  // ============================================================
  // Vòng Bác Sĩ (boshi12) — bổ sung
  // ============================================================

  "Quan Phủ": {
    essence: "Trường công đường — pháp luật, kiện tụng.",
    tendencies: "Tăng xác suất liên quan giấy tờ pháp lý, kỷ luật chính thức. Mặt sáng: được công nhận chính danh. Mặt khuất: kiện cáo, vướng pháp lý.",
  },

  // Vòng Tràng Sinh (12 stages)
  "Tràng Sinh": { essence: "Khởi đầu — sinh khí non.", tendencies: "Cung mang giai đoạn 'mới chào đời' — nguyên sơ, đầy tiềm năng nhưng chưa định hình." },
  "Mộc Dục": { essence: "Tắm gội — thanh lọc đầu đời.", tendencies: "Cung có pha 'rửa sạch' — dễ bị cám dỗ + cũng dễ thay đổi tích cực." },
  "Quan Đới": { essence: "Đeo mũ áo — bước vào vai trò.", tendencies: "Cung mang pha 'trưởng thành xã hội' — sẵn sàng nhận trách nhiệm." },
  "Lâm Quan": { essence: "Lên ngôi — đỉnh phát triển.", tendencies: "Cung mang pha 'giữa đỉnh sự nghiệp' — năng động cao." },
  "Đế Vượng": { essence: "Đỉnh vương — cực thịnh.", tendencies: "Cung mang pha mạnh nhất — lực dồi dào, cần biết tiết chế." },
  "Suy": { essence: "Suy giảm — qua đỉnh.", tendencies: "Cung pha xuống — học buông bớt." },
  "Bệnh": { essence: "Bệnh tật — cấu trúc yếu.", tendencies: "Cung pha có yếu điểm cần chú ý." },
  "Tử": { essence: "Chết — kết thúc chu kỳ.", tendencies: "Cung pha 'kết thúc' — không phải hung, mà là đóng để mở mới." },
  "Mộ": { essence: "Mộ phần — cất giữ.", tendencies: "Cung pha 'tích trữ ngầm' — chứa kho." },
  "Tuyệt": { essence: "Tuyệt tự — đứt mạch.", tendencies: "Cung pha 'sạch trơn' — tờ giấy trắng." },
  "Thai": { essence: "Thai nghén — ấp ủ.", tendencies: "Cung pha 'ươm mầm' — chứa tiềm năng chưa hiện." },
  "Dưỡng": { essence: "Nuôi dưỡng — chăm sóc trước sinh.", tendencies: "Cung pha 'chăm chút' — chuẩn bị cho ra đời." },
};

// Tên phái Việt (sau vietnamize) → key mô tả (một số key còn theo tên iztro cũ).
const ALIASES: Record<string, string> = {
  "Triệt": "Triệt Lộ",
  "Tuần": "Tuần Không",
  "Bác Sỹ": "Bác Sĩ",
  "Lực Sỹ": "Lực Sĩ",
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
