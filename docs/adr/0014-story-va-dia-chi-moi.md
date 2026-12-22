# 0014. Đổi tên thành Story, địa chỉ /story

Ngày: 2026-12-22.

**Bối cảnh.** Tên cũ chỉ nói về Tử Vi. Story nghĩa là câu chuyện về bạn, được kể qua nhiều bộ môn.

**Quyết định.**
- Tên hiển thị là Story ở mọi nơi; logo giữ nguyên; vẫn ghi nguồn thư viện iztro. Tên repo, Worker và D1 giữ nguyên.
- App chạy ở `/story`. Địa chỉ cũ `/iztro` vẫn gắn vào Worker, xử lý trong `src/lib/legacy-base.ts`:
  - trang web chuyển sang `/story`, kèm cookie phiên để không ai bị đăng xuất;
  - `/iztro/mcp`, `/iztro/oauth/*` và metadata được trả lời tại chỗ theo gốc cũ, vì client MCP so khớp địa chỉ đã lưu;
  - service worker cũ tự gỡ.
- Redirect 301 gửi kèm `no-store`, để quay về bản cũ được khi cần.
- Đăng nhập Google vẫn dùng redirect URI cũ. Đổi khi Google Console đã có địa chỉ mới (DEPLOYMENT.md).

**Hệ quả.** Không gỡ các route `iztro*` khi còn agent dùng địa chỉ cũ. Ứng dụng đã cài vào màn hình chính từ địa chỉ cũ sẽ mở `/story` kèm thanh trình duyệt; cài lại là hết.
