/**
 * Mô tả 12 cung theo frame KARMIC CURRICULUM.
 *
 * Mỗi cung = một LĨNH VỰC HỌC mà linh hồn đang trải nghiệm bài học.
 * `dimensions` = các ngữ nghĩa khác nhau cùng cung phủ — đa nghĩa, không chỉ 1.
 */

export interface PalaceDimension {
  name: string;
  note: string;
}

export interface PalaceMeaning {
  essence: string;        // Lĩnh vực học là gì
  domain: string;         // Bài học đời thường (Layer truyền thống)
  psychological: string;  // Bài học tâm lý (vô thức, shadow, chữa lành)
  spiritual: string;      // Bài học linh hồn (karmic curriculum)
  dimensions: PalaceDimension[]; // Các ngữ nghĩa khác cung này phủ
}

const PALACE_MEANINGS: Record<string, PalaceMeaning> = {
  "Mệnh": {
    essence: "Lớp học chính của linh hồn — 'tôi là ai trong đời này'.",
    domain: "Bài học về căn tính: tính cách cốt lõi, khí chất, cách bạn xuất hiện trên đời. Khi học được = sống đúng bản chất; khi chưa học = vận hành theo vai diễn người khác mong đợi.",
    psychological: "Khoảng cách giữa cái tôi tự nhận thức và bản thể thật là vùng cần chữa lành. Tổn thương nguyên thủy ('nguyên ngã') ẩn ở đây, chờ được nhìn thấy và tích hợp.",
    spiritual: "Bài học karmic cốt lõi mà linh hồn đến học trong kiếp này. Cấu trúc Mệnh = bản thiết kế bài học chung. Khi hoàn thành, linh hồn được tự do hơn ở chiều bản thể.",
    dimensions: [
      { name: "Tính cách + bản chất cốt lõi", note: "khí chất, xu hướng phản ứng tự nhiên, 'chất riêng' người ta nhận ra ở bạn" },
      { name: "Diện mạo + thần thái", note: "tướng mặt, dáng đi, năng lượng phát ra khi vào phòng" },
      { name: "Cuộc đời tổng quan", note: "chemistry chung của đường đời — vận khí lớn, đại cục" },
      { name: "Tài năng bẩm sinh", note: "thiên hướng, năng khiếu, lĩnh vực dễ in flow" },
      { name: "'Tôi là ai' trong mắt mình", note: "tự nhận thức + lá chắn nhận diện cái tôi" },
    ],
  },
  "Phụ Mẫu": {
    essence: "Lớp học về quyền uy + dòng nghiệp truyền — 'tôi học từ ai'.",
    domain: "Bài học qua quan hệ với cha mẹ, mentor, cấp trên. Cách bạn nhận hỗ trợ + đối ứng với quyền lực. Khi học được = tiếp nhận khôn ngoan; khi chưa học = phản kháng hoặc phục tùng mù.",
    psychological: "Khuôn mẫu nội tâm về 'người có quyền' được hằn từ cha mẹ. Mọi quan hệ với cấp trên sau này đều mang dấu vết. Vùng chữa lành: nhìn thấy projection, ngừng lặp lại tổn thương cha mẹ qua người khác.",
    spiritual: "Cổng nhập của nghiệp quả thế hệ. Linh hồn chọn cha mẹ này để học bài cụ thể. Bài học karmic: cắt vòng lặp hay tiếp nối có ý thức? Đối với cung Tật Ách → trục dòng chảy nhân quả từ trên xuống.",
    dimensions: [
      { name: "Cha mẹ ruột", note: "quan hệ huyết thống, ảnh hưởng nuôi dưỡng + dấu vết tổn thương sớm" },
      { name: "Cấp trên / sếp", note: "người có quyền trên mình trong công việc — phản chiếu pattern cha mẹ" },
      { name: "Mentor / thầy / người dạy bảo", note: "người truyền kiến thức + giá trị, khai sáng" },
      { name: "Bằng cấp / học vị / công nhận chính thức", note: "tài liệu xác nhận quyền uy bên ngoài" },
      { name: "Tổ chức / nhà nước / cơ quan thẩm quyền", note: "cơ chế quyền lực hệ thống — luật, chính sách, giấy tờ" },
      { name: "Quan niệm về 'uy quyền'", note: "niềm tin nội tại về ai được phép, được nghe, được trao quyền" },
    ],
  },
  "Phúc Đức": {
    essence: "Lớp học về phước nền + an lạc nội tâm — 'tôi an với gì'.",
    domain: "Bài học về phước báu, gia tộc, nguồn an tinh thần. Khi học được = đủ-bên-trong không phụ thuộc ngoại cảnh; khi chưa học = tìm kiếm vô tận để lấp khoảng trống nội tâm.",
    psychological: "Cảm giác 'đủ' bên trong là chỉ báo lành tâm lý. Khi thiếu, mọi ngoại cảnh không lấp được. Vùng chữa lành: thấy được 'lỗ trống' đến từ đâu (thường tổn thương sớm) và nuôi dưỡng từ bên trong.",
    spiritual: "Tài khoản phước/đức tích lũy qua nhiều kiếp. Bài học karmic: tin vào sự đủ, không tích góp tham, biết cho đi đúng tần số. Phúc Đức tự nó là một bài thi về abundance mindset linh hồn.",
    dimensions: [
      { name: "Phước báu tổ tiên", note: "tài sản tâm linh truyền từ ông bà — nền vận đầu kiếp" },
      { name: "Tâm linh + đạo + tín ngưỡng cá nhân", note: "kết nối với cõi vô hình, thực hành tâm linh, niềm tin sâu" },
      { name: "An lạc nội tâm + cảm giác đủ", note: "khả năng yên tĩnh không cần kích thích bên ngoài" },
      { name: "Tuổi thọ + sinh khí", note: "trữ lượng năng lượng sống cả đời" },
      { name: "Hoạt động bồi đắp phước", note: "làm thiện, hồi hướng, đóng góp không vụ lợi" },
      { name: "Quan hệ với cội nguồn / gia tộc", note: "kết nối tâm linh với dòng họ, tổ tiên" },
    ],
  },
  "Điền Trạch": {
    essence: "Lớp học về kiến tạo không gian — 'tôi tạo ra lãnh địa nào'.",
    domain: "Bài học về nhà cửa, đất đai, không gian sống vật lý. Cách bạn xây + giữ 'lãnh địa'. Khi học được = không gian phản chiếu nội tâm thanh; khi chưa học = sống tạm bợ hoặc bám chấp tài sản.",
    psychological: "Không gian vật lý = bản đồ tâm trí vật chất hóa. Nhà bừa bộn → tâm bừa bộn (thường). Vùng chữa lành: dọn không gian = dọn tâm. Cũng có thể là bài học về 'không có nhà thuộc về mình' → tổn thương gốc rễ.",
    spiritual: "Vương quốc bạn kiến tạo trên Màn hình 3D. Di sản ở đây không phải gạch — là 'tần số không gian' bạn duy trì. Bài học karmic: linh hồn để lại tần số gì cho thế hệ sau qua nơi chốn?",
    dimensions: [
      { name: "Nhà cửa", note: "nơi ở chính — mua, thuê, sở hữu hay không" },
      { name: "Đất đai / tài sản cố định", note: "bất động sản, đất, các tài sản không di động" },
      { name: "Không gian sống vật lý", note: "cách sắp xếp, decor, độ sạch + tần số nơi mình ở" },
      { name: "'Kho' tài sản tích lũy", note: "tiết kiệm dài hạn, tài sản truyền đời — khác Tài Bạch (dòng chảy)" },
      { name: "Gia đạo bên trong nhà", note: "không khí gia đình, các thành viên cùng sống" },
      { name: "Văn phòng / nơi làm việc", note: "không gian vận hành sự nghiệp hằng ngày" },
    ],
  },
  "Quan Lộc": {
    essence: "Lớp học về vai trò công cộng — 'tôi đứng vai gì'.",
    domain: "Bài học qua sự nghiệp, chức vụ, vai trò xã hội. Cách đóng góp + nhận công nhận. Khi học được = vai phù hợp + in flow; khi chưa học = mệt mỏi đóng vai sai, ganh tị thành tựu người.",
    psychological: "Sân khấu nơi cái tôi phóng chiếu. Ai gắn giá trị bản thân vào title sẽ khủng hoảng khi mất title. Vùng chữa lành: phân biệt 'tôi là gì' với 'tôi làm gì'.",
    spiritual: "Cách Tín hiệu phóng chiếu hành động lên Màn hình tập thể. Sứ mệnh đời này — không phải 'phải làm gì', mà 'đứng vai gì để bài học đời này được trọn'. Karmic role.",
    dimensions: [
      { name: "Sự nghiệp / nghề nghiệp chính", note: "lĩnh vực hành động chính thức kiếm sống + đóng góp" },
      { name: "Vị trí / chức vụ / cấp bậc", note: "tầng nấc trong tổ chức, quyền hạn được giao" },
      { name: "Học vấn + đường học chính quy", note: "trường lớp, bằng cấp gắn với nghề" },
      { name: "Vai trò xã hội + thanh danh", note: "danh tiếng, được biết đến vì việc gì" },
      { name: "Cách đóng góp + được công nhận", note: "kênh khả năng được sử dụng + ghi nhận công khai" },
      { name: "Đường thi cử / thăng tiến", note: "các cột mốc thử thách + bước nhảy chức vụ" },
    ],
  },
  "Nô Bộc": {
    essence: "Lớp học về mạng lưới vận hành (dụng-lợi) — 'tôi đi cùng ai để vận hành đời'.",
    domain: "Bài học qua bạn bè, đồng nghiệp, đối tác, cấp trên/dưới — mạng lưới ngoài huyết thống mang tính dụng-lợi. Đặc tính cốt lõi: **expand-but-volatile** — mở rộng nhanh, lên cơ hội nhanh, nhưng biến động cao + rủi ro phản bội/chiếm đoạt thành quả. Khi học được = cộng đồng nuôi dưỡng đôi bên, dùng người được, quý nhân nâng đỡ; khi chưa học = bị thao túng, hợp tác sai người, cấp trên chiếm công, hoặc cô lập tự chọn. Trong khung 5 trục, đây là cung 'tạo lực' kết hợp với Huynh Đệ — quyết định tài đến nhanh/chậm, dễ/khó, bền/đứt.",
    psychological: "5 người gần nhất = phiên bản trung bình của bạn. Vòng tròn này định hình bạn nhiều hơn bạn tưởng. Vùng chữa lành: chọn đồng đẳng có ý thức, ngừng lặp lại pattern bị bỏ rơi/bỏ rơi. Phân biệt được 'tình' (Huynh Đệ) vs 'dụng' (Nô Bộc) là kỹ năng tâm lý quan trọng — cả nể trong vùng dụng dễ dẫn đến mất ranh giới + thua thiệt.",
    spiritual: "Vòng ngoài của Soul Group — linh hồn đi cùng giai đoạn này, có hợp đồng (contract) cụ thể cho kiếp này. Khác Huynh Đệ (vòng trong, contract đã ký từ kiếp trước), Nô Bộc là vòng các linh hồn xuất hiện đúng lúc để dạy/mài/hoàn tất bài cụ thể. Karmic lesson: trao + nhận tần số nào với những linh hồn này?",
    dimensions: [
      { name: "Bạn bè (network rộng)", note: "người quen, bạn xã giao, cộng đồng tham gia" },
      { name: "Đồng nghiệp / cộng sự cùng cấp", note: "team work, người cùng làm dự án" },
      { name: "Người dưới / cấp dưới / nhân viên", note: "người mình quản lý, nhờ vả, dẫn dắt" },
      { name: "Cấp trên / đối tác có quyền chi phối (góc vận hành)", note: "sếp như đối tác công việc — có thể nâng đỡ, có thể chiếm công. Khác Phụ Mẫu (sếp như hình mẫu cha-mẹ); ở đây sếp là người mình phải đối ứng, không phải người cho dưỡng" },
      { name: "Quý nhân / người nâng đỡ ngoài xã hội", note: "người không huyết thống xuất hiện đúng lúc, mở cánh cửa, kết nối — kênh 'ra ngoài mà nên' khi Huynh yếu mà Nô đẹp" },
      { name: "Khách hàng / đối tượng phục vụ", note: "người mình trao giá trị + nhận lại đối ứng" },
      { name: "Cộng đồng + nhóm xã hội", note: "hội nhóm, club, mạng lưới mình thuộc về" },
      { name: "Người giúp việc / hỗ trợ hậu trường", note: "người vận hành nền tảng để mình làm việc khác" },
    ],
  },
  "Thiên Di": {
    essence: "Lớp học về sự dịch chuyển — 'tôi vận hành thế nào ngoài vùng quen'.",
    domain: "Bài học qua di chuyển, du lịch, di cư, làm việc xa. Cách thế giới ngoài đón nhận. Khi học được = mở rộng khả năng; khi chưa học = chạy trốn hoặc khép cứng.",
    psychological: "Phiên bản của bạn khi không ai biết tên — thường thật hơn ở nhà. Đi xa lột bỏ vai cũ. Vùng chữa lành: đối diện cái 'tôi' xuất hiện khi không có khán giả quen.",
    spiritual: "Tín hiệu di chuyển qua các bối cảnh khác nhau, bóng đổ xuống mỗi nơi một dạng. Karmic lesson: nhận ra điểm bất biến đằng sau tất cả các bối cảnh = thức tỉnh.",
    dimensions: [
      { name: "Di chuyển / du lịch / công tác xa", note: "ngắn hạn rời vùng quen — khả năng linh hoạt" },
      { name: "Di cư / sống xa quê / nước ngoài", note: "dài hạn — sống và làm việc ở môi trường khác" },
      { name: "Người ngoài (không thân quen)", note: "cách xử với người lạ, khách qua đường, môi trường công cộng" },
      { name: "Môi trường ngoài nhà / xã hội rộng", note: "ấn tượng + cảm nhận của xã hội về bạn" },
      { name: "Cách thế giới đối xử với mình", note: "vận khí ngoại lai — may rủi gặp người, gặp việc" },
      { name: "Vận hậu vận / cuối đời", note: "(theo phái cổ) — giai đoạn xa nguyên gốc, trở về cội" },
    ],
  },
  "Tật Ách": {
    essence: "Lớp học về 'lưu vực dưới' — vô thức + cơ thể + shadow.",
    domain: "Bài học qua sức khỏe, tai nạn, phản ứng cơ thể với áp lực + môi trường. Khi học được = cơ thể là người cố vấn thông minh; khi chưa học = bệnh tật là tiếng kêu của bài học chưa được nghe.",
    psychological: "Thế giới vô thức + bóng tối tâm lý + cơ chế phòng vệ. 'Vị quan tòa nội tâm', dồn nén, khuôn mẫu phản ứng tự động. Vùng cần chữa lành nhất — nơi tổn thương đang chờ được nhìn thấy.",
    spiritual: "Khẩu độ (aperture) mà linh hồn quan sát Màn hình 3D. Karmic lesson: ngừng vùng vẫy → lùi về tĩnh → thấy chính tâm trí mình. Cung này là 'cửa thiền' nội tại.",
    dimensions: [
      { name: "Sức khỏe thân thể", note: "bệnh tật, các bộ phận yếu, tai nạn thân thể" },
      { name: "Tâm lý + cảm xúc + vô thức", note: "shadow self, cơ chế phòng vệ, niềm tin sâu mặc định" },
      { name: "Tổn thương quá khứ chưa lành", note: "vết thương sớm vẫn đang ảnh hưởng phản ứng hiện tại" },
      { name: "Phản ứng cơ thể với áp lực", note: "cách stress thể hiện ra: đau đầu, mất ngủ, tiêu hóa..." },
      { name: "'Vận đen' / khúc mắc khó nói", note: "các trở ngại không giải thích logic được" },
      { name: "Pattern nghiệp truyền qua thân", note: "bệnh di truyền, năng lượng tổ tiên qua DNA" },
    ],
  },
  "Tài Bạch": {
    essence: "Lớp học về dòng tài — 'tôi quan hệ thế nào với vật chất'.",
    domain: "Bài học về tiền bạc, thu nhập, tài sản, cách tiêu xài. Khả năng tạo + giữ + dùng tiền. Khi học được = tiền là công cụ; khi chưa học = tiền là thước đo giá trị bản thân hoặc nguồn lo lắng.",
    psychological: "Tiền là gương đo niềm tin sâu nhất về bản thân. Pattern khan hiếm vs pattern dư đủ phát sinh từ tổn thương sớm. Vùng chữa lành: thấy money story đang chạy mặc định.",
    spiritual: "Kết tinh tạm thời của dòng phước. Karmic lesson: tập trung vào dòng (đóng góp + biết ơn) → kết tinh tự đến. Tập trung vào kết tinh → tắc dòng. Tiền là feedback loop.",
    dimensions: [
      { name: "Dòng tiền + thu chi", note: "tiền vào - tiền ra, lưu chuyển hằng ngày — khác Điền Trạch (kho)" },
      { name: "Tài sản di động", note: "tiền mặt, đầu tư, các kênh lưu trữ giá trị có tính lưu thông" },
      { name: "Cách kiếm tiền + nghề tạo thu nhập", note: "kênh chính tiền vào — gắn với Quan Lộc nhưng góc độ tài chính" },
      { name: "Money mindset + niềm tin về tiền", note: "story nội tâm về 'mình xứng đáng có / không có'" },
      { name: "Cách tiêu xài + quản lý", note: "thói quen chi tiêu, đầu tư hay tiết kiệm, tỉnh thức về tiền" },
      { name: "Tiền là gì với bạn", note: "công cụ? mục tiêu? thước đo? nguồn lo? — cốt lõi của bài học" },
    ],
  },
  "Tử Tức": {
    essence: "Lớp học về kế thừa — 'tôi nuôi dưỡng ai/cái gì'.",
    domain: "Bài học qua con cái sinh học + dự án, ý tưởng, học trò — bất cứ thứ gì 'sinh ra từ bạn'. Khi học được = nuôi dưỡng có biên giới lành; khi chưa học = lặp lại pattern cha mẹ hoặc kiểm soát quá tay.",
    psychological: "Cách bạn nuôi dưỡng người/việc dưới mình phản ánh cách bạn được nuôi (hoặc không) thuở nhỏ. Vùng chữa lành: tha thứ cha mẹ qua việc nuôi con mình khác đi có ý thức.",
    spiritual: "Dấu vết bạn để lại sau khi đi. Karmic lesson: linh hồn truyền tần số gì cho thế hệ kế tiếp? Sự tiếp nối tinh thần — không nhất thiết qua DNA.",
    dimensions: [
      { name: "Con cái sinh học", note: "DNA, đứa con ruột — quan hệ + cách nuôi dạy" },
      { name: "Học trò / mentee / người mình dạy", note: "truyền kiến thức + giá trị xuống thế hệ trẻ hơn" },
      { name: "Sản phẩm / dự án 'sinh ra từ mình'", note: "công ty, app, cuốn sách, tác phẩm — đứa con tinh thần" },
      { name: "Sáng tạo + sinh lực", note: "khả năng tạo ra cái mới, cảm hứng sáng tác" },
      { name: "Tình dục + năng lượng tạo sinh", note: "libido, sức sống, kết nối thân mật ở chiều thân thể" },
      { name: "Đệ tử / 'con thiêng liêng'", note: "người mình nuôi dưỡng tinh thần — không huyết thống" },
    ],
  },
  "Phu Thê": {
    essence: "Lớp học về thân mật — 'tôi cộng hưởng thế nào với một tần số khác'.",
    domain: "Bài học qua vợ/chồng, người yêu, đối tác có cam kết sâu. Khi học được = liên kết bình đẳng; khi chưa học = phụ thuộc, thao túng hoặc tránh né thân mật.",
    psychological: "Quan hệ thân mật = gương 1:1 sắc nhất. Người bạn yêu = mặt khuất của bạn được người khác đóng vai. Vùng chữa lành: ngừng phóng chiếu, thấy partner như chính họ.",
    spiritual: "Soulmate / karmic partner / twinflame — cùng tần số đến để mài giũa lẫn nhau. Karmic lesson: không phải 'người làm bạn hoàn chỉnh' mà 'người giúp bạn nhận ra đã hoàn chỉnh'.",
    dimensions: [
      { name: "Vợ / chồng (hôn nhân chính thức)", note: "cam kết dài hạn có giấy — dấu vết karmic mạnh nhất" },
      { name: "Người yêu / partner thân mật", note: "quan hệ tình cảm có tham gia thân + tâm sâu" },
      { name: "Đối tác kinh doanh có cam kết sâu", note: "co-founder, joint venture — partnership tương đương hôn nhân về độ dấn" },
      { name: "Tần số 'the other' bạn hấp dẫn", note: "kiểu người bạn thu hút lặp lại — pattern thân mật" },
      { name: "Tình trường — cách yêu + bị yêu", note: "phong cách tình cảm, cách bày tỏ + nhận tình yêu" },
      { name: "Hôn nhân lần thứ 2/3 (nếu có)", note: "qua mỗi partner, bài học khác nhau hiện ra" },
    ],
  },
  "Huynh Đệ": {
    essence: "Lớp học về đồng đẳng gốc (tình-nghĩa-cùng tầng) — 'tôi quan hệ thế nào với người ngang hàng từ gốc'.",
    domain: "Bài học qua anh chị em ruột + bạn cốt cán cùng tầng. Đặc tính cốt lõi: **stable-but-limited** — vững, ổn định, ít cô độc, là chỗ dựa cảm xúc nguyên thủy; nhưng giới hạn (không tự mở rộng được — cần Nô Bộc bù vào để có lực vận hành xã hội). Khi học được = bạn ngang hàng nuôi dưỡng đôi bên, có gốc cảm xúc vững; khi chưa học = cạnh tranh ngầm trong nhà, bị bỏ rơi cảm xúc, hoặc nội tâm thiếu chỗ dựa kín. Trong khung 5 trục, kết hợp với Nô Bộc tạo thành 'lực hỗ trợ con người' — Huynh là 'tình', Nô là 'lực'.",
    psychological: "Khuôn mẫu đầu đời về quan hệ đồng đẳng. Anh em là cạnh tranh → mọi quan hệ ngang hàng sau dễ thành so bì. Là hỗ trợ → dễ xây cộng đồng nuôi dưỡng. Khi Huynh yếu, vùng 'chỗ dựa nội tâm' thiếu — biểu hiện qua việc khó có bạn thân thật sự, hoặc cảm thấy cô đơn ngay cả khi mạng lưới rộng. Vùng chữa lành: nhìn lại pattern thuở nhỏ; phân biệt 'tình' với 'dụng' để không kỳ vọng tình nghĩa từ vùng vận hành.",
    spiritual: "Vòng cốt lõi của Soul Group — linh hồn đi cùng nhiều kiếp, contract đã ký từ trước. Khác Nô Bộc (vòng ngoài, contract cho kiếp này), đây là 'gia đình linh hồn' xuyên kiếp. Karmic lesson: gặp lại lần này để mài giũa hay để hoàn tất hợp đồng cũ?",
    dimensions: [
      { name: "Anh chị em ruột", note: "huyết thống ngang hàng — khuôn mẫu cộng tác/cạnh tranh đầu đời" },
      { name: "Bạn cốt cán / bạn thân từ nhỏ", note: "vòng tròn thân thiết được chọn — không huyết thống nhưng cùng tầng tình nghĩa" },
      { name: "Chỗ dựa cảm xúc nguyên thủy", note: "emotional anchor — người mình gọi đầu tiên khi khủng hoảng. Khi yếu, nội tâm thiếu chỗ dựa kín dù mạng lưới có thể rộng" },
      { name: "Đồng đẳng / cộng sự ngang hàng", note: "đồng nghiệp cùng cấp, không quyền trên/dưới" },
      { name: "Đối thủ cạnh tranh", note: "người đua tài cùng sân — phản chiếu pattern anh em" },
      { name: "Co-founder / partner ngang vai", note: "dự án khởi nghiệp cùng góp công ngang nhau" },
      { name: "Pattern quan hệ ngang hàng", note: "cách mặc định khi đứng cạnh người không trên/không dưới" },
    ],
  },
};

export function meaningOf(palaceName: string): PalaceMeaning | null {
  return PALACE_MEANINGS[palaceName] ?? null;
}

export function dimensionsOf(palaceName: string): PalaceDimension[] {
  return PALACE_MEANINGS[palaceName]?.dimensions ?? [];
}
