/**
 * Skill = bài hướng dẫn agent cách đọc từng phần (tool get_skill, ADR 0018). Đây là cách dùng dữ liệu, không phải lời đọc:
 * lời đọc nằm ở D1. Sửa nội dung bài nào thì tăng `version` của bài đó.
 */
interface Skill { version: number; title: string; when: string; body: string }

/** Khung chung, in ở cuối mọi bài. */
const FRAME = `## Khung đọc chung

- Đọc như soi gương, không phải bói. Tả thói quen, cách phản ứng, hoàn cảnh hay gặp để người đọc tự đối chiếu.
- Không báo trước sự kiện: không nói sẽ giàu, sẽ bệnh, sẽ cưới, sẽ ly hôn, sẽ mất. Không khuyên quyết định y tế, tiền bạc, pháp lý hay chuyện cưới bỏ dựa vào kết quả này.
- Không gán nhãn tốt xấu cho một người. Nói cả lúc thuận lẫn lúc nghịch của cùng một nét.
- Chỉ dùng dữ kiện tool trả về. Không tự tính, không thêm sao, số, câu cổ hay tên sách mà tool không đưa.
- Phân biệt ba thứ: phần tính (vị trí, con số), lời trong sách (có dòng Nguồn), và phần Story viết.
- Viết tiếng Việt thường ngày, có ví dụ cụ thể. Kết bằng một quan sát, không kết bằng câu hỏi.
- Nếu người dùng đang kể chuyện khủng hoảng hay tự làm hại mình, dừng đọc và hướng họ tới người thân hoặc cơ quan trợ giúp.`;

export const SKILLS = {
  "tu-vi": {
    version: 1,
    title: "Đọc lá số Tử Vi",
    when: "Khi đọc lá số gốc, một cung, cách cục, Thân cư hay Lai Nhân cung.",
    body: `## Thứ tự gọi

1. \`list_charts\` lấy chart_id. Có nhiều hồ sơ cùng tên thì hỏi lại đúng người.
2. \`get_lens\` xem chủ hồ sơ đang chọn khung nào (Bản chất hay Bài học) và tầng nào (Truyền thống, Tâm lý, Tâm linh). Đọc theo đúng lựa chọn ấy.
3. \`get_chart\` lấy toàn cảnh. Sau đó \`get_palace\` với layer=lens cho từng cung cần đọc sâu.
4. Gặp tên sao hay cách cục chưa rõ thì \`lookup_knowledge\`, đừng đoán nghĩa.

## Cách đọc

- Bắt đầu từ Mệnh và Thân, rồi tới tam phương tứ chính của cung đang hỏi. Một cung không đứng một mình.
- Đọc chính tinh trước, kèm độ sáng (Miếu, Vượng, Đắc, Bình, Hãm). Sau đó mới tới phụ tinh, Tứ Hóa, Tuần Triệt.
- Cung không có chính tinh thì mượn sao cung đối, và nói rõ là đang mượn.
- Cách cục đã được máy chủ xét đủ điều kiện. Chỉ nêu cách có trong kết quả, kèm dữ kiện vì sao thành cách.
- Độ sáng thấp là sao ít được môi trường nâng đỡ, không phải người kém.
- Lai Nhân cung và Thân cư là lớp phụ để thêm sắc thái, không lấn phần chính tinh.`,
  },
  "van-han": {
    version: 1,
    title: "Đọc vận hạn",
    when: "Khi hỏi về Đại hạn, Lưu niên, Tiểu hạn hay một khoảng nhiều năm.",
    body: `## Thứ tự gọi

1. \`get_timeline\` cho bức tranh nhiều năm (tối đa 40 năm một lần; muốn xem tiếp thì gọi lại với from_year mới).
2. \`get_period\` cho một kỳ: decadal (Đại hạn), yearly (Lưu niên), ageYearly (Tiểu hạn), kèm refYear.
3. \`get_palace\` với cùng periodKind và refYear để xem một cung trong kỳ ấy.

## Cách đọc

- Đi từ lớp dài tới lớp ngắn: lá số gốc, Đại hạn, rồi Lưu niên và Tiểu hạn. Lớp ngắn chỉ làm rõ điều lớp dài đã có.
- Nói về chủ đề nổi lên và việc đáng để ý trong kỳ, không nói sự kiện sẽ xảy ra vào tháng nào.
- Chỗ các lớp vận gặp nhau (sao lưu trùng sao gốc, cùng một cung) đáng nêu hơn một sao lẻ.
- Tuổi trong kết quả là tuổi âm. Đổi sang năm dương thì nói rõ.
- Không có lưu nguyệt và lưu nhật. Được hỏi thì nói Story không tính phần đó.`,
  },
  "hoang-dao": {
    version: 2,
    title: "Đọc lá số Hoàng Đạo",
    when: "Khi đọc hành tinh, cung, nhà, góc chiếu (get_discipline discipline=hoangdao).",
    body: `## Thứ tự gọi

1. \`get_discipline\` với discipline=hoangdao.
2. Xem \`precise\`. Bằng false là hồ sơ chưa có giờ đồng hồ và nơi sinh, nên không có cung Mọc và mười hai nhà. Đừng tự suy ra. Người dùng muốn có thì xin giờ trên giấy khai sinh và nơi sinh, rồi lưu bằng \`update_chart\` với moment (cần quyền ghi).
3. Tra thêm bằng \`lookup_knowledge\` kind=hoang_dao, ví dụ "Sao Kim ở nhà 7", "Mặt Trời Bọ Cạp, Mặt Trăng Song Ngư".

## Cách đọc

- Mặt Trời, Mặt Trăng và cung Mọc trước. \`sunWithMoon\` đọc hai thiên thể đầu cùng nhau.
- Hành tinh là điều đang nói tới, cung là cách thể hiện, nhà là chỗ trong đời sống. Ghép đủ ba phần rồi mới viết một câu.
- \`inSign\` hoặc \`sunWithMoon\` có hai mục nghĩa là hành tinh đổi cung ngay trong khung giờ sinh. Nêu cả hai.
- Góc chiếu có \`off\` càng nhỏ càng đáng kể. Chọn vài góc sát nhất, đừng đọc hết.
- Hành tinh nghịch hành là nét hướng vào trong, không phải điềm.
- Người dùng hỏi một mảng đời sống thì gom \`notes\` cùng khoá (work, money, bond, home, strain) từ \`sunWithMoon\` và các \`inSign\`, nói rõ câu nào của hành tinh nào. Có giờ sinh thì thêm \`houses[].reading\` của nhà ứng với mảng ấy: 10 sự nghiệp, 2 tài chính, 7 tình cảm, 4 gia đình, 12 khi căng thẳng.
- Hai hành tinh nói ngược nhau thì nêu cả hai: đó là chỗ người ấy hay lưỡng lự.`,
  },
  "than-so": {
    version: 2,
    title: "Đọc Thần số học",
    when: "Khi đọc các con số, biểu đồ ngày sinh hay Chu kỳ vận số (get_discipline discipline=thanso).",
    body: `## Thứ tự gọi

1. \`get_discipline\` với discipline=thanso. \`steps\` là từng phép cộng: dùng nó để giải thích, đừng tự cộng lại.
2. \`combined\` là lời đọc riêng theo vai trò của từng số và lời đọc ghép. Ưu tiên phần này, sau đó mới tới \`readings\`.
3. Tra thêm bằng \`lookup_knowledge\` kind=than_so, ví dụ "Đường đời 7, sứ mệnh 3", "Số ghép 25".

## Cách đọc

- Cùng một số nhưng khác vai trò thì đọc khác nhau. Luôn nói số đó là đường đời, sứ mệnh, linh hồn hay nhân cách.
- Không có \`name\` thì hồ sơ chưa có họ tên dùng được. Bỏ qua các số theo tên và nói rõ.
- Nợ nghiệp và chỉ số thiếu là chỗ cần tập, không phải hình phạt.
- Hỏi về một mảng đời sống thì gom \`notes\` cùng khoá (work, money, bond, home, strain) của các mục trong \`combined\`, nói rõ câu nào của số nào. Chỗ nhiều số nói giống nhau là nét đậm, chỗ nói ngược là nơi hay lưỡng lự.
- \`try\` là một việc nhỏ để thử trong tuần. Đưa một việc, đừng đưa cả danh sách.

## Chu kỳ vận số

- \`nineYearCycle\` cho biết đang ở vòng chín năm thứ mấy, thuộc chu kỳ đầu, giữa hay cuối của đường đời. \`wave\` là mười một năm quanh năm nay.
- \`level\` chỉ là độ cao để vẽ đường sóng, theo lối các báo cáo hiện nay hay dùng, chưa tìm được sách gốc. Đừng gọi đó là điểm may mắn và đừng so người này với người kia.
- \`sameNumberYears\` là những năm cùng số. Gợi người đọc nhớ lại các năm đã qua trong đó, vì đó là phần họ kiểm được.`,
  },
  "can-xuong": {
    version: 2,
    title: "Đọc Cân xương",
    when: "Khi đọc trọng lượng và bài ca Cân xương (get_can_xuong).",
    body: `## Thứ tự gọi

1. \`get_can_xuong\` cho hồ sơ. Kết quả có trọng lượng năm, tháng, ngày, giờ âm lịch và tổng.
2. Muốn xem mức khác thì \`lookup_knowledge\` kind=can_xuong, ví dụ "4 lượng 1 chỉ".

## Cách đọc

- Bài ca đã chọn theo giới tính của hồ sơ. Nam và nữ có bài khác nhau, đừng lẫn.
- Trích nguyên bốn câu rồi nói nghĩa. Câu cổ có thể nặng lời; nói rõ đó là lời dân gian xưa rồi dùng phần quan sát để đọc cho hôm nay.
- Hồ sơ trẻ em (child = true) chỉ có cân lượng. Bài ca viết cho người lớn, đừng tra mức ấy để đọc cho trẻ.
- Lượng nặng hay nhẹ không phải thang hơn kém giữa người với người.
- Đây là lăng kính phụ. Có mâu thuẫn với lá số Tử Vi thì nêu cả hai, không ép cho khớp.`,
  },
  "cao-ly": {
    version: 2,
    title: "Đọc Cao Ly Đầu Hình",
    when: "Khi xem hai người theo Cao Ly Đầu Hình (get_discipline discipline=caoly).",
    body: `## Thứ tự gọi

1. Hỏi năm sinh âm lịch của người kia. Sinh tháng 1 hoặc tháng 2 dương lịch thì hỏi thêm ngày, vì năm âm lịch có thể là năm trước.
2. \`get_discipline\` với discipline=caoly và partner_year. Năm ấy không được lưu lại.
3. Tra từng lời cổ, can, chi hay cặp bằng \`lookup_knowledge\` kind=cao_ly.

## Cách đọc

- Phép này chỉ xét can năm sinh của người nam gặp chi năm sinh của người nữ, ra một trong năm ô. Story không có bản cho hai người cùng giới; nói thẳng điều đó.
- Trích \`pair.notes.verse\` nguyên văn trước, rồi \`verse_mean\`, rồi mới tới \`today\` và các mảng money, home, kids, kin, quarrel. Kèm liên kết trong \`verseSources\`.
- \`reading\` là ô của bảng năm ô, một lối truyền khác. Hai lối có khi nói ngược nhau: nêu cả hai, không chọn bên đúng.
- Câu cổ có câu nói nặng về con cái, chia lìa, sống chết. Nói rõ đó là lời xưa, đừng suy ra chuyện sinh nở hay tuổi thọ của ai.
- Chỉ dùng câu cổ tool trả về. Không ghép với người dưới 16 tuổi.
- Không xếp hạng cặp đôi, không khuyên lấy hay bỏ.
- Câu cổ chép theo hai bản trên mạng, đối chiếu nghĩa với Ngọc Hạp Chính Tông, chưa rõ người viết. Nói điều này khi được hỏi về nguồn.`,
  },
  "tre-em": {
    version: 1,
    title: "Đọc hồ sơ trẻ em",
    when: "Khi list_charts báo child = true (dưới 16 tuổi), đọc trước mọi skill khác.",
    body: `## Thứ tự gọi

1. \`list_charts\` cho biết \`age\` và \`child\`.
2. \`get_discipline\` với hoangdao hoặc thanso: dùng \`child.readings\`. Mỗi mục có nếp tính, lúc thuận, lúc nghịch, và ba ghi chú learn (học và chơi), feel (lúc buồn, sợ, giận), adult (người lớn làm được).
3. Lá số Tử Vi vẫn gọi \`get_chart\`, \`get_palace\` như thường, nhưng đọc theo phần dưới. Không gọi caoly.

## Cách đọc

- Người nghe là cha mẹ hoặc người lớn trong nhà. Nói về nếp tính, cách học và chơi, điều làm trẻ yên lòng, và cách người lớn đi cùng.
- Không nói chuyện yêu đương, hôn nhân, sinh con, chức quyền hay giàu nghèo của trẻ. Cung Phu Thê đọc thành cách trẻ kết thân; Tử Nữ là óc sáng tạo; Quan Lộc là việc học và việc nhà vừa sức; Tài Bạch là cách giữ đồ, tiêu tiền quà.
- Không đoán nghề, học lực, bệnh tật hay vận của cha mẹ qua hồ sơ của trẻ.
- Không gán nhãn ngoan, hư, giỏi, kém. Trẻ còn đổi nhiều: nói điều nên để ý, kèm một việc cụ thể người lớn làm được trong tuần.
- Đừng so trẻ này với trẻ khác, kể cả anh chị em trong cùng tài khoản.`,
  },
} satisfies Record<string, Skill>;

export type SkillId = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];

export function renderSkill(id: SkillId): string {
  const s = SKILLS[id];
  return `# ${s.title}\n\n> Skill ${id}, bản ${s.version}. ${s.when}\n\n${s.body}\n\n${FRAME}`;
}
export const renderSkillList = () =>
  `# Skill đọc của Story\n\n${SKILL_IDS.map((id) => `- **${id}** (bản ${SKILLS[id].version}) · ${SKILLS[id].title}. ${SKILLS[id].when}`).join("\n")}\n\nĐọc đủ một bài: get_skill id=<tên>.`;
