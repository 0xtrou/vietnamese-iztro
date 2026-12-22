# 0012. Nhật ký quan sát chỉ nằm trên thiết bị

Ngày: 2026-12-22.

**Bối cảnh.** Trang bảo mật và màn đồng ý của agent đều nói tới nhật ký quan sát, nhưng ứng dụng chưa có màn nào để ghi.

**Quyết định.**
- Trang riêng `/chart/<id>/nhat-ky`, chỉ chủ lá số mở được. Ghi theo cung hoặc cả lá số, có câu gợi ý (`src/lib/palace-questions.ts`), gắn được với vận đang xem.
- Dữ liệu chỉ ở `localStorage` (`src/lib/local-store.ts`). Không gửi lên máy chủ, không vào prompt, không có công cụ MCP nào đọc.
- Cả trang nằm trong `ph-no-capture`: PostHog tự che ô nhập nhưng không che chữ đã hiện ra.
- Không đọc được dữ liệu cũ thì báo lỗi và dừng ghi, không coi là nhật ký trống.
- Xoá lá số thì xoá luôn nhật ký của lá số đó trên thiết bị đang dùng, sau khi máy chủ đã xoá xong.

**Hệ quả.** Không đồng bộ giữa các máy, và trình duyệt có thể tự xoá dữ liệu. Trang nói rõ điều này và có nút tải về. Muốn đồng bộ thì phải viết ADR mới và sửa trang bảo mật trước.
