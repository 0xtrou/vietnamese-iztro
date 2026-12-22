# 0010. Màn rộng đọc cuộn, điện thoại đọc sách lật trang

Ngày: 2026-12-22. Thay phần màn rộng của [0002](0002-khung-doc-sach.md).

**Bối cảnh.** Luận giải lật trang hai cột còn Phụ lục dữ kiện cuộn dọc, nên hai phần của cùng một trang đọc theo hai cách khác nhau. Trên điện thoại thì ngược lại: Luận giải là sách toàn màn hình, Phụ lục chỉ là một khối cuộn.

**Quyết định.**
- Một khung đọc chung cho cả hai phần: `BookPages` trong `src/components/book/BookReader.tsx`.
- Trên 900px: một tờ giấy cuộn dọc, mục đánh số I, II, III, mục lục bám theo vị trí đọc. Không còn lật trang hay hai cột.
- Luận giải chung trên màn rộng: các chương nối tiếp nhau trên một trang, chung một thanh công cụ. Chương chưa luận hiện nút luận ngay tại chỗ.
- Từ 900px trở xuống: cả Luận giải và Phụ lục đều là sách lật trang toàn màn hình. Các mục phụ lục nối nhau, thẻ không bị cắt đôi nếu vừa một trang. Người đọc vẫn đổi được sang kiểu cuộn trong ngăn trái.
- Toàn màn hình xin cho cả trang (`document.documentElement`), không riêng khung sách, vì chú giải và bảng giải thích được vẽ ở `<body>`.

**Hệ quả.** Khối dữ kiện mới phải chịu được việc bị chia cột: Safari không ngắt trang bên trong flex và grid, nên CSS trong khung lật trang đổi các cột thẻ thành khối thường. Nền tờ giấy phải luôn đục, nếu không lúc lật sẽ thấy chữ hai trang chồng nhau.
