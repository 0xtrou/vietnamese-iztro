import type { CanXuongBand, CanXuongSeedInterpretation } from "../src/lib/can-xuong-interpretation";

const TABLE_VERSION = "yuan-tiangang-common-cn-v1";
const CONTENT_VERSION = "can-xuong-vi-v1";
const REVIEW_APPROVED_BY: string | null = null;
const REVIEW_APPROVED_AT: string | null = null;
const CITATIONS = [
  {
    source: "Lịch Vạn Sự — thuật cân xương tính số",
    url: "https://lichvansu.wap.vn/tu-van-online/thuat-can-xuong-tinh-so-xem-chi-luong-luan-doan-tu-vi-tong-quat-27355.html",
    note: "Vietnamese table; range commonly 2 lượng 2 chỉ to 7 lượng 1 chỉ.",
  },
  {
    source: "袁天罡称骨歌 / Chinese public reference tables",
    note: "Chinese song tradition used to cross-check 2 lượng 1 chỉ and the 5 lượng 5 chỉ motif.",
  },
];

interface SourceMotif {
  totalChi: number;
  zh: string;
  sourceSummary: string;
  motif: string;
  keywords: string[];
  confidence?: "low" | "medium" | "high";
}

const SOURCE_MOTIFS: SourceMotif[] = [
  { totalChi: 21, zh: "二两一钱", sourceSummary: "Nguồn Hoa đọc qua hình ảnh mây tối, nền vận không thông, phải tìm đất khác để gieo trồng.", motif: "Thân này sinh ra vận chưa thông; đêm trăng mờ mây phủ; vườn cũ khó trồng hoa, phải sang đất vắng trồng tùng.", keywords: ["mây tối", "đổi đất", "tự lực", "khởi đầu nặng"], confidence: "medium" },
  { totalChi: 22, zh: "二两二钱", sourceSummary: "Nguồn Việt và Hoa đều nhấn mạnh thân lạnh, đời sống ban đầu thiếu điểm tựa, nhiều lao lực sinh kế.", motif: "Thân lạnh cốt mỏng, ngày ngày lao lực, ít nơi nương tựa.", keywords: ["lao lực", "thiếu điểm tựa", "sinh kế", "tự nâng"], confidence: "high" },
  { totalChi: 23, zh: "二两三钱", sourceSummary: "Mưu sự khó thành, ít nhờ được họ hàng, chủ đề tha phương cầu thực nổi bật.", motif: "Cốt nhẹ, mưu việc khó thành, ra ngoài làm ăn phiêu bạt.", keywords: ["tha phương", "ít hỗ trợ", "mưu sự khó", "đứng riêng"], confidence: "high" },
  { totalChi: 24, zh: "二两四钱", sourceSummary: "Gia đình và tổ nghiệp không phải điểm tựa chính; mô-típ lưu lạc, tự tìm đường ngoài vùng quen.", motif: "Phúc lộc trong nhà mỏng, họ hàng khó nương, phải lưu lạc nơi xa.", keywords: ["lưu lạc", "tổ nghiệp mỏng", "tự lập", "quê nhà"], confidence: "high" },
  { totalChi: 25, zh: "二两五钱", sourceSummary: "Tổ nghiệp mỏng, quan hệ thân tộc lạnh như than với giá, một đời cần tự giữ lấy mình.", motif: "Nghiệp tổ ít ỏi, họ hàng lạnh nhạt như băng với than, phải tự giữ lấy mình.", keywords: ["tổ nghiệp", "lục thân", "tự giữ", "bền bỉ"], confidence: "high" },
  { totalChi: 26, zh: "二两六钱", sourceSummary: "Áo cơm tìm trong khổ, tự mưu việc không nghỉ; rời quê sớm thì về sau dễ có nền hơn.", motif: "Cơm áo tìm trong gian khó, rời quê ra đi, muộn mới đủ đầy.", keywords: ["rời quê", "khổ trung cầu", "muộn yên", "sinh kế"], confidence: "high" },
  { totalChi: 27, zh: "二两七钱", sourceSummary: "Làm việc ít người cùng bàn, khó dựa tổ tông; một mình một ngựa nên dễ hao sức.", motif: "Một ngựa một thương, ít người bàn bạc, khó nhờ nghiệp tổ.", keywords: ["độc mã", "một mình", "thiếu bàn bạc", "hao sức"], confidence: "high" },
  { totalChi: 28, zh: "二两八钱", sourceSummary: "Đời sống giống cỏ bồng trôi, tổ nghiệp như giấc mộng; đổi chỗ, đổi nếp sống là mô-típ chính.", motif: "Làm việc như cỏ bồng trôi, nghiệp tổ như trong mộng, đổi chỗ đôi ba lần.", keywords: ["phiêu bồng", "dời đổi", "tổ nghiệp mộng", "tái định vị"], confidence: "high" },
  { totalChi: 29, zh: "二两九钱", sourceSummary: "Đầu đời chưa thông, công danh muộn; qua trung vận mới dựng được nền, thường kèm đổi nhà đổi họ trong lời cổ.", motif: "Tuổi trẻ chưa hanh thông, qua bốn mươi mới lập, đổi chỗ đổi tính mới hay.", keywords: ["muộn", "trung vận", "đổi nhà", "kiên trì"], confidence: "high" },
  { totalChi: 30, zh: "三两", sourceSummary: "Lao lực phong trần, đông tây bôn tẩu; siêng năng và tiết kiệm giúp tuổi sau giảm ưu sầu.", motif: "Tất bật kiếm sống trong vất vả, chăm và kiệm thì về già bớt lo.", keywords: ["cần kiệm", "bôn tẩu", "tuổi sau", "giảm lo"], confidence: "high" },
  { totalChi: 31, zh: "三两一钱", sourceSummary: "Bận rộn vì sinh kế, khó nhờ nền nhà cũ; trung vận trở lên áo cơm dần không còn quá lo.", motif: "Mây tan thấy mặt trời, trung niên cơm áo dần không phải lo.", keywords: ["mây mở", "trung vận", "sinh kế", "đủ ăn"], confidence: "high" },
  { totalChi: 32, zh: "三两二钱", sourceSummary: "Đầu đời khó mưu việc, về sau tài nguồn như nước chảy; trung vận danh lợi cùng gom lại.", motif: "Tuổi trẻ vận gập ghềnh, tiền vào ra như nước chảy, trung niên cơm áo vượng.", keywords: ["dòng nước", "tích lũy", "trung vận", "mở dần"], confidence: "high" },
  { totalChi: 33, zh: "三两三钱", sourceSummary: "Sớm làm nhiều mà khó thành, nửa đời như nước trôi; về sau vận tới mới thấy vàng.", motif: "Tuổi trẻ nhọc lòng, nửa đời như nước trôi, về sau vận đến mới được vàng.", keywords: ["phí tâm", "nước trôi", "vận sau", "vàng"], confidence: "high" },
  { totalChi: 34, zh: "三两四钱", sourceSummary: "Lời cổ dùng hình ảnh cửa tăng đạo, rời nhà để tìm y lộc; hiện đại nên đọc như xu hướng sống tối giản và tìm nơi trú tâm.", motif: "Cơm áo nhiều nơi cửa chùa cửa đạo, rời quê xuất gia mới là hay.", keywords: ["cửa đạo", "rời nhà", "trú tâm", "tối giản"], confidence: "high" },
  { totalChi: 35, zh: "三两五钱", sourceSummary: "Phúc lượng chưa tròn, tổ nghiệp ít truyền; nên giữ căn bản và chờ thời thì áo cơm hơn trước.", motif: "Phúc chưa trọn vẹn, giữ nếp cũ chờ thời, cơm áo hơn trước.", keywords: ["giữ nền", "chờ thời", "phúc chưa tròn", "ổn định"], confidence: "high" },
  { totalChi: 36, zh: "三两六钱", sourceSummary: "Không cần quá lao lực; một tay dựng nhà, có hình ảnh phúc tinh sớm chiếu, nhiều việc dễ thành khi đúng nhịp.", motif: "Tự lập nên nhà, phúc không nhẹ, sao phúc chiếu mệnh, trăm việc thành.", keywords: ["tự thành gia", "phúc tinh", "đúng nhịp", "dễ thành"], confidence: "high" },
  { totalChi: 37, zh: "三两七钱", sourceSummary: "Nhiều việc khó thành, anh em ít trợ; tổ nghiệp có chút nhưng tiền của đến rồi đi không rõ.", motif: "Việc nào cũng khó thành, đi một mình, đến rõ mà đi không rõ.", keywords: ["đến rồi đi", "cô hành", "ít trợ", "giữ nguồn"], confidence: "high" },
  { totalChi: 38, zh: "三两八钱", sourceSummary: "Cốt cách thanh cao, sớm vào đường học; lời cổ nói đến đổi áo xanh sang áo đỏ ở khoảng tuổi trưởng thành.", motif: "Cốt cách thanh cao, vào cửa quan, áo xanh đổi thành áo đỏ.", keywords: ["thanh cao", "đèn sách", "đổi áo", "trưởng thành"], confidence: "high" },
  { totalChi: 39, zh: "三两九钱", sourceSummary: "Vận đời không thông, làm xong lại hỏng; gia kế vất vả có lúc như giấc mộng.", motif: "Cả đời vận chưa thông, lao tâm kiệt sức, cơ nghiệp như giấc mộng.", keywords: ["khó thông", "làm lại", "giấc mộng", "kiệt lực"], confidence: "high" },
  { totalChi: 40, zh: "四两", sourceSummary: "Y lộc dài lâu, tự có chủ trương; trải phong ba trước rồi về sau an khang hơn.", motif: "Cơm áo dài lâu, tự mình làm chủ, qua gió sương rồi an khang.", keywords: ["phong ba", "an khang", "tự chủ", "dài lâu"], confidence: "high" },
  { totalChi: 41, zh: "四两一钱", sourceSummary: "Người có năng lực khác thường, việc trước sau không giống; trung vận có phúc tiêu dao hơn giai đoạn chưa thông.", motif: "Làm việc khác người, tài cán hơn thường, trung niên thảnh thơi hưởng phúc.", keywords: ["năng lực", "khác thường", "trung vận", "tiêu dao"], confidence: "high" },
  { totalChi: 42, zh: "四两二钱", sourceSummary: "Lời cổ khuyên rộng lòng, đừng cau mày; khi trung vận thuận thì danh lợi cùng tới.", motif: "Được chỗ rộng lòng thì cứ rộng lòng, trung niên danh lợi cùng đến.", keywords: ["rộng lòng", "danh lợi", "trung vận", "bớt căng"], confidence: "high" },
  { totalChi: 43, zh: "四两三钱", sourceSummary: "Tâm tính thông minh, làm việc hiên ngang, gần người sang; y lộc được hình dung như đã có số phần ổn định.", motif: "Tính tình thông minh, làm việc hiên ngang, gần người quý.", keywords: ["thông minh", "hiên ngang", "quý nhân", "ổn định"], confidence: "high" },
  { totalChi: 44, zh: "四两四钱", sourceSummary: "Mọi việc có phần do thời; trẻ khó như ý về danh lợi, tuổi sau vui hơn và ít lo hơn.", motif: "Muôn việc do trời, chớ cầu khổ; tuổi trẻ khó như ý, về già vui vẻ.", keywords: ["bớt cầu", "tuổi sau", "danh lợi", "thuận thời"], confidence: "high" },
  { totalChi: 45, zh: "四两五钱", sourceSummary: "Danh lợi trước sau đều vất vả, bôn ba nhiều; quan hệ thân tộc và con cái trong lời cổ là vùng ít nâng đỡ.", motif: "Danh lợi vất vả, bôn ba về sau; anh em ruột thịt đỡ đần không nhiều.", keywords: ["bôn ba", "quan hệ thân", "ít nâng", "danh lợi"], confidence: "high" },
  { totalChi: 46, zh: "四两六钱", sourceSummary: "Đông tây nam bắc đều thông, đổi chỗ ở hay đổi nếp sống càng dễ thịnh; trung và vãn vận tương đối đều.", motif: "Đông tây nam bắc đều thông, dời chỗ càng thịnh, từ trung niên đến già đều vậy.", keywords: ["bốn phương", "di cư", "thông đường", "đều nhịp"], confidence: "high" },
  { totalChi: 47, zh: "四两七钱", sourceSummary: "Vượng về tuổi sau; hình ảnh dòng phúc và tài nguồn cuộn chảy, gia đình có phần cùng hưởng.", motif: "Thịnh về cuối đời, phúc như nước chảy, tiền của cuồn cuộn.", keywords: ["vượng muộn", "dòng phúc", "gia đình", "tài nguồn"], confidence: "high" },
  { totalChi: 48, zh: "四两八钱", sourceSummary: "Đầu đời và tuổi lớn chưa hưng vượng; anh em họ hàng khó nhờ, sự nghiệp thường thành muộn.", motif: "Tuổi trẻ chưa hanh thông, họ hàng khó nương, sự nghiệp thành muộn.", keywords: ["thành muộn", "lục thân", "tự dựng", "kiên trì"], confidence: "high" },
  { totalChi: 49, zh: "四两九钱", sourceSummary: "Hậu phước không nhẹ, tự thành tự lập làm sáng cửa nhà; được người trọng nhờ nền tự dựng.", motif: "Phúc không nhẹ, tự thành tự lập làm rạng cửa nhà.", keywords: ["hậu phước", "tự lập", "sáng cửa", "được trọng"], confidence: "high" },
  { totalChi: 50, zh: "五两", sourceSummary: "Cả ngày lao lực vì danh lợi; giữa đời có nhiều phen phước lộc, tuổi sau được hình dung có tài tinh chiếu.", motif: "Vì lợi vì danh nhọc suốt ngày, trung niên có phúc lộc, về già sao tài chiếu.", keywords: ["danh lợi", "tài tinh", "tuổi sau", "lao lực"], confidence: "high" },
  { totalChi: 51, zh: "五两一钱", sourceSummary: "Một đời nhiều việc thông thuận, ít phải lao lực quá sức; anh em chú cháu và gia nghiệp đều được hình dung như ý.", motif: "Một đời vinh hoa, việc việc đều thông, nhà cửa thành rồi phúc lộc dồi dào.", keywords: ["thông thuận", "gia nghiệp", "họ hàng", "phúc lộc"], confidence: "high" },
  { totalChi: 52, zh: "五两二钱", sourceSummary: "Việc gì cũng hay, tự nhiên yên ổn; dòng họ vui hòa, gia nghiệp phong hanh.", motif: "Một đời vinh hoa, việc gì cũng làm được, họ hàng vui mừng, gia nghiệp thịnh.", keywords: ["yên ổn", "dòng họ", "khả năng", "gia nghiệp"], confidence: "high" },
  { totalChi: 53, zh: "五两三钱", sourceSummary: "Khí tượng chân thật, hưng gia phát đạt nằm trong cách này; lời cổ nghiêng về tự gây dựng giàu đủ.", motif: "Khí lượng vững, dựng nhà phát đạt, thành phú ông ở đời.", keywords: ["hưng gia", "chân thật", "phát đạt", "tự gây dựng"], confidence: "high" },
  { totalChi: 54, zh: "五两四钱", sourceSummary: "Tánh trung hậu thanh cao, học hành minh mẫn, áo cơm phong túc; hình ảnh người có phước ổn định.", motif: "Dày mà thanh, bụng đầy thi thư, đủ ăn đủ mặc, tự nhiên yên ổn.", keywords: ["trung hậu", "đèn sách", "phong túc", "ổn định"], confidence: "high" },
  { totalChi: 55, zh: "五两五钱", sourceSummary: "Tuổi trẻ bôn ba tranh danh lợi, hao tâm lập kế; về sau phước lộc được ví như dòng nước có nguồn.", motif: "Rong ngựa vung roi tranh danh lợi, tuổi trẻ làm việc phải tính toán nhiều, một sớm phúc lộc kéo về, giàu sang làm rạng họ hàng.", keywords: ["danh lợi", "bôn ba", "chí tiến thủ", "tụ lực", "giữ thành quả"], confidence: "high" },
  { totalChi: 56, zh: "五两六钱", sourceSummary: "Lễ nghĩa thông thái, phước lộc dùng không hết; đã nếm đủ chua cay nên tài nguồn về sau ổn và dày.", motif: "Thông lễ nghĩa, phúc lộc không cùng, chua ngọt đắng cay đều nếm qua, tiền của vững đầy.", keywords: ["lễ nghĩa", "chua cay", "tài nguồn", "dày ổn"], confidence: "high" },
  { totalChi: 57, zh: "五两七钱", sourceSummary: "Phước lộc đầy, mọi sự hanh thông, quang hiển mẹ cha, tiếng vọng được người kính trọng.", motif: "Phúc lộc đầy đủ, muôn việc trọn, danh vang uy lừng, thảnh thơi như tiên.", keywords: ["phước lộc", "danh vọng", "quang hiển", "tiêu dao"], confidence: "high" },
  { totalChi: 58, zh: "五两八钱", sourceSummary: "Bảng vàng áo gấm, danh lợi kiêm toàn; cổ bản dùng hình ảnh đỗ đạt, áo tía đai vàng.", motif: "Phúc lộc tự đến, đề tên tháp Nhạn, áo tía đai vàng.", keywords: ["bảng vàng", "áo gấm", "danh lợi", "đỗ đạt"], confidence: "high" },
  { totalChi: 59, zh: "五两九钱", sourceSummary: "Cách này được khen thanh tú, tài cao lễ nghĩa; có phần khoa bảng, giục ngựa hiển uy danh.", motif: "Cách đẹp lại thanh, tài cao thông lễ nghĩa, có phần đỗ đạt, vung roi rong ngựa rạng uy vinh.", keywords: ["tài cao", "lễ nghĩa", "khoa bảng", "uy danh"], confidence: "high" },
  { totalChi: 60, zh: "六两", sourceSummary: "Tên ghi bảng vàng, lập công làm rạng tổ; điền sản và áo cơm dư dả trong hình ảnh cổ.", motif: "Đề tên bảng vàng, rạng tổ vẻ vang dòng họ, ruộng vườn tiền của đầy đủ.", keywords: ["bảng vàng", "lập công", "tông tổ", "điền sản"], confidence: "high" },
  { totalChi: 61, zh: "六两一钱", sourceSummary: "Nếu không là khách bảng vàng triều đình thì cũng là đại tài chủ; tư chất thông minh, kinh sách thuần thục.", motif: "Không làm khách bảng vàng nơi triều, thì cũng là bậc giàu lớn ở đời.", keywords: ["thông minh", "đại tài", "học rộng", "danh lợi"], confidence: "high" },
  { totalChi: 62, zh: "六两二钱", sourceSummary: "Phước lộc không cùng, học giỏi làm rạng thân tộc; cổ bản dùng hình ảnh áo tím đai vàng, khanh tướng.", motif: "Phúc không cùng, đọc sách làm rạng tông họ, áo tía đai vàng làm khanh tướng.", keywords: ["học giỏi", "thân tộc", "vai lớn", "vinh hiển"], confidence: "high" },
  { totalChi: 63, zh: "六两三钱", sourceSummary: "Làm quan phúc lộc dài, giàu quý thường đầy; tên truyền bảng vàng, danh vang thiên hạ.", motif: "Làm quan phúc lộc dài, bảng vàng truyền tên, đỗ cao vang khắp nơi.", keywords: ["phúc lộc dài", "danh truyền", "cao khoa", "vai trò lớn"], confidence: "high" },
  { totalChi: 64, zh: "六两四钱", sourceSummary: "Uy quyền khó sánh, áo tía đai vàng; danh tính để lại lâu dài là hình ảnh chủ đạo.", motif: "Uy quyền khó ai sánh, áo tía đai vàng, tiếng thơm lưu muôn đời.", keywords: ["uy quyền", "lưu danh", "áo tía", "trọng trách"], confidence: "high" },
  { totalChi: 65, zh: "六两五钱", sourceSummary: "Phước không nhẹ, tài cao giúp nước yên dân; uy danh hiển hách ở phạm vi lớn.", motif: "Phúc không nhẹ, giữ nước yên nhà, tiếng uy vang khắp cõi.", keywords: ["an bang", "giúp nước", "uy danh", "trách nhiệm"], confidence: "high" },
  { totalChi: 66, zh: "六两六钱", sourceSummary: "Hình ảnh người có phước lớn, vàng ngọc đầy nhà; giàu quý do trời định và vào chầu quân vương.", motif: "Người có phúc ở đời, chất vàng chứa ngọc, giàu sang do trời định.", keywords: ["vàng ngọc", "phước lớn", "trời định", "triều kiến"], confidence: "high" },
  { totalChi: 67, zh: "六两七钱", sourceSummary: "Sinh ra có phước rộng, điền viên gia nghiệp hưng long; áo cơm đầy đủ, mọi việc thông.", motif: "Phúc tự đến, ruộng vườn gia nghiệp cao thịnh nhất, vinh hoa muôn việc thông.", keywords: ["gia nghiệp", "điền viên", "phước rộng", "hưng long"], confidence: "high" },
  { totalChi: 68, zh: "六两八钱", sourceSummary: "Giàu sang do trời, không cần khổ cầu; một số bản cũng nhắc nền tổ nghiệp có lúc biến động như thuyền gặp sóng.", motif: "Giàu sang do trời, chớ cầu khổ; gia sản vạn vàng, nghiệp tổ như thuyền trên sóng.", keywords: ["tài nguyên", "tổ nghiệp", "thuyền sóng", "giữ nền"], confidence: "high" },
  { totalChi: 69, zh: "六两九钱", sourceSummary: "Được ví như sao y lộc ở nhân gian, giàu quý được người kính; an hưởng vinh hoa trong lời cổ.", motif: "Cơm áo đầy đủ ở đời, một thân giàu sang được người kính phục.", keywords: ["y lộc tinh", "được kính", "vinh hoa", "an hưởng"], confidence: "high" },
  { totalChi: 70, zh: "七两", sourceSummary: "Phước lộc rộng, không cần sầu lo lao tâm; áo cơm và vinh hiển được hình dung như đã định sẵn.", motif: "Phúc lộc rộng, chẳng cần lo nghĩ, một đời cơm áo đã định sẵn.", keywords: ["phước lộc", "bớt lo", "vinh hiển", "thiên định"], confidence: "high" },
  { totalChi: 71, zh: "七两一钱", sourceSummary: "Sinh ra khác thường, cổ bản dùng hình ảnh công hầu khanh tướng; một đời tiêu dao phúc, cực phẩm hưng long.", motif: "Sinh ra khác thường, bậc công hầu khanh tướng, phúc thảnh thơi, hưng thịnh tột bậc.", keywords: ["khác thường", "công hầu", "tiêu dao", "cực phẩm"], confidence: "high" },
];

function weightLabel(totalChi: number): string {
  return `${Math.floor(totalChi / 10)} lượng ${totalChi % 10} chỉ`;
}

function bandFor(totalChi: number): { band: CanXuongBand; label: string } {
  if (totalChi <= 32) return { band: "very_low", label: "Ly tổ tự lập" };
  if (totalChi <= 42) return { band: "low", label: "Tiền trở hậu hanh" };
  if (totalChi <= 52) return { band: "average", label: "Tự lập thành gia" };
  if (totalChi <= 60) return { band: "high", label: "Phúc lộc hưng gia" };
  return { band: "very_high", label: "Phúc trạch thâm hậu" };
}

function openingFor(totalChi: number): string {
  if (totalChi <= 32) return "Trong phép Cân xương dân gian, cân lượng này thường đi qua hình ảnh đầu đời phải tự gánh nhiều phần, ít sẵn điểm tựa và cần học cách đứng vững từ những việc rất căn bản.";
  if (totalChi <= 42) return "Trong phép Cân xương dân gian, cân lượng này gợi một nhịp đời chậm mở: ban đầu còn vướng, nhưng khi biết giữ sức và gom kinh nghiệm, đường đi dần có hình.";
  if (totalChi <= 52) return "Trong phép Cân xương dân gian, cân lượng này nghiêng về khả năng dựng nền: tự gây dựng, biết gom quan hệ và tài nguyên, rồi biến phần rời rạc thành một chỗ đứng rõ hơn.";
  if (totalChi <= 60) return "Trong phép Cân xương dân gian, cân lượng này thường dùng hình ảnh danh lợi, đèn sách hoặc phước lộc để nói về sức gom lực mạnh và khả năng làm sáng một vùng quan hệ quanh mình.";
  return "Trong phép Cân xương dân gian, cân lượng này thuộc nhóm nhiều hình ảnh phước lộc và vị thế; khi đưa vào đời sống hiện đại, nên đọc như trách nhiệm đi kèm thuận lợi, không phải lời xếp hạng hơn người.";
}

function observationText(source: SourceMotif): string {
  if (source.totalChi === 55) {
    return "Trong phép Cân xương dân gian, 5 lượng 5 chỉ gợi hình tượng người sớm có chí tiến thủ, từng bôn ba giữa đường danh lợi nhưng chưa dễ thấy thành quả ngay. Lời cổ nói đến cảnh thúc ngựa vung roi, hao tâm vì muốn dựng một chỗ đứng rõ ràng; đặt vào đời sống hiện đại, đây là hình ảnh của nội lực cần thời gian để tụ, không phải lời hứa về địa vị hay tài lộc. Điểm sáng của cân lượng này là khả năng học nhanh từ va chạm, càng đi lâu càng biết gom người, gom việc, gom nguồn lực thành thế đứng. Mặt khuất là dễ chạy theo hư danh, để sự công nhận kéo mình đi nhanh hơn nhịp chín của chính mình. Thành quả ở đây nên được hiểu như sức tích lũy có nguồn, không phải món quà rơi xuống từ trời.";
  }
  const [first, second, third] = source.keywords;
  return `${openingFor(source.totalChi)} Mô-típ cổ của ${weightLabel(source.totalChi)} xoay quanh các chủ đề ${source.keywords.join(", ")}; khi chuyển thành gợi ý quan sát, trọng tâm không nằm ở việc cân lượng này tốt hay xấu, mà ở cách bạn nhận ra ${first}, ${second} và ${third} trong đời sống thật. Điểm cần giữ là biến hình ảnh cổ thành một bài học về nhịp sống: biết lúc nào nên tự lực, lúc nào nên xin trợ lực, và lúc nào nên dừng lại để không tiêu hao vì một danh phận chưa chín. Đây là lớp tham chiếu dân gian, không phải lời phán số phận.`;
}

function lightSide(source: SourceMotif): string {
  const [first, second] = source.keywords;
  if (source.totalChi === 55) {
    return "Khi đi đúng nhịp, người này có thể tạo nền vững nhờ kiên trì, học hỏi và giữ chữ tín trong việc dài hơi. Lực không đến từ một lần phát sáng, mà từ khả năng bền bỉ gom từng phần rời thành một thế đứng có thật.";
  }
  return `Khi đi đúng nhịp, mô-típ ${first} của cân lượng này có thể thành sức bền: biết gom kinh nghiệm, giữ chữ tín và không vội đốt giai đoạn. Phần ${second} giúp người này hiểu giá trị của nền tảng nhỏ nhưng chắc.`;
}

function shadowSide(source: SourceMotif): string {
  const [first, second] = source.keywords;
  if (source.totalChi === 55) {
    return "Khi nghịch, danh lợi dễ biến thành dây cương. Người này có thể mải chứng minh mình có giá trị, ôm vai trò trụ cột quá lâu, rồi hao sức vì không biết đặt bớt trọng lượng xuống đâu.";
  }
  return `Khi nghịch, chủ đề ${first} dễ biến thành áp lực tự chứng minh hoặc thói quen gánh một mình quá lâu. Phần ${second} khi bị đẩy quá mức có thể làm người này khó mềm lại, khó nhận hỗ trợ hoặc khó đổi cách đi.`;
}

function observationHint(source: SourceMotif): string {
  if (source.totalChi === 55) {
    return "Điểm đáng quan sát là ranh giới giữa chí tiến thủ và thói quen tự ép mình chạy theo sự công nhận.";
  }
  return `Điểm đáng quan sát là cách bạn làm việc với chủ đề ${source.keywords.slice(0, 2).join(" và ")} mà không biến nó thành kết luận cố định về bản thân.`;
}

export const CAN_XUONG_APPROVED_INTERPRETATIONS: CanXuongSeedInterpretation[] = SOURCE_MOTIFS.map((source) => {
  const band = bandFor(source.totalChi);
  return {
    total_chi: source.totalChi,
    weight_label_vi: weightLabel(source.totalChi),
    weight_label_zh: source.zh,
    liang_decimal: Number((source.totalChi / 10).toFixed(1)),
    band: band.band,
    band_label_vi: band.label,
    themes: source.keywords,
    source_summary: source.sourceSummary,
    traditional_note: `Các bản Cân xương phổ biến đọc ${weightLabel(source.totalChi)} qua mô-típ: ${source.sourceSummary} Đây là tham chiếu cổ truyền, không phải lời phán hậu vận.`,
    traditional_motif: source.motif,
    traditional_keywords: source.keywords,
    citations: CITATIONS,
    source_confidence: source.confidence ?? "high",
    observation_text: observationText(source),
    light_side: lightSide(source),
    shadow_side: shadowSide(source),
    observation_hint: observationHint(source),
    safety_note: "Đây là lớp tham chiếu dân gian, không phải kết luận cố định về số phận.",
    table_version: TABLE_VERSION,
    content_version: CONTENT_VERSION,
    authored_by: "can-xuong-seed-pipeline",
    approved_by: REVIEW_APPROVED_BY,
    approved_at: REVIEW_APPROVED_AT,
  };
});
