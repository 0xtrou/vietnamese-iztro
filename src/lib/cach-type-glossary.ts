/**
 * Giải thích khái niệm cho chip loại cách cục (Đắc cách / Phản vi kỳ cách / Phá cách / Đắc cách hạn chế / Cách đặc biệt / Cách).
 * Trích dẫn lấy nguyên văn từ Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang), giữ cả chính tả gốc của bản in.
 * Riêng "Cách đặc biệt" (dac_biet) là phân loại theo trường phái ẩn danh, không phải cổ thư (chốt 2026-12-01).
 * Khung: phản chiếu, không phải bói — đây là cách cổ thư phân loại, đọc như khuynh hướng.
 */
export type CachTypeKey = "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";

export interface CachTypeQuote {
  text: string;
  source: string;
}

export interface CachTypeEntry {
  title: string;
  short: string;
  body: string[];
  quotes: CachTypeQuote[];
  /** Câu nhắc khung phản chiếu, cuối mỗi mục. */
  note: string;
}

const NOTE = "Đây là cách cổ thư phân loại, đọc như khuynh hướng, không phải lời đoán.";

export const CACH_TYPE_GLOSSARY: Record<CachTypeKey, CachTypeEntry> = {
  ky_cach: {
    title: "Đắc cách",
    short: "Cách đẹp kinh điển, thành lập khi đủ điều kiện.",
    body: [
      "Đắc cách là cách đẹp kinh điển, thành lập khi đủ điều kiện: sao đứng đúng vị trí, đủ độ sáng và được các sao hợp thế hội chiếu, nên cổ thư xếp vào hàng đẹp.",
      "Ví dụ thường gặp là Tử, Phủ triều viên, hay Nhật, Nguyệt sáng sủa hội chiếu. Điều kiện càng đủ thì cách càng rõ, thiếu một vế thì chỉ còn là nét nhạt.",
    ],
    quotes: [
      { text: "Tử, Phủ triều viên, thực lộc vạn chung", source: "Tân Biên, luận Tử Vi" },
    ],
    note: NOTE,
  },
  phan_vi_ky_cach: {
    title: "Phản vi kỳ cách",
    short: "Sao vốn ở thế xấu, nhờ điều kiện đặc biệt mà đảo thành sáng sủa.",
    body: [
      "Phản vi kỳ cách là trường hợp sao vốn đứng ở thế kém (hãm địa, kèm sát tinh hay ám tinh) nhưng gặp một điều kiện riêng nên đảo chiều, cổ thư xếp lại vào hàng đẹp. Chữ \"phản vi\" nghĩa là ngược lại mà thành.",
      "Tân Biên nêu ba cơ chế. Một là ứng hợp theo tuổi: sao ở thế mờ ám nhưng hợp với thiên can của người sinh, như Cự Môn Hóa Kỵ ở Thìn với tuổi Tân. Hai là Tuần, Triệt đảo sáng: sao hãm địa gặp Tuần, Triệt án ngữ thì lại sáng ra. Ba là sát tinh gặp đúng thế: Tham Lang gặp Hỏa, Linh ở Tứ Mộ, hay Kình Dương ở Ngọ (mã đầu đới kiếm) khi tránh được sát tinh khác và có sao sáng hội hợp.",
      "Theo cùng nguyên tắc ấy, lá số này xếp thêm cung vô chính diệu vào phản vi kỳ cách: cung trống vốn là thế yếu, gặp Tuần hoặc Triệt án ngữ, hay đắc Tam Không (đủ Tuần, Triệt, Thiên Không), thì cái trống có chỗ tựa và thế đảo lại thành hay.",
      "Cả các cơ chế trên đều có điều kiện kèm theo. Thiếu điều kiện, thế xấu trở về như cũ.",
    ],
    quotes: [
      {
        text: "Cung Mệnh an tại Thìn có Cự, Kỵ tọa thủ đồng cung, nên rất mờ ám xấu xa, nhưng riêng đối với tuổi Tân lại thành sáng sủa tốt đẹp, vì có sự ứng hợp.",
        source: "Tân Biên, luận Cự Môn (Cự Môn, Thìn cung Hóa Kỵ, Tân nhân Mệnh ngộ phản vi giai)",
      },
      { text: "Nhật hãm địa gặp Tuần, Triệt án ngữ, lại thành sáng sủa tốt đẹp", source: "Tân Biên, luận Thái Dương tại Mệnh" },
      { text: "Hãm địa gặp Tuần, Triệt án ngữ thành sáng sủa, tốt đẹp.", source: "Tân Biên, luận Thái Âm" },
      { text: "Tham Lang ngộ Hỏa, Linh, Tứ Mộ cung hào phú gia tư, hầu bá chi qúy", source: "Tân Biên, luận Tham Lang" },
      { text: "Mệnh vô Chính diệu, hoan ngộ Tam Không, hựu Song Lộc, phú qúy khả kỳ.", source: "Tân Biên, luận Mệnh vô Chính diệu" },
    ],
    note: NOTE,
  },
  pha_cach: {
    title: "Phá cách",
    short: "Cách vốn đẹp nhưng bị Tuần, Triệt, sát tinh hay Hóa Kỵ làm hao.",
    body: [
      "Phá cách là cách cục đủ điều kiện thành nhưng gặp yếu tố phá, thường là Tuần, Triệt án ngữ, sát tinh hội hợp hoặc Hóa Kỵ. Cách vẫn còn đó, chỉ là ánh sáng bị che hoặc bị bẻ.",
      "Ví dụ: sao miếu vượng gặp Tuần, Triệt thì bị che lấp ánh sáng; Thiên Phủ vốn là sao giữ của, gặp Tuần, Triệt hay Không, Kiếp thì Tân Biên tả nét ương ngạnh, ăn tiêu rộng, ưa phiêu lưu thay cho sự vững nền.",
      "Có ngoại lệ theo cung. Ở Tật Ách, Tuần Triệt án ngữ lại được xếp vào thế cứu giải, tức làm nhẹ bệnh nạn chứ không phá.",
    ],
    quotes: [
      { text: "Miếu, vượng địa gặp Tuần, Triệt án ngữ bị che lấp ánh sáng, thành mờ ám, xấu xa.", source: "Tân Biên, luận Thái Âm" },
      { text: "Suốt đời mạnh khỏe, không đáng lo ngại nhiều về bệnh nạn.", source: "Tân Biên, mục 11.1.10 (Tuần, Triệt án ngữ tại Tật Ách)" },
    ],
    note: NOTE,
  },
  dac_cach_bi_pha: {
    title: "Đắc cách hạn chế",
    short: "Đắc cách đã thành, nền đẹp vẫn còn, chỉ bị Tuần, Triệt án ngữ hạn chế bớt nên phần tốt ra chậm hoặc kín hơn.",
    body: [
      "Đắc cách hạn chế là một đắc cách đủ điều kiện thành lập, nhưng cung ấy có Tuần hoặc Triệt án ngữ. Cách không mất: nền đẹp vẫn còn nguyên, chỉ là ánh sáng bị che bớt nên phần tốt đến chậm hơn, kín hơn, hoặc phải đi đường vòng mới tới nơi.",
      "Lá số chỉ ghi một thẻ cho trường hợp này, không tách thành một thẻ đắc cách và một thẻ phá cách. Phần \"vì sao thành cách\" nêu đủ căn cứ thành đắc cách lẫn sao Tuần, Triệt án ngữ.",
      "Ngoại lệ: ở Tật Ách, Tuần, Triệt án ngữ được xếp vào thế cứu giải (Tân Biên 11.1.10), nên đắc cách ở cung này vẫn là đắc cách, không bị hạn chế.",
    ],
    quotes: [
      { text: "Miếu, vượng địa gặp Tuần, Triệt án ngữ bị che lấp ánh sáng, thành mờ ám, xấu xa.", source: "Tân Biên, luận Thái Âm" },
    ],
    note: NOTE,
  },
  dac_biet: {
    title: "Cách đặc biệt",
    short: "Thế riêng theo trường phái ẩn danh, không nghiêng đắc hay phá; đọc như một bài học dài theo đời người.",
    body: [
      "Cách đặc biệt là loại theo một trường phái ẩn danh, không phải phân loại của cổ thư. Nó dành cho những thế mà sách cổ không xếp thành đắc cách hay phá cách, và cách vận hành của nó cần đọc theo nhịp đời chứ không theo tốt xấu.",
      "Ví dụ hiện có là Tuần Triệt đồng cung. Tuần thu vào, Triệt mở ra; hai sao cùng một cung tạo thành một lối đi hẹp, giống con đường độc đạo. Khi người ấy tìm ra lối đó, cung trở về bản thể gốc, tức đọc như chưa có Tuần Triệt án ngữ. Nhịp vận hành: mặt Triệt trội ở nửa đầu đời (mạnh rồi kém dần, mốc khoảng 30 tuổi), mặt Tuần yếu lúc đầu rồi đậm dần về sau.",
      "Đây là quan điểm cần nghiệm lý thêm trên nhiều lá số. Cổ thư Việt còn tranh luận: số đông cho rằng Tuần Triệt đồng cung cộng hưởng chứ không giải nhau, số ít cho rằng hai sao tháo gỡ nhau.",
    ],
    quotes: [
      {
        text: "Tuần, Triệt đồng cung không tháo gỡ nhau mà cộng hưởng cả mặt tốt, mặt xấu (quan điểm số đông; có quan điểm khác cho rằng Tuần, Triệt tháo gỡ nhau khi đồng cung).",
        source: "Sơn Chu, Tuần - Triệt và những dấu hỏi (tóm ý)",
      },
    ],
    note: "Đây là cách đọc theo trường phái ẩn danh, đọc như khuynh hướng, không phải lời đoán.",
  },
  cach: {
    title: "Cách",
    short: "Phối hợp mang tính mô tả, không nghiêng đẹp hay xấu.",
    body: [
      "Cách ở đây là một tổ hợp sao và vị trí được cổ thư đặt tên để tiện nhận ra. Nhãn này chỉ mô tả cấu hình, không nghiêng về đẹp hay xấu.",
      "Cùng một cách có thể thành thuận hay nghịch tùy các sao hội chiếu và hoàn cảnh sống, nên phần mô tả của cách mới là chỗ đọc.",
    ],
    quotes: [],
    note: NOTE,
  },
};

export const CACH_TYPE_KEYS = Object.keys(CACH_TYPE_GLOSSARY) as CachTypeKey[];
