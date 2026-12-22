# 0016. Hoàng Đạo, Thần số học, Cao Ly Đầu Hình: nguồn và các chỗ tự chọn

Ngày: 2026-12-22.

**Bối cảnh.** Ba bộ môn mới phải dựa vào sách kiểm được. Có chỗ sách không nói, hoặc nói theo tiếng Anh, nên ứng dụng phải tự chọn. Ghi lại ở đây để không lẫn điều sách nói với điều Story chọn.

**Quyết định chung.**
- Lời đọc nằm ở bảng D1 `tuvi_bo_mon` (`content/bo_mon.jsonl`), dịch ý từ sách rồi viết lại theo `docs/voice-guide.md`. Không có lời đọc nào viết cứng trong code.
- Mỗi bộ môn một trang `/chart/<id>/{hoang-dao,than-so,cao-ly}`, dùng chung khung `BoMonPage`. Trợ lý đọc cùng kết quả qua công cụ MCP `get_discipline`.
- Ba trang này không gọi LLM.
- Thư viện hơn 1.200 mục, đủ cho mọi tổ hợp một hồ sơ có thể gặp: hành tinh theo cung và nhà, cặp hành tinh, Mặt Trời ghép Mặt Trăng, số theo từng vai trò, ghép hai số, năm với tháng, can với chi. Trang chỉ tải phần chung và các khoá hồ sơ cần (`src/lib/bo-mon-keys.ts`).
- Sách nguồn đều đã hết hạn bản quyền ở Mỹ và đọc được trên Internet Archive hoặc Gutenberg. Mỗi mục dựa vào sách phải có một câu gốc tìm thấy trong bản quét; `citations` chỉ bảo đảm ý chính, ví dụ là của Story. Mục Story tự viết để `citations` trống.

**Hoàng Đạo** (`src/lib/hoang-dao.ts`). Theo Sepharial, *Astrology: How to Make and Read Your Own Horoscope* (1920), [Gutenberg 46963](https://www.gutenberg.org/ebooks/46963).
- Vị trí hành tinh tính bằng `astronomy-engine` (MIT, không có phụ thuộc, không có script cài đặt). Không dùng Swiss Ephemeris vì giấy phép AGPL hoặc trả phí.
- Hành tinh trong cung, trong nhà và từng cặp hành tinh theo Max Heindel và Augusta Foss Heindel, *The Message of the Stars* (1918), [Internet Archive](https://archive.org/details/messageofstarses00heiniala). Sách gộp hai góc vào một đoạn thì Story tự chia. Bỏ phần đoán bệnh và sự kiện.
- Mặt Trời ghép Mặt Trăng (144 mục) theo Alan Leo, *Astrology for All* (1899), [Internet Archive](https://archive.org/details/astrologyforall00leogoog).
- Chia nhà theo Placidus, khớp bảng nhà in trong sách. Không nhận vĩ độ trên 66 độ vì cách này không dùng được ở đó.
- Mười thiên thể. Sách năm 1920 chưa có Sao Diêm Vương; lời đọc của sao này, của hai giao điểm Mặt Trăng và của các hình ghép (tam giác lớn, chữ T, cụm) do Story viết theo cách hiểu phổ biến hiện nay, `citations` để trống.
- Sao chủ của cung và bốn tư thế (nhà mình, được nâng, nhà đối diện, bị hạ) theo Ptolemy, *Tetrabiblos*, quyển I, chương 20 và 22, [Gutenberg 70850](https://www.gutenberg.org/ebooks/70850). Chỉ có bảy hành tinh cổ.
- Vị trí được đối chiếu với NASA JPL Horizons ở hai thời điểm, sai dưới 0,02 độ (`tests/bo-mon.test.ts`). Giao điểm là vị trí trung bình theo Meeus.
- Khung module tham khảo các trang bản đồ sao phổ biến. Bốn mặt đời sống được đọc bằng cách ghép nhà, sao chủ và cung.
- **Story tự chọn:** độ lệch cho phép của góc chiếu là 6 độ (trùng, vuông, tam hợp, đối), 4 độ (lục hợp), 2 độ (45 và 135).
- Cung Mọc và mười hai nhà cần giờ đồng hồ và nơi sinh. Hai dữ kiện này là ô `moment` tuỳ chọn của hồ sơ và không đổi lá số Tử Vi. Thiếu thì chỉ hiện hành tinh theo cung, và nêu cả hai cung nếu hành tinh đổi cung trong khung giờ ấy.
- Múi giờ Việt Nam lấy từ tzdb, miền Bắc 1947 đến 1954 theo bảng `backzone`. Từ vĩ tuyến 17 trở ra tính theo miền Bắc.
- Toạ độ 63 tỉnh thành (tên trước 2025) lấy từ GeoNames, CC BY 4.0.

**Thần số học** (`src/lib/than-so.ts`). Chia thành bốn phần: tổng hợp, đường đời, sứ mệnh, năng lực. Khung module theo các báo cáo thần số học đang dùng ở Việt Nam; không chép lời của báo cáo nào.
- Phép tính theo Hans Decoz ([World Numerology](https://www.worldnumerology.com/)): năm và tháng cá nhân, ba chu kỳ, kim tự tháp, thử thách, trưởng thành, cân bằng, tư duy, khoảng cách, số thiếu, số trội, số nợ.
- Số đường đời, tuổi của bốn đỉnh (36 trừ số đường đời, giữ 10 và 11), biểu đồ chín ô và tám trục theo lối David A. Phillips, *The Complete Book of Numerology* (1992), chỉ ghi vào `citations` của các số 10, 11, 22. Số đường đời cộng mọi chữ số và dừng ở 10, 11, 22. Mới đọc các đoạn về số 1, 10, 11, 22 và tuổi của bốn đỉnh qua một bản quét (2026-12-22): khớp cách dừng ở 10, 11, 22 và tuổi của bốn đỉnh. Một chỗ khác: ở đỉnh ba và bốn ông giữ số 10, Story rút về 1.
- **Lời đọc số đường đời 10 (sửa 2026-12-22):** số 1 là lãnh đạo tiên phong, số 0 là chiều sâu tinh thần. Phillips không có số chủ đạo 1: số 10 đứng vào chỗ ấy, gồm cái tôi (1) và chiều sâu tinh thần (0), nét chính là thích nghi, tiên phong, và chỉ một số ít sống đúng tiềm năng. Ông không gọi số 10 là lãnh đạo; chữ này theo Decoz, người rút 10 về 1, và do chủ dự án chọn đưa lên đầu.
- **Số đặc biệt:** Story giữ 11 và 22, thêm 10 ở số đường đời, theo Phillips. Không giữ 33: Phillips không có, chỉ Decoz có (33/6). 11 đọc là hai số 1 do số 2 dẫn dắt, 22 là hai số 11 và số 4: trực giác, lý tưởng, thực tế, lãnh đạo từ phía sau.
- **Cách cộng số đường đời khác Decoz:** ông rút gọn riêng ngày, tháng, năm rồi mới cộng và cho rằng cộng thẳng mọi chữ số là sai. Với ngày sinh 1950 đến 2015, hai cách khác nhau khoảng 9%, đều ở các cặp 2/11, 4/22, 6/33. Chủ dự án chọn giữ cách của Phillips.
- **Mốc ba chu kỳ** đối chiếu với bảng tuổi của Decoz: chu kỳ hai dài đúng 27 năm. Bảng của ông ghi tuổi ít hơn một vì năm cá nhân bắt đầu từ tháng 1, trước sinh nhật; năm dương lịch thì trùng.
- Bảng chữ cái và nghĩa gốc của số theo L. Dow Balliett, *The Philosophy of Numbers* (1908), [Internet Archive](https://archive.org/details/philosophyofnumb00ball). Cách đọc hai số ngày sinh cùng lúc của Balliett không dùng nữa vì mâu thuẫn với các module trên.
- Ngày sinh và số trước khi rút gọn (10 đến 52) theo Cheiro, *Cheiro's Book of Numbers*, [Internet Archive](https://archive.org/details/in.ernet.dli.2015.70770). Ghép hai số, năm với tháng và phần lớn số theo vai trò do Story viết từ nghĩa của từng số.
- **Story tự chọn:** tên Việt bỏ dấu, Đ tính như D, Y tính là nguyên âm. "First name" trong sách là tên gọi, nên lấy chữ cuối của họ tên Việt.
- Thử thách của họ tên (hiệu chữ đầu và chữ cuối) và ba số của tên gọi chỉ thấy trong báo cáo hiện đại, chưa tìm được sách gốc. Trang ghi rõ điều này.
- **Chu kỳ vận số:** đường sóng mười một năm và bảng cả đời, mỗi hàng một vòng từ năm số 1 tới năm số 9. Số của năm theo phép tính năm cá nhân. Dáng lên xuống (`waveLevel`) theo cách các báo cáo hiện nay hay vẽ, chủ dự án chọn; chưa tìm được sách gốc và trang ghi rõ điều đó. 27 lời đọc theo số năm và chặng đời do Story viết.
- Bỏ "nhóm tính cách theo phần trăm" và "tỉ lệ ngành nghề": không có phép tính nào kiểm được.

**Cao Ly Đầu Hình** (`src/lib/cao-ly.ts`).
- Can năm sinh của người nam gặp chi năm sinh của người nữ, ra một trong năm ô.
- Bốn bản chép tìm được khớp nhau về bảng này. Chưa đối chiếu được sách in của Đoàn Văn Đâu. Trang ghi rõ đây là lối truyền trong dân gian.
- Lời cổ giữ làm tư liệu, có ô nói nặng. Phần đọc hôm nay chỉ nói về cách hai người ở bên nhau, không xếp hạng, không khuyên lấy hay bỏ.
- Người kia chỉ cần năm sinh, không phải lập hồ sơ. Năm ấy không được lưu.

**Hệ quả.** Đổi độ lệch góc chiếu hay cách tính Y là đổi kết quả của người đã xem, nên cần ADR mới.
