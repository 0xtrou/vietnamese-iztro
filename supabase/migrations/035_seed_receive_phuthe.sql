-- Seed: tuvi_phi_hoa_receive — target = Phu Thê
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 source palaces.
-- Frame: phản chiếu, không phải bói. Phu Thê = vùng thân mật, cộng hưởng 1:1 — vợ chồng,
--   người yêu, đối tác cam kết sâu, tần số "the other" hấp dẫn, cách yêu/được yêu.
--   Phi Hóa X nhập Phu Thê ← source Y = dòng năng lượng kiểu X từ vùng đời sống Y đáp xuống
--   vùng thân mật, tô màu quan hệ một-một sâu nhất, định lại cách cộng hưởng với "the other".
--   Phu Thê tự hóa = vòng nội tại — vùng thân mật tự tô màu chính nó, dòng phát ra rồi
--   quay lại trong cùng vùng cộng hưởng.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Phu Thê ← Mệnh
-- =====================================================================

-- 1.1 Phi Lộc nhập Phu Thê ← Mệnh
($p$Phu Thê$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí từ bản thể đáp xuống vùng thân mật. Dòng chảy của cốt cách rót thẳng vào quan hệ một-một — bản nhân tỏa khí thuận về phía bạn đời, vùng cộng hưởng được tô bằng chính chất riêng của tự ngã, tới mà không gọi, đến mà không cầu.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Mệnh thành chiều ấm tự nhiên — chủ thể yêu bằng chính cốt cách, không phải đóng vai để được yêu lại. Bạn đời cảm được khí gốc sạch, tin cậy thầm lặng vào sự có mặt; cộng hưởng 1:1 nhẹ tay, vai diễn người yêu thuận với bản thể, dụng tình qua phẩm chứ không qua sức.

**Cách lệch hướng**: Lộc khí từ bản thể chảy quá thuận vào vùng thân mật, hóa thành cho đi đến cạn — phòng vệ kiểu người yêu dễ chịu, neo cốt cách vào việc làm bạn đời thoải mái. Bản thể tan vào vai bạn đời, cho mãi không thâu, đồng nhất tự ngã với sự êm trong quan hệ; cộng hưởng đầy một chiều, dòng phước về vùng thân mật rồi lặng lẽ trôi ra ngoài chính chủ thể.

**Tự xét**: lộc khí từ bản thể thấm vùng thân mật — chủ thể đang yêu bằng cốt cách thật, hay đang đổi khí gốc lấy sự êm cộng hưởng? Cái phần cho đi này còn nguyên bản thể, hay đã hóa khuôn của tình?$p$),

-- 1.2 Phi Quyền nhập Phu Thê ← Mệnh
($p$Phu Thê$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí từ bản thể đáp xuống vùng thân mật. Sức nắm của cốt cách nén thẳng vào quan hệ một-một — bản nhân ngầm muốn định hình tương quan với bạn đời, đặt khung cho cộng hưởng theo nhịp tự ngã, dụng quyền lên chiều thân mật.

**Cách đắc khí**: Vùng Phu Thê nhận lực từ Mệnh thành cấu trúc rõ — chủ thể đứng ngang với bạn đời, không khúm núm cũng không nuốt người kia, có khả năng đặt ranh giới mà tình vẫn dày. Cộng hưởng 1:1 có cốt vì cốt cách tự dẫn, vai bạn đời có lực điều phối, dụng quyền thành cách dựng nền chung qua đối thoại có phẩm.

**Cách lệch hướng**: Quyền khí từ bản thể siết quá tay vào vùng thân mật, hóa thành kiểm soát người yêu — phòng vệ kiểu chủ động cứng, neo cái tôi vào việc bạn đời phải theo nhịp mình. Bản thể không tin người kia tự đứng được, vòng lặp định hình-không-yên; chấn thương về tự chủ nén lại trong việc đòi nắm cộng hưởng, vùng đáng lẽ là cộng hưởng hóa sàn diễn của ý mình.

**Tự xét**: quyền khí từ bản thể nắm vùng thân mật — chủ thể đang dựng nền chung cho cộng hưởng, hay đang siết để khỏi chia quyền? Người kia còn được thở theo nhịp họ, hay đã thành phiên bản mình muốn?$p$),

-- 1.3 Phi Khoa nhập Phu Thê ← Mệnh
($p$Phu Thê$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí từ bản thể đáp xuống vùng thân mật. Sự hiển lộ của cốt cách tỏa lên quan hệ một-một — bản nhân ngầm muốn cộng hưởng có thanh, vai bạn đời mang phẩm, vùng thân mật thành phần biểu hiện chất riêng của tự ngã ra ngoài.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Mệnh thành chiều tinh tế — chủ thể yêu có gu, ngôn ngữ thân mật sạch không sáo, bạn đời cảm được phẩm trong từng cử chỉ. Cộng hưởng 1:1 có ánh nhẹ, vai người yêu đẹp lặng lẽ, danh đôi đến qua chính tần số mình mang — tin cậy thầm lặng vào sự có gu của cốt cách trong vùng tình.

**Cách lệch hướng**: Khoa khí từ bản thể tô quá kỹ vào vùng thân mật, hóa thành sống vì hình ảnh đôi đẹp — phòng vệ kiểu bạn đời có gu được nhìn, neo tự ngã vào việc cặp đôi mình lộ ra phải tinh tế. Bản thể đo cốt cách qua việc người ngoài cảm tình mình thế nào, đồng nhất tự ngã với chân dung cặp đôi; cộng hưởng thật chìm dưới lớp ngôn từ đẹp.

**Tự xét**: khoa khí từ bản thể tỏa vùng thân mật — chủ thể đang yêu có phẩm thật, hay đang dựng cặp đôi cho người ngoài cảm? Cốt cách bản mệnh có còn nguyên khi không ai nhìn vào quan hệ này?$p$),

-- 1.4 Phi Kỵ nhập Phu Thê ← Mệnh
($p$Phu Thê$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ bản thể đáp xuống vùng thân mật. Trọng lượng cảm xúc của cốt cách neo thẳng vào quan hệ một-một — bản nhân không buông được câu hỏi về cộng hưởng, đem nguyên khối tự ngã đặt vào bạn đời, vùng thân mật thành nơi nặng nhất trong cấu trúc.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Mệnh thành chiều sâu không bỏ rơi — chủ thể ở lại với người yêu qua khúc khó, không lướt, không trốn; có khả năng làm việc bền với chính mình trong cộng hưởng. Vai bạn đời kiên trì có gốc, dụng tình qua việc dám đối diện cả phần khó của tự ngã trong tương quan — bài học buông sâu nằm ngay trong cách yêu.

**Cách lệch hướng**: Kỵ khí từ bản thể đè quá nặng lên vùng thân mật, hóa thành đem nguyên cái tôi đặt lên bạn đời — phòng vệ kiểu phải-có-người-này-mới-yên, neo cốt cách vào đối tượng cộng hưởng. Tự ngã đồng nhất với người yêu, đối tượng tan thì cái tôi cũng tan; vòng lặp kiểm tra-không-yên trong tình, chấn thương nguyên thủy nén kín dưới lớp gắn bó.

**Tự xét**: kỵ khí từ bản thể đeo vùng thân mật — chủ thể đang đào sâu cộng hưởng, hay đang để bạn đời gánh trọng lượng tự ngã? Cái ai bên trong vẫn quan sát còn thấy mình ngoài vai người yêu?$p$),

-- =====================================================================
-- 2. Phu Thê ← Phụ Mẫu
-- =====================================================================

-- 2.1 Phi Lộc nhập Phu Thê ← Phụ Mẫu
($p$Phu Thê$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng quyền uy đáp xuống vùng thân mật. Dòng chảy từ cha mẹ, người dạy, dòng nghiệp truyền rót vào quan hệ một-một — bạn đời được nuôi qua phước nền của người trên, vùng cộng hưởng thâu khí ấm từ trục cha-mẹ-thầy.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Phụ Mẫu thành chiều thuận — bạn đời được gia đình hai bên đón nhận, người dạy và người trên thuận với cộng hưởng này; chủ thể yêu trong khí ấm có phép tắc, không phải đối kháng để giữ tình. Vai bạn đời có nền dòng họ, vốn quan hệ trục trên bồi đắp dài cho cặp đôi, dụng tình thành chuyện được trao truyền.

**Cách lệch hướng**: Lộc khí từ trên thấm quá đầy vào vùng thân mật, hóa thành cộng hưởng vay khuôn cha mẹ — phòng vệ kiểu chọn người để vừa lòng người trên, neo bạn đời vào kỳ vọng dòng họ. Tự ngã đồng nhất với hình mẫu bạn đời mà cha mẹ tán thành, đo tình qua nụ cười người dạy bảo; cộng hưởng thật chìm dưới lớp con ngoan, tình hóa khuôn khó tự bay.

**Tự xét**: lộc khí từ người trên thấm vào vùng thân mật — chủ thể đang yêu trong dòng phước truyền, hay đang chọn người vì khí ấm cha mẹ? Cộng hưởng này còn của hai mình, hay đã hóa kéo dài kỳ vọng dòng họ?$p$),

-- 2.2 Phi Quyền nhập Phu Thê ← Phụ Mẫu
($p$Phu Thê$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng quyền uy đáp xuống vùng thân mật. Sức nắm của cha mẹ, người dạy, cơ quan thẩm quyền nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình từ trục trên, bạn đời được đặt khung bởi tiếng nói của người dạy bảo.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Phụ Mẫu thành cấu trúc rõ — chủ thể vào quan hệ có quy tắc thừa hưởng từ dòng họ, biết cách đối thoại với bạn đời trong khung phép tắc đã có. Vai bạn đời có cốt vì gốc gia đình đã dựng nền, cộng hưởng 1:1 ổn định trong khuôn — dụng quyền truyền xuống thành cách tổ chức tình một cách trưởng thành.

**Cách lệch hướng**: Quyền khí từ trên đè quá tay vào vùng thân mật, hóa thành cha mẹ chen vào cộng hưởng — phòng vệ kiểu xin phép người trên trong từng quyết định đôi, neo bạn đời vào tiếng nói cấp trên. Tự ngã không tách được tình của mình khỏi kỳ vọng dòng họ, vòng lặp kiểm tra-không-yên với mọi bước đi đôi; chấn thương về tự chủ nén kín trong việc để cha mẹ định hình tình của mình.

**Tự xét**: quyền khí từ người trên định hình vùng thân mật — chủ thể đang dựng tình trên nền truyền thống, hay đang sống tiếp khuôn cha mẹ trong cộng hưởng? Khung này còn cho cả hai thở, hay đã thành mệnh lệnh không lời?$p$),

-- 2.3 Phi Khoa nhập Phu Thê ← Phụ Mẫu
($p$Phu Thê$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng quyền uy đáp xuống vùng thân mật. Sự hiển lộ của cha mẹ, người dạy, học vị tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ dòng nghiệp truyền, vùng cộng hưởng có ánh tinh tế đến qua kênh người trên công nhận.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Phụ Mẫu thành chiều thanh — bạn đời có học vị, có gốc gia đình rõ, cộng hưởng được người trên nhắc đến với phẩm. Vai bạn đời sạch trong mắt thầy và cha mẹ, cặp đôi có lớp ngôn ngữ tinh tế thừa hưởng — danh đôi tới qua sự bảo chứng của trục trên, tin cậy thầm lặng vào nền dòng nghiệp.

**Cách lệch hướng**: Khoa khí từ trên rọi quá kỹ vào vùng thân mật, hóa thành chọn bạn đời vì danh — phòng vệ kiểu bạn đời-được-cha-mẹ-khen, neo tự ngã vào lời công nhận của người trên về cặp đôi. Bản thể đo cộng hưởng qua tấm bằng của người kia, đồng nhất tình với hình mẫu được dòng họ duyệt; không có ánh nhìn từ trên, tình hụt một khoảng không lấp.

**Tự xét**: khoa khí từ người trên tô danh vùng thân mật — chủ thể đang yêu một con người, hay đang yêu cái danh người trên xác nhận? Tình này còn thật khi không ai khen cặp đôi?$p$),

-- 2.4 Phi Kỵ nhập Phu Thê ← Phụ Mẫu
($p$Phu Thê$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng quyền uy đáp xuống vùng thân mật. Trọng lượng cảm xúc của cha mẹ, người dạy, dòng nghiệp truyền neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ trục trên, bạn đời gánh phần ảnh cha mẹ đổ xuống tình mình.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Phụ Mẫu thành chiều sâu xuyên trục — chủ thể có khả năng làm việc bền với khuôn cha mẹ trong tình, không né câu hỏi tại sao mình chọn người này. Vai bạn đời ở lại lâu để cùng giải khuôn cũ, cộng hưởng 1:1 thành sàn để chữa dòng nghiệp truyền — bài học buông sâu nằm chính trong việc đối diện ảnh cha mẹ trong bạn đời.

**Cách lệch hướng**: Kỵ khí từ trên đè quá nặng vào vùng thân mật, hóa thành lặp khuôn cha mẹ trong cộng hưởng — phòng vệ kiểu chọn bạn đời giống cha hoặc mẹ để chữa, neo bạn đời vào vai diễn cha mẹ chưa hoàn thành. Tự ngã chiếu nguyên ảnh cũ lên người yêu, vòng lặp phục tùng-phản kháng tái hiện trong tình; chấn thương nguyên thủy nén kín dưới lớp gắn bó hôm nay, tình hóa nơi bám không buông.

**Tự xét**: kỵ khí từ người trên đeo vùng thân mật — chủ thể đang chữa dòng nghiệp qua tình, hay đang để bạn đời đóng vai cha mẹ chưa giải? Người trước mặt còn là chính họ, hay đã hóa ảnh cũ?$p$),

-- =====================================================================
-- 3. Phu Thê ← Phúc Đức
-- =====================================================================

-- 3.1 Phi Lộc nhập Phu Thê ← Phúc Đức
($p$Phu Thê$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng phước nền đáp xuống vùng thân mật. Dòng chảy từ cội nguồn tâm linh, an lạc nội tại, phước báu tổ tiên rót vào quan hệ một-một — vùng cộng hưởng được nuôi từ chiều sâu, bạn đời thấm khí ấm của phước nền chủ thể mang sẵn.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Phúc Đức thành chiều an có gốc — bạn đời cảm được sự yên trong chủ thể, cộng hưởng không phải gồng vì gốc tâm linh đã ổn. Vai bạn đời có chất lặng dày, dụng tình qua sự có mặt thật chứ không qua kích thích; phước báu tổ tiên thấm vào tình thành duyên có nền, tin cậy thầm lặng giữa hai người ở chiều không lời.

**Cách lệch hướng**: Lộc khí từ phước nền chảy quá sâu vào vùng thân mật, hóa thành cộng hưởng nhạt vì quá an — phòng vệ kiểu yêu kiểu thiền sư, neo bạn đời vào việc không cần nhiều. Tự ngã đồng nhất với hình ảnh tình bình lặng, tránh các va chạm cần có; cộng hưởng 1:1 thiếu chiều sống, dòng phước về tình rồi lan ra ngoài thành xa nhau trong êm đềm.

**Tự xét**: lộc khí từ phước nền nuôi vùng thân mật — chủ thể đang đem chiều sâu vào tình, hay đang dùng an lạc làm rào với cộng hưởng? Cái yên này còn cho cả hai cùng vào, hay đã thành chỗ trốn của một mình?$p$),

-- 3.2 Phi Quyền nhập Phu Thê ← Phúc Đức
($p$Phu Thê$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng phước nền đáp xuống vùng thân mật. Sức nắm từ cội nguồn, hệ niềm tin, kỷ luật nội tâm nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình từ chiều sâu, tình được dựng khung bởi đạo gốc của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Phúc Đức thành cấu trúc nội tâm chung — chủ thể đem khung tâm linh vào tình một cách có phẩm, bạn đời cùng chia trục giá trị sâu. Cặp đôi có cốt vì có nền đạo làm trục, cộng hưởng 1:1 không bị cuốn theo các xao động ngoài — dụng quyền tâm linh thành cách dựng tình bền qua nguyên tắc nội tại đã neo sẵn.

**Cách lệch hướng**: Quyền khí từ phước nền siết quá tay vào vùng thân mật, hóa thành áp đạo lên bạn đời — phòng vệ kiểu thầy trong tình, neo cái tôi vào việc bạn đời phải tu theo nhịp mình. Tự ngã đo cộng hưởng qua việc người kia có giác ngộ đúng cách không, vòng lặp kiểm tra-không-yên trong tình; chấn thương về xứng đáng nén dưới lớp đạo hạnh đặt lên cặp đôi.

**Tự xét**: quyền khí từ phước nền dựng vùng thân mật — chủ thể đang chia chiều sâu, hay đang đặt đạo làm thước đo người yêu? Cái khung tâm linh này còn cho cả hai thở, hay đã thành nghĩa vụ một bên?$p$),

-- 3.3 Phi Khoa nhập Phu Thê ← Phúc Đức
($p$Phu Thê$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng phước nền đáp xuống vùng thân mật. Sự hiển lộ từ cội nguồn tâm linh, gia tộc, đạo hạnh tỏa lên quan hệ một-một — bạn đời cảm được lớp tinh tế ngầm trong chủ thể, vùng cộng hưởng có ánh sâu đến từ chính tần số phước nền.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Phúc Đức thành chiều thanh có chiều — bạn đời nhận ra mình ở chủ thể qua những điều không lời, cặp đôi có ngôn ngữ chung về cái sâu mà không sáo. Vai bạn đời đứng cạnh người có gốc, cộng hưởng 1:1 mang phẩm trầm — danh đôi tới qua việc cùng nhau giữ một tần số yên, tin cậy thầm lặng vào sự cảm được nhau ở chiều dưới mặt nước.

**Cách lệch hướng**: Khoa khí từ phước nền tỏa quá nhẹ vào vùng thân mật, hóa thành cặp đôi sâu sắc trình diễn — phòng vệ kiểu tình triết lý, neo tự ngã vào hình ảnh đôi mình hiểu nhau hơn người khác. Bản thể đo cộng hưởng qua việc cặp đôi mình có vẻ huyền hơn, đồng nhất tình với chân dung trầm tinh; cộng hưởng thật chìm sau lớp ngôn từ về sự sâu của hai người.

**Tự xét**: khoa khí từ phước nền tô lên vùng thân mật — chủ thể đang cảm bạn đời thật ở chiều sâu, hay đang giữ vẻ hiểu nhau cho người ngoài thấy? Cộng hưởng này còn lặng được khi không ai gọi nó là sâu sắc?$p$),

-- 3.4 Phi Kỵ nhập Phu Thê ← Phúc Đức
($p$Phu Thê$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng phước nền đáp xuống vùng thân mật. Trọng lượng cảm xúc từ cội nguồn, gia tộc, câu hỏi đạo gốc neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ chiều sâu, bạn đời gánh phần buồn nguyên thủy chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Phúc Đức thành chiều sâu cùng vào — chủ thể không né câu hỏi cội nguồn trong tình, dám đem phần khó của linh hồn ra ngồi cùng bạn đời. Vai bạn đời có khả năng đi vào chỗ tối với nhau, cộng hưởng 1:1 thành chỗ chữa lành xuyên kiếp; bài học buông sâu nằm chính trong việc cùng nhau ở lại với phần linh hồn không có đáp án sẵn.

**Cách lệch hướng**: Kỵ khí từ phước nền đè quá lâu vào vùng thân mật, hóa thành đem buồn nguyên thủy đặt lên bạn đời — phòng vệ kiểu cô đơn có triết lý trong tình, neo cộng hưởng vào việc người kia phải hiểu nỗi mình mang nghiệp. Tự ngã đồng nhất nỗi sầu cội nguồn với cộng hưởng, bạn đời thành chỗ trút; chấn thương nguyên thủy nén kín trong tình, vòng lặp đào sâu không lên được mặt.

**Tự xét**: kỵ khí từ phước nền đeo vùng thân mật — chủ thể đang cùng bạn đời chữa nghiệp gốc, hay đang để bạn đời gánh nỗi buồn linh hồn của mình? Cộng hưởng này còn cho cả hai cùng đứng, hay đã thành nơi một mình thả neo?$p$),

-- =====================================================================
-- 4. Phu Thê ← Điền Trạch
-- =====================================================================

-- 4.1 Phi Lộc nhập Phu Thê ← Điền Trạch
($p$Phu Thê$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kiến tạo lãnh địa đáp xuống vùng thân mật. Dòng chảy từ nhà cửa, đất đai, tần số nơi ở rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh không gian, bạn đời thấm khí ấm của lãnh địa chủ thể giữ.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Điền Trạch thành chiều ổn vật chất — cặp đôi có nơi chốn rõ làm nền, bạn đời cảm được an khi cùng dựng tổ ấm. Vai bạn đời trong gia đạo có chất, dụng tình qua việc cùng giữ tần số nhà; lộc về cộng hưởng qua kênh dài, tin cậy thầm lặng giữa hai người được bồi đắp bằng những bữa cơm chung và bốn bức tường thuộc về nhau.

**Cách lệch hướng**: Lộc khí từ Điền Trạch chảy quá đầy vào vùng thân mật, hóa thành tình dựa vào nhà — phòng vệ kiểu yêu khi có chỗ ở chung, neo bạn đời vào tài sản và không gian. Tự ngã đo cộng hưởng qua mét vuông chung, đồng nhất tình với địa chỉ; cộng hưởng thật chìm sau lớp tổ ấm vật chất, dòng phước về tình rồi neo lại trong gạch chứ không vào lòng nhau.

**Tự xét**: lộc khí từ vùng lãnh địa nuôi vùng thân mật — chủ thể đang yêu trong nơi chốn, hay đang dùng nhà làm điều kiện cho tình? Cộng hưởng này còn nguyên khi rời khỏi bốn bức tường?$p$),

-- 4.2 Phi Quyền nhập Phu Thê ← Điền Trạch
($p$Phu Thê$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kiến tạo lãnh địa đáp xuống vùng thân mật. Sức nắm từ nhà cửa, kho tài sản, gia đạo bên trong nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình qua kênh không gian, tình được dựng khung bằng cấu trúc lãnh địa chung.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Điền Trạch thành cấu trúc gia đạo rõ — cặp đôi cùng dựng nhà, có quy tắc chung về kho tích, biết phân vai trong không gian sống. Vai bạn đời có cốt vì có nền vật chất chung làm trục, cộng hưởng 1:1 ổn định trong khung lãnh địa — dụng quyền không gian thành cách tổ chức tình một cách có nền dài hạn.

**Cách lệch hướng**: Quyền khí từ Điền Trạch siết quá tay vào vùng thân mật, hóa thành kiểm soát qua tài sản chung — phòng vệ kiểu chủ nhà trong tình, neo bạn đời vào quy tắc lãnh địa mình đặt. Tự ngã đo cộng hưởng qua việc người kia có theo nhịp gia đạo mình không, vòng lặp kiểm tra-không-yên về việc giữ nhà; chấn thương về an toàn nén trong nhu cầu nắm cả không gian lẫn tình.

**Tự xét**: quyền khí từ vùng lãnh địa định hình vùng thân mật — chủ thể đang dựng tổ ấm chung, hay đang dùng nhà làm cách chi phối tình? Khung lãnh địa này còn cho cả hai cùng làm chủ, hay đã thành sàn diễn của một bên?$p$),

-- 4.3 Phi Khoa nhập Phu Thê ← Điền Trạch
($p$Phu Thê$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kiến tạo lãnh địa đáp xuống vùng thân mật. Sự hiển lộ từ nhà cửa, không gian sống, gia đạo bên trong tỏa lên quan hệ một-một — cặp đôi được nhìn qua nơi chốn cùng dựng, vùng cộng hưởng có ánh đến từ tần số lãnh địa chung.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Điền Trạch thành chiều thanh có nơi chốn — cặp đôi có nhà với gu, gia đạo bên trong sạch, được người ngoài cảm là tổ ấm có phẩm. Vai bạn đời đứng cạnh người có lãnh địa đẹp lặng lẽ, cộng hưởng 1:1 mang ánh nhẹ — danh đôi tới qua chính tần số không gian hai người giữ chung, tin cậy thầm lặng vào việc cùng dựng cái đẹp ở.

**Cách lệch hướng**: Khoa khí từ Điền Trạch tô quá kỹ vào vùng thân mật, hóa thành tổ ấm trình diễn — phòng vệ kiểu cặp đôi có nhà đẹp được khen, neo tự ngã vào hình ảnh gia đạo mình lộ ra ngoài. Bản thể đo cộng hưởng qua việc khách vào có khen lãnh địa cặp đôi không, đồng nhất tình với chân dung tổ ấm; cộng hưởng thật chìm sau lớp trang trí và bữa cơm được chụp ảnh.

**Tự xét**: khoa khí từ vùng lãnh địa tô lên vùng thân mật — chủ thể đang cùng bạn đời sống trong nơi chốn, hay đang dựng sân khấu cặp đôi? Cộng hưởng này còn được lặng khi không ai vào nhìn nhà?$p$),

-- 4.4 Phi Kỵ nhập Phu Thê ← Điền Trạch
($p$Phu Thê$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kiến tạo lãnh địa đáp xuống vùng thân mật. Trọng lượng cảm xúc từ nhà cửa, đất đai, gia đạo bên trong neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ vùng nơi chốn, bạn đời gánh phần ám về không gian chủ thể chưa yên.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Điền Trạch thành chiều sâu cùng giữ — cặp đôi không né câu hỏi tổ ấm, ở lại với nhau qua các lần dời nhà, qua khúc khó về kho và đất. Vai bạn đời kiên trì cùng dựng tần số chung, cộng hưởng 1:1 thành nơi cùng học buông chuyện gốc rễ; bài học buông sâu nằm chính trong việc cùng nhau gọi tên cái thuộc về.

**Cách lệch hướng**: Kỵ khí từ Điền Trạch đè quá nặng vào vùng thân mật, hóa thành tình bị cõng bởi nỗi lo nhà — phòng vệ kiểu phải-có-nhà-mới-cưới, neo bạn đời vào điều kiện vật chất. Tự ngã đem nỗi không-có-nhà vào tình, vòng lặp lo gia đạo, bạn đời thành đối tượng trút áp lực về kho và đất; chấn thương về gốc rễ nén kín trong tình, đối tượng tan thì cái tôi cũng tan theo địa chỉ.

**Tự xét**: kỵ khí từ vùng lãnh địa đeo vùng thân mật — chủ thể đang cùng bạn đời dựng nơi chốn, hay đang để nỗi lo nhà nuốt cộng hưởng? Tình này còn nguyên khi không có gì cố định?$p$),

-- =====================================================================
-- 5. Phu Thê ← Quan Lộc
-- =====================================================================

-- 5.1 Phi Lộc nhập Phu Thê ← Quan Lộc
($p$Phu Thê$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vai trò công cộng đáp xuống vùng thân mật. Dòng chảy từ sự nghiệp, chức vụ, vai trò xã hội rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh sự nghiệp, bạn đời thấm khí thuận từ vai diễn xã hội của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Quan Lộc thành chiều thuận qua việc — cặp đôi có nền sự nghiệp chung làm trục, gặp nhau qua công việc hoặc cùng nhau đứng vai trên sân chung. Vai bạn đời thuận với chức năng chủ thể đang đảm trách, dụng tình thành đối tác có phẩm — lộc về cộng hưởng qua chính cái mình làm, tin cậy thầm lặng giữa hai người được bồi đắp qua những dự án dài.

**Cách lệch hướng**: Lộc khí từ Quan Lộc chảy quá đầy vào vùng thân mật, hóa thành tình lệ thuộc vào sự nghiệp — phòng vệ kiểu chỉ yêu khi có chức, neo bạn đời vào danh xưng mình mang. Tự ngã đo cộng hưởng qua việc người kia có thấy mình thành đạt không, đồng nhất tình với vai diễn công khai; cộng hưởng thật chìm sau lớp danh thiếp, dòng phước về tình rồi tan trong các sự kiện ngoài.

**Tự xét**: lộc khí từ vai trò nuôi vùng thân mật — chủ thể đang cùng bạn đời dựng đời, hay đang dùng sự nghiệp làm điều kiện cho tình? Cộng hưởng này còn nguyên khi mất chức?$p$),

-- 5.2 Phi Quyền nhập Phu Thê ← Quan Lộc
($p$Phu Thê$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vai trò công cộng đáp xuống vùng thân mật. Sức nắm từ sự nghiệp, chức vụ, sân khấu xã hội nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình qua kênh vai diễn, tình được dựng khung bằng phong cách điều phối nơi công sở.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Quan Lộc thành cấu trúc đôi rõ — cặp đôi có khả năng phân vai như cộng sự, dùng kỹ năng dẫn dắt từ công việc vào việc dựng đời chung. Vai bạn đời cùng đảm trách, cộng hưởng 1:1 có cốt vì cả hai biết tổ chức — dụng quyền sự nghiệp thành cách quản lý tình bền qua các giai đoạn chuyển vai cùng nhau.

**Cách lệch hướng**: Quyền khí từ Quan Lộc siết quá tay vào vùng thân mật, hóa thành đem sếp về nhà — phòng vệ kiểu điều phối bạn đời như nhân viên, neo cộng hưởng vào chỉ tiêu cảm xúc. Tự ngã đo tình qua việc người kia có hiệu suất theo nhịp mình không, vòng lặp kiểm tra-không-yên xuyên kênh; chấn thương về tự chủ nén dưới lớp lãnh đạo, cộng hưởng hóa cuộc họp có biên bản.

**Tự xét**: quyền khí từ vai trò định hình vùng thân mật — chủ thể đang dựng đời chung, hay đang đem phong cách công sở vào tình? Bạn đời còn được là người yêu, hay đã thành cấp dưới?$p$),

-- 5.3 Phi Khoa nhập Phu Thê ← Quan Lộc
($p$Phu Thê$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vai trò công cộng đáp xuống vùng thân mật. Sự hiển lộ từ sự nghiệp, thanh danh, vai trò xã hội tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ sân chung, vùng cộng hưởng có ánh đến từ tần số vai diễn xã hội của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Quan Lộc thành chiều thanh được công nhận — cặp đôi đẹp được người trong giới biết, bạn đời có vai sạch trong cùng sân với chủ thể, danh đôi tới qua chính việc cùng đứng vai có phẩm. Vai người yêu của người có thanh, dụng tình thành cộng hưởng được tin cậy thầm lặng — danh đôi tới qua phẩm hành động chung, không qua phô.

**Cách lệch hướng**: Khoa khí từ Quan Lộc tỏa quá kỹ vào vùng thân mật, hóa thành cặp đôi trình diễn ngoài xã hội — phòng vệ kiểu yêu để được nhìn là cặp đẹp, neo tự ngã vào hình ảnh đôi mình trên sân chung. Bản thể đo cộng hưởng qua việc đồng nghiệp có ngưỡng mộ cặp đôi không, đồng nhất tình với chân dung công khai; cộng hưởng thật chìm sau lớp danh thiếp đôi, tình hóa thương hiệu chung.

**Tự xét**: khoa khí từ vai trò tô lên vùng thân mật — chủ thể đang yêu một con người, hay đang yêu cặp đôi mình lộ ra trên sân chung? Cộng hưởng này còn được khi không ai biết hai người là một đôi?$p$),

-- 5.4 Phi Kỵ nhập Phu Thê ← Quan Lộc
($p$Phu Thê$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vai trò công cộng đáp xuống vùng thân mật. Trọng lượng cảm xúc từ sự nghiệp, chức vụ, vai trò xã hội neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ kênh vai diễn, bạn đời gánh phần áp lực sân chung chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Quan Lộc thành chiều sâu cùng vác — cặp đôi không né chuyện sự nghiệp trong tình, bạn đời ở lại qua những giai đoạn việc nặng nề. Vai bạn đời của người làm nghề có gốc, cộng hưởng 1:1 thành nơi cùng vác trọng lượng nghề nghiệp; bài học buông sâu nằm chính trong việc tách ra được tình khỏi chiến trường công việc.

**Cách lệch hướng**: Kỵ khí từ Quan Lộc đè quá nặng vào vùng thân mật, hóa thành đem áp lực nghề về tình — phòng vệ kiểu trút áp lực việc lên bạn đời, neo cộng hưởng vào việc bạn đời phải hiểu chiến trường mình. Tự ngã đồng nhất với vai diễn căng, bạn đời thành chỗ trút; vòng lặp lo việc xuyên vào tình, chấn thương về xứng đáng nén kín dưới lớp tham công, cộng hưởng đứt khúc theo thời hạn.

**Tự xét**: kỵ khí từ vai trò đeo vùng thân mật — chủ thể đang cùng bạn đời gánh đời, hay đang để công việc nuốt cộng hưởng? Người trước mặt còn là bạn đời, hay đã thành thùng chứa áp lực nghề?$p$),

-- =====================================================================
-- 6. Phu Thê ← Nô Bộc
-- =====================================================================

-- 6.1 Phi Lộc nhập Phu Thê ← Nô Bộc
($p$Phu Thê$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng mạng lưới vận hành đáp xuống vùng thân mật. Dòng chảy từ bạn bè, đồng nghiệp, quý nhân, mạng dụng-lợi rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh xã hội, bạn đời tới qua duyên mạng lưới.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Nô Bộc thành chiều thuận qua người — chủ thể gặp bạn đời qua bạn bè giới thiệu, qua vòng đồng nghiệp, qua quý nhân chỉ đường; cặp đôi có nền cộng đồng cùng đỡ. Vai bạn đời tới từ vòng dụng-lợi mở, dụng tình có hậu thuẫn xã hội rộng — lộc về cộng hưởng qua kênh người, vốn quan hệ ngoài bồi đắp dài cho tình.

**Cách lệch hướng**: Lộc khí từ Nô Bộc chảy quá đầy vào vùng thân mật, hóa thành tình bị mạng lưới chi phối — phòng vệ kiểu yêu công khai, neo cặp đôi vào ý kiến vòng bạn bè. Tự ngã đo cộng hưởng qua việc cộng đồng có khen bạn đời không, đồng nhất tình với vai trong nhóm; cộng hưởng riêng chìm sau lớp tiệc tùng chung, tình hóa thành sự kiện được nhiều người tham dự.

**Tự xét**: lộc khí từ mạng lưới nuôi vùng thân mật — chủ thể đang yêu trong vòng cộng đồng, hay đang để bạn bè làm hộ đồng người yêu cho mình? Cộng hưởng này còn riêng khi tách khỏi mạng?$p$),

-- 6.2 Phi Quyền nhập Phu Thê ← Nô Bộc
($p$Phu Thê$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng mạng lưới vận hành đáp xuống vùng thân mật. Sức nắm từ bạn bè, đồng nghiệp, đối tác có quyền chi phối nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình từ kênh dụng-lợi, tình được dựng khung qua tiếng nói mạng lưới.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Nô Bộc thành cấu trúc xã hội rõ — cặp đôi có khả năng vận hành chung trong vòng lớn, biết dùng mạng để củng cố tình, đặt được vai đôi trong cộng đồng. Vai bạn đời cùng đứng vững trong nhóm, cộng hưởng 1:1 có cốt vì có nền dụng-lợi chung — dụng quyền mạng thành cách dựng cặp đôi có vị trí trong sân xã hội rộng.

**Cách lệch hướng**: Quyền khí từ Nô Bộc siết quá tay vào vùng thân mật, hóa thành mạng lưới chi phối tình — phòng vệ kiểu cả nể bạn bè trong chuyện đôi, neo cộng hưởng vào ý kiến vòng ngoài. Tự ngã không tách được tình của mình khỏi tiếng nói nhóm, vòng lặp kiểm tra-không-yên với mọi quyết định đôi; chấn thương về tự chủ nén dưới lớp ngoan với cộng đồng, cặp đôi thành tài sản chung của vòng dụng-lợi.

**Tự xét**: quyền khí từ mạng lưới định hình vùng thân mật — chủ thể đang dựng đôi có vị trí xã hội, hay đang để vòng bạn bè duyệt tình mình? Cặp đôi này còn của hai mình, hay đã hóa của cả nhóm?$p$),

-- 6.3 Phi Khoa nhập Phu Thê ← Nô Bộc
($p$Phu Thê$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng mạng lưới vận hành đáp xuống vùng thân mật. Sự hiển lộ từ bạn bè, đồng nghiệp, quý nhân tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ vòng ngoài, cặp đôi có ánh đến từ tần số mạng lưới chủ thể đứng trong.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Nô Bộc thành chiều thanh có mạng — cặp đôi được vòng bạn bè tin cậy thầm lặng, bạn đời có vai sạch trong nhóm cùng tầng. Vai người yêu của người có thanh trong cộng đồng, dụng tình thành cộng hưởng được mạng dụng-lợi chứng kiến với phẩm — danh đôi tới qua chính cách hai người đứng trong vòng, không qua phô.

**Cách lệch hướng**: Khoa khí từ Nô Bộc tô quá kỹ vào vùng thân mật, hóa thành cặp đôi diễn cho mạng xem — phòng vệ kiểu yêu để được nhóm bạn ngưỡng mộ, neo tự ngã vào hình ảnh đôi mình trên nguồn chung. Bản thể đo cộng hưởng qua phản hồi của vòng ngoài, đồng nhất tình với chân dung mạng lưới chứng kiến; cộng hưởng riêng chìm sau lớp công khai, tình hóa câu chuyện được gắn thẻ chung.

**Tự xét**: khoa khí từ mạng lưới tô lên vùng thân mật — chủ thể đang yêu một con người, hay đang dựng cặp đôi cho vòng bạn cảm thấy cảm động? Cộng hưởng này còn được khi không ai biết hai người đang yêu nhau?$p$),

-- 6.4 Phi Kỵ nhập Phu Thê ← Nô Bộc
($p$Phu Thê$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng mạng lưới vận hành đáp xuống vùng thân mật. Trọng lượng cảm xúc từ bạn bè, đồng nghiệp, mạng dụng-lợi neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ vòng ngoài, bạn đời gánh phần ám về sự phản bội hoặc cô lập từ mạng cũ.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Nô Bộc thành chiều sâu cùng vào — cặp đôi không né chuyện vòng ngoài lung lay, bạn đời ở lại với chủ thể qua khúc bị cộng đồng quay lưng. Vai bạn đời thành chỗ tựa khi mạng dụng-lợi đứt, cộng hưởng 1:1 có chất nương nhau qua biến động xã hội; bài học buông sâu nằm trong việc phân biệt đâu là tình thật đâu là vai mạng.

**Cách lệch hướng**: Kỵ khí từ Nô Bộc đè quá nặng vào vùng thân mật, hóa thành đem nỗi nghi mạng vào tình — phòng vệ kiểu lo bạn đời cũng phản bội, neo cộng hưởng vào việc kiểm soát giao tiếp ngoài của bạn đời. Tự ngã chiếu vết thương cộng đồng cũ lên người yêu, vòng lặp ghen-không-yên với mạng của bạn đời; chấn thương về phản bội nén kín trong tình, cộng hưởng hóa nơi đem nguyên nỗi sợ mạng cũ ra trút.

**Tự xét**: kỵ khí từ mạng lưới đeo vùng thân mật — chủ thể đang chữa nỗi đau cộng đồng cùng bạn đời, hay đang để bạn đời trả nợ thay vòng cũ? Người trước mặt còn là chính họ, hay đã hóa hình ảnh của những người đã rời?$p$),

-- =====================================================================
-- 7. Phu Thê ← Thiên Di
-- =====================================================================

-- 7.1 Phi Lộc nhập Phu Thê ← Thiên Di
($p$Phu Thê$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dịch chuyển đáp xuống vùng thân mật. Dòng chảy từ ngoại cảnh, di chuyển, người ngoài, vận hậu rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh ra ngoài vùng quen, bạn đời tới qua duyên di chuyển.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Thiên Di thành chiều thuận khi đi — chủ thể gặp bạn đời ở xa, qua chuyến đi, qua môi trường ngoài bản quán; tình lan dày khi cặp đôi cùng dịch chuyển. Vai bạn đời thuận với việc mở vùng, dụng tình thành cộng hưởng động — lộc về cộng hưởng qua kênh ngoại lai, tin cậy thầm lặng được bồi qua những lần cùng nhau bước ra ngoài vùng quen.

**Cách lệch hướng**: Lộc khí từ Thiên Di chảy quá đầy vào vùng thân mật, hóa thành tình chỉ sống được khi đi — phòng vệ kiểu yêu trong du lịch, neo bạn đời vào sự mới mẻ ngoại cảnh. Tự ngã đo cộng hưởng qua chuyến đi tiếp theo, đồng nhất tình với phong cảnh; cộng hưởng nhạt khi về nhà, dòng phước về tình rồi tan trong sự quay lại nhịp thường nhật.

**Tự xét**: lộc khí từ vùng di chuyển nuôi vùng thân mật — chủ thể đang cùng bạn đời mở thế giới, hay đang dùng đi để trốn quan hệ thường? Cộng hưởng này còn nguyên khi cả hai đứng yên một chỗ?$p$),

-- 7.2 Phi Quyền nhập Phu Thê ← Thiên Di
($p$Phu Thê$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dịch chuyển đáp xuống vùng thân mật. Sức nắm từ ngoại cảnh, di chuyển, môi trường ngoài nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình qua kênh ra ngoài, tình được dựng khung qua việc cặp đôi đối ứng với thế giới rộng.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Thiên Di thành cấu trúc đôi linh hoạt — cặp đôi có khả năng cùng nhau xử trong môi trường lạ, biết phân vai khi đối ứng với người ngoài. Vai bạn đời cùng dẫn dắt khi đi xa, cộng hưởng 1:1 có cốt vì cả hai biết đứng vững ngoài vùng quen — dụng quyền dịch chuyển thành cách dựng tình bền qua các bối cảnh thay đổi.

**Cách lệch hướng**: Quyền khí từ Thiên Di siết quá tay vào vùng thân mật, hóa thành đem bản năng kiểm soát ngoại cảnh vào tình — phòng vệ kiểu phải-điều-khiển-mọi-tình-huống cùng bạn đời, neo cộng hưởng vào việc bạn đời phải theo nhịp ứng phó của mình. Tự ngã không cho người kia có cách phản ứng riêng với người ngoài, vòng lặp kiểm tra-không-yên xuyên kênh ngoại lai; chấn thương về an toàn nén dưới lớp luôn-cảnh-giác.

**Tự xét**: quyền khí từ vùng di chuyển định hình vùng thân mật — chủ thể đang cùng bạn đời đối ứng thế giới, hay đang nắm cả cách bạn đời xử với người ngoài? Khung này còn cho cả hai cùng linh hoạt, hay đã thành chỉ huy một bên?$p$),

-- 7.3 Phi Khoa nhập Phu Thê ← Thiên Di
($p$Phu Thê$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dịch chuyển đáp xuống vùng thân mật. Sự hiển lộ từ ngoại cảnh, người ngoài, môi trường rộng tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ kênh ngoại lai, cặp đôi có ánh đến từ tần số người ngoài cảm về.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Thiên Di thành chiều thanh có biên rộng — cặp đôi được người ngoài cảm là sạch, bạn đời sáng trong mắt người lạ, danh đôi tới qua chính cách hai người xuất hiện ở vùng không quen. Vai bạn đời cùng tỏa khí dày khi ra ngoài, dụng tình thành cộng hưởng được người không thân cảm là có phẩm — tin cậy thầm lặng đến qua đánh giá khách quan của bối cảnh xa.

**Cách lệch hướng**: Khoa khí từ Thiên Di tô quá kỹ vào vùng thân mật, hóa thành cặp đôi sống vì mắt người lạ — phòng vệ kiểu yêu để được người ngoài ngưỡng mộ, neo tự ngã vào hình ảnh đôi mình ở môi trường công cộng. Bản thể đo cộng hưởng qua việc khách qua đường có nhìn cặp đôi không, đồng nhất tình với chân dung trên nguồn du lịch; cộng hưởng riêng chìm sau lớp xuất hiện công khai.

**Tự xét**: khoa khí từ vùng di chuyển tô lên vùng thân mật — chủ thể đang cùng bạn đời đi qua thế giới thật, hay đang dựng cặp đôi cho người lạ trầm trồ? Cộng hưởng này còn khi không có máy ảnh và bối cảnh đẹp?$p$),

-- 7.4 Phi Kỵ nhập Phu Thê ← Thiên Di
($p$Phu Thê$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dịch chuyển đáp xuống vùng thân mật. Trọng lượng cảm xúc từ ngoại cảnh, môi trường ngoài, vận hậu vận neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ kênh ra ngoài, bạn đời gánh phần ám về thế giới rộng chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Thiên Di thành chiều sâu cùng đối diện — cặp đôi không né chuyện ngoại cảnh khắc, ở lại với nhau qua khúc môi trường ngoài quay lưng. Vai bạn đời thành chỗ tựa khi thế giới rộng có chấn động, cộng hưởng 1:1 có chất nương nhau qua các pha rời vùng quen; bài học buông sâu nằm trong việc cùng học rằng nội lực đôi không phụ thuộc bối cảnh ngoài.

**Cách lệch hướng**: Kỵ khí từ Thiên Di đè quá nặng vào vùng thân mật, hóa thành đem nỗi sợ ngoại cảnh vào tình — phòng vệ kiểu cảnh giác mọi va chạm với thế giới ngoài, neo cộng hưởng vào việc bạn đời phải đứng cùng phe với mình chống xã hội. Tự ngã chiếu vết thương vùng ngoài lên bạn đời, vòng lặp lo người kia bị thế giới rộng cuốn đi; chấn thương về sự dịch chuyển nén kín trong tình, cộng hưởng hóa nơi cố thủ.

**Tự xét**: kỵ khí từ vùng di chuyển đeo vùng thân mật — chủ thể đang cùng bạn đời học mở thế giới, hay đang dùng tình làm boong-ke chống ngoại cảnh? Cộng hưởng này còn cho cả hai bước ra, hay đã thành nơi co lại?$p$),

-- =====================================================================
-- 8. Phu Thê ← Tật Ách
-- =====================================================================

-- 8.1 Phi Lộc nhập Phu Thê ← Tật Ách
($p$Phu Thê$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vô thức và thân thể đáp xuống vùng thân mật. Dòng chảy từ mặt khuất, cơ thể, tổn thương cũ rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh chiều dưới mặt nước, bạn đời thấm khí từ phần ẩn của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Tật Ách thành chiều ấm cơ thể — cặp đôi có cộng hưởng ở chiều thân, bạn đời cảm được năng lượng nguyên bản chủ thể không che, tình đến qua chính phần con người thật. Vai bạn đời thuận với việc cùng làm việc với chiều dưới, dụng tình thành cộng hưởng có gốc mặt khuất được nhìn — lộc về tình qua kênh thân thể, tin cậy thầm lặng giữa hai người ở chiều da-thịt-cảm.

**Cách lệch hướng**: Lộc khí từ Tật Ách chảy quá đầy vào vùng thân mật, hóa thành tình tan vào mặt khuất — phòng vệ kiểu yêu chỉ ở chiều bản năng, neo cặp đôi vào những đêm và những lần thân thể nói thay. Tự ngã đồng nhất cộng hưởng với năng lượng cơ thể, bạn đời thành nơi xả vô thức; tình thật chìm sau lớp cảm thân, dòng phước về tình rồi tan trong những lần không nhớ vì sao mình cùng đây.

**Tự xét**: lộc khí từ vùng vô thức nuôi vùng thân mật — chủ thể đang cùng bạn đời chạm nhau ở chiều thật, hay đang dùng cộng hưởng thân làm chỗ trốn ý thức? Tình này còn nguyên khi cả hai đều tỉnh?$p$),

-- 8.2 Phi Quyền nhập Phu Thê ← Tật Ách
($p$Phu Thê$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vô thức và thân thể đáp xuống vùng thân mật. Sức nắm từ mặt khuất, cơ chế phòng vệ, phản ứng cơ thể nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình từ chiều ngầm, tình được dựng khung bằng cách chủ thể tự bảo vệ.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Tật Ách thành cấu trúc đôi sâu — cặp đôi có khả năng cùng nhìn vào chiều mặt khuất, biết đặt ranh giới với phần phòng vệ của nhau. Vai bạn đời đứng ngang với chủ thể trong việc làm chủ phản ứng vô thức, cộng hưởng 1:1 có cốt vì cả hai biết khi nào là phòng vệ đang nói thay — dụng quyền chiều dưới thành cách dựng tình bền qua các pha điểm chạm.

**Cách lệch hướng**: Quyền khí từ Tật Ách siết quá tay vào vùng thân mật, hóa thành đem cơ chế phòng vệ làm chủ tình — phòng vệ kiểu kiểm soát bạn đời để không bị tổn thương lại, neo cộng hưởng vào việc bạn đời phải an toàn theo định nghĩa mặt khuất của mình. Tự ngã đo tình qua việc người kia có chạm vào vết cũ không, vòng lặp kiểm tra-không-yên xuyên cơ thể; chấn thương cũ nén dưới lớp kiểm soát, cộng hưởng hóa boong-ke.

**Tự xét**: quyền khí từ vùng vô thức định hình vùng thân mật — chủ thể đang dựng tình có ý thức về mặt khuất, hay đang để cơ chế phòng vệ cầm cương cộng hưởng? Khung này còn từ ý thức, hay đã từ vết thương cũ?$p$),

-- 8.3 Phi Khoa nhập Phu Thê ← Tật Ách
($p$Phu Thê$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vô thức và thân thể đáp xuống vùng thân mật. Sự hiển lộ từ mặt khuất, chiều dưới, ngôn ngữ cơ thể tỏa lên quan hệ một-một — bạn đời cảm được lớp tinh tế ngầm trong chủ thể, vùng cộng hưởng có ánh đến từ chính phần con người không phô.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Tật Ách thành chiều thanh có chiều sâu — cặp đôi có ngôn ngữ chung về phần ẩn, bạn đời đọc được chủ thể qua những điều không lời, tình mang phẩm trầm. Vai bạn đời đứng cạnh người có chiều, cộng hưởng 1:1 mang ánh nhẹ — danh đôi tới qua việc cùng nhau giữ một chiều sâu cảm thân, tin cậy thầm lặng vào sự đọc được nhau ở chiều dưới mặt nước.

**Cách lệch hướng**: Khoa khí từ Tật Ách tỏa quá nhẹ vào vùng thân mật, hóa thành cặp đôi nhạy cảm trình diễn — phòng vệ kiểu đôi nhiều tổn thương được nhìn là sâu, neo tự ngã vào hình ảnh tình mình mang nhiều vết. Bản thể đo cộng hưởng qua việc cặp đôi có vẻ phức tạp tinh tế hơn người khác, đồng nhất tình với chân dung mặt khuất đẹp; chiều sâu thật chìm sau lớp ngôn từ về vết thương.

**Tự xét**: khoa khí từ vùng vô thức tô lên vùng thân mật — chủ thể đang cùng bạn đời ở chiều thật, hay đang giữ vẻ sâu vì vết thương cho cảm hứng? Cộng hưởng này còn được khi không nói về phần khó của mình?$p$),

-- 8.4 Phi Kỵ nhập Phu Thê ← Tật Ách
($p$Phu Thê$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vô thức và thân thể đáp xuống vùng thân mật. Trọng lượng cảm xúc từ mặt khuất, tổn thương cũ, cơ chế phòng vệ neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng nhất từ chiều dưới, bạn đời gánh phần mặt khuất phóng chiếu chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Tật Ách thành chiều sâu cùng vào vết — cặp đôi không né chiều dưới mặt nước, cùng nhau ở lại với phần đau cũ, dám gọi tên cơ chế phòng vệ trong tình. Vai bạn đời thành sàn cùng làm việc với mặt khuất, cộng hưởng 1:1 thành chỗ chữa lành xuyên kiếp; bài học buông sâu nằm chính trong việc dám cho bạn đời thấy phần mình tự cũng sợ.

**Cách lệch hướng**: Kỵ khí từ Tật Ách đè quá nặng vào vùng thân mật, hóa thành đem nguyên mặt khuất đặt lên bạn đời — phòng vệ kiểu phóng chiếu vết cũ lên bạn đời, neo cộng hưởng vào việc người kia đóng vai kẻ làm tổn thương trong cảnh hồi sinh. Tự ngã chiếu vô thức lên người yêu, vòng lặp tái diễn vết thương cũ; chấn thương nguyên thủy nén kín dưới lớp tình, bạn đời thành nhân vật trong vở mà chủ thể không nhớ mình đang viết.

**Tự xét**: kỵ khí từ vùng vô thức đeo vùng thân mật — chủ thể đang chữa mặt khuất cùng bạn đời, hay đang cho bạn đời đóng vai trong vết thương cũ? Người trước mặt còn là chính họ, hay đã hóa nhân vật trong kịch bản nội tâm?$p$),

-- =====================================================================
-- 9. Phu Thê ← Tài Bạch
-- =====================================================================

-- 9.1 Phi Lộc nhập Phu Thê ← Tài Bạch
($p$Phu Thê$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dòng tài đáp xuống vùng thân mật. Dòng chảy từ tiền bạc, thu chi, cách dùng vật chất rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh tài, bạn đời thấm khí thuận từ chính cách chủ thể quan hệ với tiền.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Tài Bạch thành chiều thuận vật chất — cặp đôi có dòng tài chung mượt, bạn đời cùng được nuôi qua việc kiếm-tiêu của chủ thể, tình đến qua sự rộng tay không tính toán. Vai bạn đời thuận với việc nhận và chia tài, dụng tình thành cộng hưởng được tài bồi đắp dày — lộc về tình qua kênh dòng chảy, tin cậy thầm lặng được xây qua những lần dùng tiền có phẩm cho nhau.

**Cách lệch hướng**: Lộc khí từ Tài Bạch chảy quá đầy vào vùng thân mật, hóa thành tình mua bằng tiền — phòng vệ kiểu yêu qua chi tiêu, neo bạn đời vào sự rộng tay của chủ thể. Tự ngã đo cộng hưởng qua giá quà, đồng nhất tình với khả năng chi cho bạn đời; cộng hưởng thật chìm sau lớp vật chất, dòng phước về tình rồi tan trong các hóa đơn, tình hóa giao dịch trong vỏ ấm.

**Tự xét**: lộc khí từ vùng dòng tài nuôi vùng thân mật — chủ thể đang cùng bạn đời chia phước, hay đang dùng tiền làm cách yêu thay con người? Cộng hưởng này còn nguyên khi không có gì để chi?$p$),

-- 9.2 Phi Quyền nhập Phu Thê ← Tài Bạch
($p$Phu Thê$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dòng tài đáp xuống vùng thân mật. Sức nắm từ tiền bạc, cách kiếm, tâm thức tài nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình từ kênh tài, tình được dựng khung bằng nguyên tắc chủ thể quan hệ với vật chất.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Tài Bạch thành cấu trúc tài chính chung rõ — cặp đôi có khả năng cùng quản dòng tiền, biết phân vai trong chi tiêu, dụng quyền tài thành cách dựng đời đôi có nền vật chất. Vai bạn đời cùng đứng ngang trong việc xử tài, cộng hưởng 1:1 có cốt vì cả hai biết tổ chức kinh tế đôi — tin cậy thầm lặng được bồi qua các quyết định tài chung minh bạch.

**Cách lệch hướng**: Quyền khí từ Tài Bạch siết quá tay vào vùng thân mật, hóa thành tiền chi phối tình — phòng vệ kiểu nắm túi tiền là nắm bạn đời, neo cộng hưởng vào việc bạn đời phải theo nhịp tài chính mình đặt. Tự ngã đo tình qua việc người kia có ngoan trong chi tiêu không, vòng lặp kiểm tra-không-yên về tiền chung; chấn thương về xứng đáng nén dưới lớp quản tài, cộng hưởng hóa hợp đồng kinh tế ngầm.

**Tự xét**: quyền khí từ vùng dòng tài định hình vùng thân mật — chủ thể đang dựng nền kinh tế đôi, hay đang dùng tiền làm dây cương trên cộng hưởng? Khung tài chính này còn cho cả hai làm chủ, hay đã thành quyền của một bên?$p$),

-- 9.3 Phi Khoa nhập Phu Thê ← Tài Bạch
($p$Phu Thê$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dòng tài đáp xuống vùng thân mật. Sự hiển lộ từ tiền bạc, cách tiêu, thẩm mỹ vật chất tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ kênh tài, cặp đôi có ánh đến từ tần số chủ thể dùng tiền có phẩm.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Tài Bạch thành chiều thanh có gu vật chất — cặp đôi có cách chi tiêu tinh tế, dùng tiền cho nhau theo lối có thẩm mỹ, bạn đời cảm được phẩm trong từng món. Vai bạn đời đứng cạnh người dùng tiền có gu, cộng hưởng 1:1 mang ánh nhẹ — danh đôi tới qua chính cách hai người chia tài chứ không qua phô, tin cậy thầm lặng được xây qua những lần tiêu có phẩm với nhau.

**Cách lệch hướng**: Khoa khí từ Tài Bạch tô quá kỹ vào vùng thân mật, hóa thành cặp đôi sống vì hình ảnh tiêu sang — phòng vệ kiểu yêu để được nhìn là đôi giàu có gu, neo tự ngã vào việc khách hỏi quà này bao nhiêu. Bản thể đo cộng hưởng qua nhãn món bạn đời mặc, đồng nhất tình với chân dung sang chảnh; cộng hưởng thật chìm sau lớp giá trị vật chất, tình hóa ý niệm tài sản chung.

**Tự xét**: khoa khí từ vùng dòng tài tô lên vùng thân mật — chủ thể đang cùng bạn đời sống có phẩm, hay đang dựng cặp đôi qua nhãn món? Cộng hưởng này còn được khi không có gì để khoe ra?$p$),

-- 9.4 Phi Kỵ nhập Phu Thê ← Tài Bạch
($p$Phu Thê$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dòng tài đáp xuống vùng thân mật. Trọng lượng cảm xúc từ tiền bạc, câu chuyện tài, nỗi lo vật chất neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ kênh tài, bạn đời gánh phần ám về tiền chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Tài Bạch thành chiều sâu cùng đối diện — cặp đôi không né chuyện tiền trong tình, dám ngồi xuống nói về câu chuyện tài và nỗi lo vật chất chung. Vai bạn đời ở lại qua khúc tài bạch khó, cộng hưởng 1:1 có chất bền nhờ đối diện được phần khó nhất của vật chất; bài học buông sâu nằm chính trong việc dám gọi tên nỗi sợ thiếu trong tình.

**Cách lệch hướng**: Kỵ khí từ Tài Bạch đè quá nặng vào vùng thân mật, hóa thành tiền chi phối toàn bộ cộng hưởng — phòng vệ kiểu lo tài làm nguội tình, neo bạn đời vào cuộc đếm chi tiêu. Tự ngã đem nỗi khan hiếm vào tình, vòng lặp tính-không-yên về ai chi nhiều hơn; chấn thương về xứng đáng nén kín dưới lớp lo tiền, cộng hưởng hóa sàn đếm, bạn đời thành đối tác tài chính khô.

**Tự xét**: kỵ khí từ vùng dòng tài đeo vùng thân mật — chủ thể đang cùng bạn đời chữa câu chuyện tài, hay đang để tiền cõng cộng hưởng? Tình này còn nguyên khi không nói về vật chất?$p$),

-- =====================================================================
-- 10. Phu Thê ← Tử Tức
-- =====================================================================

-- 10.1 Phi Lộc nhập Phu Thê ← Tử Tức
($p$Phu Thê$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kế thừa và sinh lực đáp xuống vùng thân mật. Dòng chảy từ con cái, dự án, sáng tạo, năng lượng tạo sinh rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh sinh, bạn đời thấm khí ấm từ phần nuôi dưỡng và sức tạo của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Tử Tức thành chiều thuận sinh lực — cặp đôi cùng nuôi điều mình sinh ra, dù là con, dự án hay sáng tạo chung; tình lan dày qua việc cùng tạo. Vai bạn đời thuận với việc cùng dưỡng, dụng tình thành cộng hưởng có sản phẩm — lộc về tình qua kênh tạo sinh, sinh khí đôi dồi mà không phô, tin cậy thầm lặng được bồi qua việc cùng cho ra cái mới.

**Cách lệch hướng**: Lộc khí từ Tử Tức chảy quá đầy vào vùng thân mật, hóa thành tình chỉ sống qua đứa con hoặc dự án — phòng vệ kiểu yêu qua việc nuôi chung, neo cộng hưởng vào sản phẩm. Tự ngã đo tình qua việc cùng có gì để chăm, đồng nhất cộng hưởng với vai cha mẹ-cộng-tác; tình thật chìm khi không có thứ để cùng nuôi, dòng phước về tình rồi tan vào lịch sinh hoạt của con và dự án.

**Tự xét**: lộc khí từ vùng kế thừa nuôi vùng thân mật — chủ thể đang cùng bạn đời chia sinh lực, hay đang dùng đứa con hay dự án làm cầu thay cộng hưởng trực tiếp? Tình này còn nguyên khi không có gì cùng nuôi?$p$),

-- 10.2 Phi Quyền nhập Phu Thê ← Tử Tức
($p$Phu Thê$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kế thừa và sinh lực đáp xuống vùng thân mật. Sức nắm từ con cái, dự án, năng lượng tạo sinh nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình qua kênh nuôi dưỡng, tình được dựng khung qua cách chủ thể quản phần mình sinh ra.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Tử Tức thành cấu trúc cùng nuôi rõ — cặp đôi có khả năng phân vai trong việc dạy con, dựng dự án chung, dùng kỷ luật tạo sinh thành cách dựng đời đôi. Vai bạn đời cùng đứng ngang trong việc làm cha mẹ hoặc người đồng sáng lập, cộng hưởng 1:1 có cốt vì cả hai biết tổ chức cái sinh ra — dụng quyền tạo sinh thành cách neo tình qua các thế hệ tiếp theo.

**Cách lệch hướng**: Quyền khí từ Tử Tức siết quá tay vào vùng thân mật, hóa thành đem cách dạy con áp lên tình — phòng vệ kiểu chỉ huy bạn đời như đồng-cha-mẹ phải theo nhịp mình, neo cộng hưởng vào tiêu chuẩn nuôi dưỡng. Tự ngã đo tình qua việc bạn đời có chăm con đúng cách không, vòng lặp kiểm tra-không-yên về cách dưỡng; chấn thương về xứng đáng nén dưới lớp cha mẹ kiểu mẫu, cộng hưởng hóa nhóm quản dự án sinh.

**Tự xét**: quyền khí từ vùng kế thừa định hình vùng thân mật — chủ thể đang cùng bạn đời nuôi điều chung, hay đang dùng cách dạy con làm thước cho tình? Khung này còn cho cả hai cùng dưỡng, hay đã thành chỉ huy một bên?$p$),

-- 10.3 Phi Khoa nhập Phu Thê ← Tử Tức
($p$Phu Thê$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kế thừa và sinh lực đáp xuống vùng thân mật. Sự hiển lộ từ con cái, dự án, sản phẩm sáng tạo tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ kênh tạo sinh, cặp đôi có ánh đến từ tần số những gì hai người cùng sinh ra.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Tử Tức thành chiều thanh có sản phẩm — cặp đôi được biết qua đứa con đẹp, dự án sạch, sáng tạo chung có phẩm; danh đôi tới qua chính kết quả của sinh lực kết hợp. Vai bạn đời đứng cạnh người có sức tạo có gu, cộng hưởng 1:1 mang ánh nhẹ — tin cậy thầm lặng được bồi qua việc cùng nhau cho ra điều đẹp, hai người được nhận diện qua sản phẩm chung chứ không qua phô.

**Cách lệch hướng**: Khoa khí từ Tử Tức tô quá kỹ vào vùng thân mật, hóa thành cặp đôi sống vì hình ảnh đứa con hoàn hảo — phòng vệ kiểu yêu để được khen có gia đình mẫu mực, neo tự ngã vào việc dự án chung phải tỏa danh. Bản thể đo cộng hưởng qua việc người ngoài nhìn con cái hoặc sản phẩm cặp đôi thế nào, đồng nhất tình với chân dung gia đình đẹp; cộng hưởng riêng chìm sau lớp trưng bày.

**Tự xét**: khoa khí từ vùng kế thừa tô lên vùng thân mật — chủ thể đang cùng bạn đời sinh điều thật, hay đang dựng đứa con hoặc dự án làm bằng chứng tình mình đẹp? Cộng hưởng này còn nguyên khi cái sinh ra không tỏa danh?$p$),

-- 10.4 Phi Kỵ nhập Phu Thê ← Tử Tức
($p$Phu Thê$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kế thừa và sinh lực đáp xuống vùng thân mật. Trọng lượng cảm xúc từ con cái, dự án, sinh lực, tình dục neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ kênh tạo sinh, bạn đời gánh phần ám về việc nuôi dưỡng hoặc sinh chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Tử Tức thành chiều sâu cùng vác — cặp đôi không né chuyện sinh khó, ở lại với nhau qua khúc dạy con khó hoặc dự án sinh đau, qua các pha sinh lực không cân bằng. Vai bạn đời kiên trì cùng dưỡng phần khó nhất của tạo sinh, cộng hưởng 1:1 thành chỗ chữa lành xuyên thế hệ; bài học buông sâu nằm trong việc dám gọi tên những gì không nuôi được hoặc đã mất.

**Cách lệch hướng**: Kỵ khí từ Tử Tức đè quá nặng vào vùng thân mật, hóa thành đem nỗi đau sinh vào tình — phòng vệ kiểu trút khúc khó của con hoặc dự án lên bạn đời, neo cộng hưởng vào sản phẩm khúc khuỷu. Tự ngã đồng nhất tình với việc nuôi cái không lớn nổi, bạn đời thành đối tượng chia trách nhiệm nặng; chấn thương về sinh-tạo nén kín dưới lớp gia đình, vòng lặp tình dục căng hoặc nguội theo nhịp dự án sống chết.

**Tự xét**: kỵ khí từ vùng kế thừa đeo vùng thân mật — chủ thể đang cùng bạn đời chữa sinh lực, hay đang để bạn đời gánh nỗi đau cái không nuôi được? Cộng hưởng này còn cho cả hai thở, hay đã thành phòng cấp cứu cho dự án và đứa con?$p$),

-- =====================================================================
-- 11. Phu Thê ← Phu Thê (TỰ HÓA — mirror góc nhìn)
-- =====================================================================

-- 11.1 Phu Thê tự hóa Lộc
($p$Phu Thê$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Phu Thê tự hóa Lộc** — lộc khí phát từ vùng thân mật rồi quay về tô lại chính cộng hưởng, dòng phước không xuất sang cung khác mà tự thấm trong vùng tình. Quan hệ một-một nhận lộc qua kênh nội tại, cặp đôi tự ấm bằng chính tần số mình giữ giữa hai người, không cần ngoại cảnh rót vào.

**Cách đắc khí**: Vùng Phu Thê tự đầy, cộng hưởng tự ấm — cặp đôi có nhịp riêng, đứng giữa đời mà không cần tô vẽ; bạn đời và chủ thể tin cậy thầm lặng vào tần số chỉ hai người biết. Vai bạn đời ung dung, dụng tình qua phẩm tự đủ — tình thấm chứ không tràn, ngấm chứ không phô, vốn cộng hưởng được nuôi từ chính sự có mặt của hai người với nhau.

**Cách lệch hướng**: Lộc khí về tới vùng thân mật rồi đọng, hóa thành cặp đôi đóng kín — phòng vệ kiểu hai mình là đủ, neo cộng hưởng vào việc không-cần-ai-vào. Cảm thức tình đầy mà không lan, đồng nhất quan hệ với cảm giác an riêng; cặp đôi mất kết nối với vòng ngoài, dòng phước về tình rồi quẩn trong cùng bốn bức tường, vùng cộng hưởng nhạt vì không thở với đời.

**Tự xét**: lộc khí tự nuôi vùng thân mật — chủ thể và bạn đời đang vào chiều sâu cộng hưởng, hay đang dùng cái đủ đôi làm rào với thế giới? Cái ai bên trong cặp đôi này còn muốn dự phần với người khác?$p$),

-- 11.2 Phu Thê tự hóa Quyền
($p$Phu Thê$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Phu Thê tự hóa Quyền** — quyền khí phát từ vùng thân mật rồi quay về nén lại trong chính cộng hưởng, sức nắm không tỏa sang cung khác mà dồn vào nhịp đôi. Quan hệ một-một nhận quyền từ chính mình, cặp đôi tự đặt khung, cấu trúc tình được dựng qua kỷ luật nội tại của hai người.

**Cách đắc khí**: Vùng Phu Thê có cốt có khung, chủ thể và bạn đời cùng đặt nguyên tắc cho cộng hưởng mà không cần ngoại lực; tình có lực tự dẫn, biết ranh giới với nhau, vai bạn đời rõ phẩm vì gốc đôi đã có cấu trúc. Cộng hưởng 1:1 nhận lực điều phối từ chính mình thành bản lĩnh đôi không phô, đo cân bằng nội tại chứ không bằng mắt người ngoài hay khuôn xã hội.

**Cách lệch hướng**: Quyền khí về tới vùng thân mật rồi siết, hóa thành tình tự ép — phòng vệ kiểu cặp đôi giáp cứng, neo cộng hưởng vào nguyên tắc tự đặt, đồng nhất tình với khả năng kiểm soát nhịp đôi. Vòng lặp tự kiểm tra-không-yên trong cộng hưởng, tình hóa khuôn cứng; cặp đôi ngại mềm vì sợ mất cấu trúc, chấn thương về xứng đáng nén dưới lớp tự đòi hỏi đôi.

**Tự xét**: quyền khí tự nén vùng thân mật — cặp đôi đang dựng nhịp riêng, hay đang siết để khỏi vỡ? Khung này còn là chỗ đứng cho cả hai, hay đã hóa ngục nhỏ mà chính mình giữ chìa?$p$),

-- 11.3 Phu Thê tự hóa Khoa
($p$Phu Thê$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Phu Thê tự hóa Khoa** — khoa khí phát từ vùng thân mật rồi quay về tỏa lên chính cộng hưởng, sự hiển lộ không phóng sang cung khác mà tự chiếu lên nhịp đôi. Quan hệ một-một nhận danh từ chính mình, cặp đôi tự thấy phẩm, hình ảnh tình được nuôi từ trong ra mà không cần xác nhận ngoài.

**Cách đắc khí**: Vùng Phu Thê tự có thanh, cặp đôi đứng giữa người mà thần thái sạch không cần kêu; tình được chính hai người công nhận trước khi đợi mắt ngoài. Vai cặp đôi ẩn lặng có gu, danh tới qua phẩm chứ không qua sức — cộng hưởng nhận hiển lộ từ chính mình thành sự tự tôn nhẹ, tin cậy thầm lặng vào chất riêng của tình.

**Cách lệch hướng**: Khoa khí về tới vùng thân mật rồi quẩn, hóa thành cặp đôi tự chiêm ngưỡng — phòng vệ kiểu giữ ảnh đẹp tình, neo cộng hưởng vào phiên bản lý tưởng đôi tự dựng. Cộng hưởng hóa tấm gương soi ngược, đồng nhất tình với hình mình muốn là; cặp đôi ngại va vào hiện thực vì sợ vỡ ảnh, sống vì cái nhìn của chính cặp đôi về cặp đôi.

**Tự xét**: khoa khí tự tỏa lên vùng thân mật — cặp đôi đang có phẩm thật, hay đang giữ chân dung lý tưởng về chính mình? Cái ai bên trong tình này còn nhận ra cộng hưởng ngoài lớp gương?$p$),

-- 11.4 Phu Thê tự hóa Kỵ
($p$Phu Thê$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Phu Thê tự hóa Kỵ** — kỵ khí phát từ vùng thân mật rồi quay về đè lên chính cộng hưởng, sức nén không trút sang cung khác mà neo lại trong nhịp đôi. Quan hệ một-một nhận trọng lượng cảm xúc từ chính mình, cặp đôi tự đeo, cảm thức tình nặng vì hai người không buông được nhau khỏi vòng nội tại.

**Cách đắc khí**: Vùng Phu Thê có khối, có chiều sâu không bỏ rơi nhau qua khúc khó; cặp đôi ở lại lâu với câu hỏi "tình này là gì", không lướt, không trốn. Cộng hưởng có trọng lượng, vai đôi bền vì gốc đã neo — tình nhận kỵ từ chính mình thành kiên trì với chính cộng hưởng, bài học buông sâu nằm trong cấu trúc tự thân của vùng thân mật.

**Cách lệch hướng**: Kỵ khí về tới vùng thân mật rồi đào, hóa thành vòng lặp tự phán xét tình — phòng vệ kiểu cặp đôi tự dằn vặt, neo cộng hưởng vào tổn thương cũ trong chính tình, đồng nhất quan hệ với vết thương đôi. Cặp đôi bám chặt vào hình ảnh tình đang là, sợ mất khung nhận diện đôi; chấn thương nguyên thủy nén kín trong cộng hưởng, không trôi ra được khỏi vòng tự đào.

**Tự xét**: kỵ khí tự đeo vùng thân mật — cặp đôi đang đào sâu cộng hưởng, hay đang ở lại với vết thương tình để khỏi đổi? Cái ai bên trong tình này vẫn quan sát có còn thấy đường ra khỏi vòng?$p$),

-- =====================================================================
-- 12. Phu Thê ← Huynh Đệ
-- =====================================================================

-- 12.1 Phi Lộc nhập Phu Thê ← Huynh Đệ
($p$Phu Thê$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phu Thê ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng đồng đẳng gốc đáp xuống vùng thân mật. Dòng chảy từ anh chị em, bạn cốt cán, chỗ dựa cảm xúc nguyên thủy rót vào quan hệ một-một — vùng cộng hưởng được nuôi qua kênh tình-nghĩa cùng tầng, bạn đời thấm khí ấm từ vòng trong của chủ thể.

**Cách đắc khí**: Vùng Phu Thê thâu lộc từ Huynh Đệ thành chiều thuận nương — chủ thể vào tình với chất bạn-cốt-trước-rồi-thành-người-yêu, cặp đôi có nền tình nghĩa làm trục. Vai bạn đời thuận với việc đứng ngang vai như anh-em trong nhóm linh hồn, dụng tình thành cộng hưởng có gốc cùng tầng — lộc về tình qua kênh đồng đẳng, tin cậy thầm lặng được bồi qua việc cùng nhau giữ chỗ dựa cảm xúc nguyên thủy.

**Cách lệch hướng**: Lộc khí từ Huynh Đệ chảy quá đầy vào vùng thân mật, hóa thành tình mất chiều khác biệt — phòng vệ kiểu yêu như anh em, neo cộng hưởng vào sự thân quen ngang vai. Tự ngã đồng nhất bạn đời với người trong vòng cốt, mất chất "người-khác"; tình hóa quan hệ ngang vai bằng phẳng, dòng phước về cộng hưởng rồi tan vào sự quen thuộc đến mức không còn ngọn lửa của một-một.

**Tự xét**: lộc khí từ vòng đồng đẳng nuôi vùng thân mật — chủ thể đang đem chất nương vào tình, hay đang biến bạn đời thành anh chị em để khỏi phải thấy "người-khác"? Cộng hưởng này còn có khoảng cách cần thiết không?$p$),

-- 12.2 Phi Quyền nhập Phu Thê ← Huynh Đệ
($p$Phu Thê$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phu Thê ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng đồng đẳng gốc đáp xuống vùng thân mật. Sức nắm từ anh chị em, bạn cốt cán, cách cục quan hệ ngang hàng nén vào quan hệ một-một — vùng cộng hưởng nhận lực định hình qua kênh đồng đẳng, tình được dựng khung qua nguyên tắc đứng-ngang-vai.

**Cách đắc khí**: Vùng Phu Thê thâu quyền từ Huynh Đệ thành cấu trúc bình đẳng rõ — cặp đôi không cõng nhau, đứng ngang vai có cốt; dụng quyền đồng đẳng thành cách dựng tình không có người trên kẻ dưới. Vai bạn đời cùng định hình cộng hưởng theo lối đối tác cùng tầng, tin cậy thầm lặng vào việc cả hai đều có tiếng nói — cộng hưởng 1:1 có cốt vì gốc tình nghĩa cùng tầng đã neo nguyên tắc bình đẳng.

**Cách lệch hướng**: Quyền khí từ Huynh Đệ siết quá tay vào vùng thân mật, hóa thành đem cạnh tranh anh em vào tình — phòng vệ kiểu so sánh-không-yên với bạn đời, neo cộng hưởng vào việc ai làm tốt hơn ai. Tự ngã chiếu cách cục cạnh tranh từ vòng cốt lên bạn đời, vòng lặp đo bằng vai-thắng-thua; chấn thương về đồng đẳng nén dưới lớp đối thủ thân mật, cộng hưởng hóa sàn đua trong vỏ tình.

**Tự xét**: quyền khí từ vòng đồng đẳng định hình vùng thân mật — chủ thể đang dựng tình bình đẳng, hay đang đem đua với anh em vào cộng hưởng? Bạn đời còn là đồng minh, hay đã thành đối thủ thân?$p$),

-- 12.3 Phi Khoa nhập Phu Thê ← Huynh Đệ
($p$Phu Thê$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phu Thê ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng đồng đẳng gốc đáp xuống vùng thân mật. Sự hiển lộ từ anh chị em, bạn cốt cán, vòng tình nghĩa tỏa lên quan hệ một-một — bạn đời mang lớp danh thừa hưởng từ vòng cốt, cặp đôi có ánh đến từ tần số đồng đẳng chủ thể đứng trong.

**Cách đắc khí**: Vùng Phu Thê thâu khoa từ Huynh Đệ thành chiều thanh có vòng tình — cặp đôi được anh em và bạn cốt cảm là sạch, bạn đời có vai sạch trong nhóm thân nhất của chủ thể, danh đôi tới qua chính sự đón nhận của vòng trong. Vai bạn đời đứng cạnh người có gốc đồng đẳng vững, cộng hưởng 1:1 mang ánh nhẹ — tin cậy thầm lặng được bồi qua việc cặp đôi được vòng cốt cảm có phẩm.

**Cách lệch hướng**: Khoa khí từ Huynh Đệ tô quá kỹ vào vùng thân mật, hóa thành cặp đôi sống vì ánh nhìn anh em — phòng vệ kiểu yêu để được vòng cốt khen, neo tự ngã vào hình ảnh đôi mình trong mắt bạn thân. Bản thể đo cộng hưởng qua việc anh chị em có ngưỡng mộ bạn đời không, đồng nhất tình với chân dung trong vòng đồng đẳng; cộng hưởng riêng chìm sau lớp công nhận của vòng cốt.

**Tự xét**: khoa khí từ vòng đồng đẳng tô lên vùng thân mật — chủ thể đang yêu một con người, hay đang yêu cặp đôi mình lộ trong nhóm bạn cốt? Cộng hưởng này còn được khi vòng tình nghĩa không có ý kiến?$p$),

-- 12.4 Phi Kỵ nhập Phu Thê ← Huynh Đệ
($p$Phu Thê$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phu Thê ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng đồng đẳng gốc đáp xuống vùng thân mật. Trọng lượng cảm xúc từ anh chị em, bạn cốt cán, cách cục cạnh tranh-bỏ-rơi nguyên thủy neo vào quan hệ một-một — vùng cộng hưởng mang dây nặng từ vòng cốt, bạn đời gánh phần ám về đồng đẳng chủ thể chưa giải.

**Cách đắc khí**: Vùng Phu Thê nhận kỵ từ Huynh Đệ thành chiều sâu cùng vào — cặp đôi không né chủ đề chỗ dựa cảm xúc nguyên thủy, ở lại với nhau qua khúc bạn cốt rạn hoặc anh em xa. Vai bạn đời thành chỗ dựa khi vòng đồng đẳng lung lay, cộng hưởng 1:1 thành nơi chữa lành cách cục thuở nhỏ; bài học buông sâu nằm trong việc cùng nhau gọi tên vết cũ với người ngang vai.

**Cách lệch hướng**: Kỵ khí từ Huynh Đệ đè quá nặng vào vùng thân mật, hóa thành đem nỗi đau vòng cốt vào tình — phòng vệ kiểu chiếu khuôn cạnh tranh anh em lên bạn đời, neo cộng hưởng vào việc bạn đời phải bù chỗ trống thuở nhỏ. Tự ngã chiếu vết bỏ rơi nguyên thủy lên người yêu, vòng lặp lo bạn đời cũng quay lưng như anh em đã làm; chấn thương về đồng đẳng nén kín trong tình, cộng hưởng hóa nơi đem nguyên nỗi sợ cạnh tranh ra trút.

**Tự xét**: kỵ khí từ vòng đồng đẳng đeo vùng thân mật — chủ thể đang chữa cách cục bạn cốt cùng bạn đời, hay đang để người yêu trả nợ thay vòng đã rời? Người trước mặt còn là chính họ, hay đã hóa hình ảnh anh em chưa lành?$p$)

on conflict (target_palace, source_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
