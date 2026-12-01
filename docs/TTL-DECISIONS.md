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

## C. Vô chính diệu đắc Tam Không và kiến Không (2026-12-01)

### Định nghĩa đã chốt (chủ dự án đã xem nguồn)

- **Tam Không = Tuần, Triệt, Thiên Không. KHÔNG tính Địa Không.** Sơn Chu dẫn Tử Vi Chân Truyền: Mệnh vô chính diệu được Tuần, Triệt và Địa Không hợp chiếu thì không tính là đắc Tam Không. lyso.vn: "Đắc Tam Không là Tuần Không, Triệt Không và Thiên Không, không tính sao Địa Không".
- **Đắc Tam Không:** cung vô chính diệu có Tuần hoặc Triệt thủ (án ngữ tại cung), được hai sao Không còn lại chiếu, tức đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính, với Tuần hoặc Triệt tại chính cung (lyso.vn 2019 "Cung Vô Chính Diệu gặp Tuần, Triệt án ngữ").
- **Kiến Không:** cung vô chính diệu đủ ba sao Không trong tam phương tứ chính nhưng Tuần và Triệt đều không án ngữ tại cung (vd Thiên Không thủ, Tuần Triệt chiếu về).
- **Biến thể (lyso.vn 2010 "Mẫu người mệnh vô chính diệu"):** một sao Không thủ Mệnh, hai sao Không khác ở thế tam hợp chiếu là tốt nhất, không quy định sao nào thủ. Ghi nhận trong luận giải như cách đọc khác (thế kiến Không vẫn được coi là dạng đẹp); nêu cả hai cách, không tạo luật mâu thuẫn.
- **Điều kiện phụ (nêu trong luận giải và payload, không chặn detection):** hành bản mệnh (nạp âm năm sinh) Hỏa hoặc Kim hưởng mạnh, Hỏa đẹp hơn Kim, các hành khác không hưởng mấy (lyso.vn); một số nguồn nói hợp Hỏa và Thổ. Đắc Tam Không thì không mượn chính tinh xung chiếu làm tọa thủ. Cổ thư nói phát theo giai đoạn, bạo phát bạo tàn, có thay đổi bất ngờ: diễn đạt như lời cổ thư và xu hướng, không tiên đoán. Cụ Thiên Lương (cohoc.net) ghi nhận thực tế có Mệnh vô chính diệu không đắc Không vẫn khá, có Mệnh đắc Tam Không lại kém: đưa vào làm lời cân bằng.
- **Phạm vi:** cách vốn viết cho cung Mệnh; các nguồn mở rộng sang Phúc Đức, Điền Trạch, Phu Thê và vận hạn; không nguồn nào nói Quan Lộc hay cung khác. Luật cho ba cung mở rộng chỉ có thế đắc Tam Không (kiến Không chỉ cho Mệnh).

### Đối chiếu Tân Biên (tb.txt, bản PDF tuvithuchanh.com)

- Mục Mệnh vô chính diệu (phần "Cung Mệnh có chính diệu hay không"): "Mệnh vô Chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp. Nếu không phải có nhiều Chính diệu sáng sủa, tốt đẹp hội chiếu…". Tại Tứ Mộ vô chính diệu "rất cần phải có Tuần, Triệt án ngữ". Mệnh Tuần Thân Triệt / Mệnh Triệt Thân Tuần: Mệnh, Thân cần vô chính diệu.
- Phú: "Mệnh vô Chính diệu, hoan ngộ Tam Không, hựu Song Lộc, phú qúy khả kỳ". Giải: "Cung Mệnh vô Chính diệu, có Tuần, Triệt án ngữ và Thiên, Địa Không hội hợp, thật là rực rỡ tốt đẹp. Trong trường hợp này, nếu cung Mệnh lại có thêm Lộc Tồn, Hóa Lộc hội hợp, tất được hưởng giàu sang, nhưng chẳng được lâu bền."
- Nhật Nguyệt chiếu hư không: Mệnh vô chính diệu có Nhật, Nguyệt sáng chiếu, "nếu cung Mệnh vô Chính diệu lại có Tuần, Triệt án ngữ, thật là hoàn mỹ".
- Phúc Đức (6.1.61): vô chính diệu có Tuần, Triệt án ngữ, hay có Tam Không hội hợp thì luận là hưởng phúc sống lâu. Điền Trạch (7.63): vô chính diệu có Tuần, Triệt án ngữ thì lập nghiệp trước khó sau dễ, đổi chỗ ở luôn. Tân Biên cũng có mục vô chính diệu cho Quan Lộc (8.45), Tài Bạch (12.56) với Tuần, Triệt án ngữ nhưng KHÔNG nhắc Tam Không; không có mục Phu Thê vô chính diệu.
- **Chỗ lệch cần ghi rõ:** Tân Biên không định nghĩa "Tam Không" và, khi liệt kê, gom cả Địa Không vào các sao Không hội hợp (Tuần, Triệt, Thiên Không, Địa Không). Luật trong app theo định nghĩa chặt của Sơn Chu và lyso.vn do chủ dự án chốt (không tính Địa Không, Tuần hoặc Triệt phải thủ). Lệ thường của Tân Biên cho mọi cung vô chính diệu là "coi Chính diệu xung chiếu như Chính diệu tọa thủ" (mục 1.6, 5.2.31, 6.1.61, 7.63…); ngoại lệ không mượn khi đắc Tam Không là của Sơn Chu và lyso.vn, không phải của Tân Biên.

### Triển khai

- Luật `content/cach_cuc.jsonl` (category `la_vong_tuan_triet`): `Menh VCD Dac Tam Khong`, `Menh VCD Kien Khong`, `Cung VCD Dac Tam Khong` (Phúc Đức, Điền Trạch, Phu Thê), `Menh VCD Tuan Triet An Ngu` (lớp nền từ Tân Biên: Mệnh vô chính diệu có Tuần hoặc Triệt án ngữ; trùng với đắc Tam Không khi đủ ba sao Không).
- `src/lib/interpretation/tam-khong.ts`: phát hiện và chi tiết (sao nào thủ, sao nào chiếu từ cung nào, nạp âm). Special pattern `tam-khong-dac` / `tam-khong-kien`; khối "CÁCH TAM KHÔNG" trong prompt cung, luận giải chung, khung lá số; system prompt sửa để không chỉ dẫn mượn chính tinh khi đắc Tam Không. Tuần/Triệt án ngữ cặp 2 cung: `buildChartStars` ghi vào cả hai cung nên cung thứ hai của cặp cũng tính là thủ.
- `KNOWLEDGE_VERSION` k14, `PROMPT_VERSION` p7.2-tam-khong. Test: `tests/tam-khong.test.ts`.
- **Nguồn web:** lyso.vn (2019 "Cung Vô Chính Diệu gặp Tuần, Triệt án ngữ"; 2010 "Mẫu người mệnh vô chính diệu"), sonchu.vn ("Đôi điều về 12 cung vô chính diệu", Tử Vi Chân Truyền), cohoc.net ("Cụ Thiên Lương: Để giải đoán Mệnh vô chính diệu"). Tiêu đề và trích dẫn do chủ dự án cung cấp; phiên này không tải lại được trang gốc nên chưa ghi URL đầy đủ.
