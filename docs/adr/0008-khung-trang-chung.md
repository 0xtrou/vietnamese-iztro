# 0008. Một khung trang chung, rộng 1440px

Ngày: 2026-12-22

**Bối cảnh.** Vận hạn, Cách luận, Thông tin, Kết nối, Tài khoản, đăng nhập, trang lỗi và các trang văn bản mỗi nơi một kiểu và một bề rộng. Bản làm lại đầu tiên đặt 1120px; chủ app thấy quá hẹp so với màn sách.

**Quyết định.** Các màn này dùng chung class `.pg` trong `src/components/page.css`, `max-width: 1440px`, bằng màn sách và thanh menu. Cân xương (`.cx`) cũng 1440px. Mỗi mục là một `Section`: tiêu đề bên trái, nội dung bên phải, dưới 760px xếp dọc. Đoạn văn dài vẫn giới hạn 62–75ch. Trang lá số giữ nguyên.

**Hệ quả.** Màn mới bắt đầu từ `.pg` và `Section`, không tự đặt bề rộng. Tab, accordion và công tắc dùng chung kiểu `t-*` trong `page.css`, trang chủ cũng dùng, nên sửa ở đó phải xem lại trang chủ.
