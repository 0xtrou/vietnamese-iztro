# 0015. Trang giới thiệu và Tổng quan dùng chung "năm tập sách"

Ngày: 2026-12-22.

**Bối cảnh.** Story là câu chuyện về bạn kể qua năm bộ môn. Trang giới thiệu cũ chỉ nói về Tử Vi, và bản làm lại đầu tiên chưa có hình ảnh riêng.

**Quyết định.**
- Mỗi bộ môn là một tập sách có màu bìa và tranh riêng (`src/components/story/volumes.css`, `public/art/`). Màu không đổi giữa giao diện sáng và tối, và dùng lại ở nav, Tổng quan, màn khởi động, ảnh chia sẻ.
- Kệ năm tập (`Volumes.tsx`) là phần chính của cả trang giới thiệu lẫn Tổng quan. Mọi con số trên kệ tính từ ngày sinh thật (`src/lib/story-facts.ts`), không có số minh hoạ.
- Chữ có chân (Newsreader) chỉ dành cho lời kể. Tiêu đề và nút ở trang giới thiệu dùng Be Vietnam Pro.
- Trang giới thiệu kể năm bộ môn ngang nhau, không ghi "sắp có".
- Tranh do công cụ tạo hình vẽ theo mô tả của dự án, nền trùng màu bìa, không có chữ, chủ thể nằm ở nửa dưới. Tranh mới phải giữ các điều này.

**Hệ quả.** Trang giới thiệu tả ba bộ môn mới (ADR 0016), nên cả năm phát hành cùng lúc. Trên kệ sách, Mặt Trăng tính theo công thức rút gọn của Meeus, đủ để biết cung ; bản đồ sao đầy đủ tính ở `src/lib/hoang-dao.ts`.
