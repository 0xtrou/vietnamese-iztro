# 0005. Cân xương và Lai Nhân là lớp tham chiếu phụ trong luận giải

Ngày: 2026-12-22

**Bối cảnh.** Chủ dự án muốn bài luận giải dùng cả hai. Lời ca cổ có câu phán giàu nghèo, thọ yểu, vợ chồng, trái với nguyên tắc "phản chiếu, không phải bói".

**Quyết định.**
- Bài khung lá số nhận Lai Nhân đầy đủ và Cân xương (cân lượng, nghĩa bài ca đúng giới tính, phần quan sát).
- Bài khía cạnh nhận ý chính của Lai Nhân. Bài luận cung chỉ nhận khi cung đó là Lai Nhân cung. Bài vận hạn không nhận.
- Mỗi lớp chỉ góp 1-2 câu, không thay cho sao và cách cục. Prompt cấm nhắc lại lời phán trong bài ca; trái với lá số thì theo lá số.

**Hệ quả.** `PROMPT_VERSION` lên p7.27. Bài đã lưu vẫn đọc được, luận lại mới có nội dung mới. Test chỉ kiểm được dữ liệu và câu rào trong prompt, không kiểm được bài do mô hình viết ra.
