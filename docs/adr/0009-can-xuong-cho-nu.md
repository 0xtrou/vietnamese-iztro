# 0009. Phần đọc Cân xương cho nữ nằm ở bảng riêng

Ngày: 2026-12-22. Khép lại phần còn thiếu ghi ở [0003](0003-bai-ca-can-xuong.md).

**Bối cảnh.** "Đọc cho hôm nay" viết theo bài ca nam, nên lá số nữ thấy bài ca một đằng, phần đọc một nẻo.

**Quyết định.**
- 51 bài đọc cho nữ (2 lượng 1 đến 7 lượng 1) ở `content/can_xuong_nu.jsonl`, bảng `tuvi_can_xuong_nu`. Mỗi bài đi từ hình ảnh của chính bài ca nữ cùng mức.
- Bảng riêng, không thêm cột giới tính vào `tuvi_can_xuong_interpretations`: code đang chạy tra bảng đó theo `total_chi`, đổi khoá sẽ làm sai trong lúc phát hành. Bảng mới seed trước được và quay lui an toàn (ADR 0006).
- Nhóm cân lượng và lời lưu ý dùng chung với bảng cũ. Thiếu bài nữ thì trang hiện tóm tắt, không mượn bài nam.
- Trang, MCP (`get_can_xuong`, `lookup_knowledge`, `search_knowledge`) và prompt khung lá số đều lấy đúng bài theo giới tính. `PROMPT_VERSION` lên `p7.28`.

**Hệ quả.**
- Câu cổ về chồng con, bệnh tật, sang hèn chỉ được nhắc như nếp nghĩ thời trước, không suy ra điều gì về người đọc.
- Sửa lời văn: sửa tệp jsonl, chạy `npm run content:build` và `node scripts/content/lint.mjs can_xuong_nu`.
