# 0013. Nav theo bộ môn, một hồ sơ cho mọi bộ môn

Ngày: 2026-12-22.

**Bối cảnh.** Ứng dụng có nhiều bộ môn ngoài Tử Vi. Nav cũ liệt kê các phần luận giải của Tử Vi lẫn với cài đặt, và mỗi mục đã lưu được gọi là "lá số".

**Quyết định.**
- Hàng nav: Tổng quan, các bộ môn (`src/components/nav/features.tsx`), Cài đặt ở sát phải.
- Mục đã lưu gọi là **hồ sơ**: một người, dùng chung cho mọi bộ môn. Chữ "lá số" chỉ còn chỉ chính lá số Tử Vi hoặc Hoàng Đạo.
- Chọn một hồ sơ thì mở `/chart/<id>/tong-quan`. Nhật ký thuộc về người nên nằm ở Tổng quan.
- Bảng `charts`, đường dẫn `/chart/<id>` và công cụ của trợ lý giữ nguyên tên. Dữ liệu cũ không phải chuyển đổi.

**Hệ quả.** Thêm bộ môn thì sửa `features.tsx`, `story/Volumes.tsx` và `landing/LandingSections.tsx`. Link chia sẻ `/chart/<id>` vẫn mở lá số Tử Vi.
