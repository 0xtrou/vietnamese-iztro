export interface PalaceDimension {
  name: string;
  note: string;
  /** true = phần mở rộng theo cách đọc hiện đại, KHÔNG có trong nghĩa gốc của Tân Biên (Thái Thứ Lang). */
  modern?: boolean;
}

export interface PalaceMeaning {
  /** Nghĩa gốc của cung theo Tân Biên (phần 2, mục "Xem cung ... để biết rõ ..."). Các chiều đánh dấu `modern` là phần mở rộng hiện đại. */
  origin: string;
  essence: string;
  domain: string;
  psychological: string;
  spiritual: string;
  dimensions: PalaceDimension[];
}

const PALACE_MEANINGS: Record<string, PalaceMeaning> = {
  "Mệnh": {
    origin: "Tân Biên đọc Mệnh (cùng Thân) như cung tổng quát của cả lá số: Mệnh được xem trước, mọi cung khác đối chiếu về Mệnh.",
    essence: "Lớp học chính của bản mệnh — 'tôi là ai trong đời này'.",
    domain: "Bài học về căn tính: tính cách cốt lõi, khí chất, cách bạn xuất hiện trên đời. Khi học được = sống đúng bản chất; khi chưa học = vận hành theo vai diễn người khác mong đợi.",
    psychological: "Khoảng cách giữa cái tôi tự nhận thức và bản thể thật là vùng cần nhìn lại. Tổn thương nguyên thủy ('nguyên ngã') ẩn ở đây, chờ được nhận diện và tích hợp.",
    spiritual: "Bài học nghiệp duyên cốt lõi của cung Mệnh: nhận ra đâu là phần bản chất, đâu là vai diễn do hoàn cảnh tạo nên. Khi học được, người đọc có thêm tự do để sống đúng trục của mình.",
    dimensions: [
      { name: "Tính cách + bản chất cốt lõi", note: "khí chất, xu hướng phản ứng tự nhiên, 'chất riêng' người ta nhận ra ở bạn" },
      { name: "Diện mạo + thần thái", note: "tướng mặt, dáng đi, khí toát ra khi bước vào một không gian" },
      { name: "Cuộc đời tổng quan", note: "tổng khí chung của đường đời — vận khí lớn, đại cục" },
      { name: "Tài năng bẩm sinh", note: "thiên hướng, năng khiếu, lĩnh vực dễ nhập dòng làm việc" },
      { name: "'Tôi là ai' trong mắt mình", note: "tự nhận thức + lớp bảo vệ của cái tôi" },
    ],
  },
  "Phụ Mẫu": {
    origin: "Tân Biên: xem cung Phụ Mẫu để biết về cha mẹ và sự hòa hợp hay xung khắc giữa cha mẹ với con.",
    essence: "Lớp học về quyền uy + dòng nghiệp truyền — 'tôi học từ ai'.",
    domain: "Bài học qua quan hệ với cha mẹ, người dẫn dắt, cấp trên. Cách bạn nhận hỗ trợ + đối ứng với quyền lực. Khi học được = tiếp nhận khôn ngoan; khi chưa học = phản kháng hoặc phục tùng mù.",
    psychological: "Khuôn mẫu nội tâm về 'người có quyền' được hằn từ cha mẹ. Mọi quan hệ với cấp trên sau này đều mang dấu vết. Vùng cần nhìn lại: thấy phóng chiếu, ngừng lặp lại tổn thương cha mẹ qua người khác.",
    spiritual: "Cổng vào của dòng nghiệp thế hệ. Bài học nghiệp duyên ở đây là nhận ra điều gì nên được tiếp nối, điều gì cần dừng lại bằng ý thức. Khi đối chiếu với Tật Ách, trục này cho thấy áp lực gia đình đi vào thân tâm ra sao.",
    dimensions: [
      { name: "Cha mẹ ruột", note: "quan hệ huyết thống, ảnh hưởng nuôi dưỡng + dấu vết tổn thương sớm" },
      { name: "Cấp trên / sếp", modern: true, note: "người có quyền trên mình trong công việc — phản chiếu khuôn mẫu cha mẹ" },
      { name: "Người dẫn dắt / thầy / người dạy bảo", modern: true, note: "người truyền kiến thức + giá trị, mở đường học hỏi" },
      { name: "Bằng cấp / học vị / công nhận chính thức", modern: true, note: "tài liệu xác nhận quyền uy bên ngoài" },
      { name: "Tổ chức / nhà nước / cơ quan thẩm quyền", modern: true, note: "cơ chế quyền lực hệ thống — luật, chính sách, giấy tờ" },
      { name: "Quan niệm về 'uy quyền'", modern: true, note: "niềm tin nội tại về ai được phép, được nghe, được trao quyền" },
    ],
  },
  "Phúc Đức": {
    origin: "Tân Biên: xem cung Phúc Đức để biết về họ hàng (thịnh suy, tụ tán) và phần ảnh hưởng của tổ tiên (âm phần); cung này chi phối cả 11 cung còn lại.",
    essence: "Lớp học về phước nền + an lạc nội tâm — 'tôi an với gì'.",
    domain: "Bài học về phước báu, gia tộc, nguồn an tinh thần. Khi học được = đủ-bên-trong không phụ thuộc ngoại cảnh; khi chưa học = tìm kiếm vô tận để lấp khoảng trống nội tâm.",
    psychological: "Cảm giác 'đủ' bên trong là chỉ báo lành tâm lý. Khi thiếu, mọi ngoại cảnh không lấp được. Vùng cần nhìn lại: thấy được 'lỗ trống' đến từ đâu (thường tổn thương sớm) và nuôi dưỡng từ bên trong.",
    spiritual: "Bài học nghiệp duyên của Phúc Đức là tin vào cảm thức đủ đầy, biết nhận phần được nâng đỡ và biết cho đi đúng chỗ. Phước không chỉ là điều may đến bên ngoài, mà còn là khả năng giữ lòng an khi hoàn cảnh đổi thay.",
    dimensions: [
      { name: "Phước báu tổ tiên", note: "nền phước truyền từ ông bà — phần nâng đỡ đầu đời" },
      { name: "Tâm linh + đạo + tín ngưỡng cá nhân", modern: true, note: "kết nối với cõi vô hình, thực hành tâm linh, niềm tin sâu" },
      { name: "An lạc nội tâm + cảm giác đủ", modern: true, note: "khả năng yên tĩnh không cần kích thích bên ngoài" },
      { name: "Tuổi thọ + sinh khí", note: "trữ lượng sinh lực cả đời" },
      { name: "Hoạt động bồi đắp phước", modern: true, note: "làm thiện, hồi hướng, đóng góp không vụ lợi" },
      { name: "Quan hệ với cội nguồn / gia tộc", note: "mối nối tinh thần với dòng họ, tổ tiên" },
    ],
  },
  "Điền Trạch": {
    origin: "Tân Biên: xem cung Điền Trạch để biết về nhà cửa, ruộng nương.",
    essence: "Lớp học về kiến tạo không gian — 'tôi tạo ra lãnh địa nào'.",
    domain: "Bài học về nhà cửa, đất đai, không gian sống vật lý. Cách bạn xây + giữ 'lãnh địa'. Khi học được = không gian phản chiếu nội tâm thanh; khi chưa học = sống tạm bợ hoặc bám chấp tài sản.",
    psychological: "Không gian vật lý thường phản ánh trạng thái tâm trí. Nhà bừa bộn có thể đi cùng tâm bừa bộn. Vùng cần nhìn lại: dọn không gian cũng là dọn tâm; cảm giác 'không có nơi thuộc về mình' có thể chạm vào tổn thương gốc rễ.",
    spiritual: "Bài học nghiệp duyên của Điền Trạch nằm ở di sản không gian: bạn dựng nơi chốn ra sao, giữ khí nhà thế nào, và để lại cảm giác gì cho người bước vào sau mình.",
    dimensions: [
      { name: "Nhà cửa", note: "nơi ở chính — mua, thuê, sở hữu hay không" },
      { name: "Đất đai / tài sản cố định", note: "bất động sản, đất, các tài sản không di động" },
      { name: "Không gian sống vật lý", modern: true, note: "cách sắp xếp, trang trí, độ sạch + khí nơi mình ở" },
      { name: "'Kho' tài sản tích lũy", note: "tiết kiệm dài hạn, tài sản truyền đời — khác Tài Bạch (dòng chảy)" },
      { name: "Gia đạo bên trong nhà", modern: true, note: "không khí gia đình, các thành viên cùng sống" },
      { name: "Văn phòng / nơi làm việc", modern: true, note: "không gian vận hành sự nghiệp hằng ngày" },
    ],
  },
  "Quan Lộc": {
    origin: "Tân Biên: xem cung Quan Lộc để biết về công danh, sự nghiệp và khả năng chuyên môn.",
    essence: "Lớp học về vai trò công cộng — 'tôi đứng vai gì'.",
    domain: "Bài học qua sự nghiệp, chức vụ, vai trò xã hội. Cách đóng góp + nhận công nhận. Khi học được = vai phù hợp và nhập dòng làm việc; khi chưa học = mệt mỏi đóng vai sai, ganh tị thành tựu người.",
    psychological: "Sân khấu nơi cái tôi phóng chiếu. Ai gắn giá trị bản thân vào chức danh sẽ khủng hoảng khi mất chức danh. Vùng cần nhìn lại: phân biệt 'tôi là gì' với 'tôi làm gì'.",
    spiritual: "Cách tín hiệu hành động hiện ra trong đời sống chung. Bài học nghiệp duyên ở đây không chỉ là 'phải làm gì', mà là 'đứng vai gì để phần việc đời này được trọn'.",
    dimensions: [
      { name: "Sự nghiệp / nghề nghiệp chính", note: "lĩnh vực hành động chính thức kiếm sống + đóng góp" },
      { name: "Vị trí / chức vụ / cấp bậc", note: "tầng nấc trong tổ chức, quyền hạn được giao" },
      { name: "Học vấn + đường học chính quy", modern: true, note: "trường lớp, bằng cấp gắn với nghề" },
      { name: "Vai trò xã hội + thanh danh", modern: true, note: "danh tiếng, được biết đến vì việc gì" },
      { name: "Cách đóng góp + được công nhận", modern: true, note: "kênh khả năng được sử dụng + ghi nhận công khai" },
      { name: "Đường thi cử / thăng tiến", modern: true, note: "các cột mốc thử thách + bước nhảy chức vụ" },
    ],
  },
  "Nô Bộc": {
    origin: "Tân Biên: xem cung Nô Bộc để biết về người giúp việc và bạn bè (sách còn nối cung này với chuyện thê thiếp).",
    essence: "Lớp học về mạng lưới vận hành — 'tôi đi cùng ai để vận hành đời'.",
    domain: "Bài học qua bạn bè, đồng nghiệp, đối tác, cấp trên/cấp dưới — mạng lưới ngoài huyết thống giúp đời sống chuyển động. Nô Bộc thường mở cơ hội nhanh nhưng cũng nhiều biến động. Khi học được = cộng đồng nâng đỡ đôi bên, biết dùng người và biết giữ ranh giới; khi chưa học = hợp tác sai người, bị chi phối, mất công hoặc tự cô lập. Trong khung 5 trục, đây là cung tạo lực cùng Huynh Đệ: Huynh cho gốc tình nghĩa, Nô mở đường xã hội.",
    psychological: "Vòng quan hệ gần định hình cách ta vận hành nhiều hơn ta tưởng. Vùng cần nhìn lại: chọn đồng đẳng có ý thức, ngừng lặp lại khuôn mẫu bị bỏ rơi hoặc bỏ rơi người khác. Phân biệt 'tình' (Huynh Đệ) với 'vai trò vận hành' (Nô Bộc) giúp tránh cả nể và mất ranh giới.",
    spiritual: "Bài học nghiệp duyên của Nô Bộc nằm ở những người xuất hiện đúng lúc để mài giũa, mở đường hoặc buộc ta học cách hợp tác. Câu hỏi chính: trong giai đoạn này, ta trao gì, nhận gì, và giữ ranh giới ra sao với vòng người bên ngoài huyết thống?",
    dimensions: [
      { name: "Bạn bè (mạng lưới rộng)", note: "người quen, bạn xã giao, cộng đồng tham gia" },
      { name: "Đồng nghiệp / cộng sự cùng cấp", modern: true, note: "làm việc nhóm, người cùng làm dự án" },
      { name: "Người dưới / cấp dưới / nhân viên", note: "người mình quản lý, nhờ vả, dẫn dắt" },
      { name: "Cấp trên / đối tác có quyền chi phối (góc vận hành)", modern: true, note: "sếp như đối tác công việc — có thể nâng đỡ, có thể chiếm công. Khác Phụ Mẫu (sếp như hình mẫu cha-mẹ); ở đây sếp là người mình phải đối ứng, không phải người cho dưỡng" },
      { name: "Quý nhân / người nâng đỡ ngoài xã hội", modern: true, note: "người không huyết thống xuất hiện đúng lúc, mở cánh cửa, kết nối — kênh 'ra ngoài mà nên' khi Huynh yếu mà Nô đẹp" },
      { name: "Khách hàng / đối tượng phục vụ", modern: true, note: "người mình trao giá trị + nhận lại đối ứng" },
      { name: "Cộng đồng + nhóm xã hội", modern: true, note: "hội nhóm, câu lạc bộ, mạng lưới mình thuộc về" },
      { name: "Người giúp việc / hỗ trợ hậu trường", note: "người vận hành nền tảng để mình làm việc khác" },
    ],
  },
  "Thiên Di": {
    origin: "Tân Biên: xem cung Thiên Di để biết về việc giao thiệp bên ngoài và những may rủi khi rời khỏi nhà; cung này xung chiếu Mệnh.",
    essence: "Lớp học về sự dịch chuyển — 'tôi vận hành thế nào ngoài vùng quen'.",
    domain: "Bài học qua di chuyển, du lịch, di cư, làm việc xa. Cách thế giới ngoài đón nhận. Khi học được = mở rộng khả năng; khi chưa học = chạy trốn hoặc khép cứng.",
    psychological: "Phiên bản của bạn khi không ai biết tên — thường thật hơn ở nhà. Đi xa lột bỏ vai cũ. Vùng cần nhìn lại: đối diện cái 'tôi' xuất hiện khi không có khán giả quen.",
    spiritual: "Bài học nghiệp duyên của Thiên Di là nhận ra phần bất biến của mình khi bối cảnh liên tục đổi khác. Đi xa không chỉ để mở rộng đời sống, mà còn để thấy điều gì trong mình vẫn giữ được trục.",
    dimensions: [
      { name: "Di chuyển / du lịch / công tác xa", note: "ngắn hạn rời vùng quen — khả năng linh hoạt" },
      { name: "Di cư / sống xa quê / nước ngoài", modern: true, note: "dài hạn — sống và làm việc ở môi trường khác" },
      { name: "Người ngoài (không thân quen)", note: "cách xử với người lạ, khách qua đường, môi trường công cộng" },
      { name: "Môi trường ngoài nhà / xã hội rộng", note: "ấn tượng + cảm nhận của xã hội về bạn" },
      { name: "Cách thế giới đối xử với mình", note: "vận khí ngoại lai — may rủi gặp người, gặp việc" },
      { name: "Giao thiệp bên ngoài + may rủi khi rời nhà", note: "cách bạn xoay xở với người ngoài, cơ hội và va chạm gặp phải lúc ra khỏi chỗ quen (theo Tân Biên, Thiên Di xung chiếu Mệnh nên cần đọc cùng Mệnh)" },
    ],
  },
  "Tật Ách": {
    origin: "Tân Biên: xem cung Tật Ách để biết về những tì vết trong người, bệnh tật có thể mắc và tai ương.",
    essence: "Lớp học về mặt khuất — vô thức + cơ thể + phản ứng khi chịu áp lực.",
    domain: "Bài học qua sức khỏe, tai nạn, phản ứng cơ thể với áp lực + môi trường. Khi học được = biết nghe thân thể; khi chưa học = bệnh tật là tiếng kêu của bài học chưa được nghe.",
    psychological: "Thế giới vô thức + bóng tối tâm lý + cơ chế phòng vệ. 'Vị quan tòa nội tâm', dồn nén, khuôn mẫu phản ứng tự động. Đây là vùng tổn thương đang chờ được nhìn thấy.",
    spiritual: "Bài học nghiệp duyên của Tật Ách là biết lùi lại để quan sát thân tâm thay vì chỉ vùng vẫy với triệu chứng. Cung này nhắc người đọc phân biệt tín hiệu cần chăm sóc với nỗi sợ đang điều khiển mình.",
    dimensions: [
      { name: "Sức khỏe thân thể", note: "bệnh tật, các bộ phận yếu, tai nạn thân thể" },
      { name: "Tâm lý + cảm xúc + vô thức", modern: true, note: "mặt khuất của bản thân, cơ chế phòng vệ, niềm tin sâu mặc định" },
      { name: "Tổn thương quá khứ chưa lành", modern: true, note: "vết thương sớm vẫn đang ảnh hưởng phản ứng hiện tại" },
      { name: "Phản ứng cơ thể với áp lực", modern: true, note: "áp lực biểu hiện ra thân thể: đau đầu, mất ngủ, tiêu hóa..." },
      { name: "'Vận đen' / khúc mắc khó nói", modern: true, note: "các trở ngại không giải thích logic được" },
      { name: "Khuôn mẫu nghiệp truyền qua thân", modern: true, note: "bệnh di truyền, dấu vết gia tộc qua dòng máu" },
    ],
  },
  "Tài Bạch": {
    origin: "Tân Biên: xem cung Tài Bạch để biết về giàu nghèo và sinh kế.",
    essence: "Lớp học về dòng tài — 'tôi quan hệ thế nào với vật chất'.",
    domain: "Bài học về tiền bạc, thu nhập, tài sản, cách tiêu xài. Khả năng tạo + giữ + dùng tiền. Khi học được = tiền là công cụ; khi chưa học = tiền là thước đo giá trị bản thân hoặc nguồn lo lắng.",
    psychological: "Tiền là gương đo niềm tin sâu nhất về bản thân. Khuôn mẫu khan hiếm vs khuôn mẫu dư đủ phát sinh từ tổn thương sớm. Vùng cần nhìn lại: thấy câu chuyện tiền bạc đang chạy mặc định.",
    spiritual: "Tài Bạch có thể đọc như phần kết tinh của phước, công sức và cách trao giá trị. Bài học nghiệp duyên là nuôi dòng đóng góp + biết ơn, thay vì bám chặt vào con số như thước đo duy nhất của an toàn.",
    dimensions: [
      { name: "Dòng tiền + thu chi", note: "tiền vào - tiền ra, lưu chuyển hằng ngày — khác Điền Trạch (kho)" },
      { name: "Tài sản di động", modern: true, note: "tiền mặt, đầu tư, các kênh lưu trữ giá trị có tính lưu thông" },
      { name: "Cách kiếm tiền + nghề tạo thu nhập", note: "kênh chính tiền vào — gắn với Quan Lộc nhưng góc độ tài chính" },
      { name: "Tâm thế tiền bạc + niềm tin về tiền", modern: true, note: "câu chuyện nội tâm về 'mình xứng đáng có / không có'" },
      { name: "Cách tiêu xài + quản lý", modern: true, note: "thói quen chi tiêu, đầu tư hay tiết kiệm, tỉnh thức về tiền" },
      { name: "Tiền là gì với bạn", modern: true, note: "công cụ? mục tiêu? thước đo? nguồn lo? — cốt lõi của bài học" },
    ],
  },
  "Tử Nữ": {
    origin: "Tân Biên gọi cung này là Tử Tức: xem để biết về con cái.",
    essence: "Lớp học về kế thừa — 'tôi nuôi dưỡng ai/cái gì'.",
    domain: "Bài học qua con cái sinh học + dự án, ý tưởng, học trò — bất cứ thứ gì 'sinh ra từ bạn'. Khi học được = nuôi dưỡng có biên giới lành; khi chưa học = lặp lại khuôn mẫu cha mẹ hoặc kiểm soát quá tay.",
    psychological: "Cách bạn nuôi dưỡng người/việc dưới mình phản ánh cách bạn được nuôi (hoặc không) thuở nhỏ. Vùng cần nhìn lại: tha thứ cha mẹ qua việc nuôi con mình khác đi có ý thức.",
    spiritual: "Bài học nghiệp duyên của Tử Nữ là phần tiếp nối: bạn truyền lại điều gì qua con cái, học trò, tác phẩm hoặc dự án. Dấu vết ấy không nhất thiết đi qua dòng máu, mà qua những gì được bạn nuôi dưỡng đến nơi.",
    dimensions: [
      { name: "Con cái sinh học", note: "dòng máu, đứa con ruột — quan hệ + cách nuôi dạy" },
      { name: "Học trò / người học theo / người mình dạy", modern: true, note: "truyền kiến thức + giá trị xuống thế hệ trẻ hơn" },
      { name: "Sản phẩm / dự án 'sinh ra từ mình'", modern: true, note: "công ty, ứng dụng, cuốn sách, tác phẩm — đứa con tinh thần" },
      { name: "Sáng tạo + sinh lực", modern: true, note: "khả năng tạo ra cái mới, cảm hứng sáng tác" },
      { name: "Tình dục + sinh lực tạo sinh", modern: true, note: "dục năng, sức sống, kết nối thân mật ở chiều thân thể" },
      { name: "Người được mình nâng đỡ tinh thần", modern: true, note: "người không huyết thống nhưng được mình dìu dắt, nuôi dưỡng" },
    ],
  },
  "Phu Thê": {
    origin: "Tân Biên gọi cung này là Thê Thiếp (Phu Quân): xem để biết về vợ chồng, việc lập gia đình và hạnh phúc gia đạo.",
    essence: "Lớp học về thân mật — 'tôi cộng hưởng thế nào với nhịp của người khác'.",
    domain: "Bài học qua vợ/chồng, người yêu, đối tác có cam kết sâu. Khi học được = liên kết bình đẳng; khi chưa học = phụ thuộc, thao túng hoặc tránh né thân mật.",
    psychological: "Quan hệ thân mật = gương 1:1 sắc nhất. Người bạn yêu = mặt khuất của bạn được người khác đóng vai. Vùng cần nhìn lại: ngừng phóng chiếu, thấy người đồng hành như chính họ.",
    spiritual: "Bài học nghiệp duyên của Phu Thê nằm ở cách hai người mài giũa lẫn nhau trong cam kết. Người đồng hành không đến để làm bạn hoàn chỉnh, mà để soi rõ phần bạn cần nhận lại và chịu trách nhiệm.",
    dimensions: [
      { name: "Vợ / chồng (hôn nhân chính thức)", note: "cam kết dài hạn có giấy — dấu vết nghiệp duyên mạnh nhất" },
      { name: "Người yêu / người đồng hành thân mật", modern: true, note: "quan hệ tình cảm có tham gia thân + tâm sâu" },
      { name: "Đối tác kinh doanh có cam kết sâu", modern: true, note: "đồng sáng lập, liên doanh — quan hệ cộng tác có mức cam kết gần như hôn nhân về độ dấn thân" },
      { name: "Kiểu người đối diện bạn thường bị hút vào", modern: true, note: "kiểu người bạn thu hút lặp lại — khuôn mẫu thân mật" },
      { name: "Tình trường — cách yêu + bị yêu", modern: true, note: "phong cách tình cảm, cách bày tỏ + nhận tình yêu" },
      { name: "Hôn nhân lần thứ 2/3 (nếu có)", modern: true, note: "qua mỗi người đồng hành, bài học khác nhau hiện ra" },
    ],
  },
  "Huynh Đệ": {
    origin: "Tân Biên: xem cung Huynh Đệ để biết về anh chị em trong một nhà.",
    essence: "Lớp học về đồng đẳng gốc (tình-nghĩa-cùng tầng) — 'tôi quan hệ thế nào với người ngang hàng từ gốc'.",
    domain: "Bài học qua anh chị em ruột + bạn cốt cán cùng tầng. Đặc tính cốt lõi: **vững nhưng có giới hạn** — vững, ổn định, ít cô độc, là chỗ dựa cảm xúc nguyên thủy; nhưng giới hạn (không tự mở rộng được — cần Nô Bộc bù vào để có lực vận hành xã hội). Khi học được = bạn ngang hàng nuôi dưỡng đôi bên, có gốc cảm xúc vững; khi chưa học = cạnh tranh ngầm trong nhà, bị bỏ rơi cảm xúc, hoặc nội tâm thiếu chỗ dựa kín. Trong khung 5 trục, kết hợp với Nô Bộc tạo thành 'lực hỗ trợ con người' — Huynh là 'tình', Nô là 'lực'.",
    psychological: "Khuôn mẫu đầu đời về quan hệ đồng đẳng. Anh em là cạnh tranh → mọi quan hệ ngang hàng sau dễ thành so bì. Là hỗ trợ → dễ xây cộng đồng nuôi dưỡng. Khi Huynh yếu, vùng 'chỗ dựa nội tâm' thiếu — biểu hiện qua việc khó có bạn thân thật sự, hoặc cảm thấy cô đơn ngay cả khi mạng lưới rộng. Vùng cần nhìn lại: nhìn lại khuôn mẫu thuở nhỏ; phân biệt 'tình' với 'dụng' để không kỳ vọng tình nghĩa từ vùng vận hành.",
    spiritual: "Bài học nghiệp duyên của Huynh Đệ nằm ở những mối ngang hàng có gốc sâu: anh chị em, bạn cốt cán, người cùng tầng tình nghĩa. Những quan hệ này nhắc ta học hợp tác, cạnh tranh lành mạnh và hoàn tất các món nợ tình cảm cũ.",
    dimensions: [
      { name: "Anh chị em ruột", note: "huyết thống ngang hàng — khuôn mẫu cộng tác/cạnh tranh đầu đời" },
      { name: "Bạn cốt cán / bạn thân từ nhỏ", modern: true, note: "vòng tròn thân thiết được chọn — không huyết thống nhưng cùng tầng tình nghĩa" },
      { name: "Chỗ dựa cảm xúc nguyên thủy", modern: true, note: "neo cảm xúc — người mình gọi đầu tiên khi khủng hoảng. Khi yếu, nội tâm thiếu chỗ dựa kín dù mạng lưới có thể rộng" },
      { name: "Đồng đẳng / cộng sự ngang hàng", modern: true, note: "đồng nghiệp cùng cấp, không quyền trên/dưới" },
      { name: "Đối thủ cạnh tranh", modern: true, note: "người đua tài cùng sân — phản chiếu khuôn mẫu anh em" },
      { name: "Đồng sáng lập / người đồng hành ngang vai", modern: true, note: "dự án khởi nghiệp cùng góp công ngang nhau" },
      { name: "Khuôn mẫu quan hệ ngang hàng", modern: true, note: "cách mặc định khi đứng cạnh người không trên/không dưới" },
    ],
  },
};

export function meaningOf(palaceName: string): PalaceMeaning | null {
  return PALACE_MEANINGS[palaceName] ?? null;
}

export function originOf(palaceName: string): string | null {
  return PALACE_MEANINGS[palaceName]?.origin ?? null;
}

export function dimensionsOf(palaceName: string): PalaceDimension[] {
  return PALACE_MEANINGS[palaceName]?.dimensions ?? [];
}
