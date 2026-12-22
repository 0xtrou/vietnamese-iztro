# 0004. Thư viện Lai Nhân cung

Ngày: 2026-12-22

**Bối cảnh.** Ứng dụng đã tính và ghi tên Lai Nhân cung nhưng không có nội dung để đọc.

**Quyết định.**
- Lai Nhân cung là cung có thiên can trùng can năm sinh. Can lặp ở Tý, Sửu thì lấy Dần, Mão (`src/lib/lai-nhan.ts`).
- Bảng `tuvi_lai_nhan` có 12 dòng, gốc là `content/lai_nhan.jsonl`, viết theo `content/STYLE.md`.
- Hiện ở phụ lục trang cung là Lai Nhân cung và phụ lục luận giải chung. MCP: `lookup_knowledge kind=lai_nhan`, `get_chart` và `get_palace` mức đầy đủ.

**Hệ quả.**
- Khái niệm này thuộc lối Phi tinh, không có trong gốc Tân Biên của dự án, nên chỉ là lớp tham chiếu (xem 0005).
- Các nguồn chia nhóm "tự lập / tha lập" không thống nhất, nên thư viện không dùng cách chia đó.
