import type { Layer, NarrativeBlock, TriangleMatch } from "./types";

interface TriangleDef {
  id: string;
  name: string;
  palaces: [string, string, string];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const TRIANGLES: TriangleDef[] = [
  {
    id: "identity",
    name: "Tam hợp Bản thể (Mệnh – Tài Bạch – Quan Lộc)",
    palaces: ["Mệnh", "Tài Bạch", "Quan Lộc"],
    layers: {
      truyenthong: {
        title: "Mệnh, Tài Bạch, Quan Lộc",
        body: "Đây là tam hợp của chính Mệnh; thêm Thiên Di ở đối cung là thành tam phương tứ chính, bộ cung luôn được đọc trước tiên. Mệnh là con người, Tài Bạch là cách kiếm và tiêu tiền, Quan Lộc là cách làm việc. Sao ở Tài Bạch và Quan Lộc hội chiếu về Mệnh, nên ba cung này cùng cho thấy người này đứng trong đời sống vật chất ra sao.",
      },
      tamly: {
        title: "Ba mặt của cùng một người",
        body: "Mệnh cho thấy người này nghĩ mình là ai. Quan Lộc cho thấy họ làm việc ra sao. Tài Bạch cho thấy đời sống trả lại cho họ những gì. Khi thuận, ba cung khớp nhau, công việc và thu nhập có cảm giác là của mình. Khi nghịch, ba cung lệch nhau: có thể kiếm đủ tiền, làm đúng việc mà vẫn thấy không phải mình. Đây là chỗ nên nhìn đầu tiên khi cuộc sống có vẻ ổn mà lòng không yên.",
      },
      tamlinh: {
        title: "Từ bên trong ra đời sống",
        body: "Tam hợp này có thể đọc như con đường đưa điều mình tin ra làm việc ngoài đời: Mệnh là điểm xuất phát, Quan Lộc là việc làm, Tài Bạch là kết quả nhận về. Khi ba cung không đồng thế, những lần chững lại trong nghề hay trong tiền bạc có thể đọc như lời nhắc xem lại hướng đi. Kết quả nhận về không phán xét, chỉ cho thấy mình đã gieo gì.",
      },
    },
    questions: [
      "Con người, công việc và chuyện tiền bạc của bạn đang khớp nhau, hay có một phần đang lệch khỏi hai phần kia?",
      "Khi công việc và thu nhập đều ổn mà bạn vẫn thấy không phải mình, phần nào trong bạn đang chưa được sống?",
    ],
  },
  {
    id: "lineage",
    name: "Tam hợp Truyền thừa (Phụ Mẫu – Nô Bộc – Tử Nữ)",
    palaces: ["Phụ Mẫu", "Nô Bộc", "Tử Nữ"],
    layers: {
      truyenthong: {
        title: "Phụ Mẫu, Nô Bộc, Tử Nữ",
        body: "Tam hợp này nối ba vòng người qua các thế hệ: người đi trước dạy dỗ, đỡ đầu (Phụ Mẫu), người đi cùng (Nô Bộc), và người đi sau mà mình nuôi dạy (Tử Nữ). Ba cung hội chiếu nhau, nên cách một người được dạy dỗ thường ảnh hưởng đến cách họ chọn bạn và cách họ dìu dắt lại người nhỏ hơn.",
      },
      tamly: {
        title: "Nhận, dùng, rồi trao",
        body: "Cách cha mẹ đối xử với một người dễ thành khuôn mẫu ngầm cho cách họ đối xử với bạn bè, đồng nghiệp, rồi cho cách họ nuôi con hay dìu dắt người trẻ. Vòng này truyền được cả điều làm tổn thương lẫn phúc đức nâng đỡ. Người đứng ở giữa có thể nhận ra điều gì đang đi qua mình, và điều gì có thể dừng lại ở mình.",
      },
      tamlinh: {
        title: "Nếp nhà qua các thế hệ",
        body: "Những điều cha mẹ chưa gỡ được có thể đọc như phần di sản người này nhận lại. Vòng Phụ Mẫu – Nô Bộc – Tử Nữ gợi một câu chuyện dài hơn một đời người: điều gì nên giữ, điều gì nên đặt xuống trước khi trao cho người sau. Đặt xuống được một nếp cũ cũng là một cách trao lại.",
      },
    },
    questions: [
      "Có khuôn mẫu nào đi từ cha mẹ qua bạn rồi đến con cái (hoặc người bạn dìu dắt) không? Nó đang nâng đỡ, hay đang lặp lại điều bạn muốn dừng?",
      "Những người bạn thân hôm nay có điểm nào giống cha mẹ bạn hồi bạn còn nhỏ? Bạn đang lặp lại quan hệ cũ hay đang sửa nó?",
    ],
  },
  {
    id: "movement",
    name: "Tam hợp Gặp gỡ (Phúc Đức – Thiên Di – Phu Thê)",
    palaces: ["Phúc Đức", "Thiên Di", "Phu Thê"],
    layers: {
      truyenthong: {
        title: "Phúc Đức, Thiên Di, Phu Thê",
        body: "Tam hợp này nối đời sống tinh thần (Phúc Đức), việc ra ngoài, đi xa (Thiên Di) và bạn đời (Phu Thê). Ba cung hội chiếu nhau: sự an lòng bên trong ảnh hưởng đến cách người này bước ra thế giới, và cả kiểu người họ gặp, họ gắn bó. Dân gian gọi chuyện đi đúng nơi, gặp đúng người là duyên; trong lá số, cái duyên ấy được đọc qua vòng tam hợp này.",
      },
      tamly: {
        title: "Trạng thái bên trong khi gặp người",
        body: "Phúc Đức cho thấy nền an ổn, Thiên Di cho thấy cách mở lòng với môi trường mới, Phu Thê cho thấy kiểu thân mật người này bị cuốn hút. Khi lòng đủ yên, đi xa là khám phá và gắn bó là lựa chọn. Khi nền an ổn yếu, đi xa dễ thành chạy trốn, còn thân mật dễ thành bám víu.",
      },
      tamlinh: {
        title: "Bước vào các mối duyên",
        body: "Tam hợp này có thể đọc như tấm gương của lòng mình trước mỗi cuộc gặp. Người đến trong đời thường phản chiếu lối sống, nhu cầu tình cảm và độ bình yên của người này ở đúng lúc ấy. Cuộc gặp nào cũng mang dấu của tâm trạng mình khi đó.",
      },
    },
    questions: [
      "Người bạn đời gần đây nhất bước vào đời bạn lúc bạn đang thấy đủ, hay đang thấy thiếu?",
      "Có chuyến đi nào đưa bạn đến một mối quan hệ sâu? Trước chuyến đi ấy, trong lòng bạn đang thế nào?",
    ],
  },
  {
    id: "manifestation",
    name: "Tam hợp Nền sống (Điền Trạch – Tật Ách – Huynh Đệ)",
    palaces: ["Điền Trạch", "Tật Ách", "Huynh Đệ"],
    layers: {
      truyenthong: {
        title: "Điền Trạch, Tật Ách, Huynh Đệ",
        body: "Tam hợp này nối không gian sống (Điền Trạch), cơ thể (Tật Ách) và anh chị em, người ngang hàng thân thiết (Huynh Đệ). Ba cung hội chiếu nhau cho thấy sức khoẻ không tách khỏi nơi ở và những người gần nhất. Môi trường ở đây gồm cả căn nhà lẫn những con người sống quanh mình.",
      },
      tamly: {
        title: "Bên trong, người gần và chỗ ở",
        body: "Tật Ách cho thấy cách cơ thể và phần vô thức chịu áp lực. Huynh Đệ là những người gần, thường phản chiếu lại chính những phản ứng ấy: điều mình khó chịu ở anh chị em hay bạn thân nhiều khi là điều mình chưa nhìn ra ở mình. Điền Trạch là nơi tất cả hiện ra thành nếp nhà, thành độ gọn hay bừa của chỗ ở. Vòng này đi từ bên trong, qua người gần, rồi đọng lại trong không gian sống.",
      },
      tamlinh: {
        title: "Không gian sống, cơ thể và người gần",
        body: "Tam hợp này có thể đọc như ba lớp của một nền sống. Tật Ách là phản ứng của thân và tâm, Huynh Đệ là những người gần soi lại điều ấy, Điền Trạch là chỗ ở dần thành hình theo nếp sống bên trong. Chạm vào một lớp là chạm cả hai lớp kia.",
      },
    },
    questions: [
      "Không gian sống của bạn đang phản chiếu trạng thái bên trong, hay đang lệch hẳn khỏi nó?",
      "Có người thân nào khiến bạn nhìn ra điều mình chưa muốn thấy ở chính mình?",
    ],
  },
];

export function detectTriangle(palaceName: string): TriangleMatch | null {
  for (const def of TRIANGLES) {
    if (def.palaces.includes(palaceName)) {
      return {
        id: def.id,
        name: def.name,
        palaces: def.palaces,
        layers: def.layers,
        questions: def.questions,
      };
    }
  }
  return null;
}
