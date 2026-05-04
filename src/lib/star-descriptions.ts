/**
 * Mô tả từng sao theo frame "xu hướng / trường năng lượng / lượng tử".
 *
 * Quy tắc viết:
 * - KHÔNG dùng "tốt/xấu/may/rủi/cát/hung/phú quý/bần tiện".
 * - Dùng "trường", "xu hướng", "tăng xác suất biểu hiện", "shadow side".
 * - Mỗi sao có 2 mặt — mặt sáng (light side) và mặt khuất (shadow side) — đều là biểu hiện của cùng một trường, không phải 2 sao.
 * - Brightness modulates intensity của trường, không đảo dấu giá trị.
 */

export interface StarDescription {
  essence: string;        // 1 dòng cô đặc — bản chất trường
  tendencies: string;     // 2-4 câu — light + shadow biểu hiện
  brightnessNote?: string; // optional — khi brightness ảnh hưởng rõ
}

const DESCRIPTIONS: Record<string, StarDescription> = {
  // ============================================================
  // 14 SAO CHÍNH
  // ============================================================

  "Tử Vi": {
    essence: "Trường tự chủ + định vị — phẩm chất 'làm chủ vị trí' của bản thể.",
    tendencies:
      "Khi trường này active, biểu hiện là khả năng giữ trục, đứng vững giữa biến động, tự đặt quy tắc cho mình. Light side: tự chủ điềm đạm, có khả năng dung chứa người khác mà không bị cuốn theo. Shadow side: cô lập trên đỉnh, khó tiếp nhận giúp đỡ vì 'tự đủ', dễ sinh cảm giác 'hơn người' không nói ra.",
    brightnessNote: "Miếu/Vượng: trục vững tự nhiên, không cần phải cố. Hãm: bị động ngồi vào vai trò không hợp, cảm giác mệt khi phải 'làm vua' miễn cưỡng.",
  },

  "Thiên Cơ": {
    essence: "Trường tư duy + chuyển động — tâm trí phân tích và thay đổi liên tục.",
    tendencies:
      "Trường này tăng xác suất quan sát các quan hệ tinh vi, kết nối các điểm mà người khác bỏ qua. Light side: trí tuệ linh hoạt, hệ thống hóa nhanh, đọc người tinh. Shadow side: tâm trí không yên, suy nghĩ vòng vo, dễ kẹt trong phân tích mà không hành động.",
    brightnessNote: "Miếu: trí tuệ sắc, đi tới chiều sâu. Hãm: tư duy rối, khó tập trung, dễ rơi vào lo lắng vô hình.",
  },

  "Thái Dương": {
    essence: "Trường biểu đạt + soi sáng — năng lượng chiếu ra ngoài, làm rõ.",
    tendencies:
      "Trường này tăng xác suất biểu hiện rõ ràng, công khai, nhiệt thành. Light side: cởi mở, ấm, dễ cho người khác thấy mình. Shadow side: cháy nhanh, cần được công nhận, dễ kiệt sức khi chiếu sáng cho quá nhiều người.",
    brightnessNote: "Miếu (Mão-Tỵ-Ngọ): rạng rỡ, năng lượng dương ổn định. Hãm (Tuất-Hợi-Tý): ánh sáng yếu, dễ cảm thấy bản thân 'không nổi', cần học cách chiếu sáng nội tâm trước khi chiếu ra ngoài.",
  },

  "Vũ Khúc": {
    essence: "Trường thực thi + nguyên tắc — hành động quyết đoán dứt khoát.",
    tendencies:
      "Trường này gia tăng năng lượng cắt-đứt, đi-thẳng, không quanh co. Light side: hiệu quả, kỷ luật, đáng tin trong việc cụ thể (kể cả tài chính). Shadow side: cứng, khô, ít linh hoạt cảm xúc, dễ cô đơn vì 'thẳng quá'.",
    brightnessNote: "Miếu: thực thi sạch, không thừa. Hãm: nguyên tắc trở thành rào cản, va đụng lễ nghĩa và tình cảm.",
  },

  "Thiên Đồng": {
    essence: "Trường an định + hài hòa — phẩm chất 'như trẻ con' không bị tổn thương sâu.",
    tendencies:
      "Trường này có khả năng phục hồi (resilience) cao, ít sa lầy trong hận thù. Light side: hiền hòa, dễ tha thứ, niềm vui đơn giản. Shadow side: thụ động, ngại va chạm, có thể trốn tránh trưởng thành.",
    brightnessNote: "Miếu: an nhiên thật. Hãm: bề ngoài vui mà nội tâm trống, khó quyết.",
  },

  "Liêm Trinh": {
    essence: "Trường nguyên tắc cứng + nhiệt độ cảm xúc cao — 'lửa kỷ luật'.",
    tendencies:
      "Trường này tăng cường độ — cả trong cam kết, đam mê, lẫn xung đột. Light side: liêm chính, không thỏa hiệp, dám đứng cho điều mình tin. Shadow side: cố chấp, tự thiêu vì lý tưởng, đôi khi thiếu uyển chuyển trong quan hệ.",
    brightnessNote: "Miếu: nguyên tắc + biết uyển chuyển. Hãm: lửa hóa thành tự dằn vặt, hay bùng vào người không liên quan.",
  },

  "Thiên Phủ": {
    essence: "Trường dung chứa + ổn định — kho lưu trữ tài nguyên (vật chất + cảm xúc).",
    tendencies:
      "Trường này gia tăng khả năng giữ — của cải, bí mật, tổn thương. Light side: bao dung, đáng tin, không bay bổng. Shadow side: kho đóng kín, không cho ai chạm vào yếu mềm thật, dễ tích tụ ngầm.",
    brightnessNote: "Miếu/Vượng: kho rộng, dòng vào ổn. Bình: kho đủ chứ không dư, cần kỷ luật chi tiêu cảm xúc.",
  },

  "Thái Âm": {
    essence: "Trường nội tâm + tinh tế — chiều sâu thầm lặng, ánh trăng không chiếu thẳng.",
    tendencies:
      "Trường này tăng xác suất cảm nhận tinh, đọc người qua không-lời. Light side: trực giác sắc, lòng từ ngầm, sáng tạo nội tại. Shadow side: dễ đắm trong tâm trạng, ngại bộc lộ, có thể tự cô lập về cảm xúc.",
    brightnessNote: "Miếu (Hợi-Tý-Sửu): trăng tròn, năng lượng âm sâu mà sáng. Hãm (Mão-Tỵ-Ngọ): trăng yếu, dễ rơi vào u uẩn không tên.",
  },

  "Tham Lang": {
    essence: "Trường khao khát + giao cảm — động cơ muốn (vật chất, người, trải nghiệm).",
    tendencies:
      "Trường này tăng cường nhu cầu kết nối, khám phá, sở hữu. Light side: duyên xã hội cao, sống động, đa năng. Shadow side: thèm muốn không nguôi, dễ phân tâm, có thể đánh đổi chiều sâu lấy chiều rộng.",
    brightnessNote: "Miếu: khao khát hướng vào sáng tạo + tu tập. Hãm: khao khát rời rạc, đuổi theo nhiều thứ cùng lúc.",
  },

  "Cự Môn": {
    essence: "Trường phản biện + chiều sâu ngầm — tiếng nói + cánh cửa đóng-mở.",
    tendencies:
      "Trường này tăng xác suất nhìn thấy điểm yếu của lập luận, đặt câu hỏi sắc. Light side: phản biện chính xác, chuyên gia trong lĩnh vực ngách. Shadow side: thị phi xung quanh, lời nói gây hiểu lầm, nội tâm có 'cánh cửa' người khác khó vào.",
    brightnessNote: "Miếu: tiếng nói có sức nặng, được lắng nghe. Hãm: lời ra rắc rối, hay bị người diễn giải sai.",
  },

  "Thiên Tướng": {
    essence: "Trường khuôn phép + trợ tá — vai 'tể tướng', gián tiếp nhưng cốt lõi.",
    tendencies:
      "Trường này biểu hiện qua sự sắp xếp, lễ nghi, công bằng. Light side: trung tín, có hệ thống, được tin giao việc trọng. Shadow side: phụ thuộc vào quy tắc, thiếu tự chủ khi không có cấu trúc, đôi khi thiếu tính 'liều' khi cần.",
    brightnessNote: "Miếu: cân bằng giữa quy tắc và uyển chuyển. Hãm: bị quy tắc trói, không dám break.",
  },

  "Thiên Lương": {
    essence: "Trường che chở + minh triết — phẩm chất 'người lớn tuổi' bên trong.",
    tendencies:
      "Trường này có sẵn sự khôn ngoan để hóa giải, hòa giải, kéo dài. Light side: từ tâm, có khả năng giải nạn cho mình + người, ánh nhìn xa. Shadow side: cô độc của người 'biết quá nhiều', đôi khi quá xa cách thực tại đời thường.",
    brightnessNote:
      "Theo phái Việt: Vượng tại Thân (cách Lương Mã giao trì), Hãm tại Dậu (mất phù tá Thái Dương). Phái Trung đọc khác — xem note tradition.",
  },

  "Thất Sát": {
    essence: "Trường đứt gãy + độc lập — thanh kiếm cắt giữa cũ và mới.",
    tendencies:
      "Trường này tăng xác suất lột xác, tự đứng một mình, dứt khoát với người+việc cũ. Light side: gan, tự lập sớm, đi đường riêng có chiều sâu. Shadow side: cô độc, khó tin người, có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại.",
    brightnessNote: "Miếu: đứt gãy có chủ đích. Hãm: đứt gãy đột ngột không kiểm soát, tổn thương lặp lại.",
  },

  "Phá Quân": {
    essence: "Trường tái tạo + lột xác — vòng tử-sinh-lại, không giữ nguyên trạng.",
    tendencies:
      "Trường này muốn phá vỡ cấu trúc cũ để xây mới. Light side: khai phá, không sợ bắt đầu từ zero, sáng tạo qua hủy diệt. Shadow side: phá hoại quan hệ ổn định để tránh 'tù túng' (cảm giác bên trong, không phải lỗi của hoàn cảnh), tiêu hao nhiều mà giữ ít.",
    brightnessNote: "Miếu: phá có nghệ thuật, kết quả là cái mới đẹp. Hãm: phá xong không tái tạo, để lại đổ nát.",
  },

  // ============================================================
  // 14 SAO PHỤ (Lục Cát + Lục Sát + Lộc Tồn + Thiên Mã)
  // ============================================================

  "Tả Phù": {
    essence: "Trợ tá đồng hành — người sát cánh, luôn xuất hiện đúng lúc.",
    tendencies:
      "Trường này tăng xác suất có người 'đứng cạnh' khi cần. Light side: được nâng đỡ, làm việc nhóm hiệu quả. Shadow side: phụ thuộc, mất tự tin khi đơn độc.",
  },

  "Hữu Bật": {
    essence: "Trợ tá ngầm — sự giúp âm thầm, không phô trương.",
    tendencies:
      "Trường này biểu hiện qua những trợ giúp đến lặng lẽ, không tuyên bố. Light side: được hỗ trợ ngầm bền lâu. Shadow side: dễ bỏ qua, không cảm thấy được 'thừa nhận'.",
  },

  "Văn Xương": {
    essence: "Trường tri thức cấu trúc — chữ viết, hệ thống, lý luận.",
    tendencies:
      "Trường này gia tăng khả năng sắp xếp ý thành chữ, học có hệ thống. Light side: học giỏi, viết được, có khung tư duy rõ. Shadow side: lý thuyết suông, mất kết nối với cảm xúc thực.",
    brightnessNote: "Đắc/Vượng: chữ nghĩa có sức nặng. Hãm: viết nhiều mà ít đọng.",
  },

  "Văn Khúc": {
    essence: "Trường nghệ thuật + biểu cảm — chiều sâu cảm xúc qua hình thức đẹp.",
    tendencies:
      "Trường này tăng tinh tế trong nghệ thuật, lời nói có duyên. Light side: tài nghệ, thẩm mỹ, kể chuyện hay. Shadow side: dễ ủy mị, nghiêng cảm xúc hơn lý.",
    brightnessNote: "Đắc/Vượng: nghệ thuật chạm sâu. Hãm: cảm xúc tràn không có hình.",
  },

  "Thiên Khôi": {
    essence: "Quý nhân hiển — người giúp xuất hiện công khai, có vai vế.",
    tendencies:
      "Trường này tăng xác suất gặp mentor có tên tuổi. Light side: cơ hội mở từ người có ảnh hưởng. Shadow side: dễ dựa, mất cảm giác 'tự làm được'.",
  },

  "Thiên Việt": {
    essence: "Quý nhân ẩn — duyên đến không báo trước, không cần xin.",
    tendencies:
      "Trường này biểu hiện qua những cơ hội rơi xuống đúng lúc. Light side: vận may âm thầm. Shadow side: kỳ vọng 'duyên sẽ đến', không chủ động.",
  },

  "Hỏa Tinh": {
    essence: "Trường nhiệt độ cao + bùng phát — lửa rực không kiểm soát hết.",
    tendencies:
      "Trường này tăng xác suất sự kiện đến nhanh và mạnh. Light side: động lực bùng, hành động nhanh. Shadow side: nóng nảy, cháy nhanh, đốt người xung quanh.",
    brightnessNote: "Miếu: lửa có hướng. Hãm: bùng vào sai chỗ.",
  },

  "Linh Tinh": {
    essence: "Trường âm ỉ + uất tích — lửa cháy ngầm dai dẳng.",
    tendencies:
      "Trường này tăng xác suất cảm xúc tích tụ, không bùng ra. Light side: bền bỉ, khó dập tắt. Shadow side: ức chế ngầm, có thể bùng đột ngột sau dồn nén.",
    brightnessNote: "Miếu: nhiệt nội bền vững. Hãm: chuyển thành nỗi buồn dai.",
  },

  "Kình Dương": {
    essence: "Trường sắc bén + đối đầu trực diện — thanh đao ra mặt.",
    tendencies:
      "Trường này tăng xác suất xung đột mở, không né. Light side: dứt khoát, không bị bắt nạt. Shadow side: dễ va chạm, làm người ta đề phòng.",
    brightnessNote: "Miếu: sắc đúng việc. Hãm: tự cắt mình.",
  },

  "Đà La": {
    essence: "Trường vướng mắc + vòng vo — đường đi không thẳng.",
    tendencies:
      "Trường này tăng xác suất phải đi đường vòng. Light side: học được nhiều qua từng đoạn quanh. Shadow side: mất thời gian, dễ rơi vào vòng lặp tổn thương.",
    brightnessNote: "Miếu: vòng có ý nghĩa. Hạn: vòng vô ích, mệt.",
  },

  "Địa Không": {
    essence: "Trường đứt gãy đột ngột — kế hoạch bị 'rỗng' bất ngờ.",
    tendencies:
      "Trường này tăng xác suất sự kiện đảo lộn không báo trước. Light side: dạy không bám chấp vào kết quả cụ thể. Shadow side: tổn thất vật chất hoặc niềm tin nền.",
  },

  "Địa Kiếp": {
    essence: "Trường tổn hao đột ngột — cướp mất thứ tưởng đã có.",
    tendencies:
      "Trường này tăng xác suất mất đi điều mình tin sẽ giữ được. Light side: ép buông, học vô thường. Shadow side: tổn thương lặp lại, mất niềm tin vào ổn định.",
  },

  "Lộc Tồn": {
    essence: "Trường tích lũy bền — của cải, phước, kỹ năng cộng dồn theo thời gian.",
    tendencies:
      "Trường này tăng xác suất tích trữ ổn định không phô trương. Light side: bền, không dễ mất, an tâm tài chính. Shadow side: bảo thủ, khó liều, đôi khi ki bo.",
  },

  "Thiên Mã": {
    essence: "Trường di động + năng động — chân không yên, chuyển động vật lý hoặc tinh thần.",
    tendencies:
      "Trường này tăng xác suất di chuyển, du học, chuyển nghề, đổi môi trường. Light side: linh hoạt, mở rộng. Shadow side: không bám rễ, tốn năng lượng cho chuyển dời không cần thiết.",
  },

  // ============================================================
  // SAO THẦN SÁT / TẠP DIỆU (~30 sao thường gặp)
  // ============================================================

  "Long Trì": {
    essence: "Trường nguồn nước thanh — phẩm chất tinh tế từ chiều sâu.",
    tendencies: "Tăng xác suất biểu hiện cao quý ngầm, gu thẩm mỹ riêng. Light side: phẩm hạnh, đài các. Shadow side: kiêu ngầm, khó hòa nhập với đám đông.",
  },

  "Phượng Các": {
    essence: "Trường vương miện — nghi lễ, hình thức cao đẹp.",
    tendencies: "Tăng xác suất sống trong môi trường có chuẩn mực. Light side: thanh nhã, trật tự. Shadow side: hình thức quá nặng, không thực.",
  },

  "Hoa Cái": {
    essence: "Trường tán thiêng — cô độc của người có gu khác biệt.",
    tendencies: "Tăng xu hướng nghiêng về tâm linh, nghệ thuật, độc đáo. Light side: chiều sâu tâm linh. Shadow side: cô độc, không tìm được người cùng tần số.",
  },

  "Bạch Hổ": {
    essence: "Trường sát khí + uy lực — không phô nhưng có sức răn.",
    tendencies: "Tăng xác suất gặp việc cần đối đầu hoặc xung đột pháp lý. Light side: uy nghiêm, được nể. Shadow side: dễ liên quan kiện tụng, tranh chấp.",
  },

  "Thái Tuế": {
    essence: "Trường trục thời gian + sự thật — sao chủ năm.",
    tendencies: "Tăng xác suất gặp tranh luận, soi xét thật-giả. Light side: bộ lọc sự giả, chân thật. Shadow side: thị phi, va chạm danh phận.",
  },

  "Tang Môn": {
    essence: "Trường mất mát — cánh cửa của chia ly.",
    tendencies: "Tăng xác suất cảm nhận sự kết thúc, mất người-vật quen. Light side: dạy buông + biết ơn lúc còn. Shadow side: nỗi buồn dai, khó vượt qua.",
  },

  "Điếu Khách": {
    essence: "Trường viếng-thăm — đến gặp lúc người khác đang khó.",
    tendencies: "Tăng xác suất ở vai 'người an ủi'. Light side: lòng từ. Shadow side: dễ hấp thu năng lượng nặng từ người khác.",
  },

  "Quan Phù": {
    essence: "Trường pháp-quan + lễ luật — cấu trúc xã hội ràng buộc.",
    tendencies: "Tăng xác suất liên quan giấy tờ, luật lệ, quyền uy. Light side: được công nhận chính thức. Shadow side: vướng kiện cáo, thị phi pháp lý.",
  },

  "Đại Hao": {
    essence: "Trường tổn hao lớn — dòng chảy ra mạnh.",
    tendencies: "Tăng xác suất chi tiêu lớn (vật chất hoặc cảm xúc). Light side: học không tích trữ vô nghĩa. Shadow side: tổn thất khó kiểm soát.",
  },

  "Tiểu Hao": {
    essence: "Trường tổn hao nhỏ — rò rỉ chậm.",
    tendencies: "Tăng xác suất mất nhỏ tích lũy. Light side: nhắc kiểm tra ngân sách. Shadow side: lượng nhỏ × thời gian dài = lớn.",
  },

  "Long Đức": {
    essence: "Trường ân điển — phước ngầm tự đến.",
    tendencies: "Tăng xác suất gặp giúp đỡ không cần xin. Light side: an, được che. Shadow side: ỷ lại 'phước sẽ tới'.",
  },

  "Thiên Đức": {
    essence: "Trường đức trời — ân điển chính trực.",
    tendencies: "Tăng xác suất hành động đúng lương tâm được đền đáp. Light side: an tâm. Shadow side: đôi khi quá tự tin vào 'đúng' của mình.",
  },

  "Phúc Đức": {
    essence: "Trường phước nền — gia sản tinh thần truyền đời.",
    tendencies: "Tăng nền tảng vô hình. Light side: không thiếu căn bản. Shadow side: dễ quên đóng góp tiếp.",
  },

  "Thiên Khốc": {
    essence: "Trường tiếng khóc — cảm thức về vô thường.",
    tendencies: "Tăng xác suất cảm nhận chiều buồn của đời. Light side: tinh tế, sâu sắc. Shadow side: u uẩn nền, khó vui thuần.",
  },

  "Thiên Hư": {
    essence: "Trường trống rỗng — cảm thức về tính ảo.",
    tendencies: "Tăng nhận thức về cái tạm. Light side: không bám hình tướng. Shadow side: cảm giác 'mọi thứ đều vô nghĩa' nếu không cân bằng.",
  },

  "Thiên Hỷ": {
    essence: "Trường niềm vui thuần — vui không vì lý do cụ thể.",
    tendencies: "Tăng xác suất gặp tin vui, sự kiện hân hoan. Light side: hoan hỉ tự nhiên. Shadow side: dễ phấn khích nông.",
  },

  "Hồng Loan": {
    essence: "Trường duyên lứa đôi — cộng hưởng tình cảm.",
    tendencies: "Tăng xác suất gặp người tạo cảm xúc lứa đôi. Light side: duyên đến đúng. Shadow side: yêu nhanh quên cũng nhanh.",
  },

  "Hàm Trì": {
    essence: "Trường nước đào hoa — sức hút lãng mạn.",
    tendencies: "Tăng sức hút giới tính + nghệ thuật. Light side: duyên, vẻ đẹp. Shadow side: lụy tình, dễ bị lôi.",
  },

  "Thiên Hình": {
    essence: "Trường giới luật + tự khắc — vị quan tòa nội tâm.",
    tendencies: "Tăng kỷ luật tự thân. Light side: nguyên tắc rõ. Shadow side: tự ngược đãi, phán xét bản thân quá nghiêm.",
  },

  "Thiên Riêu": {
    essence: "Trường mê đắm — sức hấp dẫn nguy hiểm.",
    tendencies: "Tăng xác suất chìm vào điều ham. Light side: đam mê sâu. Shadow side: lụy, mất tự chủ.",
  },

  "Thiên Diêu": {
    essence: "Trường mê đắm (biến thể của Thiên Riêu).",
    tendencies: "Tương tự Thiên Riêu — sức hút nguy hiểm + đam mê sâu.",
  },

  "Tam Thai": {
    essence: "Trường địa vị nâng đỡ — bậc thang xã hội.",
    tendencies: "Tăng xác suất được công nhận chính thức. Light side: vị trí xã hội ổn. Shadow side: phụ thuộc vào danh phận.",
  },

  "Bát Tọa": {
    essence: "Trường ghế ngồi — chỗ đứng được giữ.",
    tendencies: "Tăng ổn định trong vai trò. Light side: kiên định. Shadow side: an toàn quá, khó đột phá.",
  },

  "Ân Quang": {
    essence: "Trường ân điển ngầm — phước báu từ Văn Xương lan tỏa.",
    tendencies: "Tăng xác suất nhận được điều tốt mà không xin. Light side: ân ngầm bền. Shadow side: dễ coi nhẹ ân nhân.",
  },

  "Thiên Quý": {
    essence: "Trường quý nhân + tự thân quý — phẩm cách tự nó là quý.",
    tendencies: "Tăng xác suất được người trên giúp + bản thân được nhìn là quý. Light side: phẩm + duyên đẹp. Shadow side: sống dựa vào 'được nhìn'.",
  },

  "Thiên Tài": {
    essence: "Trường năng khiếu — tài tự nhiên không cần học hết.",
    tendencies: "Tăng tài năng bẩm sinh. Light side: làm dễ thứ người khác phải vật lộn. Shadow side: lười luyện, đứng yên một chỗ.",
  },

  "Thiên Thọ": {
    essence: "Trường tuổi thọ + bền sức — phước về thân.",
    tendencies: "Tăng nền tảng sinh học bền. Light side: ít ốm nặng. Shadow side: lười chăm sóc cơ thể vì thấy nó tự ổn.",
  },

  "Cô Thần": {
    essence: "Trường cô đơn nam — đứng riêng, không hòa.",
    tendencies: "Tăng xác suất cảm thấy 'không thuộc về'. Light side: tự lập nội tâm. Shadow side: cô đơn dai, khó chia sẻ.",
  },

  "Quả Tú": {
    essence: "Trường cô đơn nữ — phẩm chất 'một mình' đặc trưng.",
    tendencies: "Tăng xác suất chọn ở một mình. Light side: tự tại. Shadow side: ngại thân mật.",
  },

  "Phá Toái": {
    essence: "Trường vỡ vụn — cấu trúc tan thành mảnh.",
    tendencies: "Tăng xác suất sự kiện tan rã. Light side: dạy chấp nhận đổ nát như chu kỳ. Shadow side: tổn thất nhỏ tích thành lớn.",
  },

  "Hỉ Thần": {
    essence: "Trường hân hoan — vị thần của tin vui.",
    tendencies: "Tăng xác suất sự kiện vui đến. Light side: niềm vui hồn nhiên. Shadow side: phụ thuộc vào tin vui ngoài để giữ tâm trạng.",
  },

  "Tướng Quân": {
    essence: "Trường chỉ huy — vai dẫn đầu trận.",
    tendencies: "Tăng xác suất đứng vị trí ra quyết định. Light side: dứt khoát. Shadow side: áp đặt.",
  },

  "Phục Binh": {
    essence: "Trường mai phục — sức ngầm đợi thời.",
    tendencies: "Tăng xác suất kế hoạch âm thầm + đối thủ ngầm. Light side: kiên nhẫn chờ. Shadow side: hoài nghi, đề phòng quá.",
  },

  "Thanh Long": {
    essence: "Trường rồng xanh — sinh khí mới.",
    tendencies: "Tăng xác suất khởi đầu hứa hẹn. Light side: năng lượng tươi. Shadow side: mạnh đầu, yếu cuối.",
  },

  "Tấu Thư": {
    essence: "Trường văn thư — giấy tờ + giao tiếp chính thức.",
    tendencies: "Tăng xác suất thư từ, thông báo, tin tức. Light side: kết nối hành chính suôn. Shadow side: rườm rà, vướng giấy tờ.",
  },

  "Phi Liêm": {
    essence: "Trường truyền tin nhanh — gió đưa tin xa.",
    tendencies: "Tăng xác suất tin lan tỏa nhanh (đúng hoặc sai). Light side: tiếng vang. Shadow side: tin đồn không kiểm chứng.",
  },

  "Lưu Hà": {
    essence: "Trường dòng chảy ngầm — chảy qua mà không hiện rõ.",
    tendencies: "Tăng xác suất ảnh hưởng từ xa, không nhìn thấy nguồn. Light side: được trợ ngầm. Shadow side: bị tác động mà không biết.",
  },

  "Giải Thần": {
    essence: "Trường hóa giải — gỡ rối từ bên trên.",
    tendencies: "Tăng xác suất tình huống xấu được hóa nhẹ. Light side: nguy chuyển thành an. Shadow side: dựa vào 'sẽ qua' không học bài.",
  },

  "Đài Phụ": {
    essence: "Trường danh hiệu — bằng cấp, chức vị chính thức.",
    tendencies: "Tăng xác suất đạt được danh phận. Light side: được công nhận. Shadow side: gắn giá trị bản thân vào title.",
  },

  "Phong Cáo": {
    essence: "Trường sắc phong — danh chính ngôn thuận.",
    tendencies: "Tăng xác suất được trao quyền chính thức. Light side: vai trò rõ. Shadow side: cứng nhắc trong khuôn.",
  },

  "Thiên Quan": {
    essence: "Trường quan trên — quyền uy cao.",
    tendencies: "Tăng xác suất gặp người có quyền giúp. Light side: quan hệ cấp cao. Shadow side: phụ thuộc cấp trên.",
  },

  "Thiên Phúc": {
    essence: "Trường phước thần — ân điển từ cao.",
    tendencies: "Tăng xác suất được che chở tinh thần. Light side: an tâm sâu. Shadow side: ỷ lại 'phước có sẵn'.",
  },

  "Thiên Trù": {
    essence: "Trường bếp trời — nguồn nuôi dưỡng vật chất + tinh thần.",
    tendencies: "Tăng xác suất không thiếu căn bản. Light side: được nuôi đủ. Shadow side: ăn no quên đói.",
  },

  "Thiên Hỷ ": { // alias - không dùng nhưng phòng case
    essence: "(xem Thiên Hỷ)",
    tendencies: "(xem Thiên Hỷ)",
  },

  "Thiên Thương": {
    essence: "Trường tổn thương — vết xước âm thầm.",
    tendencies: "Tăng xác suất cảm xúc bị chạm. Light side: nhạy cảm tinh tế. Shadow side: dễ tổn thương dài.",
  },

  "Thiên Sứ": {
    essence: "Trường sứ giả của tổn — tin xấu đến.",
    tendencies: "Tăng xác suất nghe tin không vui. Light side: chuẩn bị tâm. Shadow side: mang nỗi buồn của người khác.",
  },

  "Hoa Cái ": { // alias
    essence: "(xem Hoa Cái)",
    tendencies: "(xem Hoa Cái)",
  },

  "Triệt Lộ": {
    essence: "Trường phanh đột ngột — cắt dòng năng lượng.",
    tendencies: "Tăng xác suất chuyện đang đi bị 'ngắt' tạm. Light side: cơ hội rẽ hướng, lùi quan sát. Shadow side: chậm phát, đứt mạch.",
    brightnessNote: "Theo phái Việt, 2 cung Triệt được coi là pair — xem badge 'Triệt ↔ X' trên cell.",
  },

  "Không Vong": {
    essence: "Trường rỗng-không — chi không ăn khớp với can.",
    tendencies: "iztro chia thành 2 sao kế Triệt Lộ — đây là cung thứ 2 của Triệt theo phái Trung. Theo phái Việt = 'Triệt' chung.",
  },

  "Tuần Không": {
    essence: "Trường không-tuần — chi không nằm trong Hoa Giáp tuần.",
    tendencies: "Tăng xác suất giai đoạn 'lửng' — chưa có gì rõ. Light side: thời gian chiêm nghiệm. Shadow side: phát triển bị chậm.",
    brightnessNote: "Theo phái Việt: Tuần ngăn 2 cung kề (1 cung iztro đặt + 1 cung kề được suy luận).",
  },

  "Thiên Vu": {
    essence: "Trường thầy thuốc — chữa lành.",
    tendencies: "Tăng xác suất tự chữa được thân-tâm. Light side: bản năng healing. Shadow side: mang gánh chữa cho người.",
  },

  "Thiên Nguyệt": {
    essence: "Trường mặt trăng nhỏ — bóng ảnh hưởng nữ tính + ngầm.",
    tendencies: "Tăng cảm thức nội tâm. Light side: nhạy cảm. Shadow side: ảnh hưởng âm tính dai.",
  },

  "Niên Giải": {
    essence: "Trường giải nạn theo năm — hóa giải tạm.",
    tendencies: "Tăng xác suất qua được hạn từng năm. Light side: phước nhỏ tích. Shadow side: hóa tạm, không gốc.",
  },

  "Âm Sát": {
    essence: "Trường âm khí — sát khí ngầm.",
    tendencies: "Tăng xác suất cảm thức không an. Light side: cảnh giác hữu ích. Shadow side: hoài nghi quá mức.",
  },

  // ============================================================
  // Vòng Thái Tuế (suiqian12) — bổ sung
  // ============================================================

  "Quán Tác": {
    essence: "Trường ràng buộc — vòng dây trói tinh tế.",
    tendencies: "Tăng xác suất cảm thấy bị 'cột' — kỳ vọng, hợp đồng, vai trò không tự chọn. Light side: học giữ cam kết. Shadow side: tự trói mình bằng những lý do không còn hợp.",
  },
  "Bệnh Phù": {
    essence: "Trường suy yếu nhẹ — bùa của bệnh nhỏ.",
    tendencies: "Tăng xác suất mệt mỏi nhẹ, suy giảm khí lực không nguy hiểm. Light side: dấu hiệu cần nghỉ. Shadow side: kéo dài, ăn mòn dần năng lượng.",
  },
  "Tuế Kiện": {
    essence: "Trường thiết lập năm — cấu trúc trục thời gian.",
    tendencies: "Đánh dấu giai đoạn 'đứng được' — vai trò, danh phận trong năm. Light side: định vị rõ. Shadow side: bị danh phận trói.",
  },
  "Hối Khí": {
    essence: "Trường u ám — khí âm không thông.",
    tendencies: "Tăng xác suất cảm thức ngột, tâm trạng trầm không lý do. Light side: lắng nghe nội tâm cần gì. Shadow side: trầm dai, khó kéo lên.",
  },

  // ============================================================
  // Vòng Tướng Tiền (jiangqian12) — bổ sung
  // ============================================================

  "Tuế Dịch": {
    essence: "Trường di chuyển theo năm — trạm dịch của Thái Tuế.",
    tendencies: "Tăng xác suất chuyển dời (vật lý hoặc vai trò). Light side: cơ hội đổi mới. Shadow side: bất ổn liên tục, không bám rễ.",
  },
  "Tức Thần": {
    essence: "Trường nghỉ ngơi — thần khí dừng, không tiến.",
    tendencies: "Cung này pha 'nghỉ' — không phải bệnh, là tạm dừng. Light side: thời gian ngắn nghỉ-có-chủ-ý. Shadow side: trì trệ kéo dài.",
  },
  "Kiếp Sát": {
    essence: "Trường cướp đoạt — mất đột ngột không báo.",
    tendencies: "Tăng xác suất mất đi (vật chất, người, niềm tin). Light side: dạy không bám chấp. Shadow side: tổn thương nặng nếu không phòng bị.",
  },
  "Tai Sát": {
    essence: "Trường tai họa — chuyện đến từ ngoài.",
    tendencies: "Tăng xác suất sự kiện không kiểm soát được. Light side: rèn khả năng phục hồi. Shadow side: lo âu phòng bị quá mức.",
  },
  "Thiên Sát": {
    essence: "Trường sát-thiên — khắc nghiệt từ trên.",
    tendencies: "Tăng xác suất gặp tình huống cứng, không thương lượng. Light side: rèn cứng cỏi. Shadow side: cảm thức 'đời không công bằng'.",
  },
  "Chỉ Bối": {
    essence: "Trường lưng-chỉ — bị nói sau lưng.",
    tendencies: "Tăng xác suất là chủ đề bàn tán không có mặt. Light side: học không quan tâm dư luận. Shadow side: tổn thương danh dự, mất ngủ.",
  },
  "Nguyệt Sát": {
    essence: "Trường sát-nguyệt — ảnh trăng không lành.",
    tendencies: "Tăng xác suất biến động cảm xúc theo tháng. Light side: nhận biết chu kỳ. Shadow side: cảm xúc nặng định kỳ.",
  },
  "Vong Thần": {
    essence: "Trường thần-vong — phách lìa, mất tập trung.",
    tendencies: "Tăng xác suất 'không còn ở đó', đãng trí, mất hồn. Light side: cánh cửa để chiêm nghiệm sâu. Shadow side: tan rã chú ý, làm rớt việc.",
  },
  "Tướng Tinh": {
    essence: "Trường ngôi-tướng — vai chỉ huy.",
    tendencies: "Tăng xác suất đứng đầu một nhóm hoặc đề tài. Light side: lãnh đạo có khí. Shadow side: áp đặt, độc tài tinh thần.",
  },
  "Phan Án": {
    essence: "Trường leo-yên — vươn lên vị trí.",
    tendencies: "Tăng xác suất thăng tiến. Light side: bậc thang lên rõ. Shadow side: bám danh, mất bản chất khi lên cao.",
  },

  // ============================================================
  // Vòng Bác Sĩ (boshi12) — bổ sung
  // ============================================================

  "Quan Phủ": {
    essence: "Trường công đường — pháp luật, kiện tụng.",
    tendencies: "Tăng xác suất liên quan giấy tờ pháp lý, kỷ luật chính thức. Light side: được công nhận chính danh. Shadow side: kiện cáo, vướng pháp lý.",
  },

  // Vòng Trường Sinh (12 stages)
  "Trường Sinh": { essence: "Khởi đầu — sinh khí non.", tendencies: "Cung mang giai đoạn 'mới chào đời' — nguyên sơ, đầy tiềm năng nhưng chưa định hình." },
  "Mộc Dục": { essence: "Tắm gội — thanh lọc đầu đời.", tendencies: "Cung có pha 'rửa sạch' — dễ bị cám dỗ + cũng dễ thay đổi tích cực." },
  "Quan Đới": { essence: "Đeo mũ áo — bước vào vai trò.", tendencies: "Cung mang pha 'trưởng thành xã hội' — sẵn sàng nhận trách nhiệm." },
  "Lâm Quan": { essence: "Lên ngôi — đỉnh phát triển.", tendencies: "Cung mang pha 'giữa đỉnh sự nghiệp' — năng động cao." },
  "Đế Vượng": { essence: "Đỉnh vương — cực thịnh.", tendencies: "Cung mang pha mạnh nhất — lực dồi dào, cần biết tiết chế." },
  "Suy": { essence: "Suy giảm — qua đỉnh.", tendencies: "Cung pha xuống — học buông bớt." },
  "Bệnh": { essence: "Bệnh tật — cấu trúc yếu.", tendencies: "Cung pha có yếu điểm cần chú ý." },
  "Tử": { essence: "Chết — kết thúc chu kỳ.", tendencies: "Cung pha 'kết thúc' — không phải hung, mà là đóng để mở mới." },
  "Mộ": { essence: "Mộ phần — cất giữ.", tendencies: "Cung pha 'tích trữ ngầm' — chứa kho." },
  "Tuyệt": { essence: "Tuyệt tự — đứt mạch.", tendencies: "Cung pha 'sạch trơn' — tabula rasa." },
  "Thai": { essence: "Thai nghén — ấp ủ.", tendencies: "Cung pha 'ươm mầm' — chứa tiềm năng chưa hiện." },
  "Dưỡng": { essence: "Nuôi dưỡng — chăm sóc trước sinh.", tendencies: "Cung pha 'chăm chút' — chuẩn bị cho ra đời." },
};

const ALIASES: Record<string, string> = {
  "Triệt": "Triệt Lộ",
  "Tuần": "Tuần Không",
  "Bác Sỹ": "Bác Sĩ",
  "Lực Sỹ": "Lực Sĩ",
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
