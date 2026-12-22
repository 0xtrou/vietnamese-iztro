# 0006. Bảng kiến thức mới phải có trong D1 trước khi deploy code

Ngày: 2026-12-22

**Bối cảnh.** `loadKnowledgeDump` đọc mọi bảng trong một `batch()`. Thiếu một bảng là cả lệnh lỗi, `/api/knowledge` và luận giải ngừng chạy.

**Quyết định.** Nội dung đi một chiều: `content/*.jsonl` và `content/_schema.json`, rồi `npm run content:build`, rồi `migrations/0002_knowledge.sql`. Khi có bảng mới:
1. Cắt riêng phần SQL của bảng mới, chạy vào D1 production, đếm số dòng.
2. Sau đó mới deploy code. Tăng `KNOWLEDGE_VERSION` trong cùng thay đổi.
3. Quay lui: rollback Worker trước, rồi mới xoá bảng mới nếu cần.

**Hệ quả.** Code cũ không đọc bảng mới nên bước 1 an toàn khi site đang chạy. Không sửa tay `0002_knowledge.sql`, `knowledge-json-columns.ts`, `can-xuong-ca.ts`: đều là tệp sinh ra.
