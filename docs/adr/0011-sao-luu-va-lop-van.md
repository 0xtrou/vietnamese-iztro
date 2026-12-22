# 0011. Sao lưu theo Tân Biên và chỗ các lớp vận gặp nhau

Ngày: 2026-12-22.

**Bối cảnh.** Bài Lưu niên được viết mà không có sao lưu trong dữ liệu. Ô lá số thì hiện sao lưu lấy thẳng từ iztro: sai tên ("Lưu Tuế Kiện"), thừa sao Tân Biên không dùng (Khôi, Việt, Xương, Khúc, Loan, Hỷ, Niên Giải), thiếu Lưu Thiên Khốc và Lưu Thiên Hư. Không chỗ nào chỉ ra Hóa của năm rơi vào cung đã có Kỵ sẵn.

**Quyết định.**
- Sao lưu tự tính trong `luuSao()` (`src/lib/viet-stars.ts`): đúng chín sao của Tân Biên, Phần 3 mục 4.
- Một hàm `buildPeriodLayers()` (`src/lib/interpretation/period-layers.ts`) tính mọi chỗ gặp nhau: Hóa gặp Hóa, sao lưu gặp sao cố định, các vận trùng cung. Trang Vận hạn, bài luận, PDF, `llm.md` và MCP đọc chung kết quả đó.
- Ô lá số vẫn chỉ hiện Hóa của kỳ đang xem. Chỗ chồng lớp chỉ nằm ở trang Vận hạn và trong bài luận.
- Tên cung trong phần này là tên gốc của Bản Mệnh, như cách sách gọi.
- Khoá lưu bài Vận hạn có thêm `PERIOD_PROMPT_VERSION`. Bài cung, khía cạnh và khung lá số đã lưu vẫn dùng được.

**Hệ quả.** Bài Vận hạn đã lưu trước đây phải tạo lại một lần. Đổi luật sao lưu thì tăng `PERIOD_PROMPT_VERSION`. Nguồn từng luật ghi ở [TTL-DECISIONS.md](../TTL-DECISIONS.md), mục M.
