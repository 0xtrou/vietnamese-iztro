# Story · câu chuyện về bạn

**Một hồ sơ ngày sinh, kể qua năm bộ môn bằng tiếng Việt: lá số Tử Vi, lá số Hoàng Đạo, Thần số học, Cân xương và Cao Ly Đầu Hình. Đọc để tự quan sát, không phải để bói.**

[![Live](https://img.shields.io/badge/live-opensource.solo.engineer/story-3b2618?style=flat-square)](https://opensource.solo.engineer/story)
[![License: MIT](https://img.shields.io/badge/license-MIT-4f7330?style=flat-square)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020?style=flat-square)](https://developers.cloudflare.com/workers/)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-000?style=flat-square)](https://nextjs.org)

Dùng thử: **<https://opensource.solo.engineer/story>** · X: [@_solo_engineer](https://x.com/_solo_engineer)

## Ý tưởng

App tách hai việc khác nhau:

1. **Phép tính lịch pháp**: an sao, cung, đại hạn, lưu niên, tứ hóa. Phần này phải chính xác.
   - Lõi tính toán là thư viện [iztro](https://github.com/SylarLong/iztro) (MIT).
   - Tên sao, độ sáng và Thân chủ được chuyển sang cách dùng của Tử Vi Việt Nam, theo bảng Tân Biên (`src/lib/viet-*.ts`).
   - Lỗi khách quan của iztro được sửa riêng trong `src/lib/iztro-corrections.ts`, mỗi lỗi kèm link issue upstream.
2. **Diễn giải**: lời đọc mô tả khuynh hướng hành vi để người đọc tự đối chiếu với đời mình.
   - Không phán sự kiện, không nói tuổi thọ, không bán giải hạn.
   - App nói rõ các bẫy như hiệu ứng Barnum và lời tiên tri tự ứng nghiệm.

## Tính năng

**Năm bộ môn, một hồ sơ** (nguồn và cách tính: [ADR 0016](docs/adr/0016-ba-bo-mon-moi.md))
- Hoàng Đạo theo Sepharial (1920), Heindel (1918) và Alan Leo (1899): mười hành tinh theo cung và tư thế, góc chiếu, hình ghép, giao điểm Mặt Trăng; có giờ phút và nơi sinh thì thêm cung Mọc, mười hai nhà và bốn mặt đời sống.
- Thần số học theo Decoz, Balliett và Cheiro: đường đời, chu kỳ vận số chín năm, năm và tháng cá nhân, kim tự tháp, sứ mệnh, linh hồn, nhân cách, biểu đồ ngày sinh, số thiếu, số nợ.
- Cao Ly Đầu Hình: ghép can và chi của hai năm sinh, không xếp hạng.
- Cân xương: bài ca cho nam và cho nữ, kèm lời đọc hôm nay.

**Lá số Tử Vi**
- Lập lá số theo dương lịch hoặc âm lịch (có tháng nhuận), 12 giờ địa chi, kiểm tra đầu vào.
- Lá số 12 cung kiểu cổ điển: sao chính kèm độ sáng, phụ tinh, can chi, tuổi đại hạn từng cung.
- Tứ Hóa phi tinh theo 4 phạm vi: Bản Mệnh, Đại Hạn, Lưu Niên, Tiểu Hạn. Mỗi lần chỉ hiện một giai đoạn cho dễ học.
- Tổng quan, vận hạn theo dòng thời gian, tam phương tứ chính, Tràng Sinh, Thân cư, cân xương.
- Cách cục: tìm và giải thích các cách cục có trong lá số.

**Đọc lá số**
- Kho tri thức có cấu trúc trong `content/*.jsonl` (sao, cung, độ sáng, tứ hóa, phi hóa, cách cục…), viết theo chuẩn `content/STYLE.md`.
- Luận giải bằng LLM theo từng cung, chạy nền trong một Durable Object: tải lại trang không mất bài, không gọi LLM lần hai.
- "Cách luận" riêng cho từng lá số: chọn khung và lăng kính đọc (truyền thống, tâm lý, tâm linh).
- Xuất PDF và ảnh.

**Tài khoản và agent**
- Đăng nhập không mật khẩu: passkey, mã OTP qua email, hoặc Google. Mỗi email đều in mã chống lừa đảo ở đầu thư.
- Lá số lưu trên Cloudflare D1, có lịch sử phiên bản và khôi phục được.
- Máy chủ **MCP** ở `/mcp`, xác thực bằng OAuth 2.1, cho Claude hay agent khác đọc và sửa lá số của bạn.
  - Quyền `charts:read` và `charts:write`. Không có quyền xoá.
  - Bật hoặc tắt riêng từng lá số trong Tài khoản → Kết nối agent.
- `llms.txt` và `/dashboard/chart/<id>/llm.md` cho agent đọc lá số dạng văn bản.

## Công nghệ

- Next.js 14 (App Router), TypeScript, React 18
- [iztro](https://github.com/SylarLong/iztro) 2.5 với locale `vi-VN`
- Cloudflare Workers qua [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare), D1 (binding `DB`), Durable Object `LlmJob`
- Better Auth (passkey, OTP email qua Resend, Google)
- Vitest

## Chạy local

Cần Node 20 trở lên.

```bash
npm install
cp .env.example .dev.vars        # điền LLM_API_KEY, BETTER_AUTH_SECRET…
npm run db:migrate:local         # tạo schema D1 local + nạp kho tri thức
npm run dev                      # http://localhost:3000/story
```

- Thiếu `RESEND_API_KEY` thì link đăng nhập được in ra console.
- Thiếu `GOOGLE_CLIENT_ID` thì nút Google bị ẩn.
- Khi chạy `next dev` không có binding `LLM_JOB`, nên luận giải gọi LLM trực tiếp.

```bash
npm test                         # unit test
npm run build                    # build production
npm run preview                  # chạy thử trên runtime Workers
```

## Deploy lên Cloudflare

Trước khi deploy, sửa `wrangler.jsonc` cho đúng tài khoản của bạn: `database_id` của D1, `LLM_BASE_URL` và `LLM_MODEL`.

```bash
npm run db:migrate:remote
npx wrangler secret put LLM_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET    # openssl rand -base64 32
npx wrangler secret put BETTER_AUTH_URL       # https://<domain của bạn>
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EMAIL_FROM
npm run deploy
```

Chi tiết ở [DEPLOYMENT.md](DEPLOYMENT.md).

## Cấu trúc

```
src/
  app/            trang và route: /dashboard/chart/[id]/…, /dashboard/tai-khoan/…, /api/…, /mcp, /oauth/…
  components/     màn hình lá số, cung, vận hạn, cách cục, sách, PDF, tài khoản
  lib/
    iztro-service.ts      façade: kiểm tra đầu vào, tính lá số, giai đoạn, phi hóa
    viet-*.ts             tên sao, độ sáng, Thân chủ theo Tử Vi Việt Nam
    iztro-corrections.ts  sửa lỗi khách quan của iztro
    cach-cuc-*.ts         tìm cách cục
    interpretation/       dựng ngữ cảnh và prompt luận giải
    server/               chart-store, MCP, OAuth, LLM job
    auth/                 Better Auth, email, guard
content/          kho tri thức (.jsonl) và chuẩn viết STYLE.md
migrations/       schema D1; 0002_knowledge.sql được sinh từ kho tri thức
tests/            Vitest
worker.ts         entry của Worker (bọc OpenNext, export LlmJob)
```

## Đóng góp

Issue và pull request đều được chào đón.
- **Sửa nội dung luận giải:** đọc `content/STYLE.md` trước, rồi chạy `npm run content:check`.
- **Sửa logic:** thêm test trong `tests/` và chạy `npm test` trước khi gửi.

## Giấy phép

[MIT](LICENSE) © 2026 0xtrou and iztro contributors.

Phép tính lá số dùng thư viện [iztro](https://github.com/SylarLong/iztro) của SylarLong, cũng theo giấy phép MIT.

## Tham khảo

- [iztro](https://github.com/SylarLong/iztro): thư viện an sao Tử Vi Đẩu Số
- [astronomy-engine](https://github.com/cosinekitty/astronomy): vị trí hành tinh, giấy phép MIT
- [GeoNames](https://www.geonames.org/): toạ độ tỉnh thành, CC BY 4.0
- Forer, B. R. (1949). *The fallacy of personal validation: A classroom demonstration of gullibility*
