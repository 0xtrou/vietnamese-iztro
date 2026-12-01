import type { ClusterMatch, Layer, NarrativeBlock } from "./types";
import { type ChartStars, giapBranches, starsAt, tamPhuongBranches } from "./chart-stars";

/**
 * scope:
 * - "dong-cung": các sao cùng đóng ở cung đang xem.
 * - "tam-phuong": các sao nằm trong tam phương tứ chính của cung, và cung đang xem
 *   phải có ít nhất một sao của bộ (để cụm gắn với cung đó, không nổ đều cả 4 cung).
 * - "giap": các sao đứng ở hai cung kề, kẹp cung đang xem.
 */
type ClusterScope = "dong-cung" | "tam-phuong" | "giap";

interface ClusterDef {
  id: string;
  name: string;
  stars: string[];
  match: "all" | "any-2-of-3";
  scope: ClusterScope;
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const CLUSTERS: ClusterDef[] = [
  {
    id: "tu-phu",
    name: "Tử Vi – Thiên Phủ",
    stars: ["Tử Vi", "Thiên Phủ"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Tử Phủ đồng cung: người cầm lái và cái kho",
        body: "Tử Vi là sao đế, chủ việc định hướng và đứng ra quyết. Thiên Phủ là sao kho, chủ việc gom giữ và bao bọc. Hai sao chỉ đồng cung ở Dần hoặc Thân. Mảng đời sống nơi cung này thường tự lo được cho mình, có của để dựa, ít phải giành giật. Người xung quanh hay tìm đến đây để nhờ che chắn, và người có cung này cũng quen nhận vai đó.",
      },
      tamly: {
        title: "Vững vàng và nỗi ngại tỏ ra yếu",
        body: "Ở mảng này, người có cung Tử Phủ giữ bình tĩnh khá giỏi và tự kiềm chế được mình. Họ hay là người đứng ra thu xếp khi mọi người rối. Khi nghịch, họ khó cho phép mình yếu, vì sợ mất hình ảnh vững vàng đã quen giữ. Mệt cũng ít nói, lo cũng tự ôm.",
      },
      tamlinh: {
        title: "Một trục tự chủ vững",
        body: "Tử Phủ có thể đọc như một cái gốc tự chủ vững: biết giữ mình, biết gánh việc. Gốc ấy che chở được nhiều người, nhưng cũng có lúc thành bức tường ngăn người khác lại gần. Biết mở lòng đúng lúc là một cách tu tâm, và không làm cái gốc ấy yếu đi.",
      },
    },
    questions: [
      "Giữa một cuộc tranh chấp, bạn thường giữ bình tĩnh hơn người khác. Có khi nào sự bình tĩnh đó đang che một điều bạn dồn nén?",
      "Lần gần nhất bạn để ai đó thấy mình thật sự yếu là khi nào?",
    ],
  },
  {
    id: "liem-phu",
    name: "Liêm Trinh – Thiên Phủ",
    stars: ["Liêm Trinh", "Thiên Phủ"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Liêm Phủ đồng cung: lửa giữ trong kho",
        body: "Liêm Trinh thuộc Hỏa, chủ nguyên tắc, khát vọng và sự cứng rắn. Thiên Phủ thuộc Thổ, là cái kho kín đáo. Hai sao đồng cung ở Thìn hoặc Tuất. Mảng đời sống này có sức tổ chức và kỷ luật chắc, nhưng không phô ra ngoài. Người có cung này thường vạch ranh giới rõ và khó bị người khác xoay theo ý họ.",
      },
      tamly: {
        title: "Ham muốn mạnh, kiểm soát chặt",
        body: "Bên trong là khao khát mạnh và một bộ nguyên tắc rất rạch ròi, phần của Liêm Trinh. Song bản năng Thiên Phủ lại muốn giấu kín, giữ chặt. Hai lực này kéo nhau: một bên muốn bùng lên, một bên muốn nén xuống. Khi giữ được nhịp, đó là sự điềm tĩnh có lửa. Khi nén quá lâu, phản ứng có thể bật ra đột ngột, làm chính người trong cuộc cũng bất ngờ.",
      },
      tamlinh: {
        title: "Giữ nguyên tắc mà không tự giam mình",
        body: "Cặp sao này có thể đọc như bài học giữ nguyên tắc mà không tự nhốt mình trong nguyên tắc. Lúc căng, khi một lời góp ý chạm vào lòng tự ái, phân biệt được điều mình thật sự muốn với điều mình đang đè xuống thì phản ứng ra từ chỗ tỉnh hơn.",
      },
    },
    questions: [
      "Có nguyên tắc nào bạn không chịu nhân nhượng dù phải trả giá đắt? Nó đang bảo vệ bạn hay đang giam bạn lại?",
      "Khi thấy trong lòng sắp đầy, bạn thường giải toả ra sao, hay vẫn tiếp tục nén?",
    ],
  },
  {
    id: "tu-tuong",
    name: "Tử Vi – Thiên Tướng",
    stars: ["Tử Vi", "Thiên Tướng"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Tử Tướng đồng cung: vua có tể tướng",
        body: "Tử Vi là sao đế, Thiên Tướng là sao ấn, người giữ phép tắc và lo việc cho vua. Hai sao đồng cung ở Thìn hoặc Tuất. Mảng đời sống này thường có trật tự rõ, có quy củ, và có người đồng hành đáng tin. Cách này hợp với việc điều phối, dàn xếp, đứng giữa nhiều bên.",
      },
      tamly: {
        title: "Cái tôi cần một người giữ phép bên trong",
        body: "Tử Vi trả lời câu mình là ai, Thiên Tướng đưa ra khuôn phép để cư xử. Khi thuận, hai bên cân, người này tự tin mà vẫn có chừng mực. Khi nghịch, họ dễ dựa quá nhiều vào quy tắc bên ngoài, vào lễ nghĩa và kỳ vọng của người khác, để biết mình có giá trị hay không.",
      },
      tamlinh: {
        title: "Vua không đi một mình",
        body: "Tử Tướng có thể đọc như lời gợi rằng đời này cần một người giữ lẽ phải bên cạnh: lý trí biết phân định, hoặc một người thầy, người cố vấn đến đúng lúc. Từ chối sự giúp đỡ ấy chỉ để tỏ ra tự lực là tự làm mình nghèo đi, và bỏ lỡ một mối duyên lành.",
      },
    },
    questions: [
      "Ai là người mà ý kiến của họ thật sự làm bạn đổi quyết định?",
      "Bạn có dễ nhận sự giúp đỡ không, hay coi việc cần người khác là một kiểu yếu?",
    ],
  },
  {
    id: "sat-pha-tham",
    name: "Sát Phá Tham",
    stars: ["Thất Sát", "Phá Quân", "Tham Lang"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Bộ Sát Phá Tham: đổi thay và khai phá",
        body: "Thất Sát chủ quyết đoán, cắt đứt. Phá Quân chủ phá cái cũ để dựng cái mới. Tham Lang chủ ham muốn và sức hút. Ba sao này luôn đứng ở tam hợp của nhau nên thường đi thành bộ (đây là cách gom nhóm theo vòng tam hợp; Tân Biên chỉ nhắc nhóm Sát, Phá, Liêm, Tham, không đặt tên thành một cách cục). Mảng đời sống có bộ này hay chuyển động, ít chịu yên một chỗ. Nó hợp với vai mở đường, làm lại từ đầu, đứng mũi chịu sào lúc mọi thứ đang đổi.",
      },
      tamly: {
        title: "Nhu cầu làm mới mình",
        body: "Có một nhu cầu liên tục làm mới mình. Ổn định quá lâu dễ sinh cảm giác bí bách. Đôi khi người này tự đẩy mình vào khủng hoảng để có cớ bắt đầu lại. Khi nghịch, họ phá một mối quan hệ hay một công việc đang yên chỉ để thoát cảm giác tù túng, trong khi sự tù túng ấy nằm ở bên trong nhiều hơn là ở hoàn cảnh.",
      },
      tamlinh: {
        title: "Nhiều lần đổi hướng để làm lại",
        body: "Bộ sao này có thể đọc như nếp đời nhiều lần khép cái cũ để mở cái mới. Đổi hướng vì đã hiểu ra khác với đập bỏ vì bí bách, dù bề ngoài hai việc giống nhau. Buông cái cũ cho trọn, không mang giận theo, thì lần làm lại sau nhẹ lòng hơn.",
      },
    },
    questions: [
      "Lần gần nhất bạn cố ý bỏ một thứ đang ổn để bắt đầu lại, đó là can đảm hay là trốn chạy?",
      "Có phần nào trong bạn không chịu ở yên? Nó đang che chở điều gì?",
    ],
  },
  {
    id: "co-nguyet-dong-luong",
    name: "Cơ Nguyệt Đồng Lương",
    stars: ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Cách Cơ Nguyệt Đồng Lương: nghĩ sâu và nâng đỡ",
        body: "Thiên Cơ chủ mưu tính, xoay xở khéo. Thái Âm chủ cảm nhận tinh và đời sống nội tâm. Thiên Đồng chủ sự hoà nhã, dễ chịu. Thiên Lương chủ che chở và bao dung. Đọc theo hướng phản chiếu, mảng đời sống này nghiêng về tư vấn, dạy học, nghiên cứu, chăm sóc người khác hơn là mạo hiểm.",
      },
      tamly: {
        title: "Tâm trí mềm, nhạy và dễ quá tải",
        body: "Cảm xúc và suy nghĩ đan vào nhau, khó tách rạch ròi. Người này đọc người rất tinh, thấy được điều người khác chưa nói. Mặt kia là dễ mệt khi phải ở lâu trong bầu không khí nặng nề. Họ hay nhận phần lo của người khác về mình. Ranh giới giúp họ cảm cho người mà không gánh thay người.",
      },
      tamlinh: {
        title: "Sức nâng đỡ lặng lẽ",
        body: "Bộ sao này nghiêng về quan sát, lắng nghe và đỡ người khác đứng dậy. Có thể đọc nó như lời gợi rằng giá trị của một đời người không chỉ đo bằng thứ làm ra, mà còn bằng việc có mặt đúng lúc cho ai đó. Đó cũng là cách gieo phúc đức lặng lẽ.",
      },
    },
    questions: [
      "Sau khi nghe người khác kể nỗi đau của họ, bạn có thấy mệt một cách khác thường không?",
      "Bạn có hay nghi ngờ giá trị của mình vì thấy mình làm ra không đủ nhiều như người khác?",
    ],
  },
  {
    id: "ki-da-hinh",
    name: "Hóa Kỵ – Đà La – Thiên Hình",
    stars: ["Hóa Kỵ", "Đà La", "Thiên Hình"],
    match: "any-2-of-3",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Vướng mắc kéo dài và kỷ luật khắt khe",
        body: "Hóa Kỵ là chỗ bám, chỗ nén, chỗ khó buông. Đà La là sát tinh thuộc Kim, làm việc đi vòng, kéo dài, khó dứt. Thiên Hình thuộc Hỏa, mang sắc thái luật lệ, kỷ cương, sự nghiêm. Mảng đời sống này hay gặp cản trở và phải đi qua nhiều khúc quanh. Đổi lại, điều đạt được ở đây thường có chiều sâu, vì đã phải trả bằng sự bền bỉ.",
      },
      tamly: {
        title: "Vị quan toà bên trong",
        body: "Hóa Kỵ tạo bất mãn ngầm, Đà La khiến tâm trí nghĩ đi nghĩ lại một vết thương cũ, Thiên Hình tự xét mình rất gắt. Gộp lại, chúng dựng lên một vị quan toà bên trong, lúc nào cũng soi và ít khi tha cho chính mình. Khi thuận, đó là sự nghiêm túc, làm việc gì cũng kỹ. Khi nghịch, họ coi những lời tự kết tội ấy như sự thật về bản thân.",
      },
      tamlinh: {
        title: "Nhìn lại tiếng phán xét bên trong",
        body: "Tổ hợp này dễ khiến người có cung này tin tiếng tự phán xét là sự thật. Khi lùi một bước, có thể thấy đó chỉ là một giọng quen, lặp đi lặp lại từ lâu. Khi được nhận ra, giọng ấy bớt quyền ra lệnh, và lòng bớt nặng.",
      },
    },
    questions: [
      "Giọng nào trong đầu phán xét bạn gắt nhất? Nó nghe giống ai trong đời thật của bạn?",
      "Khi thấy mình đang nghĩ đi nghĩ lại một vết thương cũ, điều gì ở đó còn chưa được nhìn cho xong?",
    ],
  },
  {
    id: "khong-kiep",
    name: "Địa Không – Địa Kiếp",
    stars: ["Địa Không", "Địa Kiếp"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Không Kiếp: hụt hẫng bất ngờ",
        body: "Địa Không và Địa Kiếp là cặp sát tinh chủ hao hụt và tách rời đột ngột. Mảng đời sống có cặp này dễ gặp chuyện đảo lộn không báo trước: kế hoạch đổ, tiền của hao, một mối quan hệ đứt ngang. Cũng cặp sao này cho lối nghĩ khác người, dám bỏ khuôn cũ. Cách đọc truyền thống khuyên ở mảng này đừng bám quá chặt vào một kết quả cụ thể.",
      },
      tamly: {
        title: "Cảm giác nền móng có thể sụp",
        body: "Bên dưới có một linh cảm dai dẳng rằng mọi thứ có thể sụp, đôi khi chẳng vì lý do gì rõ. Để tự vệ, người này có thể không dốc hết lòng vào điều gì. Khi thuận, đó là sự tỉnh táo, ít ảo tưởng. Khi nghịch, thận trọng biến thành tự cách ly, giữ khoảng cách cả với những người đáng tin.",
      },
      tamlinh: {
        title: "Kết quả nào cũng tạm",
        body: "Không Kiếp có thể đọc như lời nhắc rằng kế hoạch, tài sản hay quan hệ đều có lúc đổi dạng. Vẫn xây, vẫn gắn bó, nhưng nắm nhẹ tay hơn. Gieo là phần của mình, còn gặt được bao nhiêu thì không nắm hết trong tay. Thứ còn lại sau mỗi lần mất là cách mình đứng dậy.",
      },
    },
    questions: [
      "Có lần nào một thứ bạn dồn rất nhiều công sức bị mất sạch? Sau đó cách bạn gắn bó với mọi thứ đổi ra sao?",
      "Bạn có giữ lại một phần mình không cho ai chạm tới, để phòng ngày họ rời đi?",
    ],
  },
  {
    id: "khoc-hu",
    name: "Thiên Khốc – Thiên Hư",
    stars: ["Thiên Khốc", "Thiên Hư"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Khốc Hư: một nốt buồn nền",
        body: "Khốc là khóc, Hư là trống rỗng, hao hụt. Cặp này không nhất thiết báo biến cố lớn. Nó giống một nốt buồn nền: mảng đời sống này có một lớp xót xa ngay cả khi bề ngoài mọi thứ vẫn yên.",
      },
      tamly: {
        title: "Nỗi buồn nền, không phải trầm cảm",
        body: "Đây là một nỗi buồn rộng hơn chuyện riêng. Người có cung này thường cảm nhận rất sớm rằng mọi thứ rồi cũng qua. Người ngoài có thể chê là bi quan hay uỷ mị. Thật ra đó là một kiểu nhạy cảm tinh, nhìn được mặt mong manh của đời. Khi không có chỗ để nói ra, nỗi buồn ấy dễ đọng lại thành mệt mỏi kéo dài.",
      },
      tamlinh: {
        title: "Lời nhắc về vô thường",
        body: "Khốc Hư có thể đọc như một tiếng chuông nhỏ nhắc rằng trạng thái nào rồi cũng qua. Nghe được tiếng chuông ấy, người ta bớt bám vào những gì tạm thời, và trân trọng hơn lúc đang có. Buông được chút nào là nhẹ lòng chút ấy.",
      },
    },
    questions: [
      "Có một nỗi buồn nền trong bạn. Bạn nhận nó là một phần của mình, hay luôn cố xua đi?",
      "Khi mọi thứ đang vui, có lúc nào bạn thoáng nghĩ rồi chuyện này cũng sẽ hết?",
    ],
  },
  {
    id: "long-hoa",
    name: "Long Trì – Hoa Cái",
    stars: ["Long Trì", "Hoa Cái"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Long Trì gặp Hoa Cái: vẻ thanh và sự trang trọng",
        body: "Tân Biên tả Long Trì (Thủy) là thông minh, ôn hòa, vui vẻ; Hoa Cái (Kim) là đẹp đẽ, bên ngoài có vẻ uy nghi, chủ quyền thế và lợi cho việc cầu công danh. Hoa Cái là cái lọng hoa che trên đầu người quyền quý, gợi sự trang trọng và một chút cách biệt. Cặp này mang gu thẩm mỹ riêng, khó lẫn vào đám đông.",
      },
      tamly: {
        title: "Kiêu hãnh ngầm và nỗi cô đơn của người có gu riêng",
        body: "Bên trong có một sự kiêu hãnh không ồn ào. Người này không cần ai công nhận mới biết mình khác. Khi nghịch, người này cô đơn, không phải vì thiếu người quanh mình, mà vì khó gặp người cùng nhịp cảm. Từ chỗ thấy mình khác đến chỗ thấy mình hơn người chỉ cách nhau một bước ngắn.",
      },
      tamlinh: {
        title: "Dấu ấn của sự tu dưỡng",
        body: "Long Trì và Hoa Cái có thể đọc như dấu ấn của gu riêng và chiều sâu tu dưỡng. Giữa nhiều tạp âm, việc đáng giữ là sự thanh nhã ấy, mà không để nó thành bức rèm ngăn mình với người khác. Tu tâm không cần xa lánh đời.",
      },
    },
    questions: [
      "Bạn có thấy mình không thuộc về nơi đang đứng không? Cảm giác đó dẫn bạn đi đâu?",
      "Có thứ gì bạn yêu mà không ai quanh bạn hiểu?",
    ],
  },
  {
    id: "tu-linh",
    name: "Tứ Linh (Long Trì, Phượng Các, Bạch Hổ, Hoa Cái)",
    stars: ["Long Trì", "Phượng Các", "Bạch Hổ", "Hoa Cái"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Tứ Linh: giữ chuẩn mực giữa môi trường nhiễu",
        body: "Tứ Linh gồm Long Trì, Phượng Các, Bạch Hổ và Hoa Cái. Tân Biên (Thái Thứ Lang) viết Hoa Cái gặp Hổ, Long, Phượng thì kết hợp thành bộ Tứ Linh, chủ công danh, chức vị, uy quyền. Cách đọc nhấn vào dáng vẻ trang trọng, được người khác nể, và khả năng giữ chuẩn mực, giữ ranh giới trong một môi trường phức tạp.",
      },
      tamly: {
        title: "Bộ lọc tự nhiên",
        body: "Bên trong có một bộ lọc chạy gần như tự động. Môi trường ồn ào, thô hay thiếu lành mạnh khó giữ người này ở lâu. Họ thường tự rời đi mà không cần cố gắng hay giải thích. Mặt kia là dễ bị cho là khó gần, kén chọn, và đôi khi rời đi trước khi kịp hiểu một nơi.",
      },
      tamlinh: {
        title: "Giữ được điểm tĩnh",
        body: "Tứ Linh có thể đọc như một lớp giữ cho người có cung này không dễ mất trục giữa môi trường nhiễu. Việc ở đây không phải hơn thua với ai, mà là giữ được một điểm tĩnh trong lòng để quyết định không bị cuốn theo ồn ào bên ngoài. Giữ được điểm tĩnh ấy cũng là một cách tu tâm.",
      },
    },
    questions: [
      "Bạn có thấy mình tự rời khỏi những môi trường ồn ào, thiếu lành mạnh hay không hợp, dù chưa từng nghĩ kỹ vì sao?",
      "Giữa đám đông xô bồ, bạn có một điểm tĩnh bên trong không bị cuốn theo không? Bạn nhận ra nó từ khi nào?",
    ],
  },
  {
    id: "xuong-khuc",
    name: "Văn Xương – Văn Khúc",
    stars: ["Văn Xương", "Văn Khúc"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Xương Khúc: chữ nghĩa và nghệ thuật",
        body: "Văn Xương thuộc Kim, nghiêng về chữ viết, hệ thống, lý lẽ. Văn Khúc thuộc Thủy, nghiêng về cảm xúc, nghệ thuật, lời nói có duyên. Hai sao đồng cung ở Sửu hoặc Mùi. Mảng đời sống này thuận cho học hành, viết lách, làm nghệ thuật, và những việc cần diễn đạt tinh tế.",
      },
      tamly: {
        title: "Hiểu mình qua chữ và cái đẹp",
        body: "Người này hiểu một điều bằng cách viết nó ra hoặc kể nó ra. Cảm xúc được tiêu hoá qua chữ, qua nhạc, qua hình. Khi có kênh diễn đạt hợp, họ sáng và nhẹ. Khi không có, mọi thứ dễ tắc lại bên trong, hoặc chỉ còn là lời hay mà thiếu việc làm theo.",
      },
      tamlinh: {
        title: "Hiểu biết đến qua cái đẹp",
        body: "Xương Khúc có thể đọc như một lối đến gần điều chân thật qua cái đẹp. Một câu thơ, một bản nhạc có khi chạm tới điều mà lý lẽ khô không chạm được. Những gì người có cung này viết hay làm ra một cách trong trẻo có thể thành chỗ nương cho người khác, như một việc thiện lặng lẽ.",
      },
    },
    questions: [
      "Khi cảm xúc dồn nén, viết ra hay vẽ ra có giúp bạn hơn là nói chuyện trực tiếp không?",
      "Một cuốn sách, bộ phim hay bản nhạc từng thay đổi bạn, nó thuyết phục bạn bằng lý lẽ hay bằng vẻ đẹp?",
    ],
  },
  {
    id: "khoi-viet",
    name: "Thiên Khôi – Thiên Việt",
    stars: ["Thiên Khôi", "Thiên Việt"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Khôi Việt: người mở cửa",
        body: "Thiên Khôi và Thiên Việt là cặp sao quý nhân: người đỡ đầu, người dẫn đường, người mở cửa. Khôi là dương, Việt là âm, một cặp bổ cho nhau. Ở mảng đời sống này hay có chuyện gặp đúng người vào đúng lúc, và cách đọc truyền thống coi đó là nơi dễ được nâng đỡ.",
      },
      tamly: {
        title: "Sức hút với người muốn giúp",
        body: "Có một nét dễ mến tự nhiên khiến người khác muốn giúp. Khi thuận, cửa thường mở ra nhanh hơn. Khi nghịch có hai đầu: coi sự giúp đỡ là điều hiển nhiên, hoặc thấy mình kém cỏi vì không tự làm được tất cả.",
      },
      tamlinh: {
        title: "Duyên gặp người nâng đỡ",
        body: "Khôi Việt có thể đọc như duyên gặp người đi trước mở đường. Nhận sự giúp đỡ bằng lòng biết ơn là một nửa. Nửa còn lại là đến lượt mình mở cửa cho người đến sau, vì ơn nhận được cũng cần được trả bằng việc làm.",
      },
    },
    questions: [
      "Một người dẫn đường từng định hình đời bạn, bạn đã thật sự cảm ơn họ chưa?",
      "Hiện bạn đang là người mở cửa cho ai? Họ có biết không?",
    ],
  },
  {
    id: "ta-huu",
    name: "Tả Phù – Hữu Bật",
    stars: ["Tả Phù", "Hữu Bật"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Tả Hữu: hai cánh tay trợ lực",
        body: "Tả Phù và Hữu Bật là hai trợ tinh, tượng trưng cho người giúp việc, cộng sự, đồng đội. Hai sao đồng cung ở Sửu hoặc Mùi. Mảng đời sống này hợp với làm việc nhóm, có người sát cánh, ít khi phải xoay xở một mình.",
      },
      tamly: {
        title: "Hăng hái nhất khi có đồng đội",
        body: "Sức làm việc và tinh thần của người này phụ thuộc khá nhiều vào việc có người cùng làm hay không. Khi bị tách lẻ, họ dễ chùng xuống. Khi thuận, họ biết phối hợp, biết chia việc. Khi nghịch, họ khó tự đứng khi thiếu người, và đôi lúc lẫn lộn người quen với người thật sự cùng chí hướng.",
      },
      tamlinh: {
        title: "Không đi một mình",
        body: "Tả Hữu có thể đọc như lời gợi rằng con đường này thường có những người đỡ nhau đi. Biết nhận sự giúp đỡ, và biết làm chỗ dựa cho người khác, là hai mặt của cùng một duyên lành. Cho và nhận ở đây nằm trong cùng một vòng gieo gặt.",
      },
    },
    questions: [
      "Bạn làm việc trọn sức hơn khi tự xoay xở một mình hay khi có người đáng tin bên cạnh? Lần cuối bạn thừa nhận điều đó với chính mình là khi nào?",
      "Có người đồng đội nào bạn vẫn coi là đương nhiên? Họ có biết bạn quý họ không?",
    ],
  },
  {
    id: "phuc-tru",
    name: "Thiên Phúc – Thiên Trù",
    stars: ["Thiên Phúc", "Thiên Trù"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Phúc Trù: được nuôi dưỡng",
        body: "Thiên Phúc chủ sự an lành, phần nâng đỡ ngầm. Thiên Trù là bếp trời, chủ chuyện ăn uống, cơm áo. Cặp này mang ý ấm no, được chăm. Mảng đời sống này thường không thiếu những nhu cầu căn bản, và cũng hay gắn với việc nấu nướng, chăm sóc người khác.",
      },
      tamly: {
        title: "Niềm tin rằng mình sẽ ổn",
        body: "Bên dưới có một niềm tin rằng rồi mình sẽ ổn. Chính niềm tin ấy là một nguồn lực, giúp người này không hoảng khi gặp khó về vật chất. Khi nghịch, sự yên tâm dễ trượt thành ỷ lại, chờ mọi thứ tự đến thay vì tự tay lo.",
      },
      tamlinh: {
        title: "Nguồn phúc nuôi người quanh mình",
        body: "Phúc Trù có thể đọc như một nguồn nuôi dưỡng, không chỉ cho mình mà cho cả người quanh mình. Thời gian, không gian và sự có mặt của người có cung này có thể làm ấm những ai đang thiếu chỗ yên. Đó là phúc đức được vun từ những việc nhỏ hằng ngày.",
      },
    },
    questions: [
      "Bạn có hay là người cho người khác ăn, theo nghĩa rộng: vật chất, lời nói, sự có mặt?",
      "Khi được người khác chăm sóc, bạn nhận lấy hay gạt đi vì nghĩ mình không cần?",
    ],
  },
  {
    id: "trietluu",
    name: "Triệt",
    stars: ["Triệt"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Triệt: phanh gấp",
        body: "Triệt là sao chặn, án ngữ hai cung kề. Cung có Triệt thì việc của cung ấy như bị cắt đi một đoạn: chậm thành, hoặc rẽ ngoặt bất ngờ. Tân Biên (Thái Thứ Lang) viết Triệt chỉ có ảnh hưởng mạnh từ lúc sinh đến khoảng 30 tuổi, sau đó kém dần. Sách cũng luận Triệt đảo chiều theo độ sáng của sao: sao sáng gặp Triệt thì bị che bớt, sao mờ (hãm) gặp Triệt lại thành sáng. Vì vậy không nên đọc Triệt là hỏng. Đó là một nhịp dừng để đổi hướng hoặc nhìn lại.",
      },
      tamly: {
        title: "Cơ chế phanh khẩn cấp",
        body: "Khi cảm xúc hay suy nghĩ về mảng này lên đến đỉnh, có một cơ chế bên trong cắt ngang. Người có cung này tách ra được khỏi cơn cuốn và lùi lại để nhìn. Khi thuận, họ không dễ rơi vào vòng xoáy. Khi nghịch, phanh có khi bật quá sớm, cắt luôn cả những điều đang cần đi tiếp.",
      },
      tamlinh: {
        title: "Lùi lại để nhìn",
        body: "Triệt có thể đọc như một chỗ buộc phải lùi lại: khi đời sống quá ồn, nó buộc cung này chậm xuống để người trong cuộc dừng cuộc chạy đua mà nhìn rõ hơn. Chủ động lùi lại, như một lần chọn buông, thì nhẹ hơn nhiều so với chờ biến cố bắt mình dừng.",
      },
    },
    questions: [
      "Có lúc nào giữa cơn cảm xúc mạnh, bạn bỗng thấy chuyện này như không còn liên quan đến mình nữa?",
      "Bạn có tự chủ động phanh lại được không, hay việc đó luôn xảy ra ngoài ý mình?",
    ],
  },
  {
    id: "hoa-linh",
    name: "Hỏa Tinh – Linh Tinh",
    stars: ["Hỏa Tinh", "Linh Tinh"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Hỏa Linh: hai ngọn lửa",
        body: "Hỏa Tinh và Linh Tinh là cặp sát tinh thuộc Hỏa; Tân Biên tả chung cả hai là \"thâm trầm, nham hiểm\". Một số sách phân biệt thêm: Hỏa lộ ra ngoài, dễ thấy trước (\"Hỏa minh\"), còn Linh kín và bất ngờ (\"Linh ám\"). Mảng đời sống có cặp này mang nhiệt cảm xúc cao, có thể nổ ra hoặc cháy ngầm. Nó ít hợp với nơi đòi hỏi sự điềm đạm kéo dài, mà hợp với việc cần phản ứng nhanh.",
      },
      tamly: {
        title: "Nóng nhanh và uất ức ngầm",
        body: "Bên trong có sự nóng nảy dễ bùng, đồng thời có những uất ức cũ chưa được giải. Khi thuận, họ phản ứng nhanh, dám lên tiếng. Khi nghịch, không có chỗ xả, sức nóng ấy quay vào trong thành tự giày vò, hoặc bùng vào người không liên quan.",
      },
      tamlinh: {
        title: "Chuyển hoá cơn nóng",
        body: "Hỏa Linh có thể đọc như một nguồn nhiệt lớn. Có lối ra và hướng đi rõ, nó thành sức đẩy để thay đổi. Không có, nó thành phản ứng bốc đồng hoặc làm cạn sức chính người mang nó. Nhận ra cơn nóng đang lên trước khi nói hay làm là một cách tu tâm, và tránh được nhiều lời nói về sau phải hối tiếc.",
      },
    },
    questions: [
      "Cơn giận gần nhất của bạn bùng lên vì chuyện hiện tại hay vì một ngọn lửa cũ chưa tắt?",
      "Khi tức giận, bạn có một cách xả lành mạnh không, hay nó thường trút vào người không đáng?",
    ],
  },
  {
    id: "kinh-da",
    name: "Kình Dương – Đà La",
    stars: ["Kình Dương", "Đà La"],
    match: "all",
    scope: "giap",
    layers: {
      truyenthong: {
        title: "Kình Đà: hai kiểu cản trở",
        body: "Kình Dương và Đà La là cặp sát tinh thuộc Kim, luôn đứng hai bên Lộc Tồn, nên cung có Lộc Tồn bị cặp này kẹp từ hai phía. Kình Dương sắc, thẳng, ra mặt. Đà La chậm, vòng vo, kéo dài. Cặp này tạo những trở ngại có lúc thấy rõ, có lúc ngấm ngầm. Việc ở mảng đời sống liên quan hiếm khi đi đường thẳng, nhưng cũng rèn cho người trong cuộc sức chịu đựng.",
      },
      tamly: {
        title: "Hai kiểu phản ứng phòng vệ",
        body: "Kình Dương là bản năng đối đầu thẳng khi bị đe doạ. Đà La là bản năng né đi rồi tích lại trong lòng. Bị kẹp giữa hai lực ấy, người này khó dứt khoát: vừa muốn đối mặt, vừa muốn rút lui. Khi thuận, họ biết lúc nào nên cứng, lúc nào nên mềm. Khi nghịch, họ dùng dằng giữa hai đường mãi không chọn.",
      },
      tamlinh: {
        title: "Nơi rèn sự rõ ràng bên trong",
        body: "Kình Đà có thể đọc như nơi rèn sự dứt khoát từ bên trong. Khi chưa rõ với chính mình, quyết định nào đưa ra ngoài cũng mờ. Không cần né, cũng không cần tấn công. Biết rõ mình muốn gì thì đường đi dần hiện ra, và sống ngay thẳng với chính mình cũng là một cách tu tâm.",
      },
    },
    questions: [
      "Có quyết định nào bạn vừa muốn đối mặt vừa muốn né, đến mức không quyết được? Điều gì trong bạn còn chưa rõ?",
      "Khi bị tổn thương, bạn thường đối đầu thẳng hay im lặng rồi ấm ức?",
    ],
  },
  {
    id: "rieu-hinh",
    name: "Thiên Riêu – Thiên Hình",
    stars: ["Thiên Riêu", "Thiên Hình"],
    match: "all",
    scope: "tam-phuong",
    layers: {
      truyenthong: {
        title: "Riêu Hình: ham muốn và giới luật",
        body: "Thiên Riêu thuộc Thủy, Tân Biên tả là đa nghi, huyễn hoặc, có tín ngưỡng, và dễ lôi về tửu sắc (Riêu đắc địa thì ít bị nhơ nhuốc, hãm địa thì nguy khốn vì tửu sắc). Thiên Hình thuộc Hỏa, dũng mãnh, kỷ luật, và theo sách chế được tính hoa nguyệt, dâm đãng của Đào, Hồng. Gặp nhau, chúng tạo một sức căng giữa điều mình muốn và điều mình cho là phải.",
      },
      tamly: {
        title: "Giằng co bên trong",
        body: "Có những khao khát mạnh, và đồng thời có một vị quan toà khắt khe. Hai lực kéo ngược nhau dễ sinh cảm giác làm gì cũng chưa đúng, lúc nào cũng tự xét mình. Khi thuận, đó là sức tự chủ và sự tỉnh táo trước cám dỗ. Khi nghịch, họ lẫn kỷ luật lành mạnh với sự tự hành hạ, đè nén đến mức cạn sức.",
      },
      tamlinh: {
        title: "Hiểu thân và hiểu tâm",
        body: "Sức căng này có thể đọc như lời mời hiểu cơ thể và tâm trí mình một cách thật thà. Không chối bỏ ham muốn, cũng không chiều nó vô hạn. Thấy ham muốn đi qua mà không bị nó cuốn đi là một bước tu tâm.",
      },
    },
    questions: [
      "Bạn có một khao khát nào không cho phép mình nói ra với ai không? Vì sao bạn cấm chính mình?",
      "Quy tắc nào bạn đặt lên mình mà nếu nhìn kỹ, nó đến từ một nỗi sợ cũ chứ không phải từ giá trị thật?",
    ],
  },
  {
    id: "thai-tue",
    name: "Thái Tuế",
    stars: ["Thái Tuế"],
    match: "all",
    scope: "dong-cung",
    layers: {
      truyenthong: {
        title: "Thái Tuế: lời nói và lẽ phải",
        body: "Thái Tuế là sao đầu vòng Thái Tuế, an theo năm sinh. Cung có Thái Tuế (Hỏa) thường gắn với lời nói, lý lẽ, chuyện đúng sai. Tân Biên tả Thái Tuế là biết xét đoán, hay lý luận, nhưng cũng khinh người, lạnh lùng, ít giao thiệp; gặp Đà, Kỵ thì dễ thị phi, kiện cáo. Mảng đời sống này vì thế dễ có tranh luận, và lời nói thiếu căn cứ dễ thành điều tiếng.",
      },
      tamly: {
        title: "Nhạy với điều không thật",
        body: "Bên trong có một giác quan rất nhạy với điều giả, của người khác lẫn của chính mình. Người này khó dối lòng và khó im lặng trước điều mình cho là sai. Khi nghịch, họ dễ khắt khe, nói thẳng đến mức làm người khác tổn thương, và ít kiên nhẫn với người chưa thể thành thật như mình.",
      },
      tamlinh: {
        title: "Giữ lấy sự thật của mình",
        body: "Thái Tuế có thể đọc như bài học giữ sự thật giữa những hoàn cảnh nhiều mặt nạ. Không cần vạch trần ai. Khi một người giữ được lời nói và việc làm ngay thẳng, người đối diện tự soi lại chỗ thiếu chỗ đủ của họ. Sống ngay thẳng như vậy cũng là gieo một nhân lành.",
      },
    },
    questions: [
      "Có lần bạn thấy ai đó không thật dù họ chưa làm gì, rồi sau đó hoá ra đúng. Bạn đã dựa vào dấu hiệu nào?",
      "Bạn có khắt khe với sự không thật của người khác hơn của chính mình không?",
    ],
  },
];

function isPresent(chart: ChartStars, branches: string[], star: string): boolean {
  return branches.some((b) => starsAt(chart, b).has(star));
}

/**
 * Tìm các cụm sao gắn với cung `branch`. `chart` lấy từ buildChartStars(astrolabe).
 */
export function detectClusters(chart: ChartStars, branch: string): ClusterMatch[] {
  const matches: ClusterMatch[] = [];

  for (const def of CLUSTERS) {
    const branches =
      def.scope === "tam-phuong" ? tamPhuongBranches(branch)
      : def.scope === "giap" ? giapBranches(branch)
      : [branch];
    const present = def.stars.filter((s) => isPresent(chart, branches, s));
    let matched = false;
    if (def.match === "all") matched = present.length === def.stars.length;
    else if (def.match === "any-2-of-3") matched = present.length >= 2;
    if (matched && def.scope === "tam-phuong") {
      matched = present.some((s) => starsAt(chart, branch).has(s));
    }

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
