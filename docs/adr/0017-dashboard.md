# 0017. Trang giới thiệu ở /story, ứng dụng ở /story/dashboard

Ngày: 2026-12-22.

**Bối cảnh.** `/story` từng gánh hai việc: khách thấy trang giới thiệu, người đã đăng nhập thấy danh sách hồ sơ. Đăng nhập rồi thì không mở lại được trang giới thiệu.

**Quyết định.**
- `/story` luôn là trang giới thiệu. Người đã đăng nhập thấy nút "Vào Story".
- Mọi trang của ứng dụng nằm dưới `/story/dashboard`: danh sách hồ sơ, `/dashboard/chart/<id>/…`, `/dashboard/tai-khoan/…`. Danh sách và tài khoản cần đăng nhập. Hồ sơ mà chủ để công khai vẫn mở được bằng link, như trước.
- `/chart/…` và `/tai-khoan/…` chuyển sang địa chỉ mới bằng 307, giữ nguyên tham số. Không dùng 308 để trình duyệt không nhớ, còn quay về bản cũ được.
- Đăng nhập, OAuth, MCP, API, `llms.txt`, trang pháp lý giữ nguyên chỗ.

**Hệ quả.** Trang mới của ứng dụng đặt trong `src/app/dashboard/`. Địa chỉ trong ADR cũ hơn bản này là địa chỉ lúc đó.
