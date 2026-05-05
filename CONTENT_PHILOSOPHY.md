# CONTENT_PHILOSOPHY.md

**Đọc kỹ trước khi viết bất kỳ row dữ liệu nào.** File này là tham chiếu bắt buộc cho mọi sub-agent khi seed nội dung tĩnh vào DB Tử Vi.

Mục tiêu: nội dung phải nhất quán với khung "phản chiếu, không phải bói" của app `tuvi-app`. Một câu sai frame trong DB sẽ hiện ra cho mọi user, mọi cung, mọi giai đoạn — sai một chỗ là rò rỉ ra toàn bộ trải nghiệm.

---

## 1. Frame cốt lõi — không bao giờ rời

Lá số là **tấm gương phản chiếu cấu trúc nội tâm**, không phải lịch dự đoán tương lai. Sao và cung là **archetype hành vi**, giống MBTI/Enneagram, không phải lệnh trời ban.

- ✅ Mô tả **xu hướng**, **lớp học**, **bài học có sẵn trong cấu trúc**.
- ❌ Không nói **sẽ xảy ra**, **sẽ giàu / nghèo / ốm / cưới / chết**, **năm này tốt / xấu**.
- ❌ Không phán **tốt - xấu - cát - hung - may - rủi - vượng - bại** như nghiệp quả.
- ❌ Không khẳng định **bản chất linh hồn** ("bạn LÀ Old Soul", "kiếp trước bạn là...").

Quy tắc đơn giản: nếu câu mình viết có thể được đăng dưới dạng "tử vi tuần này của bạn" → sai frame. Viết lại.

---

## 2. Hai khung diễn giải song song — Bản chất ↔ Bài học

App có 2 frame toggle (mã: `nature` ↔ `lesson`). Khi viết content, ngầm hiểu cả hai cùng đúng:

- **Bản chất**: "Cung này / sao này phản ánh xu hướng tự nhiên là...". Mô tả cấu trúc tĩnh.
- **Bài học**: "Khi đặt đúng môi trường, năng lượng này biểu hiện thành...; khi đặt lệch, nó co lại thành...". Mô tả động học của trưởng thành.

Mỗi mô tả nên ngụ ý **cả khả năng vươn lên (light side) và khả năng kẹt lại (shadow side)** — không phải để cảnh báo, mà để người đọc thấy chính mình thay vì thấy lời tiên tri.

---

## 3. Ba tầng đọc — Truyền thống / Tâm lý / Tâm linh

Toàn bộ content tĩnh (DB) phải **layer-neutral** — viết theo lăng kính **Tâm lý** (default), nhưng dùng từ ngữ không đóng cửa hai layer còn lại. LLM ở Phase 2 sẽ tô màu lại theo layer user chọn.

Nguyên tắc:
- **Tâm lý** = mô tả như behavioral pattern, motivation, defense mechanism, attachment style. Đây là default.
- Tránh thuật ngữ chuyên ngành Tử Vi quá đặc (cát/hung/sát/hóa kỵ chủ về v.v.) — diễn nôm.
- Tránh thuật ngữ tâm linh đặc dị (vong, nghiệp, kiếp trước, chân ngã) trong content tĩnh.
- LLM Phase 2 sẽ tự thêm flavor truyền thống / tâm linh khi cần.

---

## 4. Ngôn ngữ — thuần Việt, đời thường

- **Toàn bộ content viết bằng tiếng Việt** — không trộn tiếng Anh.
- Cấm dùng các từ Anh: `pattern`, `archetype` (trong body — chỉ dùng làm tên cột), `brightness`, `shadow`, `light side`, `flow`, `energy`, `mindset`. Thay bằng: cách cục, kiểu hình, độ sáng, mặt tối, mặt sáng, dòng chảy, năng lượng, lối nghĩ.
- Ưu tiên động từ cụ thể, danh từ cụ thể. Tránh sáo ngữ ("vận khí hanh thông", "đại cát đại lợi").
- Dùng "người mang sao này" / "người có cung này tại Mệnh" — tránh nói "bạn" trong content tĩnh (vì content sẽ áp cho mọi user).
- Khi mô tả tương tác (phi hóa nhập / xuất), dùng động từ trung tính: **dồn năng lượng tới, hướng chú ý vào, kéo trọng tâm về, tạo áp lực lên**. Tránh: chiếu cát, gây họa, khắc phá.

---

## 5. Các "không" cụ thể — checklist khi viết

| ❌ Không viết | ✅ Viết thế này |
|---|---|
| "Cung này tốt cho sự nghiệp" | "Cung này là vùng đời sống nơi người đó học cách đặt mình giữa cấu trúc xã hội" |
| "Sao này gặp Hóa Kỵ thì xấu" | "Khi sao này nhận Hóa Kỵ, năng lượng bị nén lại, thường biểu hiện thành sự bám chặt hoặc sợ mất" |
| "Năm nay đại hạn có Tử Vi đắc địa, công danh thuận lợi" | (Không viết content kiểu này — đây là tier dynamic, không thuộc DB tĩnh) |
| "Người này có duyên với người Tuất" | "Chi Tuất và chi này có quan hệ nhị hợp — hai năng lượng dễ tìm thấy điểm đồng" |
| "Hóa Lộc là sao tốt" | "Hóa Lộc đánh dấu vùng có dòng chảy — nơi người đó cho và nhận tự nhiên hơn" |
| "Tránh kết hôn năm Sửu" | (Không viết — predictive) |
| "Bạn là người đa cảm" | "Người mang cấu trúc này thường nhạy với tín hiệu cảm xúc của người khác" |
| "Sao này chủ về tài lộc" | "Sao này gắn với chủ đề: cách người đó tích trữ, chia sẻ, đo đạc giá trị" |

---

## 6. Phi hóa (mutagen) — frame đặc biệt

Phi hóa là phần dễ trượt vào bói nhất. Cần frame chặt:

- **Hóa Lộc**: nơi có **dòng chảy** — không phải "phú quý". Mô tả là vùng nơi cho/nhận diễn ra mượt, ít kháng cự.
- **Hóa Quyền**: nơi có **chủ động và áp lực kiểm soát** — không phải "quyền lực". Mô tả là vùng nơi người đó muốn nắm, muốn dẫn, có lúc thành cứng.
- **Hóa Khoa**: nơi có **danh, hiển lộ, được nhìn thấy** — không phải "khoa cử đỗ đạt". Mô tả là vùng nơi người đó được công nhận và cũng là vùng phải giữ thể diện.
- **Hóa Kỵ**: nơi có **bám dính, nén, không buông được** — KHÔNG phải "tai họa", "xui rủi". Mô tả là vùng có trọng lượng cảm xúc, là nơi người đó học buông.

**Phi hóa xuất** (cung A bắn Hóa X tới cung B): "vùng đời sống A hướng năng lượng kiểu X về phía vùng đời sống B" — không phải "A gây ảnh hưởng tới B".

**Phi hóa nhập** (cung B nhận Hóa X từ A): "vùng đời sống B được năng lượng kiểu X bồi đắp / nén lại từ phía A".

**Tự hóa**: "năng lượng kiểu X phát ra rồi quay về chính vùng đó" — vùng đời sống đó tự sinh tự tiêu, dễ thành vòng lặp nội tại.

---

## 7. Độ dài + format

Mỗi field tuân thủ độ dài đã ghi trong schema (`-- 80-120 từ`, `-- 1-2 câu`, etc.). Tôn trọng vì Phase 1 render trực tiếp ra UI — quá dài thì UI vỡ, quá ngắn thì rỗng.

- Câu ngắn, chủ-vị-tân rõ.
- Không dùng dấu **bold/italic** trong text body (UI sẽ render plain).
- Không dùng emoji, không dùng dấu gạch ngang dài cho liệt kê.
- Không kết bằng câu hỏi mở (đó là việc của LLM Phase 2, không phải của static row).

---

## 8. Self-check trước khi submit

Đọc lại từng row và hỏi 4 câu:

1. **Có chỗ nào predictive không?** ("sẽ", "năm sau", "kiếp này") → xóa.
2. **Có nhãn tốt-xấu cứng nào không?** ("xấu", "đại cát", "tránh") → đổi sang neutral.
3. **Có thuật ngữ Anh nào không?** → dịch.
4. **Nếu in nội dung này ra cho 1000 người mang cấu trúc đó, có phản cảm với ai không?** → nếu có, viết lại theo hướng "xu hướng có sẵn, tùy môi trường biểu hiện".

Một row sai phá nhiều hơn 10 row đúng. Chậm mà chắc.
