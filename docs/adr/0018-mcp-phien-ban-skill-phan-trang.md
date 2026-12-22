# 0018. MCP: phiên bản, skill và phân trang trong mọi phản hồi

Ngày: 2026-12-22.

**Bối cảnh.** Agent nhận dữ liệu mà không biết đang nói chuyện với bản nào, thư viện nào, và không có hướng dẫn cách đọc. Danh sách dài thì bị cắt mà không báo.

**Quyết định.**
- Mọi phản hồi của tool, kể cả khi lỗi, có thêm một khối chữ ở cuối: `{"story": {server, library, chart?, page?, skills}}`. Khối đầu giữ nguyên nên agent đang đọc JSON ở khối đầu không hỏng. Không dùng `structuredContent` vì có ứng dụng chỉ đưa phần đó cho mô hình và bỏ khối chữ.
- Phản hồi JSON-RPC khác (`initialize`, `tools/list`, `ping`, lỗi) ghi phiên bản máy chủ trong `_meta` hoặc `error.data`.
- `library` nằm trong bảng D1 `tuvi_library`, do `npm run content:build` ghi: ngày soạn mới nhất và mã của toàn bộ `content/*.jsonl`. Số này đi cùng dữ liệu, không đi cùng code. Cập nhật thư viện trên D1 thì cập nhật cả bảng này.
- Skill là bài hướng dẫn cách đọc, ở `src/lib/server/mcp/skills.ts`, lấy bằng tool `get_skill`. Sáu bài: tu-vi, van-han, hoang-dao, than-so, can-xuong, cao-ly. Skill nói cách dùng dữ liệu; lời đọc vẫn chỉ nằm ở D1. Sửa bài thì tăng `version` của bài. Dùng tool thay cho resource hay prompt của MCP vì ứng dụng nào cũng gọi được tool.
- Danh sách phân trang bằng `limit` và `offset`. Mỗi lần lấy dư một dòng (n + 1) để biết còn trang sau, không đếm tổng. Mỗi danh sách là một câu truy vấn, không truy vấn thêm theo từng dòng. `get_timeline` vẫn đi theo khoảng năm.
- Giờ đồng hồ và nơi sinh (`moment`) xem và sửa được qua MCP. Sinh ở Việt Nam chỉ cần tên tỉnh thành, máy chủ tự lấy toạ độ. Chỉ đổi `moment` thì giữ luận giải đã lưu, như trên web.
- `lookup_knowledge` in sách nguồn của ba bộ môn mới. Mục không có sách ghi rõ là Story viết.

**Hệ quả.** Thêm bộ môn thì thêm skill và một dòng trong `meta.ts`. Agent kết nối từ trước có thể giữ danh sách tool cũ tới khi kết nối lại, vì máy chủ không giữ phiên nên không báo được khi danh sách tool đổi.
