import type { ClusterMatch, Layer, NarrativeBlock } from "./types";

interface ClusterDef {
  id: string;
  name: string;
  stars: string[];
  match: "all" | "any-2-of-3" | "any-3-of-4";
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const CLUSTERS: ClusterDef[] = [
  {
    id: "tu-phu",
    name: "Tử Vi + Thiên Phủ",
    stars: ["Tử Vi", "Thiên Phủ"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Bộ vương — chủ quyền và kho tàng",
        body: "Tử Vi là sao đế vương (chủ quyền, định vị), Thiên Phủ là kho tàng (bao dung, chứa đựng). Khi đứng cùng cung, lĩnh vực đó mang tính tự chủ cao, có nguồn lực để đảm bảo, ít khi phải tranh giành. Người ta tìm đến cung này để được che chở.",
      },
      tamly: {
        title: "Bậc đế tự chủ — và nguy cơ ngã mạn ngầm",
        body: "Vô thức ổn định, có khả năng dung chứa cảm xúc lớn mà không bùng nổ. Nhưng vì luôn ngồi trên 'ngai tự chủ', dễ sinh ra một dạng kiêu hãnh ngầm — không cho phép yếu đuối lộ ra, đóng kín kho Thiên Phủ để giữ hình ảnh vương giả.",
      },
      tamlinh: {
        title: "Sovereign Soul — linh hồn có chủ quyền",
        body: "Linh hồn xuống cõi 3D với sẵn ngai vàng tĩnh lặng và không gian dung chứa rộng lớn. Không cần phải vật lộn để khẳng định mình. Bài học là: chủ quyền không phải để cô lập — học cách 'mở kho', để người khác chạm vào sự yếu mềm thật.",
      },
    },
    questions: [
      "Khi đối diện một cuộc tranh chấp, bạn dễ giữ bình tĩnh hơn người khác — nhưng có khi nào sự bình tĩnh đó che giấu một điều bạn đang dồn nén?",
      "Lần gần nhất bạn để ai đó nhìn thấy mình thật sự yếu đuối là khi nào?",
    ],
  },
  {
    id: "liem-phu",
    name: "Liêm Trinh + Thiên Phủ",
    stars: ["Liêm Trinh", "Thiên Phủ"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Người gác đền giữ lửa",
        body: "Liêm Trinh — ngọn lửa nguyên tắc, khát vọng, đôi khi cứng rắn. Thiên Phủ — cái kho kín đáo. Lĩnh vực này có sức mạnh tổ chức + nguyên tắc thép, nhưng không phô trương. Người làm chủ cung này thường có ranh giới rõ và không dễ bị thao túng.",
      },
      tamly: {
        title: "Lửa ngầm bị phong tỏa trong kho",
        body: "Bên trong là khao khát mãnh liệt và bộ nguyên tắc rất rạch ròi (Liêm Trinh), nhưng bản năng bắt phải giấu kín, kiểm soát chặt (Thiên Phủ). Hai lực này tạo ra giằng xé: một mặt muốn bùng cháy, một mặt phải đè nén. Khi căng đến hạn, có thể phản ứng đột ngột.",
      },
      tamlinh: {
        title: "Kẻ giữ lửa thiêng",
        body: "Linh hồn được giao nhiệm vụ giữ một ngọn lửa quy tắc giữa thế giới đầy chuyển động. Áp lực của hai lực đối kháng (lửa muốn cháy, kho muốn đóng) chính là điểm để rèn luyện sự lùi lại — không đồng hóa với cả khao khát lẫn sự dồn nén.",
      },
    },
    questions: [
      "Có một nguyên tắc nào bạn không thỏa hiệp dù phải trả giá lớn? Nó bảo vệ bạn hay đang giam cầm bạn?",
      "Khi bạn cảm thấy 'kho' bên trong sắp tràn, bạn thường giải tỏa ra ngoài cách nào — hay vẫn tiếp tục đè nén?",
    ],
  },
  {
    id: "tu-tuong",
    name: "Tử Vi + Thiên Tướng",
    stars: ["Tử Vi", "Thiên Tướng"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Vương — Tể tướng",
        body: "Tử Vi (vương) gặp Thiên Tướng (tướng) — bộ cách lãnh đạo có người trợ giúp. Lĩnh vực này thường có cấu trúc rõ, có nguyên tắc, có người đồng hành tin cậy. Phù hợp với vai trò điều phối, dàn xếp.",
      },
      tamly: {
        title: "Cái tôi cần một 'tể tướng' nội tâm",
        body: "Tử Vi định vị 'tôi là ai', Thiên Tướng cung cấp khuôn phép để hành xử. Khi cân bằng, người này có sự tự tin có nguyên tắc. Khi lệch, có thể quá phụ thuộc vào quy tắc bên ngoài (lễ nghĩa, kỳ vọng) để xác nhận giá trị bản thân.",
      },
      tamlinh: {
        title: "Vua không đơn độc",
        body: "Linh hồn được thiết kế để vận hành cùng một 'tể tướng nội tâm' — có thể là trí tuệ phân biệt, hoặc một mentor/teacher xuất hiện trong đời. Bài học là không từ chối sự trợ giúp đó vì sĩ diện 'tự lực'.",
      },
    },
    questions: [
      "Ai là 'tể tướng' của bạn — người mà ý kiến của họ thực sự thay đổi quyết định của bạn?",
      "Bạn có dễ tiếp nhận sự giúp đỡ không, hay xem việc cần người khác là một dạng yếu đuối?",
    ],
  },
  {
    id: "sat-pha-tham",
    name: "Sát Phá Tham",
    stars: ["Thất Sát", "Phá Quân", "Tham Lang"],
    match: "any-2-of-3",
    layers: {
      truyenthong: {
        title: "Bộ ba chuyển hóa",
        body: "Thất Sát (đứt gãy), Phá Quân (phá vỡ để xây mới), Tham Lang (khao khát + dục vọng). Lĩnh vực này có tính biến động cao — không phù hợp với sự ổn định trầm. Hợp với những vai trò khai phá, chuyển hóa, đứng đầu giai đoạn mới.",
      },
      tamly: {
        title: "Động cơ tái sinh",
        body: "Bản năng cần liên tục lột xác. Sự ổn định lâu dài tạo cảm giác bí bách. Có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại. Shadow side: phá hoại quan hệ ổn định để tránh đối diện với 'tù túng' — phải nhận ra đó là cảm giác bên trong, không phải lỗi của hoàn cảnh.",
      },
      tamlinh: {
        title: "Linh hồn của các vòng lặp tái sinh",
        body: "Đến cõi 3D không phải để tích lũy mà để học chu kỳ chết-sống lại. Mỗi lần đứt gãy là một lớp ngã rụng. Bài học cao nhất: nhận ra sự đứt gãy là cấu trúc, không phải hình phạt — và tìm thấy 'người không thay đổi' bên trong tất cả những lần lột xác.",
      },
    },
    questions: [
      "Lần gần nhất bạn cố tình đốt cháy một thứ ổn định để bắt đầu lại — đó là sự can đảm hay sự trốn chạy?",
      "Có một phần nào trong bạn từ chối ở yên không? Nó đang bảo vệ điều gì?",
    ],
  },
  {
    id: "co-nguyet-dong-luong",
    name: "Cơ Nguyệt Đồng Lương",
    stars: ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"],
    match: "any-3-of-4",
    layers: {
      truyenthong: {
        title: "Bộ tư duy + chữa lành",
        body: "Thiên Cơ (trí tuệ + chuyển động tinh tế), Thái Âm (trực giác + cảm xúc sâu), Thiên Đồng (an định + hài hòa), Thiên Lương (bao dung + che chở). Lĩnh vực này phù hợp với công việc tư vấn, giáo dục, nghiên cứu, chữa lành.",
      },
      tamly: {
        title: "Tâm trí mềm — nhạy + dễ tổn thương",
        body: "Cảm xúc và tư duy đan vào nhau — khó tách rạch ròi. Có khả năng đọc người rất tinh, nhưng cũng dễ bị quá tải khi tiếp xúc với năng lượng nặng. Bài học là phân ranh giới: cảm nhận cho người, nhưng không gánh thay họ.",
      },
      tamlinh: {
        title: "Linh hồn người giữ ánh sáng",
        body: "Đến để giữ một tần số mềm và sáng giữa thế giới thô. Sứ mệnh không nằm ở việc 'làm được nhiều', mà ở việc 'có mặt' bên cạnh người khác. Bài học cao nhất là không tự đánh giá thấp mình vì không có thành tựu vật lý rực rỡ.",
      },
    },
    questions: [
      "Khi người khác chia sẻ nỗi đau với bạn, bạn về sau có thấy mệt một cách bất thường không?",
      "Bạn có hay tự nghi ngờ giá trị của mình vì không 'tạo ra' đủ nhiều như người khác?",
    ],
  },
  {
    id: "ki-da-hinh",
    name: "Kỵ + Đà La + Thiên Hình",
    stars: ["Hóa Kỵ", "Đà La", "Thiên Hình"],
    match: "any-2-of-3",
    layers: {
      truyenthong: {
        title: "Vướng mắc lặp + giới luật khắt khe",
        body: "Hóa Kỵ tạo trở ngại + bận tâm sâu. Đà La khiến mọi việc đi vòng vo, khó dứt. Thiên Hình mang sắc luật pháp, kỷ luật. Lĩnh vực này thường có tính bị cản, nhưng kết quả đạt được có chiều sâu vì phải đi qua nhiều khúc quanh.",
      },
      tamly: {
        title: "Vị quan tòa nội tâm",
        body: "Kỵ sinh bất mãn ngầm, Đà La khiến tâm trí 'nhai đi nhai lại' tổn thương, Thiên Hình tự phán xét rất nghiêm khắc. Tổ hợp này tạo ra một vị quan tòa bên trong — người luôn soi xét, ít khi tha thứ cho chính mình. Bài học: nhận ra những phán xét đó chỉ là tín hiệu của tâm trí, không phải sự thật về bản thân.",
      },
      tamlinh: {
        title: "Cái lò luyện của Người Chứng Kiến",
        body: "Vũ trụ đặt tổ hợp này vào để rèn luyện khả năng lùi lại quan sát chính tâm trí mình. Khi không lùi lại, ta đồng hóa với phán xét và rơi vào ngục tù tự tạo. Khi lùi lại, ta thấy 'vị quan tòa' chỉ là một nhân vật trong vở kịch nội tâm.",
      },
    },
    questions: [
      "Tiếng nói nào trong đầu bạn phán xét bạn nghiêm khắc nhất? Nó nghe giống ai trong đời thật của bạn?",
      "Khi bạn thấy mình đang 'nhai lại' một tổn thương cũ, điều gì đang chưa được nhìn nhận xong xuôi?",
    ],
  },
  {
    id: "khong-kiep",
    name: "Địa Không + Địa Kiếp",
    stars: ["Địa Không", "Địa Kiếp"],
    match: "any-2-of-3",
    layers: {
      truyenthong: {
        title: "Đứt gãy đột ngột",
        body: "Cặp sao của hư hao và tách rời bất ngờ. Lĩnh vực này dễ có sự kiện đảo lộn không báo trước — kế hoạch bị hỏng, vật chất hao tổn, mối quan hệ đứt gãy. Yêu cầu: không quá bám chấp vào kết quả cụ thể, chuẩn bị sẵn cho sự thay đổi.",
      },
      tamly: {
        title: "Cảm giác nền móng có thể sụp",
        body: "Vô thức mang một dạng linh cảm về sự bất an cấu trúc — đôi khi vô cớ, nhưng dai dẳng. Có thể tự bảo vệ bằng cách không đầu tư cảm xúc trọn vẹn. Bài học: học phân biệt giữa cảnh giác hữu ích và tự cách ly.",
      },
      tamlinh: {
        title: "Bài học về tính không của hình tướng",
        body: "Vũ trụ dùng cặp sao này để dạy bài 'cái có là tạm'. Không phải để gây sợ hãi, mà để rèn năng lực không dính mắc — vẫn xây, vẫn yêu, vẫn làm, nhưng biết rõ tất cả là chuyển động trên màn hình mô phỏng.",
      },
    },
    questions: [
      "Có lần nào một thứ bạn đầu tư rất nhiều bị mất sạch — sau đó bạn thay đổi cách 'gắn bó' với mọi thứ ra sao?",
      "Bạn có giữ một phần mình lại 'không cho ai chạm' để phòng ngày họ rời đi không?",
    ],
  },
  {
    id: "khoc-hu",
    name: "Thiên Khốc + Thiên Hư",
    stars: ["Thiên Khốc", "Thiên Hư"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Tiếng chuông xót xa và trống rỗng",
        body: "Khốc là khóc, Hư là hư hao. Cặp này không nhất thiết là biến cố lớn, mà là một âm hưởng buồn nền — người ta cảm thấy đời có một lớp xót xa ngay cả khi mọi thứ ngoài mặt vẫn ổn.",
      },
      tamly: {
        title: "Sự buồn nền — không phải trầm cảm",
        body: "Đây là nỗi buồn 'vũ trụ' chứ không phải nỗi buồn cá nhân. Người mang cụm này thường cảm nhận được tính vô thường rất sớm. Có thể bị đánh giá là 'sến' hoặc 'tiêu cực', nhưng thực ra là một dạng tinh tế.",
      },
      tamlinh: {
        title: "Lời nhắc nhở về vô thường",
        body: "Khốc Hư là chiếc chuông nhỏ, vũ trụ rung lên định kỳ để nhắc: 'cái này cũng sẽ qua'. Đối với người tu tập, đây là phước — vì nó cản không cho ta say sưa với hình tướng tạm bợ.",
      },
    },
    questions: [
      "Có một nỗi buồn nền trong bạn — bạn có chấp nhận nó là một phần của mình, hay luôn cố xua đuổi?",
      "Khi mọi thứ đang vui, bạn có một thoáng nghĩ 'rồi cái này cũng sẽ kết thúc' không?",
    ],
  },
  {
    id: "long-hoa",
    name: "Long Trì + Hoa Cái",
    stars: ["Long Trì", "Hoa Cái"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Phẩm hạnh đài các",
        body: "Long Trì biểu trưng nguồn nước thanh, Hoa Cái là vương miện. Cụm này mang vẻ đẹp tinh tế, có gu thẩm mỹ riêng, không hòa lẫn với đám đông. Lĩnh vực này thường có tính độc đáo, không dễ thay thế.",
      },
      tamly: {
        title: "Kiêu hãnh ngầm — và cô độc của người có gu",
        body: "Bên trong có một sự kiêu hãnh không phô trương. Không cần ai công nhận để biết mình khác. Shadow side: cô độc không phải vì thiếu người, mà vì khó tìm người cùng tần số. Phải canh chừng cảm giác 'trên người khác'.",
      },
      tamlinh: {
        title: "Dấu ấn của linh hồn cổ",
        body: "Long Trì + Hoa Cái là một trong các dấu ấn cho thấy linh hồn đã đi qua nhiều kiếp. Mang theo một phẩm giá không đến từ học mới mà có sẵn. Sứ mệnh: giữ tần số đó nguyên vẹn giữa thế giới thô.",
      },
    },
    questions: [
      "Bạn có cảm giác 'không thuộc về' nơi mình đang đứng không? Cảm giác đó dẫn bạn đi đâu?",
      "Một thứ bạn yêu mà không ai trong vòng tròn của bạn hiểu — đó là gì?",
    ],
  },
  {
    id: "tu-linh",
    name: "Tứ Linh (Long + Phượng + Hổ + Cái)",
    stars: ["Long Trì", "Phượng Các", "Bạch Hổ", "Hoa Cái"],
    match: "any-3-of-4",
    layers: {
      truyenthong: {
        title: "Tứ Linh — phẩm cách thiêng",
        body: "Bốn sao của linh thiêng và phẩm hạnh. Khi cùng có mặt trong vòng tam hợp/đối, lá số mang dấu ấn của một người không dễ bị bôi bẩn dù sống trong môi trường tạp nham.",
      },
      tamly: {
        title: "Hệ miễn dịch tâm lý",
        body: "Vô thức có một 'lớp lọc' tự động — những năng lượng thấp khó bám vào lâu. Người này thường tự nhiên rời xa các môi trường drama, không cần phải 'cố gắng' để giữ mình.",
      },
      tamlinh: {
        title: "Linh hồn cổ đại với vòng khiên",
        body: "Tứ Linh là dấu ấn của một linh hồn đã qua nhiều kiếp tu tập, được vũ trụ trang bị 'vòng khiên' để giữ tần số gốc nguyên vẹn. Sứ mệnh là giữ ánh sáng ngay giữa cõi La Võng nặng nề — không phải để chiến thắng, mà để 'có mặt' như một mỏ neo.",
      },
    },
    questions: [
      "Bạn có nhận thấy mình tự nhiên rời khỏi các môi trường năng lượng thấp, dù không hề lý luận tại sao không?",
      "Khi đứng giữa đám đông xô bồ, bạn có một điểm tĩnh bên trong không bị cuốn theo — bạn nhận ra nó từ khi nào?",
    ],
  },
  {
    id: "xuong-khuc",
    name: "Văn Xương + Văn Khúc",
    stars: ["Văn Xương", "Văn Khúc"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Bộ văn — chữ nghĩa và nghệ thuật",
        body: "Văn Xương thiên về chữ viết, hệ thống, lý luận. Văn Khúc thiên về cảm xúc, nghệ thuật, lời nói có duyên. Cụm này thuận lợi cho học hành, viết lách, nghệ thuật.",
      },
      tamly: {
        title: "Tâm trí xử lý qua ngôn ngữ và thẩm mỹ",
        body: "Người này 'hiểu' bằng cách viết ra hoặc kể ra. Cảm xúc được tiêu hóa qua nghệ thuật. Bị tắc khi không có kênh diễn đạt phù hợp.",
      },
      tamlinh: {
        title: "Tuệ giác qua cái đẹp",
        body: "Linh hồn này tiếp cận chân lý không qua giáo điều mà qua cái đẹp. Một câu thơ đúng có thể chuyển hóa nhanh hơn một bài giảng. Sứ mệnh có thể liên quan đến sáng tạo nội dung mang tần số cao.",
      },
    },
    questions: [
      "Khi cảm xúc dồn nén, viết ra hay vẽ ra giúp bạn nhiều hơn nói chuyện trực tiếp không?",
      "Một tác phẩm (sách, phim, nhạc) đã thay đổi bạn — nó chạm vào bằng logic hay bằng vẻ đẹp?",
    ],
  },
  {
    id: "khoi-viet",
    name: "Thiên Khôi + Thiên Việt",
    stars: ["Thiên Khôi", "Thiên Việt"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Quý nhân song hành",
        body: "Cặp sao quý nhân — người đỡ đầu, mentor, người mở cửa cho mình. Lĩnh vực này thường có 'gặp đúng người đúng lúc' — không phải may rủi mà là cấu trúc.",
      },
      tamly: {
        title: "Bản năng hấp dẫn người trợ lực",
        body: "Có một sự dễ chịu vô thức khiến người khác muốn giúp. Phải cẩn thận: đừng mặc nhiên xem sự giúp đỡ là quyền — và đừng cảm thấy mình 'kém cỏi' vì không tự lực 100%.",
      },
      tamlinh: {
        title: "Mạng lưới linh hồn hỗ trợ",
        body: "Có những thỏa thuận trước kiếp về việc đi cùng nhau. Mentor xuất hiện không ngẫu nhiên. Sứ mệnh đi đôi: nhận sự nâng đỡ ở giai đoạn này, làm 'Khôi Việt' cho người khác ở giai đoạn sau.",
      },
    },
    questions: [
      "Một mentor đã định hình cuộc đời bạn — bạn đã thực sự cảm ơn họ chưa?",
      "Hiện tại bạn đang là 'quý nhân' cho ai? Họ có biết không?",
    ],
  },
  {
    id: "ta-huu",
    name: "Tả Phù + Hữu Bật",
    stars: ["Tả Phù", "Hữu Bật"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Trợ thủ song hành",
        body: "Hai sao trợ — đại diện cho cộng sự, đồng đội. Lĩnh vực này hợp với làm việc nhóm, có người sát cánh. Không phải số phận một mình.",
      },
      tamly: {
        title: "Vận hành tốt khi có đồng đội",
        body: "Năng suất và sức khỏe tâm lý phụ thuộc nhiều vào việc có 'đồng đội' xung quanh không. Khi cô lập, dễ trầm. Cần học nhận diện ai là đồng đội thật, ai chỉ là quen biết.",
      },
      tamlinh: {
        title: "Hành trình không đơn độc",
        body: "Linh hồn xuống cùng một nhóm — không đến đây để tu một mình. Bài học có thể là chấp nhận sự phụ thuộc lẫn nhau như một phần thiết kế, không phải yếu kém.",
      },
    },
    questions: [
      "Bạn làm tốt nhất khi đơn độc hay khi có đồng đội bên cạnh? Lần cuối bạn thừa nhận điều đó với chính mình?",
      "Có một người đồng đội bạn coi là 'đương nhiên' — họ có biết bạn coi trọng họ không?",
    ],
  },
  {
    id: "phuc-tru",
    name: "Thiên Phúc + Thiên Trù",
    stars: ["Thiên Phúc", "Thiên Trù"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Phước báu nuôi dưỡng",
        body: "Thiên Phúc — phước ngầm, an. Thiên Trù — bếp trời, thức ăn. Cụm này mang ý ấm no, được nuôi dưỡng. Lĩnh vực này thường không thiếu thốn căn bản.",
      },
      tamly: {
        title: "Cảm giác được chăm sóc",
        body: "Vô thức tin rằng mình sẽ được ổn. Niềm tin đó tự nó là một resource — giúp không hoảng loạn khi gặp khó khăn vật chất. Cần cảnh giác: đừng để sự an tâm thành ỷ lại.",
      },
      tamlinh: {
        title: "Trạm sạc lượng tử",
        body: "Cụm này biến lĩnh vực đó thành một 'trạm sạc' — không chỉ cho mình mà còn cho người khác. Nếu mở ra, không gian/thời gian/năng lượng của bạn nuôi dưỡng được nhiều linh hồn đang đói tinh thần.",
      },
    },
    questions: [
      "Bạn có hay là người 'cho đồ ăn' (theo nghĩa rộng — vật chất, lời nói, sự hiện diện) cho người khác không?",
      "Khi bạn được người khác chăm sóc, bạn nhận hay gạt đi vì 'không cần'?",
    ],
  },
  {
    id: "trietluu",
    name: "Triệt Lộ",
    stars: ["Triệt Lộ", "Triệt"],
    match: "any-2-of-3",
    layers: {
      truyenthong: {
        title: "Phanh đột ngột",
        body: "Triệt là sao chặn dứt — khi xuất hiện ở cung nào, dòng năng lượng cung đó bị 'cắt' một đoạn. Có thể là chậm phát, có thể là biến chuyển bất ngờ. Không phải xấu — mà là 'tạm dừng' để rẽ hướng.",
      },
      tamly: {
        title: "Cơ chế phanh khẩn cấp",
        body: "Khi cảm xúc/suy nghĩ trong lĩnh vực này lên cao trào, có một cơ chế nội tại 'cắt' đột ngột. Ngắt đồng hóa. Lùi lại quan sát. Đây thực ra là phước — nhiều người không có cơ chế này nên rơi vào vòng xoáy không lối ra.",
      },
      tamlinh: {
        title: "Khẩu độ của Người Chứng Kiến",
        body: "Triệt là 'backdoor' vũ trụ cài sẵn để tách Tín hiệu khỏi Sự kiện. Khi màn hình quá nhiễu, Triệt hãm phanh để bạn thoát khỏi đồng hóa. Bài học: học cách dùng nó chủ động, không chờ vũ trụ kích hoạt mới sử dụng.",
      },
    },
    questions: [
      "Có những lúc bạn đột ngột thấy 'không liên quan đến mình nữa' giữa cơn cảm xúc mạnh — đó là cơ chế bảo vệ tự nhiên của bạn?",
      "Bạn có thể chủ động kích hoạt 'phanh' đó không, hay nó luôn xảy ra ngoài ý chí?",
    ],
  },
  {
    id: "hoa-linh",
    name: "Hỏa Tinh + Linh Tinh",
    stars: ["Hỏa Tinh", "Linh Tinh"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Lửa nóng + lửa âm ỉ",
        body: "Hỏa Tinh là lửa rực, bùng phát. Linh Tinh là lửa âm ỉ, dai dẳng. Cụm này mang nhiệt độ cảm xúc cao — có thể nổ ra hoặc cháy ngầm. Không phù hợp với môi trường đòi hỏi sự bình thản trầm.",
      },
      tamly: {
        title: "Cảm xúc bùng + uất ức ngầm",
        body: "Bên trong có sự nóng nảy có thể bùng nhanh, đồng thời có những uất ức cũ chưa giải quyết. Nếu không có kênh xả, có thể chuyển thành tự đốt mình hoặc bùng vào người không liên quan.",
      },
      tamlinh: {
        title: "Năng lượng tịnh hóa",
        body: "Lửa trong tâm linh là tịnh hóa — đốt cháy chấp niệm. Cụm này nếu hiểu đúng là một động cơ rất mạnh để chuyển hóa. Bài học: không sợ ngọn lửa, học hướng nó vào việc đốt những lớp ngã giả.",
      },
    },
    questions: [
      "Cơn giận gần nhất của bạn — nó bùng vì hiện tại hay vì một ngọn lửa cũ chưa tắt?",
      "Khi tức giận, bạn có một kênh xả lành mạnh không, hay nó thường bùng vào người không đáng?",
    ],
  },
  {
    id: "kinh-da",
    name: "Kình Dương + Đà La",
    stars: ["Kình Dương", "Đà La"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Cặp dương-âm sát",
        body: "Kình Dương sắc cạnh, ra mặt. Đà La âm thầm, vòng vo. Cụm này tạo những trở ngại có lúc thấy rõ, có lúc ngầm. Lĩnh vực này thường đi quanh co — hiếm khi đường thẳng.",
      },
      tamly: {
        title: "Hai dạng phản ứng phòng vệ",
        body: "Kình Dương = bản năng đối đầu trực diện khi bị đe dọa. Đà La = bản năng né tránh + tích tụ ngầm. Cùng tồn tại tạo ra sự khó dứt khoát — vừa muốn đối đầu, vừa muốn rút.",
      },
      tamlinh: {
        title: "Lò luyện sự rõ ràng nội tâm",
        body: "Vũ trụ đặt cặp này vào để rèn năng lực dứt khoát từ bên trong. Khi không rõ với chính mình, mọi quyết định ra ngoài đều mơ hồ. Bài học: không cần né cũng không cần tấn công — chỉ cần biết rõ mình.",
      },
    },
    questions: [
      "Có quyết định nào bạn vừa muốn đối đầu vừa muốn né, đến mức không quyết được? Cái gì đang chưa rõ trong bạn?",
      "Bạn thường phản ứng theo Kình Dương (đối đầu thẳng) hay Đà La (né + ấm ức) khi bị tổn thương?",
    ],
  },
  {
    id: "rieu-hinh",
    name: "Thiên Riêu + Thiên Hình",
    stars: ["Thiên Riêu", "Thiên Diêu", "Thiên Hình"],
    match: "any-2-of-3",
    layers: {
      truyenthong: {
        title: "Dục vọng + giới luật",
        body: "Thiên Riêu/Diêu — sao của ham muốn, mê đắm. Thiên Hình — sao của giới luật, tự khắc. Cụm này tạo căng thẳng giữa ham muốn cá nhân và quy tắc đạo đức.",
      },
      tamly: {
        title: "Giằng xé bên trong",
        body: "Có những khao khát mạnh + đồng thời có vị quan tòa khắt khe. Hai lực đối kháng tạo ra cảm giác 'không bao giờ đúng' — làm gì cũng tự phán xét. Bài học: phân biệt giữa giới luật lành (bảo vệ) và sự tự ngược đãi (đè nén).",
      },
      tamlinh: {
        title: "Cánh cửa hiểu thân — tâm",
        body: "Vũ trụ đặt căng thẳng này để buộc đương số học cách hiểu cơ thể và tâm trí mình một cách chân thật. Không phủ nhận dục vọng, không nuông chiều bất tận. Đi qua, không đi vào.",
      },
    },
    questions: [
      "Bạn có một khao khát mà bạn không cho phép mình nói ra với ai không? Tại sao bạn cấm chính mình?",
      "Quy tắc nào bạn áp lên mình, mà nếu nhìn kỹ, đến từ một sự sợ hãi cũ chứ không phải từ giá trị thật?",
    ],
  },
  {
    id: "thai-tue",
    name: "Thái Tuế",
    stars: ["Thái Tuế"],
    match: "all",
    layers: {
      truyenthong: {
        title: "Sao của năm — trục danh phận",
        body: "Thái Tuế là sao chủ trục thời gian + danh phận trong năm. Cung có Thái Tuế thường liên quan đến sự thật, lẽ phải, danh chính. Có thể có thị phi, nhưng nếu đứng trên sự thật thì vững.",
      },
      tamly: {
        title: "Bộ lọc sự giả",
        body: "Bên trong có một radar bắt sự không thật — của người khác và của chính mình. Người này khó dối lòng. Shadow side: dễ sinh khắt khe khi người khác chưa thể chân thật như mình.",
      },
      tamlinh: {
        title: "Người gác Sự Thật",
        body: "Linh hồn được giao nhiệm vụ giữ một tần số chân thật giữa thế giới đầy mặt nạ. Sứ mệnh không phải vạch trần ai, mà 'có mặt' như một điểm chuẩn — đứng đó, người gặp tự thấy mình thiếu hay đủ.",
      },
    },
    questions: [
      "Có lần bạn cảm thấy ai đó không thật, dù họ chưa làm gì — sau đó hóa ra đúng. Bạn dựa vào tín hiệu nào?",
      "Bạn có khắt khe với sự không thật của người khác hơn của chính mình không?",
    ],
  },
];

const STAR_ALIASES: Record<string, string[]> = {
  "Triệt": ["Triệt Lộ", "Triệt"],
  "Triệt Lộ": ["Triệt Lộ", "Triệt"],
  "Thiên Riêu": ["Thiên Riêu", "Thiên Diêu"],
  "Thiên Diêu": ["Thiên Riêu", "Thiên Diêu"],
};

function starsAtPalaceMatch(starsInPalace: Set<string>, target: string): boolean {
  if (starsInPalace.has(target)) return true;
  const aliases = STAR_ALIASES[target];
  if (aliases) return aliases.some((a) => starsInPalace.has(a));
  return false;
}

export function detectClusters(starsInPalace: string[]): ClusterMatch[] {
  const set = new Set(starsInPalace);
  const matches: ClusterMatch[] = [];

  for (const def of CLUSTERS) {
    const present = def.stars.filter((s) => starsAtPalaceMatch(set, s));
    let matched = false;
    if (def.match === "all") matched = present.length === def.stars.length;
    else if (def.match === "any-2-of-3") matched = present.length >= 2;
    else if (def.match === "any-3-of-4") matched = present.length >= 3;

    if (matched) {
      matches.push({
        id: def.id,
        name: def.name,
        stars: present,
        layers: def.layers,
        questions: def.questions,
      });
    }
  }

  return matches;
}
