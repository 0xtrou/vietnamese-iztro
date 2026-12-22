# 0016. Hoàng Đạo, Thần số học, Cao Ly Đầu Hình: nguồn và các chỗ tự chọn

Ngày: 2026-12-22.

**Bối cảnh.** Ba bộ môn mới phải dựa vào sách kiểm được. Có chỗ sách không nói, hoặc nói theo tiếng Anh, nên ứng dụng phải tự chọn. Ghi lại ở đây để không lẫn điều sách nói với điều Story chọn.

**Quyết định chung.**
- Lời đọc nằm ở bảng D1 `tuvi_bo_mon` (`content/bo_mon.jsonl`), dịch ý từ sách rồi viết lại theo `docs/voice-guide.md`. Không có lời đọc nào viết cứng trong code.
- Mỗi bộ môn một trang `/chart/<id>/{hoang-dao,than-so,cao-ly}`, dùng chung khung `BoMonPage`. Trợ lý đọc cùng kết quả qua công cụ MCP `get_discipline`.
- Ba trang này không gọi LLM.

**Hoàng Đạo** (`src/lib/hoang-dao.ts`). Theo Sepharial, *Astrology: How to Make and Read Your Own Horoscope* (1920), [Gutenberg 46963](https://www.gutenberg.org/ebooks/46963).
- Vị trí hành tinh tính bằng `astronomy-engine` (MIT, không có phụ thuộc, không có script cài đặt). Không dùng Swiss Ephemeris vì giấy phép AGPL hoặc trả phí.
- Chia nhà theo Placidus, khớp bảng nhà in trong sách. Không nhận vĩ độ trên 66 độ vì cách này không dùng được ở đó.
- Mười thiên thể. Sách năm 1920 chưa có Sao Diêm Vương; lời đọc của sao này, của hai giao điểm Mặt Trăng và của các hình ghép (tam giác lớn, chữ T, cụm) do Story viết theo cách hiểu phổ biến hiện nay, `citations` để trống.
- Sao chủ của cung và bốn tư thế (nhà mình, được nâng, nhà đối diện, bị hạ) theo Ptolemy, *Tetrabiblos*, quyển I, chương 20 và 22, [Gutenberg 70850](https://www.gutenberg.org/ebooks/70850). Chỉ có bảy hành tinh cổ.
- Vị trí được đối chiếu với NASA JPL Horizons ở hai thời điểm, sai dưới 0,02 độ (`tests/bo-mon.test.ts`). Giao điểm là vị trí trung bình theo Meeus.
- Khung module tham khảo các trang bản đồ sao phổ biến. Đời sống được đọc bằng cách ghép nhà, sao chủ và cung, không viết riêng từng tổ hợp.
- **Story tự chọn:** độ lệch cho phép của góc chiếu là 6 độ (trùng, vuông, tam hợp, đối), 4 độ (lục hợp), 2 độ (45 và 135).
- Cung Mọc và mười hai nhà cần giờ đồng hồ và nơi sinh. Hai dữ kiện này là ô `moment` tuỳ chọn của hồ sơ và không đổi lá số Tử Vi. Thiếu thì chỉ hiện hành tinh theo cung, và nêu cả hai cung nếu hành tinh đổi cung trong khung giờ ấy.
- Múi giờ Việt Nam lấy từ tzdb, miền Bắc 1947 đến 1954 theo bảng `backzone`. Từ vĩ tuyến 17 trở ra tính theo miền Bắc.
- Toạ độ 63 tỉnh thành (tên trước 2025) lấy từ GeoNames, CC BY 4.0.

**Thần số học** (`src/lib/than-so.ts`). Chia thành bốn phần: tổng hợp, đường đời, sứ mệnh, năng lực. Khung module theo các báo cáo thần số học đang dùng ở Việt Nam; không chép lời của báo cáo nào.
- Phép tính theo Hans Decoz ([World Numerology](https://www.worldnumerology.com/)): năm và tháng cá nhân, ba chu kỳ, kim tự tháp, thử thách, trưởng thành, cân bằng, tư duy, khoảng cách, số thiếu, số trội, số nợ.
- Số đường đời, tuổi của bốn đỉnh (36 trừ số đường đời, giữ 10 và 11), biểu đồ chín ô và tám trục theo lối David A. Phillips, *The Complete Book of Numerology* (1992). Số đường đời cộng mọi chữ số và dừng ở 10, 11, 22. Chưa đọc trực tiếp sách này; phép tính được kiểm bằng một báo cáo mẫu.
- Bảng chữ cái và nghĩa gốc của số theo L. Dow Balliett, *The Philosophy of Numbers* (1908), [Internet Archive](https://archive.org/details/philosophyofnumb00ball). Cách đọc hai số ngày sinh cùng lúc của Balliett không dùng nữa vì mâu thuẫn với các module trên.
- **Story tự chọn:** tên Việt bỏ dấu, Đ tính như D, Y tính là nguyên âm. "First name" trong sách là tên gọi, nên lấy chữ cuối của họ tên Việt.
- Thử thách của họ tên (hiệu chữ đầu và chữ cuối) và ba số của tên gọi chỉ thấy trong báo cáo hiện đại, chưa tìm được sách gốc. Trang ghi rõ điều này.
- Bỏ "nhóm tính cách theo phần trăm" và "tỉ lệ ngành nghề": không có phép tính nào kiểm được.

**Cao Ly Đầu Hình** (`src/lib/cao-ly.ts`).
- Can năm sinh của người nam gặp chi năm sinh của người nữ, ra một trong năm ô.
- Bốn bản chép tìm được khớp nhau về bảng này. Chưa đối chiếu được sách in của Đoàn Văn Đâu. Trang ghi rõ đây là lối truyền trong dân gian.
- Lời cổ giữ làm tư liệu, có ô nói nặng. Phần đọc hôm nay chỉ nói về cách hai người ở bên nhau, không xếp hạng, không khuyên lấy hay bỏ.
- Người kia chỉ cần năm sinh, không phải lập hồ sơ. Năm ấy không được lưu.

**Hệ quả.** Đổi độ lệch góc chiếu hay cách tính Y là đổi kết quả của người đã xem, nên cần ADR mới.
