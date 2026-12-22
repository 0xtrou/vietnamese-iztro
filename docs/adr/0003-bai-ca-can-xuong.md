# 0003. Bài ca Cân xương theo giới tính nằm trong D1 và được hiện ra

Ngày: 2026-12-22. Thay quy tắc "không hiện bài ca" ở `docs/can-xuong-voice-and-pipeline.md` (mục 7 và 8).

**Bối cảnh.** Trang chỉ hiện một câu và không phân biệt nam nữ. Chủ dự án yêu cầu hiện đủ bài ca theo giới tính, dịch hết và cho agent tra được.

**Quyết định.**
- Bảng `tuvi_can_xuong_poems`: 51 mức × nam / nữ = 102 bài, mỗi bài bốn câu Hán-Việt, bốn câu nghĩa, tóm tắt, ghi chú dị bản và nguồn. Gốc là `content/can_xuong_poems.jsonl`.
- Trang hiện bài đúng giới tính của lá số, ghi rõ đây là lời thơ cổ, tách khỏi phần đọc hiện đại. Không có thang xếp hạng nặng nhẹ.
- MCP: `get_can_xuong` trả bài theo giới tính; `lookup_knowledge kind=can_xuong` trả cả hai bài; `search_knowledge` tìm trong lời thơ.

**Hệ quả.**
- Bản dịch nghĩa do dự án tự viết. Việc gán tác giả cho Viên Thiên Cương là theo truyền tụng.
- Các bản chép có chỗ khác nhau (nam 3 lượng 6 và 3 lượng 9 bị đổi chỗ ở vài nơi); chỗ khác đáng kể nằm ở `variant_note`.
- Phần luận giải hiện đại vẫn viết theo lời ca phổ biến, vốn là bài nam. Trang nữ có ghi chú điều này. Muốn khớp hẳn phải viết thêm 51 bản cho nữ. (Đã làm ở [0009](0009-can-xuong-cho-nu.md).)
