import type { AxisMatch, Layer, NarrativeBlock } from "./types";

interface AxisDef {
  id: string;
  name: string;
  pair: [string, string];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const AXES: AxisDef[] = [
  {
    id: "menh-thiendi",
    name: "Mệnh – Thiên Di",
    pair: ["Mệnh", "Thiên Di"],
    layers: {
      truyenthong: {
        title: "Mệnh và Thiên Di: trong nhà, ngoài ngõ",
        body: "Mệnh là con người và cách người này tự đặt mình giữa đời. Thiên Di là đối cung, cho thấy họ ra sao khi rời chỗ quen: đi xa, gặp người lạ, đứng trước môi trường mới. Sao ở Thiên Di luôn xung chiếu về Mệnh, nên đọc Mệnh cho đủ thì phải đọc cả cung đối. Cái lõi bên trong và sức thích ứng bên ngoài luôn dội vào nhau.",
      },
      tamly: {
        title: "Con người hiện rõ hơn khi rời chỗ quen",
        body: "Ở chỗ quen, các vai con cái, nhân viên, bạn bè che bớt một phần con người thật. Khi đi xa hay bước vào môi trường mới, những lớp ấy rơi bớt, và người này có thể thấy mình cư xử khác hẳn. Khoảng cách giữa Mệnh và Thiên Di là khoảng cách giữa hình dung người ta có về mình và con người xuất hiện khi không ai biết mình là ai. Khoảng cách hẹp thì dễ vững ở bất cứ đâu; khoảng cách rộng thì mỗi lần đổi chỗ lại thấy lạc.",
      },
      tamlinh: {
        title: "Một người, nhiều bối cảnh",
        body: "Trục Mệnh – Thiên Di có thể đọc như bài học giữ một con người nhất quán. Mỗi nơi mới làm lộ ra một dáng vẻ khác của mình. Điều đáng giữ là phần cốt lõi vẫn nguyên khi vai trò và nơi chốn đổi thay: lòng ngay thẳng, cách đối xử với người. Phần ấy là chỗ để quay về.",
      },
    },
    questions: [
      "Khi đi xa nhà, bạn thấy mình là người thế nào? Con người đó gần với bạn thật hơn hay xa hơn con người ở nhà?",
      "Đã có lần nào bạn trở về sau một chuyến đi và thấy cuộc sống cũ không còn vừa nữa?",
    ],
  },
  {
    id: "phu-tat",
    name: "Phụ Mẫu – Tật Ách",
    pair: ["Phụ Mẫu", "Tật Ách"],
    layers: {
      truyenthong: {
        title: "Phụ Mẫu và Tật Ách: điều được trao và cơ thể",
        body: "Phụ Mẫu là cha mẹ, người đỡ đầu, cấp trên, giấy tờ. Tật Ách là cơ thể, sức khoẻ và cách chịu áp lực. Hai cung đối nhau, nên nếp nuôi dạy, kỳ vọng và sức ép từ người trên hay in dấu vào cơ thể: giấc ngủ, chuyện ăn uống, chỗ hay đau mỗi khi căng thẳng. Những gì truyền qua các đời không chỉ là thể chất mà còn là cách phản ứng. Cơ thể nhiều khi giữ lại những căng thẳng chưa kịp nói ra.",
      },
      tamly: {
        title: "Khuôn mẫu từ người lớn và phản ứng của cơ thể",
        body: "Phụ Mẫu cho thấy niềm tin, kỳ vọng và áp lực người này nhận từ người lớn, từ cha mẹ, thầy cô đến cấp trên. Tật Ách cho thấy cơ thể và bản năng đáp lại những điều ấy ra sao. Có người lớn lên giữa kỳ vọng cao nên quen gồng mình, đến khi cơ thể lên tiếng mới chịu dừng. Có người học được cách nghỉ ngơi từ chính cha mẹ. Trục này giúp tách phản ứng nào là của mình, phản ứng nào là thói quen được truyền lại.",
      },
      tamlinh: {
        title: "Điều được trao và phản ứng bên trong",
        body: "Phụ Mẫu có thể đọc như điều được trao từ trước: gia đình, nếp nhà, những niềm tin làm nền. Tật Ách là nơi cơ thể và phần sâu trong lòng phản ứng với điều ấy. Bài học của trục này là không oán trách điều được trao, cũng không để phản ứng cũ dẫn đường. Khi nhận ra đâu là nếp cũ và nhẹ nhàng đặt xuống, cơ thể có dịp được nghỉ ngơi đúng sức của nó.",
      },
    },
    questions: [
      "Có chứng khó chịu nào trong cơ thể cứ lặp lại mà bạn ngờ là liên quan đến cách mình được nuôi lớn?",
      "Một niềm tin của gia đình về chuyện đời nên sống thế nào — bạn đang sống theo nó, hay đang ngầm chống lại nó?",
    ],
  },
  {
    id: "phuc-tai",
    name: "Phúc Đức – Tài Bạch",
    pair: ["Phúc Đức", "Tài Bạch"],
    layers: {
      truyenthong: {
        title: "Phúc Đức và Tài Bạch: phần nâng đỡ ngầm và tiền trong tay",
        body: "Phúc Đức là đời sống tinh thần, gốc rễ dòng họ và sự an lòng, phần nâng đỡ không phải lúc nào cũng đếm được. Tài Bạch là tiền bạc, cách kiếm và cách tiêu. Hai cung đối nhau cho thấy tiền không phải nguồn an toàn duy nhất, và sự an lòng cũng không phải lúc nào cũng hoá thành tiền. Cách đọc truyền thống coi Phúc Đức là cung nền, nên khi xem Tài Bạch thường nhìn sang cung đối này.",
      },
      tamly: {
        title: "Cảm giác đủ không đi theo số dư",
        body: "Người nghiêng về Tài Bạch hay đo giá trị bản thân qua thu nhập. Người nghiêng về Phúc Đức đo qua độ yên trong lòng. Phần đông ở đâu đó giữa hai đầu. Trục này cho thấy người này đang dùng thước đo nào để biết mình đã đủ, và thước đo ấy còn hợp với điều họ thật sự cần hay không. Khi tiền tăng mà lòng không yên hơn, thước đo thường đang lệch.",
      },
      tamlinh: {
        title: "Nền an ổn và dòng tiền",
        body: "Phúc Đức là phần nâng đỡ ngầm, Tài Bạch là tiền ra vào trong tay. Chỉ nhìn tiền trong tay thì dễ quên phần phúc trạch vẫn đang nuôi mình: phúc đức tổ tiên, một niềm tin, một khoảng lặng. Trục này gợi rằng sự đủ đầy có nhiều nguồn, và tiền chỉ là một trong số đó.",
      },
    },
    questions: [
      "Khi thu nhập tăng, cảm giác đủ của bạn có tăng theo, hay vẫn đứng yên một chỗ?",
      "Có lần nào bạn nhận được một khoản tiền vượt xa công sức bỏ ra? Khi đó bạn thấy nhẹ nhõm hay thấy nặng lòng?",
    ],
  },
  {
    id: "dien-tu",
    name: "Điền Trạch – Tử Nữ",
    pair: ["Điền Trạch", "Tử Nữ"],
    layers: {
      truyenthong: {
        title: "Điền Trạch và Tử Nữ: gây dựng và tiếp nối",
        body: "Điền Trạch là nhà cửa, không gian sống, tài sản tích luỹ. Tử Nữ là con cái, người nhỏ tuổi và những gì do mình tạo ra như dự án, tác phẩm. Hai cung đối nhau tạo thành một đường truyền: điều người này gây dựng, và người tiếp nối nó. Đọc trục này để thấy cách giữ của gắn với cách trao lại ra sao.",
      },
      tamly: {
        title: "Giữ cho mình và trao cho người",
        body: "Điền Trạch là không gian vật chất, thường phản ánh khá rõ nội tâm: gọn hay bừa, mở hay kín. Tử Nữ là phần tiếp nối, cho thấy người này không chỉ sống cho riêng mình. Giằng co hay gặp ở trục này là muốn giữ riêng và muốn truyền lại. Có người xây nhà thật vững rồi khó để ai bước vào; có người dồn hết cho con, cho dự án, mà quên chăm chỗ ở của chính mình.",
      },
      tamlinh: {
        title: "Điều gây dựng và dấu vết để lại",
        body: "Điền Trạch có thể đọc như phần người này gây dựng trong đời sống vật chất. Tử Nữ là phần để lại sau mình, không nhất thiết qua con ruột, mà qua bất cứ ai, bất cứ điều gì mình đã gieo và nuôi dưỡng. Hai cung này gợi rằng điều gây dựng chỉ trọn nghĩa khi có người bước vào và đi tiếp.",
      },
    },
    questions: [
      "Không gian sống hiện tại, bạn dựng nó cho riêng mình hay đã hình dung có người cùng ở?",
      "Một điều bạn đang nuôi dưỡng (một người, một dự án, một ý tưởng) — bạn có sẵn lòng để nó lớn vượt khỏi tầm tay mình khi đến lúc?",
    ],
  },
  {
    id: "quan-phu",
    name: "Quan Lộc – Phu Thê",
    pair: ["Quan Lộc", "Phu Thê"],
    layers: {
      truyenthong: {
        title: "Quan Lộc và Phu Thê: việc ngoài và chuyện trong nhà",
        body: "Quan Lộc là công việc, sự nghiệp, cách làm việc. Phu Thê là bạn đời và những quan hệ gắn bó. Hai cung đối nhau nên sao ở cung này xung chiếu sang cung kia: cách một người làm việc thường lộ ra trong cách họ sống với bạn đời, và ngược lại. Trục này cho thấy phong cách ngoài xã hội và trong nhà khớp nhau đến đâu.",
      },
      tamly: {
        title: "Một phong cách hay hai",
        body: "Có người ở ngoài cứng rắn, về nhà mềm mỏng; có người ở ngoài hiền lành, về nhà lại dễ bùng. Trục Quan Lộc – Phu Thê cho thấy người này chia sức lực giữa hai nơi ra sao. Khi sự phân chia là lựa chọn, nó giúp giữ thăng bằng. Khi nó thành chiếc mặt nạ phải đeo suốt ngày, người ta dễ kiệt sức ở một trong hai nơi.",
      },
      tamlinh: {
        title: "Việc làm ngoài đời và trong gắn bó",
        body: "Quan Lộc có thể đọc như cách người này để lại dấu trên đời sống chung. Phu Thê là cách chính con người ấy cư xử với một người ở khoảng cách gần. Cả hai đều là việc làm thật, chỉ khác người nhìn. Khi sự chân thật giống nhau ở cả hai nơi, không phải đổi vai mỗi lần bước qua cửa nhà.",
      },
    },
    questions: [
      "Bạn ở ngoài và bạn ở nhà — có giống một người, hay là hai phiên bản?",
      "Trong quan hệ thân mật, bạn có dẫn dắt như khi làm việc, hay đổi vai hoàn toàn?",
    ],
  },
  {
    id: "huynh-no",
    name: "Huynh Đệ – Nô Bộc",
    pair: ["Huynh Đệ", "Nô Bộc"],
    layers: {
      truyenthong: {
        title: "Huynh Đệ và Nô Bộc: vòng gần và vòng rộng",
        body: "Huynh Đệ là anh chị em và những người ngang hàng thân thiết, cho cảm giác có gốc. Nô Bộc là bạn bè, đồng nghiệp, cộng sự, cấp dưới, tức mạng lưới làm việc ngoài xã hội. Hai cung đối nhau thường bù trừ cho nhau. Huynh Đệ vững mà Nô Bộc rối thì quan hệ ít mà chắc hợp hơn. Nô Bộc rộng mà Huynh Đệ mỏng thì dễ nên việc nhờ người ngoài, nhưng cũng dễ dựa vào họ quá mức nếu ranh giới không rõ.",
      },
      tamly: {
        title: "Có gốc và có mạng lưới",
        body: "Huynh Đệ là chỗ dựa cảm xúc đầu tiên, nơi thấy an toàn vì cùng gốc, cùng vai vế: vững, nhưng ít khi tự mở rộng. Nô Bộc mở ra cơ hội, quan hệ và khả năng hợp tác: rộng, nhưng nhiều đổi thay. Cách người này từng sống với anh chị em thường lan sang cách họ xây mạng lưới sau này. Lớn lên trong cạnh tranh ngầm thì chỗ làm dễ thành nơi so bì, đề phòng. Lớn lên được nâng đỡ thì nhóm bạn dễ thành nơi nuôi dưỡng lẫn nhau. Thiếu gốc mà quen rộng, người ta dễ cô đơn giữa đám đông. Có gốc mà mạng lưới rối, việc khó là tách chuyện tình nghĩa khỏi chuyện công việc.",
      },
      tamlinh: {
        title: "Vòng thân thuộc và vòng xã hội",
        body: "Huynh Đệ có thể đọc như vòng gần, bền và nặng tình. Nô Bộc là vòng rộng, nhiều duyên đến rồi đi. Trục này cho thấy người này chọn ai để dựa, ai để cùng làm, và giữ khoảng cách với ai. Vòng gần dạy lòng tin và nghĩa tình, vòng rộng dạy sự rõ ràng và biết buông khi duyên hết.",
      },
    },
    questions: [
      "Khi gặp chuyện lớn, ai là người bạn gọi đầu tiên: anh chị em, bạn từ thuở nhỏ, hay một đồng nghiệp, đối tác?",
      "Trong mấy lần làm chung gần đây, bạn được nâng đỡ nhiều hơn hay bị lấn công nhiều hơn?",
      "Nhóm bạn hiện tại nuôi dưỡng cả hai phía hay là nơi so bì? Điều đó có giống quan hệ với anh chị em hồi nhỏ không?",
    ],
  },
];

export function detectAxis(palaceName: string): AxisMatch | null {
  for (const def of AXES) {
    if (def.pair[0] === palaceName) {
      return {
        id: def.id,
        name: def.name,
        selfPalace: palaceName,
        oppositePalace: def.pair[1],
        layers: def.layers,
        questions: def.questions,
      };
    }
    if (def.pair[1] === palaceName) {
      return {
        id: def.id,
        name: def.name,
        selfPalace: palaceName,
        oppositePalace: def.pair[0],
        layers: def.layers,
        questions: def.questions,
      };
    }
  }
  return null;
}
