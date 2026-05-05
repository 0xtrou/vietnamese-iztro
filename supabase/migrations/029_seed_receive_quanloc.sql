-- Seed: tuvi_phi_hoa_receive — target = Quan Lộc (12 sources × 4 Hóa = 48 rows)
-- Frame: Quan Lộc = vùng vai trò công cộng, sự nghiệp, chức vụ, thanh danh, sân khấu xã hội.
--   Phi Hóa X nhập Quan Lộc từ Source: dòng năng lượng từ vùng đời sống Source rót vào
--   sân khấu xã hội, tô màu vai diễn / chức vụ / thanh danh / cách hành nghề.
-- 80% ngôn ngữ Tử Vi cổ điển + 20% pha 4 lăng kính (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- 4 sections mỗi row: Opener / Cách đắc khí / Cách lệch hướng / Tự xét. 150-180 từ.
-- Re-runnable: ON CONFLICT DO UPDATE.

insert into public.tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning) values

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Mệnh × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí từ bản thể chảy vào vùng vai trò công cộng. Cốt cách bản mệnh tỏa khí thuận về phía sân khấu xã hội — sự nghiệp được tưới bằng chính chất riêng của chủ thể, vai diễn tới mà không cầu.

**Cách đắc khí**: Mệnh-Quan tương khí, bản nhân thuận dòng trong nghề đúng phẩm; làm việc gì cũng như đang sống chính mình, không gồng để tròn vai. Lộc khí từ cốt cách thấm vào vai trò, sự nghiệp lan ra qua kênh tự nhiên — chủ thể đứng vai người làm có duyên, được giao việc dài, tin cậy thầm lặng vì cốt cách lộ qua từng nét nghề.

**Cách lệch hướng**: lộc khí dồn vào vai diễn hóa cuốn theo việc — bản mệnh trôi qua nhiều vai mà không tích cốt riêng, đồng nhất tự ngã với chức danh. Phòng vệ kiểu người tốt việc ở mọi vị trí, neo bản thể vào sự bận rộn dễ chịu; cốt cách bản mệnh tan loãng vào sân khấu, có vai mà chưa có người đứng sau vai.

**Tự xét**: lộc khí từ bản thể về tới sân khấu — chủ thể đang đứng đúng phẩm, hay đang để vai diễn dìu cốt cách đi đâu cũng được? Cái "tôi làm gì" còn khác cái "tôi là ai" không?$p$),

($p$Quan Lộc$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí từ bản thể đặt khung lên vùng vai trò công cộng. Cốt cách bản mệnh nắm sức điều phối sân khấu xã hội — sự nghiệp thành nơi chủ thể tự dựng cấu trúc, tự định hình chức vụ theo ý mình.

**Cách đắc khí**: Mệnh-Quan tương khí, bản nhân có lực dẫn dắt vai trò, đứng đầu được mà không phải mượn uy của ai. Quyền khí từ cốt cách rót vào nghề thành nội lực có hướng — chủ thể đứng vai người tự chủ chức vụ, dựng được lộ trình sự nghiệp riêng, dụng phẩm bản thân làm khung điều phối, vốn xã hội bồi đắp qua khả năng định kết quả.

**Cách lệch hướng**: quyền khí siết sân khấu hóa cứng — bản mệnh ép vai diễn theo khuôn cốt cách, không cho người khác cộng hưởng. Phòng vệ kiểu chủ trương quá tay, neo cái tôi vào việc kiểm soát mọi nét nghiệp vụ; vòng lặp kiểm tra-không-yên trong từng quyết định, vai trò đáng lẽ là sân hợp tác hóa nơi một mình gồng cấu trúc.

**Tự xét**: quyền khí từ bản thể về tới sân khấu — chủ thể đang dựng vai có cốt, hay đang siết nghề để khỏi mất quyền? Khung mình đặt lên sự nghiệp còn cho người khác chỗ thở, hay đã thành sàn riêng?$p$),

($p$Quan Lộc$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí từ bản thể tỏa lên vùng vai trò công cộng. Cốt cách bản mệnh hiển lộ qua sân khấu xã hội — chủ thể được nhìn thấy chính bằng phẩm riêng, danh nghề mang dấu ấn cá tính rõ.

**Cách đắc khí**: Mệnh-Quan tương khí, bản nhân có thanh trong vai diễn, làm gì cũng để dấu phẩm; danh tới qua phong cách, không qua phô. Khoa khí từ cốt cách lan vào nghề thành sự công nhận xứng đáng — chủ thể đứng vai người được biết đến vì cách hành nghề có gu, vốn xã hội tích qua sự tin cậy thầm lặng dài, hành nghề như viết chữ ký.

**Cách lệch hướng**: khoa khí trưng vai diễn hóa sống vì hình ảnh nghề — bản mệnh đo cốt cách qua lời khen của giới chuyên môn, neo tự ngã vào việc được nhắc tên. Phòng vệ kiểu nghệ sĩ giữ phong cách, đồng nhất bản thể với phiên bản đẹp trên sân khấu; cốt cách thật chìm đi, vai diễn được đánh bóng từ trong ra mà mất chiều sâu nguyên.

**Tự xét**: khoa khí từ bản thể về tới sân khấu — chủ thể đang lộ phẩm thật, hay đang dựng hình ảnh nghề để thay cho cốt cách? Cái ai bên trong còn nguyên khi không ai đang nhìn vai mình?$p$),

($p$Quan Lộc$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ bản thể nén vào vùng vai trò công cộng. Cốt cách bản mệnh đeo bám sân khấu xã hội — sự nghiệp thành nơi chủ thể đặt trọng tâm tự ngã, không buông được câu hỏi mình đứng vai gì để tròn mệnh.

**Cách đắc khí**: Mệnh-Quan tương khí có sức kéo về tâm, bản nhân ở lại lâu với một con đường nghề, không nhảy việc theo gió. Kỵ khí từ cốt cách rót vào vai trò thành chiều sâu nghiệp — chủ thể đứng vai người gắn bó kiên trì với sự nghiệp như gắn với chính mình, bền qua khúc khó, vai diễn mang trọng lượng có thật.

**Cách lệch hướng**: kỵ khí đeo sân khấu hóa ám ảnh tự ngã qua vai — bản mệnh kiểm tra mãi xem mình có đang đứng đúng chỗ, có xứng vai không. Phòng vệ kiểu cốt cách neo vào chức danh, chấn thương về xứng đáng nén lại trong vùng nghề; rớt vai là rớt mình, vai diễn tan thì cái tôi cũng tan, vòng lặp không thoát.

**Tự xét**: kỵ khí từ bản thể về tới sân khấu — chủ thể đang đào sâu một con đường, hay đang trói cốt cách vào vai duy nhất? Cái ai bên trong vẫn quan sát còn thấy được mình ngoài chức vụ?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Phụ Mẫu × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng quyền uy và truyền dạy thấm vào vai trò công cộng. Dòng cha mẹ, người dạy, giấy tờ chính thống chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi nguồn dìu dắt từ trên.

**Cách đắc khí**: Phụ-Quan tương khí, bản nhân có duyên với người dẫn đường trong nghề, được người dạy giao gửi việc, có giấy tờ và bằng cấp đến qua kênh thuận. Lộc khí từ trục trên rót vào vai trò thành lộ trình mượt — chủ thể đứng vai người được thẩm quyền tin cậy, vốn nghiệp vụ bồi đắp dài qua sự truyền dạy có hệ thống, danh nghề có gốc.

**Cách lệch hướng**: lộc khí từ trên dồn vào nghề hóa con đường mượn — bản nhân lấy hậu thuẫn cha mẹ, hậu thuẫn người dạy làm bệ đỡ vai diễn mà chưa tự đứng. Phòng vệ kiểu đứa con ngoan trong sự nghiệp, neo cốt cách vào sự cho phép của người trên; vai trò chỉ trôi mượt khi có chống lưng, vắng dìu dắt là khí mất phương.

**Tự xét**: dòng từ Phụ Mẫu chảy vào sân khấu — chủ thể đang được tiếp nối lành mạnh, hay đang để người trên định hình vai mình? Sự nghiệp này có còn là của bản nhân khi rút khỏi vòng tay người trên?$p$),

($p$Quan Lộc$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng quyền uy đặt khung lên vai trò công cộng. Thẩm quyền cha mẹ, người dạy, hệ thống chính thống truyền lực vào sự nghiệp — sân khấu xã hội mang dấu cấu trúc của trục trên.

**Cách đắc khí**: Phụ-Quan tương khí, bản nhân thừa hưởng lực điều phối từ người dạy, có khung nghiệp vụ rõ từ thầy, từ tổ chức; chủ thể dụng thẩm quyền của trục trên làm trục dựng vai trò. Quyền khí từ giấy tờ và quy tắc rót vào nghề thành cấu trúc bền — vai người tiếp nối có thẩm quyền, định hình được chức vụ qua khuôn đã có gốc.

**Cách lệch hướng**: quyền khí từ trên siết sân khấu hóa rập khuôn — bản nhân làm nghề theo khuôn cha mẹ, theo lộ trình người dạy đã vẽ, không dám lệch. Phòng vệ kiểu phục tùng có thành tích, neo cốt cách vào kỳ vọng người trên; vòng lặp kiểm tra-không-yên qua tiêu chí của thẩm quyền cũ, vai diễn không có giọng riêng vì vẫn đang nói tiếng cha mẹ.

**Tự xét**: quyền khí từ Phụ Mẫu vào sân khấu — chủ thể đang tiếp nối có ý thức, hay đang sống lại vai cha mẹ vẽ trên nghề? Cấu trúc này còn cho mình thở, hay đã thành khuôn không còn người trong đó?$p$),

($p$Quan Lộc$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng quyền uy tỏa danh vào vai trò công cộng. Thanh danh cha mẹ, học vị từ thầy, dấu công nhận chính thống tô điểm cho sân khấu xã hội của chủ thể.

**Cách đắc khí**: Phụ-Quan tương khí, bản nhân có danh nghề đến qua dòng học có gốc — bằng cấp sạch, người dạy có tiếng, gia đình có truyền thống nghiệp vụ. Khoa khí từ trục trên lan vào vai diễn thành thanh danh có chứng — chủ thể đứng vai người tiếp nối thanh thế dòng học, được công nhận xứng đáng vì có chân truyền, vốn xã hội dày qua sự bảo chứng của thẩm quyền.

**Cách lệch hướng**: khoa khí từ trên trưng nghề hóa lớp vỏ thừa kế — bản nhân mượn danh cha mẹ, mượn tiếng người dạy làm thẻ ra vào vai trò mà chưa có phẩm thật. Phòng vệ kiểu đứa con xuất sắc trên giấy, neo tự ngã vào tấm bằng và lời giới thiệu của thầy; danh nghề là ánh hắt từ trục trên, mất bảo chứng là mất chỗ đứng.

**Tự xét**: khoa khí từ Phụ Mẫu rọi sân khấu — chủ thể đang sáng đúng phẩm mình, hay đang phản chiếu danh người trên? Cốt cách bản nhân có còn nguyên khi không có dấu chứng từ thẩm quyền?$p$),

($p$Quan Lộc$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng quyền uy nén vào vai trò công cộng. Trọng lượng cha mẹ, kỳ vọng người dạy, áp lực giấy tờ đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với người trên đọng lại.

**Cách đắc khí**: Phụ-Quan tương khí có sức kéo về tâm, bản nhân kiên trì giữ mạch nghiệp được người trên trao gửi — không bỏ rơi truyền thống dòng học, gánh nghiệp vụ qua khúc khó. Kỵ khí từ trục trên rót vào nghề thành chiều sâu trách nhiệm — chủ thể đứng vai người bền với một con đường nghề có gốc gia đạo, không lướt qua phần truyền dạy.

**Cách lệch hướng**: kỵ khí từ trên đeo sân khấu hóa ám ảnh chứng minh — bản nhân làm nghề để được cha mẹ duyệt, để người dạy công nhận, kiểm tra mãi xem mình đã đủ chưa với tiêu chí thẩm quyền cũ. Phòng vệ kiểu vai con không lớn nổi trong nghề, chấn thương về xứng đáng nén qua chức vụ; mâu thuẫn với cấp trên tái diễn vai cha mẹ, giấy tờ trục trặc ám vùng nghề.

**Tự xét**: kỵ khí từ Phụ Mẫu vào sân khấu — chủ thể đang gánh chiều sâu hiếu kính, hay đang đặt người trên làm trọng tài duy nhất cho vai mình? Bản nhân đang sống nghiệp riêng, hay vẫn đang thi để cha mẹ thấy đủ?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Phúc Đức × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng phước nền và an lạc nội tâm thấm vào vai trò công cộng. Dòng tâm linh, cội nguồn, cảm giác đủ chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi nội an gốc.

**Cách đắc khí**: Phúc-Quan tương khí, bản nhân hành nghề từ chỗ yên gốc, không phải gồng để có thành tích; lộc khí từ phước báu lan vào vai diễn thành nhịp đủ — làm việc như tu, dụng nghề như thực hành. Chủ thể đứng vai người làm có duyên vì gốc tâm sạch, vốn xã hội bồi đắp dài qua sự an thật phía sau từng quyết định, sự nghiệp tới mà không cầu.

**Cách lệch hướng**: lộc khí từ phước dồn vào nghề hóa an phận có vẻ thanh thoát — bản nhân lấy triết lý đủ làm cớ không bước vào vai khó, neo cốt cách vào vùng nghề nhẹ tay. Phòng vệ kiểu nghệ sĩ tu hành, chảy mãi mà không tích chiều dày nghiệp vụ; sân khấu xã hội đáng lẽ là nơi dấn thân lại thành nơi tránh động khi nội an thay cho dấn.

**Tự xét**: lộc khí từ phước nền về tới sân khấu — chủ thể đang hành nghề từ chiều sâu thật, hay đang dùng "đủ rồi" làm tấm rèm né vai diễn cần gánh? Đạo và nghề còn cộng hưởng, hay đạo đang lấp việc?$p$),

($p$Quan Lộc$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng phước nền đặt khung lên vai trò công cộng. Đạo sống, cội nguồn, niềm tin sâu chi phối cách bản nhân định hình sự nghiệp — sân khấu xã hội mang trục giá trị từ nội tâm.

**Cách đắc khí**: Phúc-Quan tương khí, bản nhân có cấu trúc nghiệp vụ dựa trên đạo riêng — không làm nghề lệch giá trị gốc, dụng tâm linh làm khung chọn vai. Quyền khí từ phước rót vào sân khấu thành lực kỷ luật có nguồn — chủ thể đứng vai người dựng sự nghiệp có cốt đạo, định hình chức vụ theo lộ trình tu dưỡng, vai diễn có lực vì có nền nội tại.

**Cách lệch hướng**: quyền khí từ phước siết nghề hóa khung đạo đức cứng — bản nhân áp tiêu chuẩn tâm linh lên đồng nghiệp, đo vai người khác bằng thước nội tâm mình. Phòng vệ kiểu nhà sư trong nghiệp vụ, neo cái tôi vào hình ảnh người làm nghề có đạo; vòng lặp kiểm tra-không-yên qua chuẩn tinh thần, sân khấu hóa nơi phán xét thầm các vai khác chưa đủ "chính".

**Tự xét**: quyền khí từ phước nền về tới sân khấu — chủ thể đang dựng nghề có cốt đạo, hay đang dùng đạo làm khung trị người? Cấu trúc này còn cho thở, hay đã thành lưới đo người qua mình?$p$),

($p$Quan Lộc$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng phước nền tỏa lên vai trò công cộng. Thanh danh từ chiều sâu nội tâm, từ cội nguồn tâm linh hiển lộ trên sân khấu xã hội — vai diễn mang ánh sáng của một đời sống có nền.

**Cách đắc khí**: Phúc-Quan tương khí, bản nhân có ngôn ngữ tinh tế cho việc mình làm, nói được về nghề từ chiều sâu mà không sáo. Khoa khí từ phước lan vào vai trò thành phẩm có gốc — chủ thể đứng vai người được biết đến vì sự an thật phía sau công việc, danh nghề có tiếng vì có cốt đạo, vốn xã hội dày qua sự công nhận hai chiều giữa nội tại và hành động.

**Cách lệch hướng**: khoa khí từ phước trưng nghề hóa tâm linh trình diễn — bản nhân mượn ngôn ngữ tu dưỡng để dán nhãn lên vai diễn, neo tự ngã vào hình ảnh người hành nghề có đạo. Phòng vệ kiểu thiền sư trong sân khấu, đồng nhất tự ngã với câu nói đẹp về sứ mệnh; phước thật chìm đi sau lớp ngôn từ, danh nghề trở thành áo khoác cho chiều sâu chưa kiểm chứng.

**Tự xét**: khoa khí từ phước nền rọi sân khấu — chủ thể đang sáng phẩm thật, hay đang trang trí đạo cho vai diễn? Người ngoài đang thấy bản nhân sống nghề, hay đang nghe câu chuyện đẹp về nghề?$p$),

($p$Quan Lộc$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng phước nền nén vào vai trò công cộng. Trọng lượng câu hỏi ý nghĩa, áp lực cội nguồn, sức kéo của niềm tin sâu đè vào sân khấu xã hội — sự nghiệp thành nơi bài học buông sâu nhất hiện ra qua việc làm.

**Cách đắc khí**: Phúc-Quan tương khí có sức kéo về tâm, bản nhân ở lại lâu với câu hỏi "công việc này có nghĩa gì với linh hồn mình"; kiên trì với nghề có cốt đạo, không nhảy vai theo phong trào. Kỵ khí từ phước rót vào sân khấu thành chiều sâu sứ mệnh — chủ thể đứng vai người gắn bó với một con đường vì gốc nội tại neo chặt, vai diễn mang trọng lượng tâm linh thật.

**Cách lệch hướng**: kỵ khí từ phước đeo nghề hóa lo nghiệp triền miên — bản nhân không buông được câu hỏi mình có đang sống đúng sứ mệnh, kiểm tra mãi xem việc làm đã đủ ý nghĩa chưa. Phòng vệ kiểu khủng hoảng tinh thần qua nghiệp vụ, neo cốt cách vào việc phải-làm-đúng-đạo; vai diễn không còn là việc làm mà thành sàn tự xét, lỗ trống nội tâm phóng chiếu qua bất an nghề.

**Tự xét**: kỵ khí từ phước nền vào sân khấu — chủ thể đang đào sâu sứ mệnh, hay đang dùng câu hỏi ý nghĩa làm thước phán xét vai mình mãi không xong? Cái ai bên trong còn thấy được mình ngoài câu chuyện sứ mệnh?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Điền Trạch × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kho và lãnh địa thấm vào vai trò công cộng. Dòng nhà cửa, đất đai, tài sản tích lâu chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi nền vật chất và không gian thuộc về mình.

**Cách đắc khí**: Điền-Quan tương khí, bản nhân hành nghề từ chỗ có gốc — văn phòng riêng, không gian làm việc thuận, kho lực vật chất đủ để dấn vai dài. Lộc khí từ lãnh địa lan vào nghề thành nền dày — chủ thể đứng vai người làm có hậu cần vững, vốn xã hội bồi đắp dài qua sự ổn định nơi chốn, sự nghiệp tới mà không gồng vì có chỗ đứng vật lý.

**Cách lệch hướng**: lộc khí từ kho dồn vào nghề hóa sự nghiệp lệ thuộc nền vật chất — bản nhân chỉ làm được việc khi có không gian đúng, có tài sản đỡ; vắng cơ sở là khí mất phương. Phòng vệ kiểu chỉ vào vai khi có sân nhà, neo cốt cách vào tài sản hỗ trợ; vai diễn thật lẽ ra phải dấn xa hơn nhưng cứ co về quanh kho, sân khấu xã hội bị bốn bức tường giới hạn.

**Tự xét**: dòng từ Điền Trạch vào sân khấu — chủ thể đang dụng nền vật chất làm bệ phóng, hay đang dùng nó làm vùng an toàn để khỏi dấn vai xa? Sự nghiệp này còn của mình khi không có lãnh địa đỡ?$p$),

($p$Quan Lộc$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng lãnh địa đặt khung lên vai trò công cộng. Lực kiến tạo không gian, sức nắm tài sản chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu chủ trương của vùng đất.

**Cách đắc khí**: Điền-Quan tương khí, bản nhân dụng nền vật chất làm trục dựng nghiệp vụ — văn phòng tự xây, hệ thống cơ sở tự dựng, sự nghiệp đặt trên kho có cấu trúc. Quyền khí từ lãnh địa rót vào vai trò thành lực điều phối có gốc — chủ thể đứng vai người làm chủ cả không gian lẫn vai diễn, có khả năng dựng cơ ngơi vừa làm chỗ ở vừa làm sân nghề, định hình kết quả từ nền lên.

**Cách lệch hướng**: quyền khí từ lãnh địa siết nghề hóa cát cứ — bản nhân biến công việc thành lãnh thổ riêng, không cho ai bước vào không gian nghiệp vụ mình quản. Phòng vệ kiểu chủ nhà cứng tay trong nghề, neo cái tôi vào quyền sở hữu cơ sở; vòng lặp kiểm tra-không-yên về kho và sân, vai trò xã hội đáng lẽ mở ra hợp tác lại đóng thành pháo đài có dấu mình.

**Tự xét**: quyền khí từ Điền Trạch vào sân khấu — chủ thể đang dựng cơ ngơi cho vai diễn nở, hay đang dùng lãnh địa siết quyền điều phối nghề? Cấu trúc này còn để nuôi nghiệp, hay đã thành sàn cát cứ?$p$),

($p$Quan Lộc$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng lãnh địa tỏa lên vai trò công cộng. Thanh danh từ không gian, từ tài sản, từ tần số nơi chốn hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của vùng đất chủ thể giữ.

**Cách đắc khí**: Điền-Quan tương khí, bản nhân có danh nghề gắn với cơ sở có gu — văn phòng đẹp, không gian làm việc mang phẩm, tài sản hữu hình làm bằng chứng cho dấu nghiệp. Khoa khí từ lãnh địa lan vào vai trò thành thanh danh có nền — chủ thể đứng vai người được biết đến qua chính nơi chốn mình dựng, vốn xã hội dày qua sự công nhận thầm lặng dành cho người có sân riêng đúng phẩm.

**Cách lệch hướng**: khoa khí từ kho trưng nghề hóa khoe lãnh địa — bản nhân lấy nội thất văn phòng, lấy tài sản làm thẻ vào vai diễn; danh nghề được dán nhãn bằng cơ sở vật chất. Phòng vệ kiểu chủ trương qua trang trí, neo tự ngã vào không gian được chụp ảnh; sân khấu xã hội lớp vỏ đẹp chỉ dày bằng tấm tường, phẩm thật của nghề chìm sau lớp trang trí.

**Tự xét**: khoa khí từ Điền Trạch rọi sân khấu — chủ thể đang sáng phẩm nghề thật, hay đang dựng trưng cơ sở để thay phẩm? Người ngoài đang thấy việc bản nhân làm, hay đang thấy nơi bản nhân ngồi?$p$),

($p$Quan Lộc$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng lãnh địa nén vào vai trò công cộng. Trọng lượng nhà cửa, đất đai, kho tài sản đè vào sân khấu xã hội — sự nghiệp thành nơi chủ thể không buông được chủ đề lãnh thổ qua công việc.

**Cách đắc khí**: Điền-Quan tương khí có sức kéo về tâm, bản nhân ở lại lâu với một cơ sở, một vùng nghề có gốc địa lý; kiên trì gánh trách nhiệm gia đạo qua sự nghiệp, không bỏ rơi nền vật chất khi khó. Kỵ khí từ lãnh địa rót vào vai trò thành chiều sâu trách nhiệm vùng đất — chủ thể đứng vai người gắn bó với nơi chốn qua nghề, dụng nghiệp vụ giữ rễ cho gia đạo dài.

**Cách lệch hướng**: kỵ khí từ kho đeo nghề hóa lo cát cứ — bản nhân ám ảnh giữ tài sản qua sự nghiệp, kiểm tra mãi xem việc làm có đủ nuôi cơ ngơi không. Phòng vệ kiểu lấy nghề làm khoá két, chấn thương về an toàn vật chất phóng chiếu lên vai diễn; sân khấu xã hội biến thành sàn lo mất nhà mất kho, vai trò không còn thở vì gánh trọng lượng lãnh địa.

**Tự xét**: kỵ khí từ Điền Trạch vào sân khấu — chủ thể đang gánh chiều sâu giữ rễ, hay đang dùng nghề trói mình vào trách nhiệm không buông? Vai diễn này còn của mình, hay đang là nô lệ của lãnh thổ?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Quan Lộc (TỰ HÓA) × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Quan Lộc tự hóa Lộc** — Quan thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính sân khấu xã hội. Dòng vai diễn không lan ra cung khác, mà tự sinh tự dưỡng trong vùng nghề — sự nghiệp tự nuôi mình bằng dòng chảy nội tại, vai trò tự lưu chuyển không cần ngoại cảnh đẩy.

**Cách đắc khí**: Quan tự đầy, bản nhân thuận dòng ngay trong vai mình đứng, không phải kéo sự nghiệp đi đâu xa. Lộc khí tự lưu trong nghề — chủ thể đứng vai người làm như thở, công việc tự chảy, tin cậy thầm lặng hiện trong từng nét nghiệp vụ; sân khấu xã hội tự nuôi cốt cách qua chính nó, dụng phẩm trong nghề không qua phô.

**Cách lệch hướng**: lộc khí quẩn trong vai diễn hóa tự thỏa mãn nhỏ trong nghề — bản nhân quen với một vùng việc dễ chịu, ngại bước ra ngoài vai cũ. Phòng vệ kiểu sự nghiệp khép vòng, neo cốt cách vào sân quen, chảy mãi không tích cốt cho chiều rộng; vai diễn tự đầy mà không kết khí với các vùng đời sống khác, dòng nghề thành dòng riêng.

**Tự xét**: lộc khí về tới chính sân khấu rồi ở lại — chủ thể đang nuôi nghề bằng chiều sâu nội tại, hay đang dùng vai diễn làm vỏ kén để khỏi bước ra? Sự nghiệp đủ-trong-mình này còn nuôi cốt cách, hay đã thành chỗ tránh đời?$p$),

($p$Quan Lộc$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Quan Lộc tự hóa Quyền** — Quan thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính sân khấu xã hội. Sức nắm không tỏa ra cung khác, mà tự dồn vào trong vai diễn — sự nghiệp tự đặt khung cho mình, tự dựng cấu trúc cho chức vụ, không đợi ai phong, không cần ai duyệt.

**Cách đắc khí**: Quan tự định hình, bản nhân tự dựng được vai trò có cốt có khung, đứng vững trong nghiệp vụ mà không cần dựa thẩm quyền ngoài. Quyền khí tự lưu trong nghề — chủ thể đứng vai người làm chủ chính chức vụ mình, dụng quyền lên chính sự nghiệp thành kỷ luật nội tại, vai diễn xã hội có lực tự dẫn không gồng.

**Cách lệch hướng**: quyền khí dội ngược trong vai hóa tự ép nghề quá tay — bản nhân siết chính mình trong khuôn nghiệp vụ, đòi hỏi cao với từng nét vai mà ngoài không ai đang ép. Phòng vệ kiểu kỷ luật tự đặt thành ngục, neo cái tôi vào việc luôn-phải-tròn-vai; vòng lặp kiểm tra-không-yên trong chính sân khấu, sự nghiệp hóa giáp cứng tự cô lập trong khung mình tự dựng.

**Tự xét**: quyền khí về tới chính vai diễn rồi đè vào — chủ thể đang dựng cốt nghề, hay đang tự siết để khỏi mềm? Khung mình tự đặt cho sự nghiệp còn là chỗ đứng, hay đã thành ngục bên trong nghiệp vụ?$p$),

($p$Quan Lộc$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Quan Lộc tự hóa Khoa** — Quan thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính sân khấu xã hội. Sự hiển lộ không phóng ra cung khác, mà tự chiêm ngưỡng trong vai — sự nghiệp tự thấy mình có phẩm, danh nghề tự nuôi từ trong ra, không cầu mà có ánh trên chính sân chủ thể đứng.

**Cách đắc khí**: Quan tự có thanh, bản nhân hành nghề sạch phẩm mà không phô; chủ thể đứng giữa sân khấu xã hội với thần thái lặng, không cần kêu, không cần khoe. Khoa khí tự lưu trong vai — danh nghề tới qua phẩm chứ không qua sức, vai diễn được chính bản nhân công nhận trước khi cần ai bên ngoài; tin cậy thầm lặng hiển trong cách giữ vị.

**Cách lệch hướng**: khoa khí quẩn trong vai diễn hóa tự chiêm ngưỡng nghề — bản nhân kẹt với hình ảnh mình đẹp trong nghiệp vụ, neo tự ngã vào phong cách làm việc tự thấy lý tưởng. Phòng vệ kiểu nghệ sĩ tự thưởng thức vai mình, đồng nhất tự ngã với phiên bản đẹp trên sân khấu; vai diễn hóa tấm gương soi ngược, danh tự sáng cho mình mà không kiểm chứng được ngoài.

**Tự xét**: khoa khí về tới chính sân khấu rồi tỏa lên trong — chủ thể đang có phẩm nghề thật, hay đang giữ ảnh đẹp với chính vai mình? Cái ai bên trong đang nhìn còn nguyên cốt cách, hay đã thành khán giả của vai mình diễn?$p$),

($p$Quan Lộc$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Quan Lộc tự hóa Kỵ** — Quan thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính sân khấu xã hội. Sức nén không trút sang cung khác, mà neo lại trong vai diễn — sự nghiệp tự dằn vặt với chính nó, trọng tâm cảm xúc đặt ngay vào chức vụ, không buông cho mình được vai.

**Cách đắc khí**: Quan có chiều sâu không bỏ rơi nghề, bản nhân kiên trì với vai diễn qua khúc khó, không nhảy việc theo gió. Kỵ khí tự lưu trong sự nghiệp — chủ thể đứng vai người ở lại lâu với câu hỏi "tôi đang đứng vai gì cho tròn", có khối lượng và trọng tâm trong nghiệp vụ, vai diễn xã hội bền vì gốc đã neo trong chính mình.

**Cách lệch hướng**: kỵ khí quẩn trong vai hóa vòng lặp tự đào nghề — bản nhân kiểm tra mãi xem mình có đang làm đúng vai, có xứng chức không. Phòng vệ kiểu tự phán xét nghiệp vụ, neo cái tôi vào tổn thương cũ trong nghề; chấn thương về xứng đáng nén lại trong vai, đồng nhất tự ngã với chức vụ — không có vai là không có người, vòng lặp không thoát.

**Tự xét**: kỵ khí về tới chính sân khấu rồi đeo lại — chủ thể đang đào sâu vai diễn, hay đang ở lại với nỗi không-đủ trong nghề để khỏi đổi? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi vòng vai này?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Nô Bộc × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng mạng lưới và quý nhân thấm vào vai trò công cộng. Dòng bạn bè, cộng sự, khách hàng, người nâng đỡ chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi vốn quan hệ ngoài huyết thống.

**Cách đắc khí**: Nô-Quan tương khí, bản nhân có duyên đi nghề qua cộng đồng — quý nhân mở cửa, đối tác giao việc, khách hàng giới thiệu khách hàng. Lộc khí từ mạng lưới rót vào vai diễn thành lộ trình lan tự nhiên — chủ thể đứng vai người làm có dòng người đi cùng, vốn xã hội dày qua kênh "ra ngoài mà nên", sự nghiệp tới qua giao tế chứ không qua đua sức.

**Cách lệch hướng**: lộc khí từ Nô dồn vào nghề hóa sự nghiệp lệ thuộc mạng lưới — bản nhân không tự đứng được vai khi mạng lưới tạm rút, neo cốt cách vào sự ưa thích của cộng đồng. Phòng vệ kiểu chiều khách để giữ kênh, chảy mãi qua các quan hệ mà không tích cốt nghề riêng; sân khấu xã hội sáng đèn chỉ khi đủ người tới, vai diễn mất phương khi vắng tiếng vỗ tay từ mạng lưới.

**Tự xét**: dòng từ Nô Bộc vào sân khấu — chủ thể đang dụng vốn quan hệ làm bệ nghề, hay đang để cộng đồng quyết định mình diễn vai gì? Sự nghiệp này còn của bản nhân khi mạng lưới tạm im?$p$),

($p$Quan Lộc$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng mạng lưới đặt khung lên vai trò công cộng. Lực cấp dưới, áp lực đối tác, sức nắm của cộng đồng chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của mạng lưới.

**Cách đắc khí**: Nô-Quan tương khí, bản nhân dụng đội ngũ làm trục dựng vai trò — có cấp dưới đỡ vai, có đối tác cùng định hình chức vụ, có khách hàng đặt khung kỳ vọng rõ. Quyền khí từ mạng lưới rót vào nghề thành lực điều phối có nền — chủ thể đứng vai người dẫn dắt được nhóm, tạo cấu trúc nghiệp vụ qua cộng tác, vai diễn có khả năng định kết quả vì có lực hỗ trợ thật.

**Cách lệch hướng**: quyền khí từ Nô siết nghề hóa cuộc tranh trong mạng lưới — bản nhân áp khung cấp trên-cấp dưới vào mọi quan hệ nghiệp vụ, đo cân vai bằng số người dưới quyền. Phòng vệ kiểu chỉ huy quá tay, neo cái tôi vào việc kiểm soát đội; cấp trên chiếm công, đối tác phản trắc tái diễn — vòng lặp kiểm tra-không-yên qua các vai trò mạng lưới, sân khấu xã hội hóa sàn tranh giành.

**Tự xét**: quyền khí từ Nô Bộc vào sân khấu — chủ thể đang điều phối lành để nhóm nở, hay đang siết đội để cốt cách thấy yên? Vai diễn này có chỗ cho người khác, hay đã thành sân một mình?$p$),

($p$Quan Lộc$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng mạng lưới tỏa lên vai trò công cộng. Thanh danh từ bạn bè, từ đối tác, từ khách hàng hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của cộng đồng đứng quanh chủ thể.

**Cách đắc khí**: Nô-Quan tương khí, bản nhân có danh nghề đến qua tiếng nói của mạng lưới — khách hàng giới thiệu, đối tác bảo chứng, quý nhân nhắc tên. Khoa khí từ mạng lưới lan vào vai trò thành thanh danh có chứng — chủ thể đứng vai người được biết đến qua chính cộng đồng đã dùng, vốn xã hội dày qua sự công nhận hai chiều giữa bản thân và mạng người, danh nghề lan qua truyền miệng có gốc.

**Cách lệch hướng**: khoa khí từ Nô trưng nghề hóa danh mượn từ mạng lưới — bản nhân lấy tên tuổi bạn bè, lấy tiếng đối tác làm thẻ vào vai mình; danh nghề được dán nhãn bằng người quen có tiếng. Phòng vệ kiểu nhắc tên để vào cửa, neo tự ngã vào hình ảnh người trong vòng tròn đẹp; sân khấu xã hội hóa lớp vỏ bóng từ mạng lưới, phẩm thật của vai chìm sau lớp giới thiệu.

**Tự xét**: khoa khí từ Nô Bộc rọi sân khấu — chủ thể đang sáng phẩm thật, hay đang phản chiếu danh từ vòng tròn quanh mình? Người ngoài đang thấy bản nhân, hay đang thấy ai đứng cạnh bản nhân?$p$),

($p$Quan Lộc$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng mạng lưới nén vào vai trò công cộng. Trọng lượng cấp dưới, áp lực đối tác, kỳ vọng khách hàng đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với mạng lưới đọng lại.

**Cách đắc khí**: Nô-Quan tương khí có sức kéo về tâm, bản nhân kiên trì gánh trách nhiệm với đội ngũ và đối tác qua nghề; bền với khách hàng qua khúc khó, không bỏ rơi quan hệ nghiệp vụ. Kỵ khí từ mạng lưới rót vào vai trò thành chiều sâu nghĩa vụ — chủ thể đứng vai người không buông nhóm, dụng nghề giữ gốc cộng đồng, vốn xã hội dày qua sự ở lại lâu trong các vai liên kết.

**Cách lệch hướng**: kỵ khí từ Nô đeo nghề hóa lo bị phản — bản nhân ám ảnh sợ đối tác phản trắc, sợ cấp trên chiếm công, sợ cấp dưới đứt gánh; kiểm tra mãi xem mạng lưới có còn trung thành. Phòng vệ kiểu nuôi vai trên sự không chắc của mạng lưới, chấn thương về tin cậy nén qua chức vụ; sân khấu xã hội hóa sàn lo phản bội, vai diễn tan khi mạng người đổi gió.

**Tự xét**: kỵ khí từ Nô Bộc vào sân khấu — chủ thể đang gánh chiều sâu đồng hành, hay đang trói cốt cách vào kỳ vọng của vòng người không kiểm soát được? Vai diễn này còn của mình khi mạng lưới rút vai?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Thiên Di × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dịch chuyển và môi trường ngoài thấm vào vai trò công cộng. Dòng đi xa, môi trường lạ, người ngoài chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi sự dịch chuyển ra khỏi vùng quen.

**Cách đắc khí**: Di-Quan tương khí, bản nhân có duyên hành nghề qua sự đi — công tác, đổi địa bàn, hợp tác xa, nghề đến từ nước ngoài hoặc từ kênh "ra rồi mới vào". Lộc khí từ vùng ngoài rót vào vai diễn thành lộ trình mở — chủ thể đứng vai người làm có khả năng vận hành nhiều bối cảnh, vốn xã hội bồi đắp dài qua mỗi lần dịch chuyển, vai trò tới mượt nhờ thế giới rộng đỡ.

**Cách lệch hướng**: lộc khí từ Di dồn vào nghề hóa nghiệp lưu vong dễ chịu — bản nhân chỉ bật vai khi rời khỏi vùng quen, neo cốt cách vào trạng thái di chuyển. Phòng vệ kiểu chạy việc qua các nơi để khỏi đứng yên; vai diễn chảy mãi không tích cốt sâu ở một sân, sự nghiệp lan rộng nhưng không có chỗ đứng cố định nào thật là nhà.

**Tự xét**: dòng từ Thiên Di vào sân khấu — chủ thể đang mở rộng vai qua dịch chuyển, hay đang dùng việc đi làm cớ né đứng yên với chính nghề? Sự nghiệp này còn nguyên cốt khi không di chuyển được?$p$),

($p$Quan Lộc$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dịch chuyển đặt khung lên vai trò công cộng. Lực môi trường ngoài, sức nắm của thế giới rộng chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của vùng đất xa.

**Cách đắc khí**: Di-Quan tương khí, bản nhân dụng kinh nghiệm đi xa làm trục dựng nghề — chuẩn quốc tế, mô hình ngoài, lộ trình rút từ thị trường rộng. Quyền khí từ Thiên Di rót vào vai diễn thành lực có hệ quy chiếu lớn — chủ thể đứng vai người làm có khung tham chiếu rộng, định hình chức vụ qua việc đem cái xa về, vai trò có lực vì có nền so sánh đa bối cảnh.

**Cách lệch hướng**: quyền khí từ Di siết nghề hóa cứng theo khuôn ngoài — bản nhân áp tiêu chuẩn nước ngoài lên môi trường gần, không cho cái bản địa được thở. Phòng vệ kiểu lấy "ở ngoài người ta làm thế" làm gậy đo; vòng lặp kiểm tra-không-yên qua chuẩn xa lạ, vai diễn xã hội mất kết nối với người làm cùng vì cứ chiếu khuôn nơi khác về sân nhà.

**Tự xét**: quyền khí từ Thiên Di vào sân khấu — chủ thể đang dụng tầm nhìn rộng để dựng nghề, hay đang dùng cái xa siết cái gần? Cấu trúc nghiệp vụ này còn cộng hưởng với người quanh, hay đã thành tiêu chuẩn nhập khẩu khô?$p$),

($p$Quan Lộc$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dịch chuyển tỏa lên vai trò công cộng. Thanh danh từ môi trường ngoài, từ trải nghiệm xa, từ ấn tượng người lạ hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của thế giới rộng.

**Cách đắc khí**: Di-Quan tương khí, bản nhân có danh nghề lan ra ngoài vùng quen — được biết đến qua công tác xa, được nhắc tên trong giới quốc tế, có dấu đi nhiều mà phẩm vẫn sạch. Khoa khí từ vùng ngoài lan vào vai trò thành thanh danh xuyên ranh — chủ thể đứng vai người làm có ngôn ngữ rộng, vốn xã hội dày qua sự công nhận đến từ những nơi không quen, danh nghề có ánh đa bối cảnh.

**Cách lệch hướng**: khoa khí từ Di trưng nghề hóa danh người-từ-xa — bản nhân lấy nhãn "đã đi nhiều", "có gốc nước ngoài" làm thẻ vào vai diễn ở sân nhà. Phòng vệ kiểu mượn không khí xa làm vỏ phẩm, neo tự ngã vào hình ảnh người về từ thế giới rộng; sân khấu xã hội bóng láng qua nhãn dịch chuyển, phẩm thật của nghề chìm sau lớp hộ chiếu.

**Tự xét**: khoa khí từ Thiên Di rọi sân khấu — chủ thể đang sáng phẩm rộng thật, hay đang dán nhãn "từ xa về" để giành chỗ trên sân? Người ở đây đang thấy bản nhân làm nghề, hay đang thấy người vừa đi đâu đó về?$p$),

($p$Quan Lộc$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dịch chuyển nén vào vai trò công cộng. Trọng lượng đi xa, áp lực môi trường lạ, sức kéo của vùng ngoài đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với việc dịch chuyển đọng lại.

**Cách đắc khí**: Di-Quan tương khí có sức kéo về tâm, bản nhân kiên trì với một con đường nghề kéo dài qua nhiều bối cảnh — không buông vai diễn dù phải đi nhiều, gánh được gồng vận hành xuyên môi trường. Kỵ khí từ Thiên Di rót vào nghề thành chiều sâu nghiệp dịch chuyển — chủ thể đứng vai người ở lại lâu với việc đi, dụng từng lần xa làm chất bồi cốt cách nghiệp vụ.

**Cách lệch hướng**: kỵ khí từ Di đeo nghề hóa lo bất ổn vùng ngoài — bản nhân ám ảnh thế giới ngoài bất trắc, sợ nghề bị môi trường lạ làm hỏng, kiểm tra mãi xem mỗi lần đi có đáng không. Phòng vệ kiểu mang vai diễn đi đâu cũng giữ khư khư, chấn thương về sự lưu lạc nén qua nghiệp vụ; sân khấu xã hội hóa sàn căng giữa "phải đi" và "muốn về", vai diễn mất nhịp giữa các bối cảnh.

**Tự xét**: kỵ khí từ Thiên Di vào sân khấu — chủ thể đang đào sâu nghiệp xuyên bối cảnh, hay đang trói cốt cách vào nỗi lo dịch chuyển? Vai diễn này còn của mình khi không phải lúc nào cũng được ở yên một chỗ?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Tật Ách × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vô thức và cơ thể thấm vào vai trò công cộng. Dòng tiềm thức, năng lượng thân, vùng tổn thương sâu chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi chính phần khuất của chủ thể.

**Cách đắc khí**: Tật-Quan tương khí, bản nhân hành nghề từ chỗ vô thức được nhìn thấy — bóng tối tâm lý, trải nghiệm trầy xước, hiểu biết qua thân xác trở thành chất liệu nghề. Lộc khí từ vùng dưới rót vào vai trò thành chiều sâu nghiệp vụ — chủ thể đứng vai người làm có gu vì đã sống qua khúc tối, vốn xã hội bồi đắp qua sự thật mà cơ thể đã biết, vai trò mang phẩm của người đã đi qua chứ không lý thuyết.

**Cách lệch hướng**: lộc khí từ Tật dồn vào nghề hóa lấy tổn thương làm chất liệu — bản nhân khai thác câu chuyện đau riêng làm vốn nghề mà chưa thật chữa lành. Phòng vệ kiểu kể chuyện thân làm thẻ vào vai diễn, neo cốt cách vào diện mạo người-đã-trầy; sân khấu xã hội chảy qua đau cũ mãi, nghề thành nơi vết thương được biểu diễn thay vì được nghe.

**Tự xét**: dòng từ Tật Ách vào sân khấu — chủ thể đang dụng chiều sâu khuất làm nghề thật, hay đang lấy nỗi đau ra trưng để giành vai? Cơ thể bản nhân có thực đang nói qua nghề, hay đang bị nghề khai thác?$p$),

($p$Quan Lộc$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vô thức đặt khung lên vai trò công cộng. Lực phòng vệ, áp lực cơ chế tự động, sức nắm của khuôn mẫu sâu chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của tâm trí ngầm.

**Cách đắc khí**: Tật-Quan tương khí, bản nhân dụng phần đã nén lại làm trục dựng vai diễn — kỷ luật nghiệp vụ có gốc từ kinh nghiệm khó, khả năng giữ vai qua áp lực vì đã đi qua áp lực gốc. Quyền khí từ vùng dưới rót vào nghề thành lực kiên trì có chiều — chủ thể đứng vai người làm vững vì đã quen với khúc tối, định hình chức vụ qua sức nén tự thân đã chuyển thành cấu trúc.

**Cách lệch hướng**: quyền khí từ Tật siết nghề hóa nghiện việc làm để khỏi đối diện — bản nhân vùi mình vào sự nghiệp như cách trốn vô thức, neo cái tôi vào vai để khỏi nghe cơ thể nói. Phòng vệ kiểu kỷ luật nghề là vỏ bọc cho né tránh, vòng lặp kiểm tra-không-yên qua công việc; sự nghiệp thành sân để dồn nén, cơ thể ấm ức, vai diễn cứng vì khung phòng vệ siết chứ không vì lực thật.

**Tự xét**: quyền khí từ Tật Ách vào sân khấu — chủ thể đang dụng chiều sâu khuất để dựng cốt nghề, hay đang lấy vai diễn làm chỗ trốn cái mình chưa muốn nhìn? Cấu trúc nghiệp vụ này có thật là chỗ đứng, hay đã thành lá chắn cho phần đang đau?$p$),

($p$Quan Lộc$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vô thức tỏa lên vai trò công cộng. Thanh danh từ chiều sâu khuất, từ cơ thể, từ trải nghiệm tổn thương đã chuyển hóa hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của người đã đi qua đêm.

**Cách đắc khí**: Tật-Quan tương khí, bản nhân có danh nghề đến qua sự thật khó nói — được biết đến vì dám chạm vùng tối, vì có ngôn ngữ cho cái cơ thể đã hiểu mà tâm trí chưa gọi tên. Khoa khí từ vùng dưới lan vào vai diễn thành thanh danh có gốc thật — chủ thể đứng vai người làm có chiều sâu qua đời sống thực, vốn xã hội dày qua sự công nhận thầm lặng dành cho người không né khúc khuất, danh nghề có ánh trầm mà bền.

**Cách lệch hướng**: khoa khí từ Tật trưng nghề hóa khai thác vết thương làm hình ảnh — bản nhân đem chuyện đau cá nhân lên thành thương hiệu, neo tự ngã vào vai người-đã-chữa. Phòng vệ kiểu kể vết thương để giành ánh nhìn, đồng nhất tự ngã với câu chuyện vượt khó; sân khấu xã hội sáng nhờ trưng vùng tối mà chưa thật xong, danh nghề trở thành áo khoác cho phần chưa nguôi.

**Tự xét**: khoa khí từ Tật Ách rọi sân khấu — chủ thể đang sáng phẩm thật từ chiều sâu, hay đang trưng nỗi đau để có vai? Vùng khuất bên trong còn được nguyên là của mình, hay đã thành tài liệu cho hình ảnh nghề?$p$),

($p$Quan Lộc$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vô thức nén vào vai trò công cộng. Trọng lượng tổn thương sâu, áp lực cơ chế phòng vệ, sức kéo của tâm trí ngầm đè vào sân khấu xã hội — sự nghiệp thành nơi vô thức trồi lên qua chức vụ.

**Cách đắc khí**: Tật-Quan tương khí có sức kéo về tâm, bản nhân kiên trì gánh vai diễn qua đau thân, qua khủng hoảng cá nhân, không bỏ rơi nghiệp vụ khi cơ thể trầy. Kỵ khí từ vùng dưới rót vào nghề thành chiều sâu chịu đựng — chủ thể đứng vai người ở lại với công việc qua khúc khó nội tại, dụng nỗi đau làm chất bồi sự bền nghề; bài học buông sâu nằm chính trong cách hành nghiệp.

**Cách lệch hướng**: kỵ khí từ Tật đeo nghề hóa nghiện việc bám vai để khỏi nghe thân — bản nhân vùi vào sự nghiệp đến mức cơ thể kiệt, kiểm tra mãi xem việc đã đủ chưa để khỏi đối diện vô thức. Phòng vệ kiểu lấy vai diễn làm thuốc gây tê, chấn thương về xứng đáng nén qua chức vụ; sân khấu xã hội hóa sàn dồn nén, vai mất vì thân tan, không phải vì chọn buông.

**Tự xét**: kỵ khí từ Tật Ách vào sân khấu — chủ thể đang đào sâu nghề từ chỗ thật của mình, hay đang lấy vai diễn để khỏi nghe phần đang gọi bên trong? Khi cơ thể đòi nghỉ, cái ai vẫn bám sân khấu là ai?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Tài Bạch × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dòng tài thấm vào vai trò công cộng. Dòng tiền, kênh thu, vốn lưu chuyển chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi chính nguồn tài đang chảy.

**Cách đắc khí**: Tài-Quan tương khí, bản nhân có vai diễn được chính dòng tiền dìu — nguồn thu nuôi lộ trình nghề, vốn lưu chuyển làm bệ phóng chức vụ. Lộc khí từ vùng tài rót vào sân khấu thành nhịp nghiệp vụ thuận — chủ thể đứng vai người làm có gốc tài chính nhẹ tay, không phải gồng vì cơm áo, vốn xã hội bồi đắp dài qua khả năng dấn vai khi đã có dòng đỡ; sự nghiệp tới mượt vì tài đến trước.

**Cách lệch hướng**: lộc khí từ Tài dồn vào nghề hóa chọn vai theo dòng tiền — bản nhân chỉ bật vai khi có thu, dòng tài làm phương cho mọi quyết định nghề. Phòng vệ kiểu chiều theo nơi nào trả tốt nhất, neo cốt cách vào kênh sinh lời; sân khấu xã hội chảy theo lộc, vai diễn mất phương khi tài tạm ngưng, sự nghiệp không có cốt riêng ngoài việc theo tiền.

**Tự xét**: dòng từ Tài Bạch vào sân khấu — chủ thể đang dụng nguồn tài làm bệ vai, hay đang để dòng tiền chọn vai cho mình? Sự nghiệp này còn đứng được khi tài tạm chậm?$p$),

($p$Quan Lộc$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dòng tài đặt khung lên vai trò công cộng. Lực vốn, sức nắm tiền, áp lực thu chi chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của vùng tài.

**Cách đắc khí**: Tài-Quan tương khí, bản nhân dụng vốn làm trục dựng vai trò — sự nghiệp đặt trên cấu trúc tài chính rõ, có khả năng định hình chức vụ qua đầu tư có lực, qua việc nắm dòng tiền. Quyền khí từ Tài rót vào sân khấu thành lực điều phối có vốn — chủ thể đứng vai người chủ trương trong nghiệp vụ vì có tài đỡ, dụng vốn làm khung đặt vai, có khả năng định kết quả qua sức nắm vật chất.

**Cách lệch hướng**: quyền khí từ Tài siết nghề hóa cứng theo lý lẽ tiền — bản nhân biến mọi quyết định nghiệp vụ thành phép tính chi phí - lợi nhuận, không cho không gian cho phẩm hay nghĩa. Phòng vệ kiểu chỉ huy bằng ngân sách, neo cái tôi vào sức mua trong vai; vòng lặp kiểm tra-không-yên qua hiệu quả tài chính, sân khấu xã hội hóa sàn đo bằng số, phẩm nghề teo lại.

**Tự xét**: quyền khí từ Tài Bạch vào sân khấu — chủ thể đang dụng vốn làm khung dựng vai, hay đang để tiền siết quyết định nghề? Cấu trúc này còn cho phẩm thở, hay đã thành sàn kế toán?$p$),

($p$Quan Lộc$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dòng tài tỏa lên vai trò công cộng. Thanh danh từ tiền, từ cách kiếm có gu, từ dòng thu sạch hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của người vận tài có thẩm mỹ.

**Cách đắc khí**: Tài-Quan tương khí, bản nhân có danh nghề gắn với cách làm ra tiền có phẩm — kiếm sạch, tiêu có gu, dòng tài làm gương cho cốt nghiệp. Khoa khí từ Tài lan vào vai trò thành thanh danh tài-nghề tương khí — chủ thể đứng vai người được biết đến vì sự nghiệp song hành với tài có gốc, vốn xã hội dày qua sự công nhận hai chiều giữa cách làm và cách dụng tiền, danh nghề có ánh tinh tế của vùng tài.

**Cách lệch hướng**: khoa khí từ Tài trưng nghề hóa khoe kênh thu — bản nhân lấy con số doanh thu, lấy dấu hiệu vật chất làm thẻ vào vai diễn; danh nghề được dán nhãn bằng giá. Phòng vệ kiểu khoe thành tích tài chính trên sân khấu, neo tự ngã vào hình ảnh người làm ra tiền nhanh; phẩm thật của nghề chìm sau bảng số, vai diễn lệch sang trình diễn dòng tài.

**Tự xét**: khoa khí từ Tài Bạch rọi sân khấu — chủ thể đang sáng phẩm nghề có gốc tài lành, hay đang trưng số tiền để thay phẩm? Người ngoài đang nhìn thấy bản nhân làm gì, hay đang nhìn thấy bản nhân kiếm bao nhiêu?$p$),

($p$Quan Lộc$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dòng tài nén vào vai trò công cộng. Trọng lượng tiền, áp lực thu chi, sức kéo của niềm tin sâu về vật chất đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với tiền đọng lại.

**Cách đắc khí**: Tài-Quan tương khí có sức kéo về tâm, bản nhân kiên trì với một con đường nghề có gốc tài rõ — không nhảy việc theo gió, gánh được vai diễn qua khúc tài chính khó. Kỵ khí từ vùng tài rót vào nghề thành chiều sâu nghĩa vụ kinh tế — chủ thể đứng vai người ở lại với sự nghiệp vì hiểu trọng lượng cơm áo, dụng vai làm gốc giữ dòng tiền dài, bền qua bài học buông trong cấu trúc tài-nghề.

**Cách lệch hướng**: kỵ khí từ Tài đeo nghề hóa lo nghèo nén qua chức vụ — bản nhân ám ảnh sự an toàn tài chính qua sự nghiệp, không buông được vai dù đã mệt vì sợ mất nguồn. Phòng vệ kiểu bám việc vì bám tiền, chấn thương về xứng đáng vật chất phóng chiếu lên vai diễn; sân khấu xã hội hóa sàn lo cơm áo triền miên, vai diễn mất nhịp giữa "muốn làm" và "phải làm để sống".

**Tự xét**: kỵ khí từ Tài Bạch vào sân khấu — chủ thể đang gánh chiều sâu trách nhiệm kinh tế, hay đang trói cốt cách vào nỗi sợ mất nguồn? Vai diễn này có thể buông được nếu tiền không phải là vấn đề?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Tử Tức × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kế thừa và sinh lực thấm vào vai trò công cộng. Dòng con cái, học trò, sản phẩm sinh ra từ mình chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi sức sáng tạo và phần "đã sinh ra" của chủ thể.

**Cách đắc khí**: Tử-Quan tương khí, bản nhân có vai diễn được nuôi bằng chính sản phẩm và đệ tử mình tạo ra — sản phẩm làm danh nghề, học trò làm tiếng nghiệp vụ, dự án sinh thành thẩm quyền. Lộc khí từ vùng kế thừa rót vào sân khấu thành dòng nghề tự nở — chủ thể đứng vai người làm có dấu sinh sôi, vốn xã hội bồi đắp dài qua từng đứa con tinh thần, vai diễn tới qua phẩm của người đã sinh ra.

**Cách lệch hướng**: lộc khí từ Tử dồn vào nghề hóa lấy sản phẩm thay cho cốt — bản nhân khoe đứa con đẻ ra để có vai, neo cốt cách vào danh sản phẩm; phòng vệ kiểu cha mẹ tinh thần khoe con trên sân khấu. Vai diễn xã hội chảy qua thứ đã sinh mà bản nhân quên mất phẩm gốc làm sao có nó; khi sản phẩm cũ phai, vai diễn cũng hụt theo.

**Tự xét**: dòng từ Tử Tức vào sân khấu — chủ thể đang dụng sức sinh sôi làm vai trò, hay đang để sản phẩm đẻ ra thay cho người làm? Cốt nghề bản nhân còn nguyên khi không có đứa con tinh thần nào nhắc tên?$p$),

($p$Quan Lộc$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kế thừa đặt khung lên vai trò công cộng. Lực sáng tạo, sức nắm dự án, áp lực nuôi đệ tử chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của vùng sinh sôi.

**Cách đắc khí**: Tử-Quan tương khí, bản nhân dụng dự án và học trò làm trục dựng vai trò — sự nghiệp đặt trên hệ thống sản phẩm có cấu trúc, có khả năng định hình chức vụ qua việc dẫn dắt đội kế tiếp. Quyền khí từ Tử rót vào sân khấu thành lực điều phối có nguồn sinh — chủ thể đứng vai người chủ trương qua việc tạo ra cái mới, dụng đứa con tinh thần làm khung đặt vai diễn, vai trò có lực vì có nền sinh sôi đỡ.

**Cách lệch hướng**: quyền khí từ Tử siết nghề hóa kiểm soát đệ tử và sản phẩm — bản nhân không cho học trò lớn khác mình, không cho dự án rời tay; phòng vệ kiểu cha mẹ tinh thần độc đoán trên sân khấu. Neo cái tôi vào quyền sở hữu cái mình đẻ ra, vòng lặp kiểm tra-không-yên qua từng nét đứa con; vai trò xã hội đáng lẽ là chỗ truyền dạy lại thành sàn cát cứ.

**Tự xét**: quyền khí từ Tử Tức vào sân khấu — chủ thể đang dụng sức sinh để dựng vai, hay đang siết đứa con tinh thần để cốt cách thấy yên? Vai trò này còn cho người được nuôi lớn vượt mình, hay đã thành ngục cho cả hai?$p$),

($p$Quan Lộc$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kế thừa tỏa lên vai trò công cộng. Thanh danh từ sản phẩm, từ học trò có tiếng, từ đứa con tinh thần được công nhận hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của người đã sinh ra cái có ánh.

**Cách đắc khí**: Tử-Quan tương khí, bản nhân có danh nghề đến qua dấu của đứa con đẻ ra — học trò làm tiếng cho thầy, sản phẩm làm tên cho người, dự án có ánh thì vai diễn có danh. Khoa khí từ Tử lan vào sân khấu thành thanh danh có gốc sinh — chủ thể đứng vai người được biết đến vì cái mình tạo ra có phẩm, vốn xã hội dày qua sự công nhận dành cho người sinh ra cái đáng nhớ, danh nghề có ánh truyền nối.

**Cách lệch hướng**: khoa khí từ Tử trưng nghề hóa khoe đứa con — bản nhân lấy danh học trò, lấy tiếng sản phẩm làm thẻ ra vào vai mình; danh nghề là ánh hắt từ thứ đã sinh ra. Phòng vệ kiểu cha mẹ tinh thần dùng con để có chỗ đứng, neo tự ngã vào hình ảnh người sản sinh có tiếng; sân khấu xã hội bóng nhờ trưng đứa con, phẩm gốc của bản nhân chìm sau ánh đệ tử.

**Tự xét**: khoa khí từ Tử Tức rọi sân khấu — chủ thể đang sáng phẩm gốc làm nên đứa con, hay đang phản chiếu danh từ thứ mình sinh ra? Người ngoài đang thấy bản nhân, hay đang thấy đứa con tinh thần đứng trước mặt?$p$),

($p$Quan Lộc$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kế thừa nén vào vai trò công cộng. Trọng lượng con cái, áp lực học trò, sức kéo của đứa con tinh thần đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với việc nuôi dưỡng đọng lại.

**Cách đắc khí**: Tử-Quan tương khí có sức kéo về tâm, bản nhân kiên trì gánh trách nhiệm với đứa con đẻ ra qua nghề — không bỏ rơi học trò khi khó, không buông dự án giữa chừng, ở lại với vai cha mẹ tinh thần qua khúc khó. Kỵ khí từ Tử rót vào nghề thành chiều sâu nghiệp truyền — chủ thể đứng vai người dụng sự nghiệp giữ mạch sinh, vốn xã hội dày qua sự bền với việc nuôi cái mình đã sinh.

**Cách lệch hướng**: kỵ khí từ Tử đeo nghề hóa ám ảnh nuôi đứa con — bản nhân bám sản phẩm, bám học trò qua sự nghiệp, sợ chúng tan thì vai diễn cũng tan; kiểm tra mãi xem đứa con có còn cần mình không. Phòng vệ kiểu lấy việc nuôi làm cớ giữ vai, chấn thương về xứng đáng nén qua chức cha mẹ tinh thần; sân khấu xã hội hóa sàn lo đứa con tan, vai diễn mất khi sản phẩm phai.

**Tự xét**: kỵ khí từ Tử Tức vào sân khấu — chủ thể đang đào sâu nghĩa vụ truyền dạy, hay đang trói cốt cách vào đứa con tinh thần không buông được? Vai diễn này còn của mình khi đứa con đã đủ lớn để tự đi?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Phu Thê × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng thân mật và bạn đời thấm vào vai trò công cộng. Dòng vợ/chồng, bạn đời cam kết sâu, đối tác kinh doanh chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi tần số một-một bản nhân đang cộng hưởng.

**Cách đắc khí**: Phu-Quan tương khí, bản nhân có vai diễn được dìu bởi bạn đời — bạn đời mở cửa nghề, vợ/chồng làm hậu cần cho sự nghiệp, đối tác cam kết sâu thành người đồng sáng lập. Lộc khí từ vùng thân mật rót vào sân khấu thành dòng nghề có cộng hưởng — chủ thể đứng vai người làm có người đi cùng sâu, vốn xã hội bồi đắp dài qua sự cộng tác bền của tần số đối, sự nghiệp tới qua chiều cộng hưởng chứ không qua đua một mình.

**Cách lệch hướng**: lộc khí từ Phu dồn vào nghề hóa sự nghiệp lệ thuộc bạn đời — bản nhân chỉ bật vai khi có bạn đời đỡ, neo cốt cách vào sự cộng hưởng cụ thể với một người. Phòng vệ kiểu chỉ làm được khi có bạn đời ủng hộ, vai diễn chảy qua tình thân; khi quan hệ một-một tạm chùng, sân khấu xã hội cũng mất ánh, sự nghiệp không có cốt riêng ngoài cặp đôi.

**Tự xét**: dòng từ Phu Thê vào sân khấu — chủ thể đang dụng tần số cộng hưởng làm bệ vai, hay đang để bạn đời quyết định mình diễn vai gì? Sự nghiệp này còn của bản nhân khi đứng một mình?$p$),

($p$Quan Lộc$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng thân mật đặt khung lên vai trò công cộng. Lực bạn đời, sức nắm của bạn đời, áp lực kỳ vọng người yêu chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của vùng cộng hưởng một-một.

**Cách đắc khí**: Phu-Quan tương khí, bản nhân dụng đối tác cam kết sâu làm trục dựng vai trò — người đồng sáng lập cùng dựng cấu trúc, vợ/chồng cùng định hình lộ trình nghề. Quyền khí từ vùng thân mật rót vào sân khấu thành lực điều phối có cộng hưởng — chủ thể đứng vai người làm có một-một đỡ, dụng sức nắm chung làm khung đặt vai, có khả năng định kết quả qua sự song hành bền của tần số đối.

**Cách lệch hướng**: quyền khí từ Phu siết nghề hóa cuộc tranh quyền với bạn đời — bản nhân biến vai diễn thành sân tranh chấp với bạn đời, hoặc để bạn đời định khung nghiệp vụ quá tay. Phòng vệ kiểu mang quan hệ một-một vào nghề, neo cái tôi vào việc thắng bạn đời trên sân nghiệp; vòng lặp kiểm tra-không-yên qua tiêu chí của bạn đời, sân khấu xã hội hóa sàn đo bạn đời và mình.

**Tự xét**: quyền khí từ Phu Thê vào sân khấu — chủ thể đang dụng sức cộng hưởng để dựng vai, hay đang để mâu thuẫn một-một siết nghiệp vụ? Cấu trúc vai này còn của bản nhân, hay đã thành chiến trường với người gần nhất?$p$),

($p$Quan Lộc$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng thân mật tỏa lên vai trò công cộng. Thanh danh từ bạn đời, từ bạn đời có tiếng, từ tần số cộng hưởng được người ngoài thấy hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của cặp đôi có ánh.

**Cách đắc khí**: Phu-Quan tương khí, bản nhân có danh nghề đến qua sự đứng cạnh bạn đời đẹp — bạn đời làm sáng vai mình, đối tác cam kết bảo chứng cho nghiệp vụ, cặp đôi có ánh thì sự nghiệp có danh. Khoa khí từ Phu lan vào sân khấu thành thanh danh có cộng hưởng — chủ thể đứng vai người được biết đến qua chính tần số một-một mình giữ, vốn xã hội dày qua sự công nhận hai chiều giữa cặp đôi và nghề.

**Cách lệch hướng**: khoa khí từ Phu trưng nghề hóa khoe bạn đời — bản nhân lấy tên bạn đời, lấy hình ảnh cặp đôi làm thẻ vào vai diễn; danh nghề được dán nhãn bằng người mình đứng cạnh. Phòng vệ kiểu nhắc bạn đời để có vị trên sân, neo tự ngã vào hình ảnh người-có-bạn đời-có-tiếng; sân khấu xã hội bóng nhờ trưng cặp đôi, phẩm thật của vai chìm sau lớp đứng cạnh ai.

**Tự xét**: khoa khí từ Phu Thê rọi sân khấu — chủ thể đang sáng phẩm thật, hay đang phản chiếu danh từ người đứng cạnh? Người ngoài đang thấy bản nhân làm gì, hay đang thấy ai đang nắm tay bản nhân?$p$),

($p$Quan Lộc$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng thân mật nén vào vai trò công cộng. Trọng lượng bạn đời, áp lực bạn đời, sức kéo của tần số một-một đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với người yêu/vợ/chồng đọng lại.

**Cách đắc khí**: Phu-Quan tương khí có sức kéo về tâm, bản nhân kiên trì giữ mạch nghề qua khúc khó của quan hệ một-một — không bỏ rơi vai diễn khi tình cảm trục trặc, gánh được cộng hưởng đôi qua bão. Kỵ khí từ Phu rót vào nghề thành chiều sâu cam kết — chủ thể đứng vai người dụng sự nghiệp giữ rễ cộng hưởng, vốn xã hội dày qua sự bền của cặp đôi xuyên qua vai trò.

**Cách lệch hướng**: kỵ khí từ Phu đeo nghề hóa lo bạn đời rời — bản nhân ám ảnh sự ổn định một-một qua sự nghiệp, làm nghề để chứng minh với bạn đời, kiểm tra mãi xem bạn đời còn ngưỡng mộ vai mình không. Phòng vệ kiểu lấy chức danh để giữ tình, chấn thương về thân mật phóng chiếu lên vai diễn; sân khấu xã hội hóa sàn đối phó với người gần nhất, vai diễn mất phương khi quan hệ rớt nhịp.

**Tự xét**: kỵ khí từ Phu Thê vào sân khấu — chủ thể đang đào sâu cam kết qua nghiệp, hay đang lấy vai diễn làm vũ khí giữ tình một-một? Vai này còn của mình khi không cần ai đứng nhìn?$p$),

-- ─────────────────────────────────────────────────────────────────────────
-- Quan Lộc ← Huynh Đệ × 4 Hóa
-- ─────────────────────────────────────────────────────────────────────────

($p$Quan Lộc$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Phi Lộc nhập Quan Lộc ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng đồng đẳng gốc thấm vào vai trò công cộng. Dòng anh chị em, bạn cốt cán, đồng đẳng cùng tầng tình nghĩa chảy thuận về sân khấu xã hội — sự nghiệp được tưới bởi gốc cảm xúc nguyên thủy.

**Cách đắc khí**: Huynh-Quan tương khí, bản nhân có vai diễn được dìu bởi vòng tròn ngang hàng từ gốc — anh chị em hỗ trợ nghề, bạn cốt cán làm chỗ dựa cho vai khó, người đồng sáng lập ngang vai cùng đi đường dài. Lộc khí từ vùng đồng đẳng rót vào sân khấu thành nhịp nghiệp vụ có gốc tình — chủ thể đứng vai người làm có chỗ dựa cảm xúc nguyên thủy, vốn xã hội bồi đắp dài qua sự song hành của vòng trong, sự nghiệp tới mượt vì tâm có nền không bị lung lay.

**Cách lệch hướng**: lộc khí từ Huynh dồn vào nghề hóa cả nể trong vai — bản nhân không tách "tình" khỏi "việc", lẫn lộn anh chị em với đồng nghiệp, neo cốt cách vào vòng tròn thân; phòng vệ kiểu giữ tình mà mất nguyên tắc nghề. Vai diễn xã hội chảy theo sự thoải mái nội tại của vòng trong, ranh giới mờ giữa đồng đẳng gốc và đồng nghiệp, sự nghiệp lệch khi tình lấn việc.

**Tự xét**: dòng từ Huynh Đệ vào sân khấu — chủ thể đang dụng gốc tình làm chỗ dựa cho vai, hay đang để vòng trong làm mờ ranh giới nghề? Sự nghiệp này có vai diễn riêng tách khỏi tình thân, hay vẫn dính?$p$),

($p$Quan Lộc$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Quan Lộc ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng đồng đẳng đặt khung lên vai trò công cộng. Lực anh chị em, sức nắm của bạn cốt cán, áp lực cạnh tranh ngang hàng chi phối cách bản nhân dựng sự nghiệp — sân khấu xã hội mang dấu cấu trúc của vùng đồng đẳng gốc.

**Cách đắc khí**: Huynh-Quan tương khí, bản nhân dụng vòng tròn ngang hàng từ gốc làm trục dựng vai trò — người đồng sáng lập ngang vai cùng dựng cấu trúc, anh chị em làm đối thoại định hình chức vụ, bạn cốt cán làm trục đo cân. Quyền khí từ Huynh rót vào sân khấu thành lực điều phối có gốc tình — chủ thể đứng vai người làm có đồng đẳng đỡ, dụng vòng trong làm khung đặt vai, vai trò có lực vì có nền cảm xúc nguyên thủy không lung lay.

**Cách lệch hướng**: quyền khí từ Huynh siết nghề hóa cuộc tranh ngầm trong nhà — bản nhân biến vai diễn thành sàn đua với anh chị em, đo cốt nghề qua việc hơn-thua với đồng đẳng gốc. Phòng vệ kiểu mang cạnh tranh từ thuở nhỏ vào nghiệp vụ, neo cái tôi vào việc khác-anh-chị-em; vòng lặp kiểm tra-không-yên qua tiêu chí so sánh ngang hàng, sân khấu xã hội hóa sàn tranh giành bóng cũ.

**Tự xét**: quyền khí từ Huynh Đệ vào sân khấu — chủ thể đang dụng gốc đồng đẳng để dựng cốt nghề, hay đang lặp lại đua từ thuở nhỏ qua chức vụ? Vai diễn này còn của mình, hay đang là phiên bản nâng cấp của tranh chấp gốc?$p$),

($p$Quan Lộc$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Quan Lộc ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng đồng đẳng tỏa lên vai trò công cộng. Thanh danh từ anh chị em, từ bạn cốt cán có tiếng, từ vòng tròn ngang hàng có ánh hiển lộ trên sân khấu xã hội — vai diễn mang dấu phẩm của vùng đồng đẳng gốc.

**Cách đắc khí**: Huynh-Quan tương khí, bản nhân có danh nghề đến qua tiếng của vòng trong — anh chị em ruột làm sáng tên, bạn cốt cán bảo chứng cho cốt cách, người đồng sáng lập cùng có ánh thì vai diễn cũng có. Khoa khí từ Huynh lan vào sân khấu thành thanh danh có gốc tình — chủ thể đứng vai người được biết đến qua chính vòng đồng đẳng nguyên thủy, vốn xã hội dày qua sự công nhận thầm lặng dành cho người có gốc bạn-anh-em sạch.

**Cách lệch hướng**: khoa khí từ Huynh trưng nghề hóa khoe vòng trong — bản nhân lấy tên anh chị em, lấy tiếng bạn cốt cán làm thẻ vào vai mình; danh nghề được dán nhãn bằng người gốc của mình. Phòng vệ kiểu nhắc xuất thân để có vị, neo tự ngã vào hình ảnh người-có-vòng-trong-đẹp; sân khấu xã hội bóng nhờ vòng tròn nguyên thủy, phẩm gốc của vai chìm sau lớp gia đình-bạn cũ.

**Tự xét**: khoa khí từ Huynh Đệ rọi sân khấu — chủ thể đang sáng phẩm thật, hay đang phản chiếu danh từ vòng đồng đẳng gốc? Người ngoài đang thấy bản nhân làm gì, hay đang thấy bản nhân thuộc về ai?$p$),

($p$Quan Lộc$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Quan Lộc ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng đồng đẳng nén vào vai trò công cộng. Trọng lượng anh chị em, áp lực bạn cốt cán, sức kéo của vòng tròn ngang hàng đè vào sân khấu xã hội — sự nghiệp thành nơi câu chuyện chưa giải xong với gốc đồng đẳng đọng lại.

**Cách đắc khí**: Huynh-Quan tương khí có sức kéo về tâm, bản nhân kiên trì giữ trách nhiệm với anh chị em qua nghề — không bỏ rơi vòng trong khi đường nghiệp đi xa, gánh được vai gia đạo qua chức vụ. Kỵ khí từ Huynh rót vào nghề thành chiều sâu nghĩa vụ ngang hàng — chủ thể đứng vai người dụng sự nghiệp giữ mạch tình thân nguyên thủy, vốn xã hội dày qua sự bền với gốc đồng đẳng xuyên qua vai diễn.

**Cách lệch hướng**: kỵ khí từ Huynh đeo nghề hóa lo so bì với anh chị em — bản nhân kiểm tra mãi xem mình đã hơn anh chị chưa, đã đủ với bạn cốt cán chưa; chấn thương về thứ hạng nguyên thủy nén qua chức vụ. Phòng vệ kiểu lấy vai diễn làm câu trả lời cho cuộc đua thuở nhỏ, neo cốt cách vào vị trí trong nhà; sân khấu xã hội hóa sàn so bì cũ, vai diễn mất phương khi vòng trong nhắc một câu nặng.

**Tự xét**: kỵ khí từ Huynh Đệ vào sân khấu — chủ thể đang gánh chiều sâu nghĩa tình ngang hàng, hay đang trói cốt cách vào cuộc đua từ thuở nhỏ? Vai diễn này có còn của mình khi anh chị em không phải khán giả?$p$)

on conflict (target_palace, source_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
