# 0007. Test theo phạm vi khi làm, full test khi release

Ngày: 2026-12-22

**Quyết định.** Trong lúc làm chỉ chạy type-check và các tệp test liên quan tới phần sửa (`npx vitest run tests/<tệp>.test.ts`). Full test và production build chạy một lần trước khi release.

**Hệ quả.** Báo cáo giữa chừng phải ghi rõ chưa chạy full test. Các test quét hàng trăm lá số dễ quá giờ khi chạy nhiều phần song song trên máy ảo; gặp vậy thì chạy riêng tệp đó để biết là lỗi thật hay do tải.
