# Tử Vi Đẩu Số · gợi ý quan sát, không phải bói

Ứng dụng web bằng tiếng Việt để lập lá số Tử Vi Đẩu Số và đọc nó như một **hệ gợi ý quan sát**, không phải tiên đoán.

Triết lý: tách rigorous calendar math (do thư viện [iztro](https://github.com/SylarLong/iztro) xử lý) khỏi diễn giải hành vi (được trình bày như khung quan sát có thể kiểm chứng, kèm chú giải về hiệu ứng Barnum, tự ứng nghiệm, và ba lăng kính đọc văn hoá / tâm lý / tổ chức).

## Tính năng

**Lập lá số:**
- Dương lịch & Âm lịch (có hỗ trợ tháng nhuận)
- 12 giờ địa chi với khung giờ rõ ràng
- Validation đầu vào (năm, tháng, ngày, giới tính, giờ sinh)
- Lưu nhiều lá số trên thiết bị (localStorage), không gửi server
- Tự khôi phục lá số đang xem khi mở lại

**Lá số 12 cung:**
- Bố cục SVG vuông kinh điển 4×4 với center 2×2 thông tin
- Hiển thị sao chính (kèm độ sáng), phụ tinh, phụ tinh nhỏ
- Can chi và độ tuổi đại hạn cho mỗi cung
- Mệnh natal: viền nét đứt indigo · Mệnh giai đoạn: viền liền cam

**Tứ Hóa Phi Tinh:**
- Hỗ trợ 4 phạm vi: Bản Mệnh / Đại Hạn / Lưu Niên / Tiểu Hạn
- Hiển thị **chỉ giai đoạn đang xem** (không overlay) để dễ học
- Pill màu trên cung đáp + bảng đầy đủ ở center card
- Mỗi giai đoạn hiển thị thiên can để giải thích nguồn gốc 4 hóa

**Đại Hạn timeline:** ribbon liệt kê 12 vận mỗi 10 năm — bấm để chuyển nhanh.

**Đọc cung:**
- 14 archetype sao chính, mỗi sao có:
  - Equivalent hiện đại (sovereign / steward / strategist / ...)
  - 3 khuôn mẫu hành vi quan sát được, có cả mặt sáng và mặt tối
- 12 bộ câu hỏi quan sát riêng cho từng cung (Mệnh, Phụ Mẫu, Quan Lộc, ...)
- Tam phương tứ chính: cung đối + 2 cung tam hợp
- **Nhật ký quan sát** với tự lưu sau 1 giây gõ phím (debounced)
- Lịch sử ghi chú đầy đủ theo cung × lá số

**Khung khoa học:**
- 4 nguyên tắc đọc (tách phép tính/diễn giải, hiệu ứng Barnum-Forer 1949, đặt câu hỏi, tránh tự ứng nghiệm)
- 3 lăng kính (văn hoá / tâm lý / tổ chức)
- Cam kết không bán may rủi, không giải hạn

**UI:**
- Thẩm mỹ "paper-and-ink" với phông serif
- Light / Dark / Auto theme, lưu preference
- Hoàn toàn responsive

## Chạy local

```bash
npm install
npm run dev   # http://localhost:3000
npm run build # production build
```

## Cấu trúc

```
src/
  app/
    layout.tsx          # Root layout với theme-auto class
    page.tsx            # State machine 4 màn hình
    globals.css         # Design tokens (light + dark)
  components/
    AppHeader.tsx       # Header + theme cycle button
    OnboardScreen.tsx   # Form lập lá số + saved charts picker
    ChartScreen.tsx     # 12-palace grid + period selector + phi hóa
    PalaceScreen.tsx    # Archetype + tam phương tứ chính + journal
    ScienceScreen.tsx   # Khung khoa học + 3 lăng kính
  lib/
    iztro-service.ts    # Façade: validate, compute, periods, phi hóa, persistence
    archetypes.ts       # 14 sao chính với 3 khuôn mẫu/sao
    palace-questions.ts # 12 cung × 3 câu hỏi quan sát
```

## Các quyết định thiết kế

**Tại sao Tứ Hóa chỉ hiện giai đoạn đang xem (không overlay)?** Khi học, dễ nhầm hóa natal với hóa phi tinh. Hiển thị riêng từng giai đoạn buộc người đọc nhận biết "hiện tôi đang xem hóa của thiên can nào".

**Tại sao có 12 bộ câu hỏi riêng cho từng cung?** Cung Tài Bạch và Cung Phu Thê có nội dung quan sát khác hẳn. Câu hỏi chung chung dễ rơi vào hiệu ứng Barnum.

**Tại sao không có "tự hóa" và đọc tương tác giữa các cung?** Đó là phạm vi giai đoạn 2. v1 ưu tiên: rigorous calculation, archetype rõ ràng, journal hoạt động được, framing trung thực.

## Nguồn

- iztro library — Trần Đoàn lineage, dependency duy nhất cho calendar math
- Forer, B. R. (1949). "The fallacy of personal validation: A classroom demonstration of gullibility"
- Mỗi archetype dịch sang ngôn ngữ hành vi quan sát được, không từ văn dịch lý cổ điển

## Giấy phép

Mã nguồn mở theo [MIT](LICENSE). Phần tính lá số dùng thư viện [iztro](https://github.com/SylarLong/iztro) (MIT).
