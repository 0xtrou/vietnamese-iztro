# 0001. Trang chủ: nhập ngày sinh và xem lá số trước khi đăng nhập

Ngày: 2026-12-22

**Bối cảnh.** Khách phải đăng nhập mới biết sản phẩm làm được gì, và dữ liệu vừa nhập bị mất khi đăng nhập. Chủ dự án muốn trang chủ có dáng sản phẩm SaaS, ghi rõ các trường phái và tính năng.

**Quyết định.**
- Form ngày sinh và lá số 12 cung chạy thật nằm ngay màn đầu, tính trong trình duyệt.
- Dữ liệu khách nhập giữ ở localStorage, đi qua đăng nhập rồi thành lá số đã lưu.
- Giữ nền giấy, chữ có chân, màu cũ. Bỏ hướng tím và cảnh 3D "Thư phòng".
- Trang chủ được nêu tên trường phái và nguồn. Phần luận giải vẫn không so sánh phái.
- Chỉ ghi tính năng đã có trong code.

**Hệ quả.** Kiểu dáng nằm trong `src/components/landing/landing.css`, không đưa vào `globals.css`. Thêm hoặc bỏ tính năng thì phải sửa danh sách ở `LandingSections.tsx`.
