# Sổ quyết định đối chiếu Thái Thứ Lang (TTL)

Ngày lập: 2026-11-29.

Gốc: Vân Đằng Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên* (1956) — gọi tắt "Tân Biên". Bản text đối chiếu: `tb.txt`; PDF: https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf.

## Nguyên tắc chốt

1. Theo Tân Biên làm gốc.
2. Nếu sách không đủ rõ (không nói, hoặc tự mâu thuẫn) thì theo đa số nguồn uy tín Việt.
3. Mỗi quyết định ghi nguồn. Nguồn chia đôi hoặc blast radius quá lớn thì GIỮ hiện trạng và chỉ ghi nhận.
4. Chỉ sửa khi có trích nguyên văn sách hoặc ≥2 nguồn độc lập nêu TTL; Bắc phái (tuvibacphai.com) không dùng làm chuẩn.

Nguồn phụ dùng trong sổ này: hocvienlyso.org, lyso.vn, tuvisonkhiem.vn, sonchu.vn.

---

## A. Sáu điểm chốt ngày 2026-11-29

### 1. "Sát Phá Tham triều Mệnh" — là bộ sao, không phải cách cổ thư

- **Vấn đề:** code gắn nhãn "cổ thư luận là cách biến động" cho bộ Sát Phá Tham hội Mệnh, như thể đó là một cách cục cổ điển có tên.
- **Quyết định:** GIỮ cách đọc (đổi thay, khai phá, ít đứng yên), nhưng bỏ nhãn "cổ thư" và tên "triều Mệnh". Pattern đổi thành "Bộ Sát Phá Tham hội Mệnh" (id `sat-pha-tham-hoi-menh`), văn bản nói rõ đây là bộ sao cùng vòng tam hợp và là cách đọc hiện đại. Prompt LLM (`synthesis-prompt.ts`, `compact-format.ts`) bỏ "Sát Phá Liêm Tham" khỏi danh sách "cách cục cổ điển có tên", thêm dòng nói đó là tên bộ sao. Cluster `sat-pha-tham` (clusters.ts) thêm câu ghi nhận tương tự.
- **Căn cứ (Tân Biên):** sách không có cách nào tên "Sát Phá Tham". Chỉ có nhóm "Sát, Phá, Liêm, Tham" làm ngữ cảnh nghề nghiệp/chức vụ: mục 8 (Quan Lộc, "Sát, Phá, Liêm, Tham sáng sủa tốt đẹp / mờ ám xấu xa"), mục 17.4 Phi thường cách ("Thân: Sát, Phá, Liêm, Tham hội hợp, tất cả cũng đều nhập miếu, vượng hay đắc địa"), mục 9 (Mệnh kết hợp Nô Bộc có "Sát, Phá, Liêm, Tham"), mục 17 nghề nghiệp ("Sát, Phá, Liêm, Tham, hội Hồng, Đào, Tấu, Long, Phượng: làm thợ vẽ"). Ở Thân (17.4) sách dùng "Sát, Phá, Liêm, Tham hội hợp", không dùng "Sát Phá Tham triều Mệnh".
- **Nguồn phụ:**
  - https://lyso.vn/xem-tu-vi/cach-sat-pha-liem-tham-t449/
  - https://lyso.vn/xem-tu-vi/sat-pha-tham-giao-tu-vu-liem-t97482/
  - Các trang lyso.vn gọi chung "Sát Phá Liêm Tham" là bộ/nhóm sao theo vòng tam hợp; một trang cho rằng Liêm Trinh thực ra thuộc nhóm Tử Phủ Vũ Tướng (ý kiến thiểu số).
- **Còn lại (ghi nhận, chưa đụng):** `content/cach_cuc.jsonl` có các dòng `Sat Pha Tham Liem*` thuộc category `chinh_tinh_bo` (bộ sao). Đã chấp nhận vì là "bộ", thuộc phạm vi agent cách cục.
- **Test:** `tests/ttl-decisions.test.ts` ("điểm 1").

### 2. Tử Phủ Vũ Tướng — Tử Vi phải tọa thủ Mệnh

- **Vấn đề:** code đòi đủ 4 sao (hoặc 4/5 gồm Liêm Trinh) nằm bất kỳ trong tam phương tứ chính của Mệnh.
- **Quyết định:** điều kiện đổi thành **Tử Vi tọa thủ Mệnh** và **Thiên Phủ, Vũ Khúc, Thiên Tướng đều có mặt trong tam phương tứ chính của Mệnh**. Liêm Trinh không thuộc bộ (khớp quyết định cũ "Tử Phủ Vũ Tướng không gồm Liêm"). Cụ thể:
  - `special-patterns.ts`: pattern `tu-phu-vu-tuong` thay `tu-phu-vu-tuong-liem`.
  - `cach-cuc-engine.ts`: thêm `branch_constraints.self_stars` (các sao phải tọa thủ chính cung, áp cho mọi position_type). Kiểu dữ liệu cập nhật ở `cach-cuc-matcher.ts`.
  - `content/cach_cuc.jsonl`: dòng `Tu Phu Vu Tuong` có `branch_constraints = {"palace":"Mệnh","self_stars":["Tử Vi"]}` và câu mở của mô tả sửa theo. Dòng `Tu Phu Vu Tuong Mieu Hoi Menh` (theo mục 17.4 "hội hợp", không đòi tọa thủ), `Tu Phu Vu Tuong Ham + Tam Hoa` (phản cách ngoài sách) và `Tu Phu Dong Cung` không đổi.
  - Prompt LLM nêu điều kiện mới.
- **Căn cứ (Tân Biên):** mục 4 (Cung Mệnh có Tử Vi): "Cung Mệnh có Tử tọa thủ, gặp Phủ, Vũ, Tướng, Tả, Hữu, Long, Phượng, Khoa, Quyền, Lộc, Ấn, hội hợp nên rất rực rỡ tốt đẹp, ví như vua tôi khánh hội ở chốn triều đình. Có cách quân thần khánh hội…"; câu phú "Tử Phủ, Vũ, Tướng, Tả, Hữu, Long, Phượng, Khoa, Quyền, Lộc… quân thần khánh hội". Mục 17.4 "Phi thường cách" nói "Mệnh: Tử, Phủ, Vũ, Tướng hội hợp, tất cả đều nhập miếu, vượng hay đắc địa" (và "Thân: Sát, Phá, Liêm, Tham hội hợp") — chỉ đòi hội hợp, không đòi tọa thủ, nên được giữ ở dòng "Miếu hội Mệnh". Điều kiện tọa thủ của mục 4 dùng cho cách chính vì đó là câu nêu rõ cách "quân thần khánh hội".
- **Nguồn phụ:** tìm kiếm không có nguồn uy tín nêu rõ điều kiện cách "Tử Phủ Vũ Tướng"; chỉ có các trang mô tả Mệnh có bộ 4 sao (hackmd, mytour). Sách là căn cứ duy nhất, nên không bị chia đôi.
- **Test:** quét 360 lá số: pattern khớp đúng điều kiện, có cả lá số "đủ 4 sao tam phương nhưng Tử Vi không tọa Mệnh" (điều kiện cũ sẽ gắn nhãn, điều kiện mới không); engine `self_stars`; dòng content cách chính.

### 3. Phạm vi nghĩa cung — nghĩa gốc trước, mở rộng hiện đại có nhãn

- **Vấn đề:** `palace-meanings.ts` / `content/palaces.jsonl` trộn nghĩa gốc với phần mở rộng hiện đại (cấp trên, bằng cấp cho Phụ Mẫu; văn phòng cho Điền Trạch; khách hàng cho Nô Bộc; bạn thân, đồng sáng lập cho Huynh Đệ; học trò, dự án cho Tử Nữ…) mà không phân biệt.
- **Quyết định:** GIỮ mọi mở rộng, nhưng:
  - `PalaceMeaning.origin` ghi nghĩa gốc theo Tân Biên cho 12 cung (hàm `originOf`).
  - Mỗi chiều mở rộng hiện đại được gắn `modern: true`. Payload LLM và xuất báo cáo hiện "Nghĩa gốc: …" và gắn nhãn `[hiện đại]` / `[cách đọc hiện đại]` vào chiều đó (`llm-prompt.ts`, `chart-export.ts`).
  - Mỗi dòng `palaces.jsonl` thêm câu cuối của `domain`: "Nghĩa gốc theo Tân Biên là … ; … là cách đọc hiện đại."
- **Căn cứ (Tân Biên, phần 2, mục "Xem cung … để biết rõ …"):**

| Cung | Nghĩa gốc theo sách |
|---|---|
| Phụ Mẫu (mục 5) | cha mẹ; sự hòa hợp hay xung khắc giữa cha mẹ và con (sách còn nói thọ yểu, giàu nghèo của cha mẹ) |
| Phúc Đức (mục 6) | họ hàng (thịnh suy, tụ tán), âm phần; chi phối 11 cung còn lại (sách còn nói thọ yểu) |
| Điền Trạch (mục 7) | nhà cửa ruộng nương |
| Quan Lộc (mục 8) | công danh, sự nghiệp, khả năng chuyên môn |
| Nô Bộc (mục 9) | người giúp việc và bạn bè; còn liên quan thê thiếp |
| Thiên Di (mục 10) | giao thiệp bên ngoài; may rủi khi rời khỏi nhà; xung chiếu Mệnh |
| Tật Ách (mục 11) | tì vết trong người, bệnh tật, tai ương (sách còn nói "lúc chết", app không đọc) |
| Tài Bạch (mục 12) | giàu nghèo, sinh kế |
| Tử Tức (mục 13) | con cái |
| Thê Thiếp / Phu Quân (mục 14) | vợ chồng, việc lập gia đình, hạnh phúc cả đời |
| Huynh Đệ (mục 15) | anh chị em trong một nhà; nhiều ít anh chị em, đoàn tụ hay ly tán |

- Mệnh: sách xem Mệnh cùng Thân như cung tổng quát (mục 4, "Nhận định khái quát về cung Mệnh và cung Thân"); không có câu giới hạn phạm vi, nên không gắn nhãn chiều nào.
- Huynh Đệ và Tử Tức trong sách đúng như bảng: Huynh Đệ chỉ là anh chị em trong nhà (bạn cốt cán, đối thủ, đồng sáng lập là mở rộng hiện đại); Tử Tức là con cái (học trò, dự án, sáng tạo là mở rộng hiện đại).
- **Nguồn phụ (mở rộng hiện đại có ở phái Việt đương thời):**
  - https://sonchu.vn/nghien-cuu/dinh-nghia-ve-12-cung-trong-tu-vi (Huynh Đệ gồm cả đồng nghiệp; Nô Bộc nay gọi "Giao hữu"; Phụ Mẫu gồm tướng mạo)
  - https://hocvienlyso.org/y-nghia-12-cung-cua-la-so-tu-vi.html
- **Ghi chú:** các phần sách nói về thọ yểu / lúc chết được lược khỏi nghĩa app (khung "phản chiếu, không phải bói", content/STYLE.md); chỉ ghi ở đây để bảo đảm trích đúng.
- **Test:** `tests/ttl-decisions.test.ts` ("điểm 3").

### 4. Hỏa Tinh / Linh Tinh — viết theo sách trước, phân biệt ghi "một số sách"

- **Vấn đề:** app tả Hỏa là lửa "bùng", Linh là lửa "âm ỉ" như sự thật chung; mô tả cũ còn ghi Miếu/Hãm theo chi không khớp sách.
- **Quyết định:** theo sách, Hỏa Tinh và Linh Tinh chung một mục và một cách tả. Sự phân biệt "Hỏa lộ ra ngoài, Linh kín và bất ngờ" chỉ là lối đọc của một số sách và cổ nhân ("Hỏa minh, Linh ám"), nên giữ lại nhưng ghi rõ "Một số sách". Cụ thể:
  - `content/stars.jsonl` (đúng 2 dòng Hỏa Tinh, Linh Tinh): `description` viết lại; bỏ câu "ngọn lửa bùng", "cháy âm ỉ", bỏ "miếu ở Dần, Ngọ, Tuất; hãm ở …", thay bằng "đắc ở Dần, Mão, Thìn, Tỵ, Ngọ" theo sách.
  - `clusters.ts` (cụm `hoa-linh`): bỏ "lửa bùng / lửa âm ỉ", dẫn "thâm trầm, nham hiểm" của sách và "Hỏa minh, Linh ám" kèm "Một số sách".
  - `star-descriptions.ts`: essence/tendencies/brightnessNote viết lại tương ứng.
  - "Đoản thọ sát tinh" của sách KHÔNG đưa vào app (không nói tuổi thọ).
- **Căn cứ (Tân Biên, mục 3.16, tr. 39):** "Hỏa Tinh (Nam Đẩu tinh, Dương Hỏa đới Kim) - Linh Tinh (Nam Đẩu tinh, Âm Hỏa đới Kim) - (Sát tinh). Chủ sát phạt. Đắc địa: Dần, Mão, Thìn, Tỵ, Ngọ. Thâm trầm, nham hiểm, hay giết chóc, đốt phá, gây tai họa, bệnh tật. Giảm thọ nên gọi là Đoản thọ Sát tinh."
- **Nguồn phụ:**
  - https://hocvienlyso.org/luan-ve-hoa-tinh-va-linh-tinh.html ("Hỏa minh, Linh ám" gán cho "cổ nhân", không nêu sách)
  - https://lyso.vn/tu-vi/ban-them-ve-hoa-tinh-linh-tinh-t14117/ (cùng câu; chỉ một đoạn dẫn *Tử Vi đẩu số toàn thư* nói "trầm độc")
  - https://sonchu.vn/2022/08/15/tim-hieu-ve-sao-hoa-tinh-trong-tu-vi
  - https://tuvisonkhiem.vn/thu-vien/sao/hoa-tinh/
- **Ghi nhận:** sự phân biệt bùng/âm ỉ không nằm trong Tân Biên; các trang Việt chỉ dẫn "cổ nhân"/"một số sách", không dẫn TTL.
- **Chưa xử lý (ngoài phạm vi):** `content/stars.jsonl` field `brightness_notes` (nguồn của `viet-brightness.ts`) của Hỏa/Linh vẫn đang là Miếu/Đắc/Bình/Hãm theo từng chi, chưa theo "chỉ Đắc" của sách. Cần người tích hợp đối chiếu với quyết định "phụ tinh chỉ Đắc theo sách".
- **Test:** `tests/ttl-decisions.test.ts` ("điểm 4").

### 5. "Tử Tức" (sách) hay "Tử Nữ" (iztro/app) — GIỮ "Tử Nữ", chỉ ghi nhận

- **Vấn đề:** Tân Biên gọi cung thứ 10 từ Mệnh là "Tử Tức"; iztro vi-VN và app dùng "Tử Nữ".
- **Quyết định:** GIỮ "Tử Nữ" làm khoá và nhãn hiển thị. Ghi nhận trong nghĩa cung: "Tân Biên gọi cung này là Tử Tức".
- **Lý do giữ:**
  1. Nguồn chia đôi: Tân Biên và hocvienlyso.org dùng "Tử Tức"; sonchu.vn và iztro vi-VN dùng "Tử Nữ". Cả hai đều là tên gọi quen thuộc trong tử vi Việt, không có bên nào sai.
  2. Blast radius lớn: "Tử Nữ" là khoá trong 34 file gồm `palaces.jsonl`, `phi_hoa_emit/receive.jsonl` (92 dòng mỗi file), `cach_cuc`, `stars`, `migrations/0002_knowledge.sql` (188 dòng), `axes.ts`, `triangles.ts`, `overview.ts`, `domain-pack.ts`, `palace-meanings.ts`, prompt LLM, PDF, và tên cung của iztro trong lá số đã lưu D1/localStorage của người dùng. Đổi cần migrate dữ liệu đã lưu, không đáng với một tên gọi.
  3. Cùng loại với "Phu Thê" (app) so với "Thê Thiếp (Phu Quân)" (sách), cũng giữ tên phổ biến.
- **Căn cứ (Tân Biên):** mục 13 "Tử Tức: Xem cung Tử Tức để biết rõ con cái"; mục 18 "Phụ luận về Tử Tức"; mục 14 "Thê Thiếp (Phu Quân)".
- **Nguồn phụ:** https://hocvienlyso.org/y-nghia-12-cung-cua-la-so-tu-vi.html ("Cung Tử Tức"); https://sonchu.vn/nghien-cuu/dinh-nghia-ve-12-cung-trong-tu-vi ("Cung từ nữ").
- **Test:** `tests/ttl-decisions.test.ts` ("điểm 5"): lá số và `palaces.jsonl` vẫn dùng "Tử Nữ", không có cung "Tử Tức"; `originOf("Tử Nữ")` nhắc "Tử Tức".

### 6. "Quan Phủ" (vòng Bác Sĩ) và "Quan Phù" (vòng Thái Tuế) — GIỮ hai tên

- **Vấn đề:** sao cuối vòng Bác Sĩ app gọi "Quan Phủ", trong khi vòng Thái Tuế đã có "Quan Phù". Sách ghi "Quan Phù" ở cả hai bảng.
- **Quyết định:** GIỮ "Quan Phủ" cho sao cuối vòng Bác Sĩ và "Quan Phù" cho vòng Thái Tuế. Không đổi `viet-names.ts`. Gộp tên sẽ tạo hai sao trùng tên trong cùng một lá số (mỗi lá số có cả hai), phá khoá `starName` trong content và cách cục.
- **Căn cứ (Tân Biên):**
  - Văn bản sách: mục 8.3 (vòng Thái Tuế: "… Thiếu Âm, Quan Phù, Tử Phù …"), mục 8.4 (vòng Lộc Tồn/Bác Sĩ: "… Đại Hao, Phục Binh, Quan Phù"), mục 3.60 và 3.73 đều ghi "Quan Phù". Hai mục có nội dung khác nhau (3.60: biết xét đoán, lý luận, thị phi kiện cáo; 3.73: gây rắc rối, phiền nhiễu, ngăn trở), tức sách coi là hai sao.
  - Lá số mẫu trong sách (phần phụ lục, 3 lần) in sao cuối vòng Bác Sĩ là "Quan Phủ" ("Quan Phủ - Địa Võng - Kình Dương - Long Đức - Thai"; "Quan Phủ - Trực Phù - … Hóa Khoa - Mộ"), và "Quan Phù" cho vòng Thái Tuế. Sách tự không nhất quán: bảng chữ ghi "Quan Phù" cho cả hai, lá số mẫu phân biệt.
- **Nguồn phụ (đa số Việt phân biệt):**
  - https://hocvienlyso.org/vong-loc-ton-sao-quan-phu.html ("Vòng Lộc Tồn: Sao Quan Phủ")
  - https://tuvisonkhiem.vn/thu-vien/sao/quan-phu/ (Quan Phủ, vòng Bác Sĩ, an theo can năm)
  - https://tuvisonkhiem.vn/thu-vien/sao/quan-phu-2/ (Quan Phù, vòng Thái Tuế, an theo chi năm)
- **Lưu ý:** tên sao thật trong lá số vẫn do iztro đặt; app không đổi gì. Chỉ ghi nhận để người sau không "sửa" nhầm.
- **Test:** `tests/ttl-decisions.test.ts` ("điểm 6"): 60 lá số, mỗi lá đúng một Quan Phủ ở boshi12 và một Quan Phù ở suiqian12, không có Quan Phù ở boshi12; `tests/viet-names.test.ts` đã khoá danh sách hai vòng.

---

## B. Các quyết định đã chốt trước (ghi ngắn)

| # | Quyết định | Căn cứ ngắn |
|---|---|---|
| 1 | Tứ Hóa Canh = Nhật Vũ Âm Đồng (Thái Âm Hóa Khoa) | bảng Tứ Hóa phái Việt; Bắc phái không dùng làm chuẩn |
| 2 | Tân: Hóa Quyền = Thái Dương | bảng sách in nhầm Thiên Lương; lá số mẫu trong sách dùng Thái Dương |
| 3 | Nhâm: Hóa Khoa = Tả Phù | bảng Tứ Hóa |
| 4 | Thất Sát Thìn/Tuất = Hãm | chốt theo bảng độ sáng Tân Biên |
| 5 | Độ sáng 14 chính tinh khớp 168/168 Tân Biên | `tests/viet-brightness.test.ts` |
| 6 | Phụ tinh chỉ Đắc theo sách; 9 sao sách gọi "hãm địa" → Hãm ngoài tập Đắc | mục 3 Tân Biên |
| 7 | Khôi Việt Canh = Ngọ/Dần | bảng 8.10 |
| 8 | Lưu Hà theo bảng 8.31 (Tân → Mão) | bảng 8.31 |
| 9 | Bỏ vòng Tướng Tinh, Thiên Vu, Thiên Nguyệt, Âm Sát; giữ Kiếp Sát, Hoa Cái, Đào Hoa | sách không có các sao/vòng bị bỏ |
| 10 | Hỏa Tinh, Linh Tinh chạy chiều theo âm dương nam nữ | mục 8 an sao |
| 11 | Thiên Quý đếm nghịch | mục 8 an sao |
| 12 | Thiên Trù: Quý → Tuất | bảng an Thiên Trù |
| 13 | Giải Thần cùng cung Phượng Các | mục 8 an sao |
| 14 | Thêm Thiên Giải, Địa Giải, Thiên Y, Lưu Niên Văn Tinh, Đẩu Quân, Thiên La, Địa Võng | các sao có trong sách |
| 15 | Quốc Ấn = Lộc Tồn + 8; Đường Phù = Lộc Tồn − 7 | `tests/viet-stars.test.ts` |
| 16 | Thân chủ: Tý → Hỏa Tinh, Ngọ → Linh Tinh | hocvienlyso.org |
| 17 | Bỏ âm dương của sao phụ khi sách không ghi | sách |
| 18 | Thiên Lương = Thọ tinh, Ám tinh (cũng viết "ấm tinh" ở nhiều sách Việt) | mục 3 Tân Biên |
| 19 | Ngũ hành sao theo mục 3 (Tham Lang Thủy …) | mục 3 Tân Biên |
| 20 | Tử Phủ Vũ Tướng không gồm Liêm (nay thêm điều kiện Tử Vi tọa Mệnh: xem mục A.2) | mục 4 Tân Biên |
| 21 | Tứ Linh = Long, Phượng, Hổ, Cái | sách Việt |
| 22 | Tuần/Triệt: sao sáng bị che, sao hãm sáng lên; Triệt mạnh đến khoảng 30 tuổi, Tuần suốt đời | sách Việt |
| 23 | LLM kết bài bằng quan sát, không dùng câu hỏi | `content/STYLE.md` |

Các dòng trong mục B chỉ ghi nhận quyết định đã chốt, không kiểm lại bản sách trong lần này.

---

## C. Vô chính diệu đắc Tam Không — Sơn Chu + lyso.vn làm chính, Tân Biên bổ sung (2026-12-01, lần 3)

**Chủ dự án chốt 2026-12-01 (lần 3): lấy Sơn Chu (Tử Vi Chân Truyền) và lyso.vn làm CHÍNH, Tân Biên làm BỔ SUNG.** Hai lần chốt trước cùng ngày (lần 1: Sơn Chu thuần; lần 2: Tân Biên thuần) bị thay bởi quyết định này. Luật theo Tân Biên giữ lại, đặt tên có hậu tố "(theo Tân Biên)" và name có hậu tố `TB`.

### Cách chính (Sơn Chu, lyso.vn)

Nguồn: Sơn Chu "Đôi điều về 12 cung vô chính diệu" (sonchu.vn); lyso.vn 2019 "Cung Vô Chính Diệu gặp Tuần, Triệt án ngữ"; lyso.vn 2010 "Mẫu người mệnh vô chính diệu"; cohoc.net "Cụ Thiên Lương: Để giải đoán Mệnh vô chính diệu". Tiêu đề và trích dẫn do chủ dự án cung cấp; phiên làm việc không tải lại được trang gốc nên chưa ghi URL đầy đủ.

- **Tam Không = Tuần, Triệt, Thiên Không. KHÔNG tính Địa Không** (Sơn Chu: Mệnh vô chính diệu được Tuần, Triệt và Địa Không hợp chiếu thì không tính là đắc Tam Không; lyso.vn: không tính sao Địa Không).
- **Đắc Tam Không** (cung vô chính diệu, Mệnh hoặc cung khác) có hai dạng, chủ dự án chốt thêm sau PR #27 (áp lyso.vn 2010 vào tên gọi "đắc"):
  - **Dạng (a)** (Sơn Chu, Chân Truyền; lyso.vn 2019): Tuần hoặc Triệt thủ (án ngữ; cung thứ hai của cặp cũng tính là thủ), đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính.
  - **Dạng (b)** (lyso.vn 2010 "Mẫu người mệnh vô chính diệu": "một sao Không thủ Mệnh, hai sao Không khác ở thế tam hợp chiếu là tốt nhất", không quy định sao nào thủ): một sao Không thủ tại cung, hai sao Không còn lại đều chiếu từ cung tam hợp. Vì (a) đã gồm mọi thế có Tuần hoặc Triệt thủ, luật (b) chỉ còn là thế Thiên Không thủ (loại Tuần, Triệt thủ để hai dạng không trùng).
- **Kiến Không** (Sơn Chu) chỉ còn là phần còn lại: đủ ba sao Không trong tam phương tứ chính nhưng không thỏa (a) lẫn (b), vd một sao Không đến từ xung chiếu hoặc không sao Không nào thủ. Luật dùng `excluded_stars` [Tuần, Triệt] và ràng buộc mới `not_all_where` của engine (loại thế "Thiên Không thủ, Tuần và Triệt tam hợp").
- **Cung khác Mệnh:** cùng định nghĩa, một luật cho mỗi trạng thái (đắc dạng a, đắc dạng b, kiến Không) trên 11 cung. Các nguồn viết chủ yếu cho Mệnh, có mở rộng sang Phúc Đức, Điền Trạch, Phu Thê (và vận hạn); cung khác (vd Quan Lộc) là đọc mở rộng, nêu rõ trong luật và payload. Ca kiểm: lá số 1996-09-21 giờ Tý nam, Quan Lộc (Sửu) vô chính diệu có Thiên Không thủ, Triệt tam hợp từ Tỵ, Tuần tam hợp từ Dậu: đắc Tam Không dạng (b).
- **Lệ không mượn:** đắc Tam Không (cả dạng a và b) thì không lấy chính tinh xung chiếu làm tọa thủ (Sơn Chu, lyso.vn). Payload nêu lệ này làm chính, ghi rõ dạng (a) hay (b), kèm câu "Tân Biên thì coi chính tinh xung chiếu như chính tinh tọa thủ cho mọi cung vô chính diệu". Kiến Không: payload ghi lệ này chưa chắc áp, đọc dè dặt, nêu cả hai cách.
- **Điều kiện phụ (nêu trong luận giải và payload, không chặn detection):** hành bản mệnh (nạp âm năm sinh) Hỏa hoặc Kim hưởng mạnh, Hỏa đẹp hơn Kim, hành khác không hưởng mấy (lyso.vn); một số nguồn nói hợp Hỏa và Thổ. Phú quý theo giai đoạn, bạo phát bạo tàn, có thay đổi bất ngờ (lời cổ thư), diễn đạt theo khung phản chiếu. Cụ Thiên Lương (cohoc.net) ghi nhận có Mệnh vô chính diệu không đắc Không vẫn khá, có Mệnh đắc Tam Không lại kém.

### Bổ sung theo Tân Biên (tb.txt, PDF tuvithuchanh.com)

- Mệnh: "Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp." Phú: "Mệnh vô Chính diệu, hoan ngộ Tam Không, hựu Song Lộc, phú qúy khả kỳ"; giải: "có Tuần, Triệt án ngữ và Thiên, Địa Không hội hợp, thật là rực rỡ tốt đẹp… nếu cung Mệnh lại có thêm Lộc Tồn, Hóa Lộc hội hợp, tất được hưởng giàu sang, nhưng chẳng được lâu bền." Mục 2.9: "hội hợp" là gặp nhau tại cùng một cung hay chiếu lẫn nhau.
- Phúc Đức (6.1.61): vô chính diệu có Tuần, Triệt án ngữ, hay có Tam Không hội hợp thì luận là hưởng phúc sống lâu. Điền Trạch (7.63): vô chính diệu có Tuần, Triệt án ngữ thì lập nghiệp trước khó sau dễ, đổi chỗ ở luôn (không nói Tam Không). Phu Thê: sách không có mục vô chính diệu.
- Lệ thường mọi cung vô chính diệu (1.6, 5.2.31, 6.1.61, 7.63…): "Coi Chính diệu xung chiếu như Chính diệu tọa thủ".
- Luật bổ sung: `Menh VCD Dac Tam Khong TB` (Tuần hoặc Triệt án ngữ tại Mệnh, Thiên Không và Địa Không hội hợp), `Menh VCD Dac Tam Khong Song Loc TB` (thêm Lộc Tồn và Hóa Lộc hội hợp), `Phuc Duc VCD Tam Khong TB` (Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp trong tam phương tứ chính; sách không định nghĩa Tam Không ở mục này nên lấy cùng bộ sao như Mệnh), `Dien Trach VCD Tuan Triet An Ngu TB` (đúng chữ 7.63), và `Menh VCD Tuan Triet An Ngu` (lớp nền, giữ).

### Khác biệt giữa hai hệ

| | Sơn Chu, lyso.vn (chính) | Tân Biên (bổ sung) |
|---|---|---|
| Tam Không | Tuần, Triệt, Thiên Không | Tân Biên không định nghĩa; giải phú gồm Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp |
| Địa Không | không tính | được tính |
| Đắc Tam Không | dạng (a) Tuần hoặc Triệt thủ, dạng (b) một Không thủ + hai Không tam hợp; kiến Không là phần còn lại | Tuần, Triệt án ngữ; không có thế kiến Không |
| Chính tinh xung chiếu | không lấy làm tọa thủ khi đắc | coi như tọa thủ cho mọi cung vô chính diệu |
| Hành bản mệnh | Hỏa, Kim hưởng mạnh | không nói |
| Cung khác Mệnh | mở rộng Phúc Đức, Điền Trạch, Phu Thê | Phúc Đức (Tam Không), Điền Trạch (Tuần, Triệt) |

### Triển khai

- `src/lib/interpretation/tam-khong.ts` (phát hiện đắc, kiến, cung khác, kèm cờ khớp thêm theo Tân Biên và Song Lộc), special pattern `tam-khong-dac`, `tam-khong-kien`, `tam-khong-cung-dac`, `tam-khong-cung-kien`, `tam-khong-tan-bien`, khối "CÁCH VÔ CHÍNH DIỆU ĐẮC TAM KHÔNG" trong prompt cung, luận giải chung, khung lá số (cách chính trước, Tân Biên sau).
- Luật chính: `Menh VCD Dac Tam Khong` (a), `Menh VCD Dac Tam Khong Tam Hop` (b), `Menh VCD Kien Khong`, `Cung VCD Dac Tam Khong` (a), `Cung VCD Dac Tam Khong Tam Hop` (b), `Cung VCD Kien Khong`. Engine thêm `not_all_where`.
- `KNOWLEDGE_VERSION` k17, `PROMPT_VERSION` p7.5-tam-khong-dac. Test: `tests/tam-khong.test.ts` (có ca Quan Lộc: sinh 1996-09-21 giờ Tý, nam, dương lịch; Quan Lộc tại Sửu vô chính diệu, Thiên Không thủ, Triệt chiếu từ Tỵ, Tuần chiếu từ Dậu).

---

## D. Cách "biến" theo Tân Biên — tier, cach_type, phản vi kỳ cách, phá cách (2026-12-01)

Gốc: Tân Biên (PDF tuvithuchanh.com), mục 3.5 / 3.8 (Thái Dương, Thái Âm), 4.1 (Mệnh Thân đồng cung), 4.2.x (sao thủ Mệnh), 6.1.61 / 7.63 / 8.45 / 12.56 (vô chính diệu tại Phúc Đức, Điền Trạch, Quan Lộc, Tài Bạch). Nguồn phụ chỉ dùng cho phần Triệt mạnh đến khoảng 30 tuổi: sonchu.vn "Tuần - Triệt và những dấu hỏi trong Tử Vi", lyso.vn "Ảnh hưởng của Triệt sau 30 tuổi" (có tranh luận, nên ghi nhận chứ không dùng làm điều kiện).

- **Hai cột mới ở `content/cach_cuc.jsonl`:** `tier` = `kinh_dien` (có tên trong Tân Biên / phú / cổ thư, hiện trên ô cung) | `phu` (phối hợp mô tả: vòng Tràng Sinh, vòng Thái Tuế, độ sáng + sao, đào hoa phối). `cach_type` = `ky_cach` | `phan_vi_ky_cach` | `pha_cach` | `cach`. Bảng gắn do `scripts/content/tag-cach-cuc.mjs` (idempotent; luật `bien-cach-*` tự mang tag). Hậu tố "(phản vi kỳ cách)", "(phản cách)" khỏi `vi_label` vì UI đã có chip loại.
- **Sát Phá Tham** vẫn là bộ sao (`phu`, `cach`), theo mục A.1.
- **Detector `src/lib/interpretation/bien-cach.ts`** (engine không có "bất kỳ chính tinh nào thỏa độ sáng X" và không có Thiên can năm sinh):
  - Chính tinh hãm địa gặp Tuần/Triệt án ngữ: sáng lên (`phan_vi_ky_cach`, `kinh_dien`). Nguyên tắc ở 3.5, 3.8, 4.2.5, 4.2.8, 4.2.9; chính tinh khác theo nguyên tắc chung (B22). **Thiên Tướng loại ra:** 4.2.11 viết riêng "Tướng dù miếu, vượng, đắc hay hãm địa gặp Tuần, Triệt án ngữ" đều bất lợi.
  - Chính tinh miếu/vượng (Cơ, Lương, Tướng thêm đắc) gặp Tuần/Triệt: bị che (`pha_cach`, `kinh_dien`).
  - Nhật, Nguyệt đắc địa gặp Tuần/Triệt: thêm sáng (3.8: "đắc địa cần gặp Tuần, Triệt"), `ky_cach`.
  - Ứng hợp tuổi: Đồng hãm Tuất/Ngọ tuổi Đinh (4.2.3); Cự hãm Thìn/Tuất tuổi Quý, Tân và Sửu/Mùi tuổi Ất, Bính, Tân; khắc tuổi Đinh, Canh (4.2.10); Sát hãm Mão/Dậu tuổi Ất, Tân (4.2.13); Phá hãm Mão/Dậu tuổi Ất, Tân, Quý, Dần/Thân tuổi Giáp, Canh, Đinh, Kỷ (4.2.14). Cặp Tý/Hợi và Tỵ/Hợi của Phá sách tự ghi không nhất quán nên không đưa vào.
- **Không làm (ghi nhận):** phú "Thiên Đồng Tuất cung Hóa Kỵ, Đinh nhân Mệnh ngộ phản vi giai" và "Cự Môn Thìn cung Hóa Kỵ, Tân nhân Mệnh" — theo bảng Tứ Hóa chính của sách, Đinh Hóa Kỵ là Cự Môn và Tân Hóa Kỵ là Văn Xương, nên Đồng+Kỵ ở tuổi Đinh và Cự+Kỵ ở tuổi Tân không thể xảy ra; chỉ giữ vế "hãm địa ứng hợp tuổi".
- **20 luật mới trong kho** (authored_by `bien-cach-2026-12`): Nhật Nguyệt chiếu hư không gặp Tuần Triệt (Mệnh, Phúc Đức, Quan Lộc, Tài Bạch, Điền Trạch) và bản không Tuần Triệt cho 4 cung; Nhật Nguyệt Sửu Mùi ái ngộ Tuần Triệt; Nhật Nguyệt Thìn Tuất cần Tuần Triệt hoặc Thiên Không; Mệnh vô chính diệu Tứ Mộ có Tuần Triệt (4.1); Quan Lộc/Tài Bạch vô chính diệu có Tuần Triệt (8.45, 12.56); Cự Môn Tý Ngọ ngọc lộ / ngọc chìm trong đá, Cự Môn kỵ ngộ Lộc Tồn (4.2.10); Tử Phủ đồng cung gặp Tuần Triệt hoặc Không Kiếp, Thiên Phủ gặp Tuần Triệt (3.7, 4.2.7); Tham Đào ngộ Tuần Triệt, Tham cư Tý ngộ Tuần Triệt, Tham Lang Hợi Tý hạnh phùng Quyền Vượng (4.2.9); Kình Dương hãm ngộ Tuần Triệt (4.2.19, suy từ vế ngược); Đà La độc thủ Phúc Đức (6.1.61); Cự tại Hợi Nhật Mệnh Tỵ, Cự tại Tỵ Nhật Mệnh Hợi, Nhật mỹ huy thiên, Nhật trầm thủy để (4.2.5).
- Test: `tests/bien-cach.test.ts`, `tests/bien-cach-d1.test.ts`. `KNOWLEDGE_VERSION` k18, `PROMPT_VERSION` p7.6-bien-cach.

---

## E. Tuần, Triệt tại Tật Ách; "vì sao đắc cách"; hai chỉnh tên cách (2026-12-01, chủ dự án chốt)

- **Tuần, Triệt tại Tật Ách là cứu giải.** Tân Biên 11.1.10 (nhóm "Ảnh hưởng của những sao cứu giải"): "Suốt đời mạnh khỏe, không đáng lo ngại nhiều về bệnh nạn." Chủ dự án: Tuần Triệt tại cung Tật là rất tốt; Tật Ách vô chính diệu càng tốt (sách không có đoạn riêng cho vô chính diệu ở Tật Ách; mức "đậm hơn" là cách đọc chủ dự án chốt, dựa nguyên tắc chung cung vô chính diệu rất cần Tuần, Triệt).
  - Luật mới (kinh_dien, ky_cach): `Tat Ach Tuan Triet An Ngu` ("Tuần, Triệt án ngữ cung Tật Ách"), `Tat Ach VCD Tuan Triet An Ngu` ("Tật Ách vô chính diệu có Tuần, Triệt án ngữ").
  - Special pattern cũ "Triệt ở cung Tật Ách" gộp thành `tuan-triet-o-tat` (Tuần hoặc Triệt, kinh_dien, ky_cach), trùng nhãn với luật nên UI chỉ hiện một thẻ; giữ ba tầng đọc cho LLM.
  - `bien-cach.ts`: ở Tật Ách bỏ phát hiện "chính tinh sáng gặp Tuần Triệt" (không còn phá cách); "chính tinh hãm gặp Tuần Triệt" vẫn là phản vi kỳ cách, kèm ghi chú cứu giải. Luật `Triet Cat Tu Vi`, `Tuan Che Tu Vi` không xét Tật Ách.
  - Khung phản chiếu: không hứa "không bao giờ ốm"; diễn đạt "cổ thư xếp vào cách cứu giải: thân thể ít bệnh nạn, có sức hồi phục" theo xu hướng.
- **"Vì sao đắc cách".** Mỗi cách hiện kèm dữ kiện cụ thể của lá số (`explainRuleMatch` trong engine cho luật kho; `evidence` / `evidenceLines` cho detector: bien-cach, tam-khong, special-patterns) và một câu lý do xếp loại (`ly_do_loai`, bắt buộc ở tier kinh_dien, lint kiểm; detector trả `lyDoLoai`). Hiện ở trang cung (CachCucBlock), tooltip ô cung, `/api/chart/[id]/cach-cuc`, export, MCP, payload LLM (synthesis-prompt, llm-prompt). `KNOWLEDGE_VERSION` k19, `PROMPT_VERSION` p7.7-vi-sao-dac-cach. Test: `tests/cach-cuc-evidence.test.ts`.
- **Mã đầu đới kiếm.** Đổi `vi_label` từ "Mã đầu đới tiễn (Mã đầu đới kiếm)" thành "Mã đầu đới kiếm — Kình Dương thủ Mệnh tại Ngọ", đúng Tân Biên (tb.txt: "mã đầu đới kiếm", "Mã đầu đới kiếm, trấn ngự biên cương").
- **Thạch trung ẩn ngọc.** Giữ `vi_label`; ghi chú Tân Biên in "thạch trung cẩn ngọc" (phú "Cự Môn Tý, Ngọ, Khoa, Quyền Lộc, thạch trung cẩn ngọc, phúc hưng long"), thêm vào `modifiers.ghi_chu` và cuối `description`.

---

## F. Văn phong luận giải: sát đời sống, xu hướng theo nhân quả, giọng Tân Biên (2026-12-01, chủ dự án chốt)

- **Bố cục theo đời sống**, không theo lớp kỹ thuật. Mỗi luận giải có bốn mục: mục 1 theo chủ đề (Quan Lộc "Cách làm nghề", Tài Bạch "Cách kiếm và giữ tiền", Phu Thê "Cách gắn bó"…, bảng đầy đủ ở `src/lib/server/doi-song-prompt.ts`), mục 2 "Khi thuận", mục 3 "Khi nghịch", mục 4 "Xu hướng phía trước" (chủ dự án đổi "Chỗ dễ vướng" thành hai mục Khi thuận / Khi nghịch, 2026-12-01). Áp cho luận cung, 7 khía cạnh, khung lá số, vận hạn, và các prompt cũ trong `llm-prompt.ts`.
- **Dữ kiện chỉ làm điểm neo**: một vế "vì có … tọa thủ / gặp … hội hợp"; không liệt kê lại sao, độ sáng, từng mũi phi hóa; không nhãn [Tên cung]; tối đa 1 đến 2 chip mỗi đoạn. Bỏ bảng kiểm "phải dẫn đủ dữ kiện, phủ ≥ 80%". Khối "vì sao thành cách" và "lý do xếp loại" vẫn nằm trong payload nhưng chỉ làm căn cứ ngắn.
- **Xu hướng phía trước** theo nhân quả, ít nhất 2 nhánh, nêu điểm làm nghiêng; mức "dễ / có xu hướng / có khả năng cao"; mốc từ khối VẬN HẠN (Đại hạn đến cung nào, tuổi nào; Lưu niên, Tiểu hạn khi luận vận hạn). Vẫn cấm: sự kiện chắc theo năm, tuổi thọ, chết, bệnh nặng, định mệnh, nhãn tốt xấu tuyệt đối, ngôi "bạn", câu hỏi; kết bằng một quan sát trần thuật.
- **Giọng Tân Biên**: "cung … an tại …", "tọa thủ", "hội hợp / hội chiếu", "xung chiếu", "án ngữ", "giáp", "chủ về …", "Đại hạn đến cung …"; tên cách Hán-Việt nguyên văn; "phú rằng" chỉ khi có trong dữ liệu. Cổ thư quả quyết ("tất được hưởng giàu sang") chuyển thành xu hướng: "cổ thư luận cách này …; đọc theo nhân quả thì …".
- **Ba tầng cùng cấu trúc, khác sắc giọng**: Truyền thống đậm Tân Biên nhất, không dùng từ tâm lý học làm xương sống; Tâm lý dùng lời đời thường nhưng vẫn neo thuật ngữ Tử Vi; Tâm linh dùng nhân quả, nghiệp duyên, phúc đức, tu tâm (đã bỏ khung Tín hiệu / Màn hình / Người Chứng Kiến).
- Payload: thêm khối VẬN HẠN (`buildVanHanBlock`) cho luận cung, khía cạnh, khung, vận hạn và các prompt cũ. `PROMPT_VERSION` p7.9-doi-song. Test: `tests/prompt-doi-song.test.ts`.

---

## G. Đắc cách bổ sung đợt 2 (2026-12-01, chủ dự án chốt thêm đắc cách; agent "đắc cách")

Gốc: Tân Biên, mục 19.1 / 19.2 (Phân Cục: Phú cục, Quý cục), 3.31 (Thiên Hình), 4.2.1, 4.2.3, 4.2.4, 4.2.6, 4.2.15, 4.2.17, 4.2.18, 4.2.23 (phần Phú giải). Không dùng nguồn ngoài vì Tân Biên đủ điều kiện và tên cách. Nhãn hiển thị `ky_cach` là "Đắc cách".

- **34 luật mới** (authored_by `dac-cach-2026-12`, `tier` kinh_dien, `cach_type` ky_cach), tần suất ước tính trên lá số (quét 23.040 lá số, 1960 đến 1999):
  - Mục 19.1 Phú cục: Nhật Nguyệt giáp Tài, hai bản (Tham Vũ cư Sửu 5,3%; Phủ cư Mùi 3,6%), Mệnh/Điền Trạch/Tài Bạch.
  - Mục 19.2 Quý cục: Cự Cơ Mão Dậu (2,7%); Văn Tinh ám củng, hai bản theo chiều tọa thủ (2,7% mỗi bản; Xương Khúc chỉ đối xung khi sinh giờ Tý hoặc Ngọ); Quyền Lộc Sinh phùng (0,04%); Khoa minh Lộc ám và Lộc minh Khoa ám (1,2% mỗi bản); Tài Ấn giáp Lộc (2,1%). Các luật này xét ở Mệnh hoặc Quan Lộc.
  - Mục 4.2.23 Tứ Hóa (Mệnh): Quyền Lộc trùng phùng (6,4%); Khoa Lộc tuần phùng (6,1%); Khoa Lộc giáp Mệnh (1,4%); Khoa Mệnh Quyền triều (1,7%); Quyền Khốc đồng cung (0,8%); Hóa Lộc cư Tý Ngọ (1,6%); Hóa Lộc đắc địa Dần Mão (1,8%); Hóa Lộc củng Lộc, hai bản Lộc Tồn (1,2%) và Liêm Trinh (0,5%); Hóa Lộc Tham Vũ Mộ cung (0,25%).
  - Mục 4.2.17 Lộc Tồn: Song Lộc trùng phùng, hai bản theo chiều tọa thủ (2,6% và 2,7%; trường hợp đồng cung đã có luật Song Lộc); Lộc Tồn cư Tý Ngọ ở Mệnh hoặc Thiên Di (4,0%); Lộc Tồn cư Hợi (1,3%).
  - Mục 4.2.1 / 4.2.3 / 4.2.4 / 4.2.6 / 4.2.15 / 4.2.18 / 3.31: Tử Vi cư Ngọ vô Hình Đà (0,75%); Tử Vi Phụ Bật đồng cung (0,12%); Hổ hàm kiếm, Thiên Hình tại Dần (0,7%); Xương Khúc giáp Trì, Nhật sáng giáp Xương Khúc (0,8%); Văn tinh củng chiếu (4,3%); Văn Xương Vũ Khúc đồng cung (0,3%); Nhị Khúc vượng cung, Văn Khúc Vũ Khúc đồng cung (0,3%); Tả Hữu đồng cung Sửu Mùi (1,4%); Cơ Lương Thìn Tuất (1,3%); Đồng Lương Dần Thân (1,4%); Vũ Khúc Dần Thân gặp Hóa Lộc, Hóa Quyền (0,1%).
- **Cách hiểu đã chốt khi sách mơ hồ** (ghi ở `modifiers.ghi_chu` từng luật): trong mục Tứ Hóa, "Quyền, Lộc, Khoa" là Hóa Quyền, Hóa Lộc, Hóa Khoa; "chiếu" của Quyền Lộc, Khoa Lộc hiểu rộng là hội chiếu (tam phương tứ chính), riêng Văn Tinh ám củng, Hóa Lộc củng Lộc theo đúng vị trí sách nêu (xung chiếu, tam hợp); Tài Ấn giáp Lộc lấy Lộc là Lộc Tồn (sách không chú); Khoa minh Lộc ám lấy Lộc là Hóa Lộc; "Xương, Khúc giáp Trì" lấy tên theo đầu đề phú. Điều kiện "sao sáng hội hợp" của nhiều phú để ở phần đọc, không đưa vào điều kiện engine.
- **Không thêm (có tra, ghi nhận):**
  - Engine chưa biểu đạt được: Phủ Ấn củng Thân (19.1.2, cần cung Thân tức vị trí an Thân), Tử Vi nam Hợi nữ Dần và mọi phú đòi can năm sinh hoặc giới tính, Tài Ấm giáp Ấn (19.1.1) và Tài Lộc giáp Mã (19.1.6, văn bản Tân Biên không rõ nghĩa "giáp" của sao đơn lẻ).
  - Đã có luật trùng ý: Kim Sán Quang Huy, Nhật Nguyệt chiếu bích, Nhật Nguyệt tịnh minh, Tử Phủ triều viên, Phủ Tướng triều viên, Phụ Bật củng chủ, Quân Thần khánh hội, Lộc Mã bội Ấn, Tọa Quý hướng Quý, Lộc hợp uyên ương (Minh Lộc Ám Lộc), Khoa Quyền Lộc hội Mệnh, Tam hóa liên châu. Khoa Quyền Lộc củng ở Quan Lộc không thêm vì Tam hóa liên châu đã phủ.
  - Zero lá số khớp trong quét, nên bỏ: Tử Vi cư Tý Ngọ Khoa Quyền Lộc chiếu (4.2.1, ba Hóa cát cùng nằm trong tam phương tứ chính của Mệnh Tý/Ngọ có Tử Vi không xuất hiện); Văn Xương Tả Phụ đồng cung (4.2.15, khi Mệnh có Xương Tả đồng cung thì Xương hãm, trái điều kiện đắc địa của sách).
  - Thuộc mảng phản vi kỳ cách (agent khác): Kỵ ngộ Khoa tinh cư Hợi Tý, Kỵ đắc địa gặp Nhật Nguyệt sáng đồng cung (4.2.23).
- Test: `tests/dac-cach-2.test.ts`.

---

## G. Phản vi kỳ cách đợt 2 (2026-12-01)

Gốc: Tân Biên (tb.txt) mục 3.5, 3.8, 3.10, 3.14, 3.26, 3.32, 3.36, 4.1.3, 4.2.2 đến 4.2.23, 19.3.6 và 19.5. Quy ước tier: `kinh_dien` chỉ khi sách đặt tên (cách, bộ sao, phú); điều kiện sách viết thường mà không đặt tên là `phu`. Phản vi kỳ cách nay có 17 luật kho mới (`authored_by` phan-vi-2-2026-12) và 5 detector mới trong `bien-cach.ts`. Test: `tests/phan-vi-ky-cach-2.test.ts`.

- **Ví dụ của chủ dự án (Nhật, Nguyệt hãm gặp Đào, Hồng, Hỷ), điều kiện đúng theo sách:** 3.36 gọi Đào, Hồng, Hỷ là bộ Tam Minh, "gia tăng sức sáng cho Nhật, Nguyệt"; 3.5, 3.8 và 4.2.5, 4.2.8 liệt kê ba sao trong nhóm sao sáng làm Nhật, Nguyệt hãm thêm sáng. Sách viết "hội hợp" (tam phương tứ chính, KHÔNG đòi đồng cung), liệt kê như một nhóm (KHÔNG đòi đủ cả ba), không giới hạn cung. Triển khai: đủ ba sao Tam Minh trong tam phương tứ chính là `kinh_dien` (Tam Minh cứu Nhật hãm, Tam Minh cứu Nguyệt hãm, khoảng 4,9% và 4,4% lá số); một hoặc hai sao là `phu` (khoảng 20%).
- **Luật kinh điển mới (có phú):** Phá Quân Thìn Tuất gặp Khoa, Tuần (4.2.14, rất hiếm); Hỏa hoặc Linh Sửu Mùi hội Việt, Tham, Vũ (4.2.21, rất hiếm); Kỵ ngộ Khoa cư Hợi Tý (4.2.23); Hóa Lộc Tứ Mộ gặp Tham, Vũ (4.2.23, "Mộ trung tàng"); Kỵ nhập Nhật Nguyệt Sửu Mùi, mây năm sắc (3.26, 3.5, 3.8, 4.2.23); Kiếp Không Tỵ Hợi đồng vị (4.2.22); Lộc phùng Lưỡng Sát gặp Tuần Triệt (19.3.6 và phụ luận 19.5, hiếm).
- **Luật phụ mới:** Cự hãm + Hóa Khoa (3.10); Phá hãm + Lương hoặc Hỷ (3.14); Liêm hãm Tỵ Hợi + Kỵ đồng cung, trừ Xương Khúc đồng cung (4.2.2, 3.26); Nhật hãm Dương cung Thân Tuất Tý và Nguyệt hãm Âm cung Mão Tỵ ở Mệnh (4.2.5, 4.2.8); Hóa Kỵ đắc địa Tứ Mộ (3.26).
- **Detector mới (`bien-cach.ts`):** (a) Nhật, Nguyệt, Đồng, Cự, Vũ hãm thủ Mệnh gặp nhiều sao sáng (`phu`; sách chỉ viết "nhiều", dự án chọn ngưỡng từ 3 sao trong danh sách sách nêu, kể Hỏa Linh đắc địa cho Nhật; 4.2.3 viết nhầm "mờ ám" trước danh sách sao sáng, hiểu là lỗi in); (b) Phá hãm thủ Mệnh gặp Kình, Đà, Không, Kiếp đắc địa (`phu`, 4.2.14); (c) Tân nhân tối ái Cự Môn, Tả Hữu cứu Mệnh (`kinh_dien`, 4.2.10, dùng Thiên can năm sinh); (d) Tuyệt xứ phùng sinh (`kinh_dien`, 4.1.3, dùng hành nạp âm Bản Mệnh, bảng Tuyệt địa và hành chính tinh theo đầu mục 3.x); (e) Nhật hãm Tý tuổi Bính Đinh (`kinh_dien`, phú 4.2.5).
- **Không làm:** "Nhật Nguyệt hãm gặp Hóa Kỵ" và "Cự hãm gặp Lộc Tồn, Thái Tuế" (sách nói bất lợi hoặc chỉ nghiêng sang buôn bán, không đảo chiều); "Tham hãm gặp Hỏa Linh" (sách chỉ viết cho Tham miếu, vượng ở Tứ Mộ, đã có Hỏa Tham, Linh Tham); Sát Kình Ngọ tuổi Giáp Kỷ (4.2.13: Kình chỉ ở Ngọ với tuổi Bính, Mậu nên vế Giáp Kỷ bất khả); Kình Ngọ tuổi Bính Tuất (nhiều điều kiện mờ); Hóa Kỵ hãm Mệnh dương cung năm dương (3.26, "hãm" của Kỵ không có bảng); Thiên Riêu đắc địa "sen mọc trong bùn" (3.32, chỉ là mô tả đặc tính, nhiễu); Cự Cơ, Tham Linh tuổi hợp (đắc cách, thuộc nhóm khác).
- **Rà nhãn cũ:** "Kình Dương nhập miếu" và "Hỏa Tham" đã là `phan_vi_ky_cach` (Kình đắc địa Tứ Mộ và Hỏa đồng cung Tham là sát tinh đổi chiều theo phú), giữ nguyên. Nâng `kinh_dien` cho Tả Hữu giáp Mệnh (4.2.18), Tả Hữu giáp Tử Vi (phú Phụ Bật giáp Đế), Khôi Việt giáp Mệnh (4.2.16), Xương Khúc giáp Mệnh (4.2.15), kèm `ly_do_loai`.
- **Payload LLM:** khối cách cục thêm dòng "Tại cung này / Tại các cung của khía cạnh / Toàn lá số: Đắc cách ×N · Phản vi kỳ cách ×M" (chỉ đếm cách kinh điển như giao diện), hướng dẫn nêu combo khi một nhóm từ ×2. Khung lá số nhận thêm tham số cách cục kho (`route.ts` gọi `findMatchingCachCucForOverview` cho cả 12 cung).

---

## H. Mở rộng engine cách cục: cung Thân, can / chi năm sinh, âm dương, giới tính (2026-12-01, chủ dự án chốt)

Gốc: Tân Biên, mục 4.2.1, 4.2.3, 4.2.4, 4.2.5, 4.2.7, 4.2.8, 4.2.10, 4.2.13, 4.2.14, 4.2.15, 4.2.17, 19.1.2 và mục Âm dương nam nữ. Bổ sung phần đã ghi "engine chưa biểu đạt được" ở mục G (đắc cách đợt 2). Test: `tests/engine-ext.test.ts` (luật mới) và `tests/cach-cuc-engine.test.ts` (điều kiện). `authored_by` của luật mới: `engine-ext-2026-12`.

### Thiết kế điều kiện (`branch_constraints`)

- **Cung Thân:** giá trị đặc biệt `"Thân"` trong `palace` hoặc `palaces`, nghĩa là cung an Thân (`palace.isBodyPalace`, dự phòng `astrolabe.earthlyBranchOfBodyPalace`, xem `than-cung.ts`). `palaces: ["Mệnh", "Thân"]` là "Mệnh hoặc Thân"; khi Thân cư Mệnh vẫn là một cung. Không thêm field riêng để nhất quán với `palace` / `palaces`. "Thân" ở đây là cung an Thân, không phải chi Thân (chi đi qua `branches`).
- **Tuổi:** `year_stems` (thiên can năm sinh), `year_branches` (địa chi năm sinh), `year_yin_yang` (`"duong"` | `"am"`, theo can: Giáp Bính Mậu Canh Nhâm là dương). Các điều kiện AND với nhau. Trụ năm đọc từ `chineseDate` ("Canh Ngọ - …"), dự phòng `rawDates` chữ Hán; helper `yearPillarOf` / `yearStemOf` / `yearBranchOf` ở `viet-than-chu.ts` (`bien-cach.ts` dùng lại, không còn bản riêng).
- **Giới tính:** `gender: "male" | "female"`; `astrolabe.gender` của iztro vi-VN là "Nam" / "Nữ", chuẩn hoá cả "male" / "female" (`normalizeGender`). Dương nam, âm nữ, âm nam, dương nữ của sách = `gender` + `year_yin_yang` (không thêm field riêng).
- Thiếu dữ liệu (không đọc được trụ năm, không có giới tính, không có thông tin Thân) thì điều kiện đòi nó KHÔNG thoả.
- `explainRuleMatch` thêm dòng: "cung X (chi), cũng là cung an Thân" / "Thân cư Mệnh", "tuổi Tân (thiên can năm sinh), thuộc nhóm tuổi cách đòi: …", "tuổi Dần (địa chi năm sinh) …", "Âm nữ: nữ mệnh, can Ất thuộc âm", "nam mệnh (cách đòi nam)", "can năm sinh Canh thuộc dương …". Matcher server và `cach-cuc-check.ts` truyền nguyên astrolabe nên không đổi. `content/_schema.json` không đổi (`branch_constraints` là JSON).

### Luật mới (26)

`kinh_dien` khi sách đặt tên cách / phú; điều kiện sách chỉ viết trong phần đại cương (không đặt tên) là `phu` (cùng quy ước mục G). Tần suất là phần trăm lá số có ít nhất một cung khớp, quét 4.080 lá số của `content:check`.

- **Cung Thân:** Phủ Ấn củng Thân (19.1.2; Phủ và Tướng cùng trong tam hợp của cung an Thân, vì Tướng luôn cách Phủ bốn cung; 24,9%).
- **Đắc cách theo tuổi / giới (kinh_dien, ky_cach):** Tử Vi nam Hợi tuổi Nhâm Giáp (0,1%) và Tử Vi nữ Dần tuổi Nhâm Giáp (0,1%), 4.2.1; Tử Vi cư Ngọ vô Hình Đà tuổi Giáp Đinh Kỷ (0,2%), 4.2.1 (luật chung đã có, đây là vế tuổi); Tử Phủ đồng cung vô Sát tuổi Giáp (0,1%), 4.2.1; Thiên Phủ cư Tuất vô Sát tuổi Giáp Kỷ (0,1%), 4.2.7; Phủ Vũ cư Tý tuổi Giáp Đinh, Tuần Triệt không án ngữ (0,1%), 4.2.7; Thiên Phủ Ngọ Tuất Tướng chầu tuổi Giáp (0,2%), 4.2.7; Thái Dương cư Ngọ tuổi Canh Tân Đinh Kỷ (0,2%), 4.2.5; Cự Cơ Mão Dậu tuổi Ất Tân Kỷ Bính (0,4%) và âm nữ tuổi Ất Tân (0,1%), 4.2.10; Sát Liêm Sửu Mùi âm nam tuổi Ất Kỷ (0,1%), 4.2.13; Xương Khúc Sửu Mùi hội Hồng Lộc, dương nữ tuổi Giáp (rất hiếm, có lá số chứng), 4.2.15; Lộc thủ Mệnh Tý Ngọ hội Tử Vũ, âm nam tuổi Đinh Kỷ (0,2%), 4.2.17; Thái Dương miếu vượng ứng hợp can dương, Thái Âm miếu vượng ứng hợp can âm (2% mỗi luật, tier phu), 4.2.5 và 4.2.8; Thất Sát miếu Dần Thân tuổi Giáp Canh Đinh Kỷ (0,5%, phu), 4.2.13; Phá Quân miếu địa tuổi Đinh Kỷ Quý (0,5%, phu), 4.2.14; Nữ Mệnh Thái Dương sáng (2,7%), 4.2.5.
- **Mô tả theo giới (kinh_dien, cach):** Nam Thiên Phủ giao long vãng uyên (4,7%), 4.2.7. Phú chỉ tả khí chất nên xếp `cach`, không phải kỳ cách.
- **Phản vi kỳ cách (kinh_dien, phan_vi_ky_cach):** Phủ Vũ cư Tý gặp Tuần Triệt tuổi Canh Nhâm (rất hiếm), 4.2.7; Vũ Khúc cư Hợi gặp Hỏa đồng cung tuổi Giáp Kỷ Nhâm (rất hiếm, có lá số chứng), 4.2.4; Đồng Nguyệt Kình cư Ngọ tuổi Bính Mậu (0,1%), 4.2.3.
- **Phá cách phụ (phu, pha_cach):** Phá Quân miếu địa tuổi Bính Mậu khắc (0,3%) và tuổi Dần Thân khắc (0,4%, dùng `year_branches`; bản in lẫn Can và Chi trong một nhóm nên tách hai luật), 4.2.14; Thiên Đồng sáng Tỵ Hợi tuổi Đinh Canh khắc (0,3%), 4.2.3.
- **Chứng minh không phải điều kiện bất khả (`RARE_WITNESS` trong `cach-cuc-check.ts`):** Phủ Vũ Tý gặp Tuần Triệt Canh Nhâm [1920-05-21, giờ 5, nam]; Xương Khúc Sửu Mùi dương nữ Giáp [1904-11-03, giờ 3, nữ]; Vũ Hợi Hỏa Giáp Kỷ Nhâm [1902-09-09, giờ 10, nam].

### Luật cũ nay xét cả cung Thân (sửa đúng dòng, giữ name)

Hổ hàm kiếm (Mệnh hoặc Thân tại Dần, 1,3%); Lộc Tồn cư Tý Ngọ (Mệnh, Thân hoặc Thiên Di; nhãn thành "Mệnh, Thân, Thiên Di", 6,1%); Văn Xương Vũ Khúc đồng cung (Mệnh hoặc Thân, 0,5%); Tử Phủ đồng cung gặp Tuần Triệt hoặc Không Kiếp (phá cách, sách viết "Mệnh hay Thân", 1,5%). Không đổi: Nhị Khúc vượng cung (sách chỉ viết "Cung Mệnh"), Tham Vũ đồng hành (cách cũ cho Mệnh; phú "Tiền bần hậu phú" có nói "Mệnh, Thân" nhưng không thuộc đợt này, không đụng).

### Không thêm (có tra, ghi nhận)

- **Đã có detector `TUOI_RULES`** (`bien-cach.ts`), không tạo luật trùng: Đồng hãm Tuất Ngọ tuổi Đinh; Nhật hãm Tý tuổi Bính Đinh; Cự hãm Thìn Tuất tuổi Quý Tân và Sửu Mùi tuổi Ất Bính Tân, Cự hãm Thìn Tuất khắc tuổi Đinh Canh; Sát hãm Mão Dậu tuổi Ất Tân; Phá hãm Mão Dậu và Dần Thân; Tân nhân tối ái Cự Môn. Chuyển các luật này sang kho chưa làm vì detector đã gọn; có thể làm sau nếu muốn mọi cách hiện trong một nơi.
- **Bất khả:** Thiên Đồng Tuất Hóa Kỵ tuổi Đinh (4.2.3; năm Đinh Hóa Kỵ thuộc Cự Môn, không đồng cung Thiên Đồng ở Tuất); Sát Kình Ngọ tuổi Giáp Kỷ (4.2.13; Kình ở Ngọ chỉ với tuổi Bính, Mậu).
- **Mô tả nhóm hoặc sự kiện, không lập luật:** "Thiên Tướng Nữ Mệnh triều" và "Tướng Hồng Nữ Mệnh" (4.2.11, nói chuyện lấy chồng); "Sát cư Ly Khảm nam nhân thê hiền" (4.2.13); "Nữ nhân Xương Khúc thông minh ... đa dâm" (4.2.15, nửa khen nửa chê, dễ thành nhãn); các câu Đàn bà / Đàn ông ở phần đại cương (tính cách mỗi sao theo giới, không đặt tên cách); "Sát, Phá, Tham tại Nữ Mệnh nhi ngộ Văn Xương ư Tân Đinh tuế" (4.2.13, nhãn nặng, ngoài phạm vi đắc cách / phản vi kỳ cách); "Cự, Đồng nhập Mộ hội Kình Kỵ, Bính Tân" (4.2.10, nói tai nạn, không đọc được theo khung phản chiếu); Nam, Bắc Đẩu tinh nhập Hạn hợp Dương nam Âm nữ / Âm nam Dương nữ (mục hạn, không phải cách ở Mệnh); Cơ miếu Mão Dậu gặp Song Hao tuổi Ất Tân Kỷ Bính (đại cương; chưa chốt Song Hao ứng với cặp sao nào trong kho); Cơ đắc địa Tý Ngọ gặp nhiều văn tinh tuổi Ất Bính Đinh (sách không nói ngưỡng "nhiều"); Phá hãm Tỵ Hợi tuổi Mậu (sách tự ghi không nhất quán, như mục G).
- **Phủ Vũ Tý gặp Tuần Triệt (các tuổi khác Canh Nhâm, phá cách):** chưa lập vì cần điều kiện "tuổi không thuộc nhóm" (`not_year_stems`), thêm khi có nhiều luật cùng kiểu.
- **Tham Đào nhàn cung ngộ Tuần Triệt** (phú nói riêng Nữ Mệnh): giữ luật hiện có không phân giới (đã ghi trong `modifiers.ghi_chu`); nay có thể thêm `gender: "female"` nếu muốn bó đúng sách.
- **Hai cách đọc "củng Thân"** ở 19.1.2: lấy nghĩa đúng chữ sách "Phủ, Tướng hợp chiếu" (cả hai trong tam hợp của cung Thân, kể cả tọa thủ), không đòi độ sáng vì sách không nêu.

### Phiên bản

`KNOWLEDGE_VERSION` k25, `PROMPT_VERSION` p7.13-ung-hop (dữ kiện "vì sao thành cách" có thêm cung Thân, tuổi, âm dương, giới tính trong payload LLM, export, MCP, UI).

## I. Mỗi cách một trạng thái cuối (2026-12-01, chủ dự án chốt)

- **Cách là gốc.** Mỗi cách chỉ hiện MỘT lần, theo trạng thái cuối: Cách (chỉ có cách gốc) · Đắc cách · Phản vi kỳ cách (cách gốc đảo chiều thành tốt) · Phá cách (cách gốc bị phá) · Đắc cách hạn chế (đắc cách gặp Tuần/Triệt án ngữ). Không ghi trùng vừa cách gốc vừa biến thể, không ghi vừa đắc cách vừa phá cách.
- **Đắc cách hạn chế** là một loại riêng (`dac_cach_bi_pha`): giữ tên và nội dung đắc cách, dữ kiện thêm dòng Tuần/Triệt án ngữ (`applyDacCachBiPha` ở `src/lib/cach-cuc-post.ts`). Tật Ách không tính (Tân Biên 11.1.10, mục E).
- **Cách gốc gộp vào biến thể** khi bộ sao bắt buộc của cách gốc nằm trọn trong biến thể, cùng phạm vi; ca không suy được theo sao khai tay trong `SUPERSEDES` (`src/lib/cach-cuc-dedup.ts`). Cách giữ lại nhận tier cao nhất của các cách nó gộp.
- **Badge ×N** trên lá số cho cả 5 loại, đếm mọi tier, khớp đúng số ở trang cung; MCP và prompt LLM dùng cùng cách đếm.

## J. Cung vô chính diệu gặp Tuần/Triệt án ngữ là phản vi kỳ cách (2026-12-01, chủ dự án chốt)

- Ở MỌI cung, cung vô chính diệu có Tuần hoặc Triệt án ngữ là **Phản vi kỳ cách** (kinh điển): cung trống vốn là thế yếu, có Tuần Triệt thì có chỗ tựa, thế đảo lại thành hay (Tân Biên: Mệnh 4.1, Điền Trạch 7.63, Quan Lộc 8.45, Tài Bạch 12.56, Tật Ách 11.1.10).
- Luật riêng giữ lời Tân Biên từng cung (Mệnh, Mệnh Tứ Mộ, Điền Trạch, Quan Lộc / Tài Bạch, Tật Ách) đổi sang phản vi kỳ cách; các cung còn lại dùng luật chung `Cung VCD Tuan Triet An Ngu`.
- Đắc Tam Không (đủ Tuần, Triệt, Thiên Không) cũng là phản vi kỳ cách (chủ dự án chốt 2026-12-01); khi cung đủ cả hai thế thì chỉ hiện thẻ Tam Không, thẻ vô chính diệu có Tuần/Triệt gộp vào.
- Năm can chi và năm vận hạn mặc định theo mùng 1 Tết (Tử Vi phái Việt an sao theo năm âm lịch); Lập Xuân chỉ là tuỳ chọn.

## K. Tuần Triệt đồng cung là Cách đặc biệt (2026-12-01, chủ dự án chốt)

- Loại mới **Cách đặc biệt** (`dac_biet`), theo **trường phái ẩn danh**, không phải phân loại cổ thư. Tên chip cố ý tránh "Đặc cách" vì chỉ khác "Đắc cách" một dấu.
- Đối chiếu nguồn trước khi chốt: cổ thư Việt không xếp Tuần Triệt đồng cung vào đắc cách hay phản vi kỳ cách. Sơn Chu ("Tuần - Triệt và những dấu hỏi") ghi hai quan điểm: số đông cho rằng đồng cung cộng hưởng, số ít cho rằng hai sao tháo gỡ nhau. Nguồn Trung Quốc (截空, 旬空) không có cách riêng; chỉ ghi nhiều sao Không cùng cung thì sức tăng, ở lá số gốc ít tác động lên chính tinh.
- Nội dung: Tuần thu vào, Triệt mở ra → con đường độc đạo; tìm ra lối riêng thì cung về bản thể gốc (đọc như chưa có Tuần Triệt án ngữ). Nhịp theo cả đời, mốc khoảng 30 tuổi: mặt Triệt trội nửa đầu đời rồi kém dần, mặt Tuần nhẹ lúc đầu rồi đậm dần. Đọc như bài học cả đời ở chủ đề cung ấy. Cần nghiệm lý thêm.
- Luật `Tuan Triet Dong Cung` bỏ `phai_authority: thai_thu_lang` (không có nguồn Tân Biên), bỏ câu "gột sạch hơn" (không có nguồn).
- Cung vô chính diệu có cả Tuần lẫn Triệt hiện hai thẻ: Phản vi kỳ cách (mục J) và Cách đặc biệt.
- Badge ×N, payload LLM, export, MCP đếm 6 loại. `KNOWLEDGE_VERSION` k28, `PROMPT_VERSION` p7.17-cach-dac-biet. Test: `tests/tuan-triet-dong-cung.test.ts`.

## L. Luận giải 6 mục, căn cứ bắt buộc (2026-12-01, chủ dự án chốt)

- Trình tự lập luận: **Liên kết cách cục** (đủ mọi cách đã khớp, đọc như một mạng: trục chính, nâng, nén, phá, đảo chiều) → **Sao lẻ** (sao không thuộc cách nào; khối `SAO LẺ` do `buildSaoLeBlock` tính, luận một cung thêm cát / sát tinh ở cung xung chiếu và hai cung tam hợp) → 4 mục đời sống (chủ đề · Khi thuận · Khi nghịch · Xu hướng phía trước), mỗi mục 5-8 câu.
- Áp cho mọi loại luận: cung, khía cạnh, khung lá số, vận hạn (cách + sao lẻ tại cung Mệnh giai đoạn), và các prompt cũ (cung, khía cạnh, sao).
- **Căn cứ bắt buộc**: mỗi ý có chip dẫn (`CITATION_RULES`). Nguyên nhân mất căn cứ: commit e9df9ef đổi chip thành "tùy chọn, tối đa 1-2 chip mỗi đoạn" và bỏ checklist, LLM thôi viết chip. Khối "ĐIỂM NEO CÓ THỂ DÙNG" đổi thành "CĂN CỨ PHẢI DÙNG"; khối cách cục bỏ câu "có thể bỏ qua".
- Độ dài: luận cung, khía cạnh 900-1400 từ; khung lá số, vận hạn 800-1200 từ. `PROMPT_VERSION` p7.20-sau-muc-can-cu.

## L. Bộ chính tinh và các vòng xét theo tam hợp ở mọi cung (2026-12-01, chủ dự án chốt)

- Bộ chính tinh hội tam hợp xét ở mọi cung, không chỉ Mệnh, loại "cách" kinh điển (hiện trên lá số): Sát Phá Tham, Sát Phá Tham Liêm, Tử Vũ Sát Phá Liêm Tham (Tử, Vũ, Liêm cùng Sát Phá Tham trong một vòng tam hợp), Cơ Nguyệt Đồng Lương (tam phương tứ chính). Bộ lớn gộp bộ nhỏ (một thẻ).
- Tử Phủ Vũ Tướng: Tử Vi tọa thủ gặp đủ Phủ, Vũ, Tướng trong tam phương tứ chính, xét mọi cung; Liêm Trinh hội về thì gọi đủ là Tử Phủ Vũ Tướng Liêm (thay mốc cũ "chỉ Mệnh, Liêm không thuộc bộ").
- Đắc vòng Thái Tuế (Tuế Hổ Phù), Đắc vòng Lộc Tồn (Lộc Tướng Ấn), Tứ Linh chầu (Long, Phượng, Hổ, Cái hội tam phương tứ chính): đắc cách, xét mọi cung.
- Ô cung liệt kê mọi cách có chiều ở cả hai tầng; "Cách" mô tả tầng phụ chỉ ở trang cung.
- (2026-12-01, bổ sung) Đắc cách thường ở Tật Ách gặp Tuần/Triệt án ngữ cũng thành **Đắc cách hạn chế** (bỏ ngoại lệ Tật Ách cho đắc cách); đắc cách lấy chính Tuần/Triệt làm điều kiện (Tuần, Triệt án ngữ Tật Ách: cứu giải) giữ nguyên là đắc cách. Chính tinh sáng gặp Tuần/Triệt ở Tật Ách vẫn không tính là phá cách (mục E).

## M. Sao lưu và các lớp vận gặp nhau (2026-12-22)

- **Chín sao lưu** theo Tân Biên, Phần 3 mục 4 (tr. 267-269): Thái Tuế, Tang Môn, Bạch Hổ, Thiên Khốc, Thiên Hư, Lộc Tồn, Kình Dương, Đà La, Thiên Mã. Bỏ các sao lưu khác của iztro (Khôi, Việt, Xương, Khúc, Loan, Hỷ, Niên Giải) vì sách không dùng.
- **Sao lưu gặp sao cố định**, cùng trang sách: cùng tên thì nặng hơn (Tang, Hổ, Khốc, Hư, Kình, Đà); Kình, Đà lưu gặp Thất Sát là thế đáng ngại; Lộc lưu gặp Lộc Tồn, Thiên Mã thì hanh thông, gặp Không, Kiếp, Song Hao thì hao tán; Mã lưu gặp Mã, Lộc Tồn, Lưu Lộc Tồn thì thuận, gặp Tuần, Triệt thì bị chặn. Lời hiện ra là lời mô tả, không chép câu phán sự kiện của sách.
- **Hóa của vận gặp Hóa có sẵn** (Bản Mệnh, Đại hạn) KHÔNG có trong Tân Biên. Đây là lối của dòng Phi tinh, app đã dùng cho phi hóa.
- **Chưa có**: lưu đại hạn từng năm (Tân Biên tr. 21-22).
- Test: `tests/period-layers.test.ts`, gồm thí dụ năm Mùi trong sách và phép kiểm 60 năm.
