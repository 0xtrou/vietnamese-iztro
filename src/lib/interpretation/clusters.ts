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
        title: "Tự chủ mạnh, dễ giữ hình ảnh",
        body: "Có khả năng giữ bình tĩnh và tự kiểm soát tốt. Mặt khuất là khó cho phép mình yếu, vì sợ mất hình ảnh vững vàng.",
      },
      tamlinh: {
        title: "Trục tự chủ mạnh",
        body: "Cách cục này có thể đọc như một trục tự chủ mạnh: biết giữ mình, biết chứa việc, nhưng cần học mở lòng thay vì tự cô lập.",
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
        title: "Giữ nguyên tắc mà không tự giam mình",
        body: "Giữ nguyên tắc mà không tự nhốt mình trong nguyên tắc. Khi căng, cần tách ham muốn khỏi sự dồn nén để chọn phản ứng rõ hơn.",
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
        body: "Cách cục này gợi một đời sống cần có 'tể tướng nội tâm': lý trí biết phân định, hoặc người thầy/người cố vấn xuất hiện đúng lúc. Bài học là không từ chối sự trợ giúp đó vì sĩ diện 'tự lực'.",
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
        body: "Bản năng cần liên tục lột xác. Sự ổn định lâu dài tạo cảm giác bí bách. Có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại. Mặt khuất: phá hoại quan hệ ổn định để tránh đối diện với cảm giác 'tù túng' — cần nhận ra đó là cảm giác bên trong, không phải lỗi của hoàn cảnh.",
      },
      tamlinh: {
        title: "Nhiều lần đổi hướng để làm lại",
        body: "Một khuôn mẫu nhiều lần đổi hướng: kết thúc cái cũ để làm lại. Điểm cần giữ là phân biệt đổi mới có chủ đích với phá vỡ vì bí bách.",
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
        body: "Cảm xúc và tư duy đan vào nhau — khó tách rạch ròi. Có khả năng đọc người rất tinh, nhưng cũng dễ bị quá tải khi tiếp xúc với bầu khí nặng. Bài học là phân ranh giới: cảm nhận cho người, nhưng không gánh thay họ.",
      },
      tamlinh: {
        title: "Khả năng nâng đỡ mềm",
        body: "Cụm này nghiêng về quan sát tinh, lắng nghe và hỗ trợ người khác. Giá trị nằm ở sự có mặt đúng lúc, không chỉ ở thành tích vật chất.",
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
        title: "Tập nhìn lại tiếng phán xét bên trong",
        body: "Tổ hợp này dễ khiến đương số tin tiếng tự phán xét là sự thật. Khi biết lùi lại quan sát, đó chỉ còn là một khuôn mẫu cần nhận diện.",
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
        title: "Bài học về sự tạm bợ của kết quả",
        body: "Cặp sao này nhắc rằng kế hoạch, tài sản hay quan hệ đều có thể đổi dạng. Vẫn xây dựng, nhưng bớt bám chặt vào một kết quả cố định.",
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
        body: "Đây là nỗi buồn nền rộng hơn chuyện cá nhân. Người mang cụm này thường cảm nhận được tính vô thường rất sớm. Có thể bị đánh giá là 'sến' hoặc 'tiêu cực', nhưng thực ra là một dạng tinh tế.",
      },
      tamlinh: {
        title: "Lời nhắc nhở về vô thường",
        body: "Khốc Hư như một tiếng chuông nhỏ nhắc rằng mọi trạng thái đều sẽ qua. Nhờ vậy người đọc bớt say với hình tướng tạm thời.",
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
        body: "Long Trì biểu trưng nguồn nước thanh, Hoa Cái là vương miện. Cụm này mang vẻ đẹp tinh tế, có thị hiếu thẩm mỹ riêng, không hòa lẫn với đám đông. Lĩnh vực này thường có tính độc đáo, không dễ thay thế.",
      },
      tamly: {
        title: "Kiêu hãnh ngầm — và cô độc của người có thị hiếu riêng",
        body: "Bên trong có một sự kiêu hãnh không phô trương. Không cần ai công nhận để biết mình khác. Mặt khuất: cô độc không phải vì thiếu người, mà vì khó tìm người cùng nhịp cảm. Phải canh chừng cảm giác 'trên người khác'.",
      },
      tamlinh: {
        title: "Dấu ấn của phẩm cách cổ điển",
        body: "Long Trì và Hoa Cái có thể đọc như dấu ấn của phẩm cách cổ điển, thị hiếu riêng và chiều sâu tu dưỡng. Việc cần giữ là sự thanh nhã ấy giữa đời sống nhiều tạp âm.",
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
        title: "Tứ Linh — giữ phẩm cách giữa môi trường nhiễu",
        body: "Khi Tứ Linh hội đủ, cách đọc nên nhấn vào khả năng giữ chuẩn mực, gu và ranh giới trong môi trường phức tạp.",
      },
      tamly: {
        title: "Hệ miễn dịch tâm lý",
        body: "Vô thức có một 'lớp lọc' tự động — những môi trường nhiễu, thô hoặc thiếu lành mạnh khó giữ đương số ở lại lâu. Người này thường tự nhiên rời xa các nơi nhiễu loạn, không cần phải 'cố gắng' để giữ mình.",
      },
      tamlinh: {
        title: "Phẩm cách được giữ giữa nhiễu động",
        body: "Tứ Linh như một lớp giữ phẩm cách, giúp đương số không dễ đánh mất trục giữa môi trường nhiễu. Việc cần làm không phải chiến thắng ai, mà là giữ được điểm tĩnh như một mỏ neo.",
      },
    },
    questions: [
      "Bạn có nhận thấy mình tự nhiên rời khỏi môi trường nhiễu, thiếu lành mạnh hoặc không hợp khí, dù không hề lý luận tại sao không?",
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
        body: "Cách cục này tiếp cận sự thật qua cái đẹp: thơ, nhạc, chữ nghĩa hoặc nghệ thuật có thể mở hiểu biết nhanh hơn lý thuyết khô. Việc sáng tạo nội dung trong trẻo có thể trở thành nguồn nâng đỡ cho người khác.",
      },
    },
    questions: [
      "Khi cảm xúc dồn nén, viết ra hay vẽ ra giúp bạn nhiều hơn nói chuyện trực tiếp không?",
      "Một tác phẩm (sách, phim, nhạc) đã thay đổi bạn — nó thuyết phục bạn bằng lý lẽ hay bằng vẻ đẹp?",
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
        body: "Cặp sao quý nhân — người đỡ đầu, người dẫn dắt, người mở cửa. Lĩnh vực này thường có 'gặp đúng người đúng lúc' — không chỉ là tình cờ, mà là dấu hiệu cung này có duyên được nâng đỡ.",
      },
      tamly: {
        title: "Bản năng hấp dẫn người trợ lực",
        body: "Có một sự dễ chịu vô thức khiến người khác muốn giúp. Phải cẩn thận: đừng mặc nhiên xem sự giúp đỡ là quyền — và đừng cảm thấy mình 'kém cỏi' vì không tự lực 100%.",
      },
      tamlinh: {
        title: "Duyên gặp người nâng đỡ",
        body: "Cụm Khôi Việt thường gợi những lần được người có kinh nghiệm mở đường. Điều quan trọng là biết nhận sự giúp đỡ và sau này cũng trở thành người nâng đỡ người khác.",
      },
    },
    questions: [
      "Một người dẫn dắt từng định hình cuộc đời bạn — bạn đã thực sự cảm ơn họ chưa?",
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
        body: "Đường đời thường có những nhóm người cùng nâng đỡ nhau. Bài học ở đây là biết nhận sự hỗ trợ và cũng trở thành chỗ dựa cho người khác.",
      },
    },
    questions: [
      "Bạn phát huy rõ hơn khi tự xử lý một mình hay khi có người đồng hành đáng tin bên cạnh? Lần cuối bạn thừa nhận điều đó với chính mình?",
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
        body: "Vô thức tin rằng mình sẽ được ổn. Niềm tin đó tự nó là một nguồn lực — giúp bạn không hoảng loạn khi gặp khó khăn vật chất. Cần cảnh giác: đừng để sự an tâm thành ỷ lại.",
      },
      tamlinh: {
        title: "Nguồn nuôi dưỡng tinh thần",
        body: "Cụm này biến lĩnh vực đó thành một nguồn nuôi dưỡng — không chỉ cho mình mà còn cho người khác. Nếu mở ra, thời gian, không gian và sự hiện diện của bạn có thể nâng đỡ nhiều người đang thiếu an tinh thần.",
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
        body: "Triệt là sao chặn dứt — khi xuất hiện ở cung nào, dòng khí cung đó bị 'cắt' một đoạn. Có thể là chậm phát, có thể là biến chuyển bất ngờ. Không nên đọc là hỏng; đây là nhịp tạm dừng để đổi hướng hoặc nhìn lại.",
      },
      tamly: {
        title: "Cơ chế phanh khẩn cấp",
        body: "Khi cảm xúc/suy nghĩ trong lĩnh vực này lên cao trào, có một cơ chế nội tại 'cắt' đột ngột. Đương số có cơ chế tách khỏi cơn cuốn, lùi lại để nhìn rõ hơn. Đây là phần bảo hộ đáng quý — nhiều người không có cơ chế này nên rơi vào vòng xoáy không lối ra.",
      },
      tamlinh: {
        title: "Cửa lùi lại để quan sát",
        body: "Triệt như một cửa lùi lại: khi đời sống quá nhiễu, nó buộc cung này chậm lại để đương số tách khỏi vai diễn và nhìn rõ hơn. Bài học: học cách lùi lại chủ động, không chờ biến cố buộc mình phải dừng.",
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
        title: "Chuyển hóa cơn nóng",
        body: "Cụm này tạo cường độ cảm xúc cao. Khi có kênh xả và mục tiêu rõ, nó thành động lực thay đổi; khi không có, nó dễ thành phản ứng bốc đồng hoặc tự làm mình kiệt sức.",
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
        body: "Cặp này rèn năng lực dứt khoát từ bên trong. Khi không rõ với chính mình, mọi quyết định ra ngoài đều mơ hồ. Bài học: không cần né cũng không cần tấn công — chỉ cần biết rõ mình.",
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
        body: "Căng thẳng này buộc đương số học cách hiểu cơ thể và tâm trí mình một cách chân thật. Không phủ nhận dục vọng, không nuông chiều bất tận. Đi qua, không đi vào.",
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
        body: "Bên trong có một bộ cảm nhận rất nhạy với điều không thật — của người khác và của chính mình. Người này khó dối lòng. Mặt khuất: dễ sinh khắt khe khi người khác chưa thể chân thật như mình.",
      },
      tamlinh: {
        title: "Người gác Sự Thật",
        body: "Cách cục này gợi bài học giữ sự chân thật giữa những hoàn cảnh nhiều mặt nạ. Không cần vạch trần ai; chỉ cần giữ được trục đúng của mình, người gặp tự soi lại phần thiếu hay đủ.",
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
