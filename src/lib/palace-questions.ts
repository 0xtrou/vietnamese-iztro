/**
 * Reflection prompts per palace name. Used in PalaceScreen for journaling.
 * Goal: point reader to the life-domain that palace represents — evidence-based
 * self-reflection, not horoscope predictions.
 */

export const PALACE_PROMPTS: Record<string, string[]> = {
  "Mệnh": [
    "Khi giới thiệu bản thân, bạn nhấn mạnh điều gì? Điều đó có khớp với bản chất bạn cảm thấy bên trong?",
    "Một quyết định lớn gần đây — bạn ra theo lý trí, theo cảm xúc, hay theo kỳ vọng người khác?",
    "Phẩm chất nào bạn được khen nhiều nhất? Bạn có thực sự đồng ý đó là điểm mạnh nhất của mình?",
  ],
  "Phụ Mẫu": [
    "Mối quan hệ với cha mẹ ảnh hưởng đến phong cách của bạn với người có quyền lực hôm nay như thế nào?",
    "Một niềm tin về cuộc đời bạn nhận từ gia đình — bạn đã kiểm chứng nó chưa?",
    "Cha hoặc mẹ mạnh hơn trong việc định hình bạn? Theo cách tích cực hay cần chữa lành?",
  ],
  "Phúc Đức": [
    "Bạn cảm thấy 'đủ' trong những lúc nào? Điều gì khiến cảm giác đó biến mất?",
    "Khi không có ai nhìn, bạn dành thời gian cho những gì? Đó có phải là những gì bạn thật sự coi trọng?",
    "Khái niệm 'phúc' với bạn là gì — thoải mái, ý nghĩa, kết nối, hay thành tựu?",
  ],
  "Điền Trạch": [
    "Không gian sống hiện tại phản ánh con người bạn ra sao?",
    "Quan hệ của bạn với 'sở hữu' và 'tích luỹ' — căng thẳng hay thoải mái?",
    "Ngôi nhà lý tưởng trong tâm trí bạn nói gì về điều bạn còn thiếu?",
  ],
  "Quan Lộc": [
    "Công việc hiện tại có khớp với năng lực sâu nhất, hay chỉ là phương tiện sinh sống?",
    "Lần gần đây bạn cảm thấy 'thuận dòng' — đang làm gì? Có thể tăng tỷ lệ thời gian đó không?",
    "Nếu không bị giới hạn bởi tài chính, bạn vẫn sẽ làm công việc gì?",
  ],
  "Nô Bộc": [
    "Năm người bạn dành thời gian nhiều nhất — họ kéo bạn đi đâu?",
    "Có mối quan hệ nào bạn duy trì vì quán tính hơn vì giá trị thật?",
    "Bạn dễ tin người hay khó tin? Niềm tin đó đến từ trải nghiệm hay từ sợ hãi?",
  ],
  "Thiên Di": [
    "Khi thay đổi môi trường (chuyển nhà, chuyển việc, đi xa), bạn thường nở rộ hay khép lại?",
    "Bạn có khuynh hướng tìm cơ hội ở 'xa' (di cư, du học, chuyển ngành) không? Đến đâu là đủ xa?",
    "Một chuyến đi đã thay đổi cách bạn nhìn mình — chuyện gì đã xảy ra?",
  ],
  "Tật Ách": [
    "Bệnh hoặc khó chịu cơ thể nào lặp lại? Có liên quan đến áp lực tinh thần không?",
    "Bạn xử lý căng thẳng chủ yếu qua cơ thể, lời nói, hay im lặng?",
    "Một thói quen tốt cho sức khoẻ bạn biết nên làm nhưng không làm — điều gì cản trở thực sự?",
  ],
  "Tài Bạch": [
    "Quan hệ của bạn với tiền — công cụ, thước đo giá trị bản thân, hay nguồn lo lắng?",
    "Cách bạn kiếm tiền có phù hợp với cách bạn muốn dùng thời gian?",
    "Nếu thu nhập tăng gấp đôi tháng tới, điều gì thay đổi trong đời sống — và điều đó nói gì về ưu tiên hiện tại?",
  ],
  "Tử Tức": [
    "Quan điểm về việc có (hoặc không có) con — đến từ suy nghĩ riêng hay áp lực xã hội?",
    "Cách bạn nuôi dưỡng các 'đứa con tinh thần' (dự án, sáng tạo) phản ánh gì về phong cách chăm sóc?",
    "Thế hệ trẻ trong gia đình hoặc xung quanh bạn — bạn ảnh hưởng họ thế nào?",
  ],
  "Phu Thê": [
    "Trong quan hệ thân mật, bạn có xu hướng dẫn dắt, theo, hay đối tác bình đẳng?",
    "Mâu thuẫn lặp lại trong các mối quan hệ — có khuôn mẫu nào bạn nhận ra không?",
    "Người bạn đời lý tưởng — danh sách của bạn là về tính cách của họ, hay về cảm giác bạn muốn cảm nhận khi ở bên họ?",
  ],
  "Huynh Đệ": [
    "Mối quan hệ với anh chị em — gần gũi, xa cách, cạnh tranh, hay hỗ trợ?",
    "Bạn bè thân nhất hiện tại — đóng vai trò 'huynh đệ' nào trong cuộc đời bạn?",
    "Khi cần giúp đỡ thật sự, bạn gọi cho ai trước? Người đó biết điều này không?",
  ],
};

export function promptsFor(palaceName: string): string[] {
  return PALACE_PROMPTS[palaceName] ?? PALACE_PROMPTS["Mệnh"];
}
