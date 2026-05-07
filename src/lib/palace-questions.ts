/**
 * Reflection prompts per palace name. Used in PalaceScreen for journaling.
 * Goal: point reader to the life-domain that palace represents — evidence-based
 * self-reflection, not horoscope predictions.
 */

export const PALACE_PROMPTS: Record<string, string[]> = {
  "Mệnh": [
    "Khi giới thiệu bản thân, bạn thường nhấn mạnh điều gì? Điều đó có khớp với con người bạn cảm thấy bên trong không?",
    "Một quyết định lớn gần đây — bạn chọn theo lý trí, theo cảm xúc, hay theo kỳ vọng của người khác?",
    "Phẩm chất nào bạn được khen nhiều nhất? Bạn có thật sự xem đó là điểm mạnh nhất của mình không?",
  ],
  "Phụ Mẫu": [
    "Quan hệ với cha mẹ ảnh hưởng thế nào đến cách bạn ứng xử với người có quyền hoặc người lớn hơn?",
    "Một niềm tin về cuộc đời bạn nhận từ gia đình — bạn đã kiểm chứng nó chưa?",
    "Cha hay mẹ ảnh hưởng đến bạn nhiều hơn? Ảnh hưởng đó nâng đỡ bạn, hay để lại điều bạn còn phải tháo gỡ?",
  ],
  "Phúc Đức": [
    "Bạn cảm thấy 'đủ' trong những lúc nào? Điều gì khiến cảm giác đó biến mất?",
    "Khi không có ai nhìn, bạn dành thời gian cho những gì? Đó có phải là những gì bạn thật sự coi trọng?",
    "Với bạn, “phúc” là gì — bình an, ý nghĩa, gắn bó, hay thành tựu?",
  ],
  "Điền Trạch": [
    "Không gian sống hiện tại phản ánh con người bạn ra sao?",
    "Quan hệ của bạn với 'sở hữu' và 'tích luỹ' — căng thẳng hay thoải mái?",
    "Ngôi nhà lý tưởng trong tâm trí bạn nói gì về điều bạn còn thiếu?",
  ],
  "Quan Lộc": [
    "Công việc hiện tại có hợp với năng lực cốt lõi của bạn, hay chủ yếu là phương tiện sinh sống?",
    "Lần gần đây bạn thấy làm việc thật thuận — khi đó bạn đang làm gì? Bạn có thể dành nhiều thời gian hơn cho kiểu việc ấy không?",
    "Nếu không bị giới hạn bởi tài chính, bạn vẫn sẽ làm công việc gì?",
  ],
  "Nô Bộc": [
    "Năm người bạn dành thời gian nhiều nhất đang ảnh hưởng bạn theo hướng nào?",
    "Có mối quan hệ nào bạn đang giữ vì thói quen hơn là vì giá trị thật không?",
    "Bạn dễ tin người hay khó tin? Niềm tin đó đến từ trải nghiệm hay từ sợ hãi?",
  ],
  "Thiên Di": [
    "Khi thay đổi môi trường (chuyển nhà, chuyển việc, đi xa), bạn thường nở rộ hay khép lại?",
    "Bạn có khuynh hướng tìm cơ hội ở nơi xa — như chuyển chỗ ở, du học, đổi ngành — không? Với bạn, xa đến mức nào là đủ?",
    "Một chuyến đi đã thay đổi cách bạn nhìn mình — chuyện gì đã xảy ra?",
  ],
  "Tật Ách": [
    "Vấn đề sức khỏe hoặc khó chịu cơ thể nào hay lặp lại? Nó có liên quan đến áp lực tinh thần không?",
    "Bạn xử lý căng thẳng chủ yếu qua cơ thể, lời nói, hay im lặng?",
    "Một thói quen chăm sóc sức khỏe bạn biết là nên duy trì nhưng vẫn chưa làm đều — điều gì thật sự cản trở?",
  ],
  "Tài Bạch": [
    "Với bạn, tiền là công cụ, thước đo giá trị bản thân, hay nguồn lo lắng?",
    "Cách bạn kiếm tiền có phù hợp với cách bạn muốn dùng thời gian?",
    "Nếu thu nhập tăng gấp đôi tháng tới, điều gì thay đổi trong đời sống — và điều đó nói gì về ưu tiên hiện tại?",
  ],
  "Tử Nữ": [
    "Quan điểm về việc có (hoặc không có) con — đến từ suy nghĩ riêng hay áp lực xã hội?",
    "Cách bạn nuôi dưỡng các “đứa con tinh thần” — dự án, tác phẩm, ý tưởng — phản ánh gì về cách bạn chăm sóc?",
    "Thế hệ trẻ trong gia đình hoặc xung quanh bạn — bạn ảnh hưởng họ thế nào?",
  ],
  "Phu Thê": [
    "Trong quan hệ thân mật, bạn thường dẫn dắt, thuận theo, hay cùng người kia giữ thế cân bằng?",
    "Mâu thuẫn lặp lại trong các mối quan hệ — có khuôn mẫu nào bạn nhận ra không?",
    "Khi nghĩ về người bạn đời lý tưởng, bạn chú ý nhiều hơn đến tính cách của họ hay cảm giác bạn muốn có khi ở bên họ?",
  ],
  "Huynh Đệ": [
    "Mối quan hệ với anh chị em — gần gũi, xa cách, cạnh tranh, hay hỗ trợ?",
    "Bạn bè thân nhất hiện tại đang đóng vai trò anh em, đồng đội hay chỗ dựa nào trong đời bạn?",
    "Khi thật sự cần giúp đỡ, bạn sẽ gọi ai trước? Người đó có biết họ quan trọng với bạn như vậy không?",
  ],
};

export function promptsFor(palaceName: string): string[] {
  return PALACE_PROMPTS[palaceName] ?? PALACE_PROMPTS["Mệnh"];
}
