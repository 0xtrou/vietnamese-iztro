# 0019. Đọc theo đời sống, lời cổ Cao Ly, hồ sơ trẻ em

Ngày: 2026-12-22.

**Bối cảnh.** Lời đọc của ba bộ môn còn chung, Cao Ly chưa dẫn được câu cổ, và hồ sơ của trẻ đang nhận lời viết cho người lớn (tình duyên, tiền bạc, chức quyền).

**Quyết định: mảng đời sống.**
- Lời theo mảng nằm trong `notes` của mục sẵn có, cùng một bộ khoá: `work`, `money`, `bond`, `home`, `strain`, `try`. Web và MCP dùng chung, không có bảng mới.
- Trang Thần số học và Hoàng Đạo có mục "Trong đời sống": mỗi mảng gom lời của nhiều con số hay hành tinh, ghi rõ lời nào của ai. Không trộn thành một câu, vì chỗ các bên nói ngược nhau cũng là điều đáng đọc.
- Thêm nhóm `nha_cung`: đỉnh của 12 nhà rơi vào 12 cung, 144 mục.
- Nguồn: Evangeline Adams, *Astrology: Your Place Among the Stars* (1930); Alan Leo, *The Key to Your Own Nativity* và *Astrology for All*; Clifford W. Cheasley, *What's in Your Name* (1916); Ariel Yvon Taylor, *Numerology Made Plain* (1926); Cheiro. Đọc từ bản số hoá ở Internet Archive, dịch ý, đổi cảnh sang đời sống Việt Nam. Mục nào lấy ý từ sách nào thì ghi trong `citations`. Các trang tiếng Việt hiện nay chỉ dùng để đối chiếu cách gọi, không chép câu.
- Từ ngữ theo `content/TU-VUNG.md`, lập từ 90 trang tiếng Việt về ba môn này. Câu đầu nêu nét tính bằng từ chuẩn, rồi mới tới một biểu hiện đời thường. Cả lời cũ của ba bộ môn được viết lại theo bảng này, và nhãn trên màn hình đổi theo (nghịch hành, chủ tinh, Thống lĩnh, La Hầu, nợ nghiệp, chỉ số liên kết). Lint chặn các tên tự đặt trước đây.

**Quyết định: lời cổ Cao Ly.**
- Mỗi cặp can chồng, chi vợ có một câu Hán Việt riêng (`notes.verse`), chép nguyên văn. `notes.verse_mean` là nghĩa, phần còn lại do Story viết.
- Hai bản chép đủ 120 cặp: [diễn đàn Lý số Việt Nam](https://lyso.vn/co-ban/cach-thuc-tu-xem-ve-cuoi-ga-t7577/page20.html) và [blog Thanh Mai](http://thanhmaivu1.blogspot.com/2015/07/xem-tuoi-vo-chong-phan-iii.html). Lấy bản diễn đàn làm gốc; chỗ gõ sai hoặc chép nhầm ô thì theo bản kia và nghĩa trong [Ngọc Hạp Chính Tông](http://www.phongthuychanthu.com/2017/12/ngoc-hap-chinh-tong29_44.html). Nam Mậu gặp nữ Mùi, Thân, Dậu theo bản blog, vì Ngọc Hạp giảng khớp bản ấy. Nam Ất gặp nữ Tý lấy câu của nam Quý gặp nữ Tý, vì bản chép ở ô này đảo chữ không ra nghĩa.
- Bảng năm ô (ADR 0016) và câu riêng của từng cặp là hai lối truyền, nhiều chỗ nói ngược nhau. Trang để cả hai cạnh nhau và nói rõ điều đó.
- Sách *Cao Ly Đầu Hình* của Đoàn Văn Đâu có thể còn bản quyền: chỉ nhắc tên, không chép thơ.
- Nghĩa câu cổ giữ lời khen chê chung (thuận, vất vả), bỏ phần đoán bệnh, tuổi thọ, con trai hay con gái, tái hôn. Câu gốc nói thẳng những chuyện ấy thì dịch đúng nghĩa rồi ghi rõ là quan niệm xưa.
- Lint bỏ qua riêng `verse`, vì câu cổ có chữ nặng như "phú quý".

**Quyết định: hồ sơ trẻ em.**
- Trẻ em là dưới 16 tuổi (Luật Trẻ em 2016), tính theo ngày sinh dương lịch ở hôm nay của Việt Nam (`src/lib/tre-em.ts`). Không thêm cột: tuổi suy ra từ ngày sinh, đủ 16 thì trang tự đổi.
- Hoàng Đạo và Thần số học chỉ tải nhóm `tre_em` (nếp tính, học và chơi, lúc buồn, người lớn làm được gì). Trang của trẻ chỉ có dữ kiện, lời ấy và cách tính. Phép tính giữ nguyên.
- Cân xương của trẻ chỉ hiện cân lượng, không gửi bài ca và lời luận xuống trang hay qua MCP.
- Lá số Tử Vi của trẻ vẫn đủ như cũ, chỉ luận giải bằng LLM đổi giọng.
- Cao Ly không mở cho hồ sơ trẻ, không gợi ý hồ sơ trẻ làm người kia và không cho chọn năm sinh dưới 16 tuổi (`latestAdultYear`: năm âm kết thúc muộn hơn năm dương, nên lùi 51 ngày). Kệ Tổng quan cũng không gợi ý ghép.
- Luận giải bằng LLM thêm một khối luật cho trẻ ở cuối system prompt. Khoá cache của hồ sơ trẻ có đuôi `tre-em-1|<tuổi>`, nên bài đã lưu của người lớn không phải viết lại. Mọi chỗ đọc `llm_cache` (web, MCP, tìm kiếm) lọc bằng `readableBy(child)` ở `llm-cache-db.ts`; thêm chỗ đọc mới thì phải dùng nó.
- MCP: `list_charts` có `age` và `child`, skill mới `tre-em` đứng đầu danh sách skill khi hồ sơ là của trẻ, `get_discipline` caoly từ chối. Máy chủ 2.2.0.

**Hệ quả.** Thêm một mảng đời sống thì thêm khoá trong `notes`, nhãn ở `NOTE_VI` và danh sách trong `tests/bo-mon.test.ts`. Bài luận đã lưu trước đây của hồ sơ trẻ vẫn nằm trong D1 nhưng không còn được mở lại từ trang luận giải.
