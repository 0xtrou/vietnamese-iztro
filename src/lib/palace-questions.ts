/**
 * Reflection prompts per palace name. Used by the journal (chart-settings/JournalSettings).
 * Goal: point reader to the life-domain that palace represents — evidence-based
 * self-reflection, not horoscope predictions.
 */

export const PALACE_PROMPTS: Record<string, string[]> = {
  "Mệnh": [
    "Khi giới thiệu bản thân, bạn thường nhấn vào điều gì? Điều đó gần với con người bạn cảm thấy bên trong đến đâu?",
    "Với một quyết định lớn gần đây, phần lý trí, cảm xúc và kỳ vọng của người khác mỗi thứ chiếm bao nhiêu?",
    "Phẩm chất nào của bạn hay được khen nhất? Bạn có thấy đó là thế mạnh thật của mình không?",
  ],
  "Phụ Mẫu": [
    "Quan hệ với cha mẹ ảnh hưởng thế nào đến cách bạn cư xử với cấp trên hay người lớn tuổi hơn?",
    "Có niềm tin nào về cuộc đời bạn nhận từ gia đình mà đến giờ vẫn chưa tự kiểm lại?",
    "Cha hay mẹ ảnh hưởng đến bạn nhiều hơn? Ảnh hưởng ấy đang nâng đỡ bạn, hay còn điều gì bạn muốn gỡ ra?",
  ],
  "Phúc Đức": [
    "Những lúc nào bạn thấy đủ? Điều gì thường làm cảm giác đó mất đi?",
    "Khi không ai để ý, bạn dành thời gian cho những gì? Những điều đó nói gì về điều bạn coi trọng?",
    "Với bạn, phúc là gì: sự bình an, ý nghĩa, sự gắn bó, hay điều gì khác?",
  ],
  "Điền Trạch": [
    "Chỗ ở hiện tại nói gì về con người bạn lúc này?",
    "Bạn thấy thế nào với chuyện sở hữu và tích góp: nhẹ nhõm, căng thẳng, hay không mấy bận tâm?",
    "Nếu hình dung một ngôi nhà lý tưởng, nó khác chỗ bạn đang ở ở những điểm nào?",
  ],
  "Quan Lộc": [
    "Công việc hiện tại dùng đến những thế mạnh nào của bạn, và bỏ qua những thế mạnh nào?",
    "Lần gần nhất bạn thấy làm việc thật trôi chảy, khi đó bạn đang làm gì?",
    "Nếu không phải lo chuyện tiền, bạn muốn dành thời gian làm công việc gì?",
  ],
  "Nô Bộc": [
    "Những người bạn gặp nhiều nhất đang kéo bạn về hướng nào?",
    "Có mối quan hệ nào bạn đang giữ vì quen hơn là vì thật sự trân trọng không?",
    "Bạn dễ tin người hay khó tin? Điều đó hình thành từ những trải nghiệm nào?",
  ],
  "Thiên Di": [
    "Khi đổi môi trường như chuyển nhà, đổi việc hay đi xa, bạn thường mở ra hay thu lại?",
    "Bạn có hay tìm cơ hội ở nơi xa không? Với bạn, xa đến mức nào là vừa?",
    "Có chuyến đi nào đã đổi cách bạn nhìn mình? Điều gì đã xảy ra trong chuyến đi ấy?",
  ],
  "Tật Ách": [
    "Có chứng mệt mỏi hay khó chịu nào trong cơ thể cứ lặp lại không? Nó thường xuất hiện vào những giai đoạn nào?",
    "Khi căng thẳng, bạn hay giải toả qua cơ thể, qua lời nói, hay im lặng?",
    "Có thói quen chăm sóc sức khoẻ nào bạn muốn giữ đều mà chưa giữ được? Điều gì đang cản?",
  ],
  "Tài Bạch": [
    "Với bạn, tiền là công cụ, là thước đo giá trị bản thân, là nỗi lo, hay là điều gì khác?",
    "Cách bạn kiếm tiền hiện nay hợp với cách bạn muốn dùng thời gian đến đâu?",
    "Nếu thu nhập tháng tới tăng gấp đôi, điều đầu tiên bạn thay đổi là gì?",
  ],
  "Tử Nữ": [
    "Quan điểm của bạn về chuyện có hay không có con được hình thành từ đâu?",
    "Bạn chăm chút những đứa con tinh thần của mình (dự án, tác phẩm, ý tưởng) theo cách nào?",
    "Với những người trẻ trong gia đình hay quanh bạn, bạn đang để lại dấu ấn gì?",
  ],
  "Phu Thê": [
    "Trong quan hệ thân mật, bạn thường dẫn dắt, thuận theo, hay cùng người kia giữ thế cân bằng?",
    "Có mâu thuẫn nào cứ lặp lại qua các mối quan hệ của bạn không? Nó thường bắt đầu từ đâu?",
    "Khi nghĩ về một người bạn đời, bạn để ý nhiều hơn đến con người họ hay đến cảm giác mình muốn có khi ở bên họ?",
  ],
  "Huynh Đệ": [
    "Quan hệ của bạn với anh chị em hiện nay thế nào: gần gũi, xa cách, ganh đua hay nâng đỡ nhau?",
    "Những người bạn thân nhất hiện giữ vai trò gì trong đời bạn: như anh em, như đồng đội, hay như chỗ dựa?",
    "Khi thật sự cần giúp, bạn gọi ai trước? Người đó có biết họ quan trọng với bạn như vậy không?",
  ],
};

export function promptsFor(palaceName: string): string[] {
  return PALACE_PROMPTS[palaceName] ?? PALACE_PROMPTS["Mệnh"];
}
