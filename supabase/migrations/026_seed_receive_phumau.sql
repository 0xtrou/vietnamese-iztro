-- Seed: tuvi_phi_hoa_receive — target = Phụ Mẫu
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 source palaces.
-- Frame: phản chiếu, không phải bói. Phụ Mẫu = vùng quyền uy, dòng truyền dạy
--   (cha mẹ, mentor, sếp, bằng cấp, thẩm quyền chính thức, dòng nghiệp truyền).
--   Phi Hóa X nhập Phụ Mẫu từ Source = vùng Source phóng dòng khí kiểu X xuống quan hệ với người trên.
--   Perspective: Phụ Mẫu (target) — cảm thức quan hệ với cha mẹ/mentor khi bị Hóa từ Source phủ lên.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Phụ Mẫu ← Mệnh
-- =====================================================================

-- 1.1 Phi Lộc nhập Phụ Mẫu ← Mệnh
($p$Phụ Mẫu$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ bản thể — cha mẹ, người dạy, sếp như được chính cốt cách chủ thể bồi đắp khí mềm; quan hệ trên-dưới ngầm dịu, lộc tới qua kênh tiếp nhận.

**Cách đắc khí**: Quan hệ với người trên đầy mà không gồng — chủ thể được cha mẹ tin, được người dạy dìu, được sếp giao dài; vai diễn người được dạy mở lòng. Vùng quyền uy thâu lộc khí từ bản mệnh, dòng truyền dạy chảy xuôi qua từng lớp người dẫn đường, vốn quan hệ với cấp trên bồi đắp dài, tin cậy thầm lặng có gốc.

**Cách lệch hướng**: Lộc khí từ Mệnh đổ về trên hóa quan hệ một chiều — phòng vệ kiểu con ngoan, người dạy được làm hài lòng, sếp được lo cho. Vùng Phụ Mẫu dày khí dễ chịu mà chủ thể quên giữ phần mình, đồng nhất vai con với cốt cách; người trên thấm phước nhưng không phản chiếu lại được bản thể đang đánh đổi.

**Tự xét**: lộc khí từ Mệnh tới vùng quyền uy — quan hệ với người trên đang là chỗ cốt cách được nuôi, hay là chỗ bản thể tự dâng lên cho ấm? Cái phần được chấp thuận này còn nguyên mình không?$p$),

-- 1.2 Phi Quyền nhập Phụ Mẫu ← Mệnh
($p$Phụ Mẫu$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ bản thể — chủ thể không tiếp khuôn cũ thụ động, mà ngầm đặt lại tương quan với cha mẹ, người dạy, cơ quan thẩm quyền; dòng truyền dạy bị chính bản mệnh định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu có không gian đối thoại ngang hàng với uy quyền — chủ thể đặt được ranh giới với cha mẹ mà không cắt, đề xuất với sếp mà không khúm núm, đối ứng với người dạy như đồng nghiệp dài. Vốn quan hệ trục trên có cốt riêng, vai người tự đứng trong tổ chức, phẩm dụng quyền thấy qua cấu trúc hành xử rõ ràng.

**Cách lệch hướng**: Quyền khí từ Mệnh phủ vùng quyền uy hóa thành đối kháng có hệ thống — phòng vệ kiểu phản kháng để khẳng cốt cách, neo cái tôi vào việc không-giống. Vùng Phụ Mẫu thành sàn so kè, mọi hình thức thẩm quyền bị bác trước khi nghe; chủ thể tốn lực để không bị định hình, đối kháng hóa căn tính.

**Tự xét**: quyền khí từ Mệnh tới vùng quyền uy — chủ thể đang dựng tương quan trưởng thành với người trên, hay đang dùng họ làm phông để tự xác lập? Cốt cách này tự đứng, hay vẫn dựa vào việc chống?$p$),

-- 1.3 Phi Khoa nhập Phụ Mẫu ← Mệnh
($p$Phụ Mẫu$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ bản thể — chủ thể được cha mẹ, sếp, người dạy nhìn thấy có phẩm; dòng truyền dạy thành kênh cấp danh, bản mệnh tỏa thanh trong vùng có thẩm quyền.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Mệnh thành phẩm có chứng — chủ thể nhận bằng cấp, được người dạy công nhận chính danh, có vai sạch trong mắt người trên. Vai diễn người học trò được tin cậy thầm lặng, vốn quan hệ với cấp trên có ngôn ngữ tinh tế; danh không cầu mà có, dòng nghiệp truyền in dấu cốt cách lên mặt nổi.

**Cách lệch hướng**: Khoa khí từ Mệnh treo lên vùng quyền uy hóa thành sống vì ánh nhìn người trên — phòng vệ kiểu đứa con xuất sắc, neo tự ngã vào sự công nhận của cha mẹ và sếp. Vùng Phụ Mẫu thành tấm gương đo cốt cách, không có duyệt từ trên thì bản thể hụt; chủ thể đồng nhất với tấm bằng, lời khen, con dấu.

**Tự xét**: khoa khí từ Mệnh tới vùng quyền uy — chủ thể đang xứng đáng được nhìn, hay đang sống cho cái nhìn của người trên? Cốt cách bản mệnh có còn nguyên khi không ai trên xác nhận?$p$),

-- 1.4 Phi Kỵ nhập Phụ Mẫu ← Mệnh
($p$Phụ Mẫu$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ bản thể — chủ thể không buông được mối với cha mẹ, người dạy, người dạy; dòng truyền dạy thành nơi neo nặng nhất, bản mệnh đeo dây vào trục trên.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Mệnh thành chiều sâu trung thành — chủ thể bền với người dạy qua khúc khó, ở lại lâu với khuôn mẫu thẩm quyền nội tại để làm việc với nó. Vai diễn người học trò không bỏ rơi, vốn dòng nghiệp truyền được nhìn thấu, kiên trì kiểu rễ ăn sâu vào quan hệ với người trên.

**Cách lệch hướng**: Kỵ khí từ Mệnh đeo vùng quyền uy hóa thành dây neo nguyên thủy — phòng vệ kiểu con cái không lớn, neo bản thể vào tổn thương sớm với cha mẹ. Vùng Phụ Mẫu thành nơi mọi quyền uy đều mang gương mặt cũ, lặp vòng phục tùng-phản kháng; chấn thương gốc nén kín, chủ thể đi đâu cũng dán khuôn cha mẹ lên người trên.

**Tự xét**: kỵ khí từ Mệnh tới vùng quyền uy — chủ thể đang chữa lành dòng nghiệp truyền, hay đang trao đời cho khuôn cha mẹ vẽ? Cái ai bên trong vẫn quan sát có thấy mình ngoài vai con?$p$),

-- =====================================================================
-- 2. Phụ Mẫu ← Phụ Mẫu (TỰ HÓA)
-- =====================================================================

-- 2.1 Phụ Mẫu tự hóa Lộc
($p$Phụ Mẫu$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Phụ Mẫu tự hóa Lộc** — Cung Phụ Mẫu thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính vùng quyền uy. Dòng phước trong quan hệ trục trên không lan ra cung khác, mà tự sinh tự dưỡng trong chính nó — quan hệ với cha mẹ, người dạy, sếp tự đầy, tự mượt, không phụ thuộc các vùng đời sống khác làm trung gian.

**Cách đắc khí**: Vùng Phụ Mẫu tự nuôi mình bằng dòng chảy nội tại — quan hệ với người trên có khí tự đầy, cha mẹ mềm tay, người dạy sẵn lòng, sếp giao việc dài mà không cần chủ thể gồng kéo. Vai người được dạy ung dung, vốn dòng truyền dạy lưu thông trong chính trục, người trên với chủ thể như nước tự đầy, không tràn không cạn.

**Cách lệch hướng**: Lộc khí tự sinh tự tiêu trong vùng quyền uy hóa thành quan hệ ấm khép — phòng vệ kiểu con được ưu ái, neo bản thể vào chiếc nôi của người trên. Chủ thể đủ trong vùng cha mẹ-người dạy mà không cần kết khí ra Mệnh, ra sự nghiệp, ra bạn đời; dòng truyền dạy đầy mà không lan, vùng Phụ Mẫu tự thỏa mãn nhỏ.

**Tự xét**: lộc khí về tới vùng quyền uy rồi ở lại — chủ thể đang nuôi dòng truyền dạy có chiều sâu, hay đang trú trong cái ấm của người trên để khỏi bước ra? Cái ấm này còn dìu, hay đã thành mái che?$p$),

-- 2.2 Phụ Mẫu tự hóa Quyền
($p$Phụ Mẫu$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Phụ Mẫu tự hóa Quyền** — Cung Phụ Mẫu thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính vùng quyền uy. Sức nắm trong quan hệ trục trên không tỏa ra cung khác, mà tự dồn vào trong — vùng cha mẹ-người dạy-sếp tự đặt khung, tự dựng cấu trúc, dòng truyền dạy có lực tự định hình.

**Cách đắc khí**: Vùng Phụ Mẫu tự có cốt — quan hệ với người trên có khung rõ, cha mẹ ra cha mẹ, người dạy ra người dạy, không lẫn vai. Chủ thể nhận được dòng truyền dạy có cấu trúc, học được kỷ luật từ chính trục trên; vốn quan hệ thẩm quyền có lực, vai diễn người học trò có khung, dụng quyền của uy quyền thành đất nuôi cốt cách.

**Cách lệch hướng**: Quyền khí dội ngược trong vùng quyền uy hóa thành áp lực nội bộ trục trên — phòng vệ kiểu khuôn nhà nghiêm, người trên đặt khung lên chính họ và lan xuống. Vùng Phụ Mẫu tự siết, kỷ luật hóa giáp cứng; chủ thể nhận được di sản gồng, khuôn cha mẹ-người dạy đè lên cha mẹ-người dạy không buông cho ai thở.

**Tự xét**: quyền khí về tới vùng quyền uy rồi đè vào — dòng truyền dạy đang dựng cốt cách, hay đang siết để khỏi mềm? Cái khung quyền uy này còn cho thở, hay đã hóa giáp trong chính trục?$p$),

-- 2.3 Phụ Mẫu tự hóa Khoa
($p$Phụ Mẫu$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Phụ Mẫu tự hóa Khoa** — Cung Phụ Mẫu thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính vùng quyền uy. Sự hiển lộ trong quan hệ trục trên không phóng ra cung khác, mà tự chiêm ngưỡng nội bộ — quan hệ với cha mẹ, người dạy, sếp có thanh tự thân, dòng truyền dạy có ánh không cần ngoại cảnh duyệt.

**Cách đắc khí**: Vùng Phụ Mẫu tự có phẩm — người trên trong đời chủ thể có khí sạch, cha mẹ có gu, người dạy có thẩm mỹ, sếp lịch thiệp; dòng truyền dạy có ngôn ngữ tinh tế nội bộ. Vai người được dạy đứng giữa quan hệ thẩm quyền mà thần thái nhẹ, vốn trục trên hiển phẩm âm thầm, danh nhẹ trong chính trục mà không trổ ra ngoài.

**Cách lệch hướng**: Khoa khí quẩn trong vùng quyền uy hóa thành tự chiêm ngưỡng quan hệ — phòng vệ kiểu gia đình có ảnh đẹp, neo tự ngã của trục trên vào tấm gương soi ngược. Vùng Phụ Mẫu tự đẹp với chính nó, người trên tự nhìn họ qua phẩm họ tự thấy; chủ thể thừa hưởng văn hóa giữ hình ảnh nội bộ, đồng nhất quan hệ với phiên bản lý tưởng của nó.

**Tự xét**: khoa khí về tới vùng quyền uy rồi tỏa lên trong — dòng truyền dạy có phẩm thật, hay đang giữ ảnh đẹp nội bộ? Cốt cách của trục trên còn nguyên khi không ai ngoài nhìn vào?$p$),

-- 2.4 Phụ Mẫu tự hóa Kỵ
($p$Phụ Mẫu$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Phụ Mẫu tự hóa Kỵ** — Cung Phụ Mẫu thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính vùng quyền uy. Sức nén trong quan hệ trục trên không trút sang cung khác, mà neo lại trong chính nó — vùng cha mẹ-người dạy-sếp tự dằn vặt, trọng lượng cảm xúc đặt ngay trong dòng truyền dạy, không buông cho chính trục được.

**Cách đắc khí**: Vùng Phụ Mẫu có chiều sâu không bỏ rơi — quan hệ với người trên kiên trì, ở lại với khúc khó của trục, không cắt vội cha mẹ-người dạy khi rạn. Chủ thể bền với một dòng truyền dạy, không nhảy thầy, không đổi sếp ở khoảnh khắc đầu tiên; vốn quan hệ thẩm quyền dày qua thử thách, vai người học trò có khối, có trọng lượng.

**Cách lệch hướng**: Kỵ khí quẩn trong vùng quyền uy hóa thành vòng lặp đào nội bộ trục trên — phòng vệ kiểu di sản đau truyền, neo cảm xúc của cha mẹ vào cha mẹ, của người dạy vào người dạy. Vùng Phụ Mẫu tự bám chính mình, dòng truyền dạy thành chấn thương luân hồi nội bộ; chủ thể thừa kế khuôn lo, đồng nhất quan hệ trục trên với vết thương nén kín không trôi.

**Tự xét**: kỵ khí về tới vùng quyền uy rồi đeo lại — dòng truyền dạy đang đào sâu, hay đang ở lại với vết của chính nó để khỏi đổi? Cái ai bên trong còn thấy đường ra khỏi vòng nội bộ này?$p$),

-- =====================================================================
-- 3. Phụ Mẫu ← Phúc Đức
-- =====================================================================

-- 3.1 Phi Lộc nhập Phụ Mẫu ← Phúc Đức
($p$Phụ Mẫu$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Phúc Đức** — Cung Phúc Đức thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ phước nền và cội nguồn — quan hệ với cha mẹ, người dạy, sếp được khí tổ tiên dìu, dòng truyền dạy có lộc rót xuống từ chiều sâu tâm linh, không qua nỗ lực ngoài.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ phước nền thành quan hệ trục trên có gốc — chủ thể có duyên với cha mẹ hiền, người dạy có đạo, sếp có nhân; người trên tới như đã được sắp đặt từ chiều sâu. Vốn dòng truyền dạy bồi đắp qua kênh tâm linh, vai người học trò được dòng máu và niềm tin dìu, tin cậy thầm lặng có gốc rễ.

**Cách lệch hướng**: Lộc khí từ phước nền đổ vào vùng quyền uy hóa thành ỷ duyên — phòng vệ kiểu phú phận từ trên ban xuống, neo quan hệ trục trên vào cảm giác được trời thương. Vùng Phụ Mẫu chảy lộc mà chủ thể không tích, gặp người dạy tốt mà không học, có cha mẹ êm mà không đi sâu; dòng truyền dạy lan qua mà không đọng thành cốt cách.

**Tự xét**: lộc khí từ phước nền về vùng quyền uy — chủ thể đang biết ơn dòng truyền dạy được trao, hay đang để nó dìu thay phần phải tự đứng? Phước này còn vào chiều sâu, hay đã hóa quà ngậm sẵn?$p$),

-- 3.2 Phi Quyền nhập Phụ Mẫu ← Phúc Đức
($p$Phụ Mẫu$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Phúc Đức** — Cung Phúc Đức thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ phước nền — niềm tin, cội nguồn, hệ giá trị nội tâm đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chiều sâu tâm linh định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ phước nền thành cốt chọn người trên — chủ thể có hệ giá trị rõ để chọn người dạy, đo sếp, đối thoại với cha mẹ qua niềm tin sâu. Vốn dòng truyền dạy có khung tâm linh, vai người học trò có cốt từ trong, không bị uy quyền ngoài cuốn; quan hệ trục trên có cấu trúc do chiều sâu nội tâm dựng.

**Cách lệch hướng**: Quyền khí từ phước nền siết vùng quyền uy hóa thành đo người trên qua giáo lý — phòng vệ kiểu chính kiến tâm linh, neo cái tôi nội tâm vào việc đánh giá cha mẹ-người dạy-sếp. Vùng Phụ Mẫu thành tòa đạo lý, dòng truyền dạy bị bác trước khi nghe nếu không khớp khung niềm tin; chủ thể tốn lực giữ thế tinh thần với người trên.

**Tự xét**: quyền khí từ phước nền về vùng quyền uy — chủ thể đang chọn dòng truyền dạy hợp đạo, hay đang dùng đạo để đứng cao hơn người trên? Cái khung này còn cho học, hay đã thành toà phán?$p$),

-- 3.3 Phi Khoa nhập Phụ Mẫu ← Phúc Đức
($p$Phụ Mẫu$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Phúc Đức** — Cung Phúc Đức thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ phước nền — quan hệ với cha mẹ, người dạy, sếp có ánh từ chiều sâu tâm linh; dòng truyền dạy mang phẩm của niềm tin, được nhìn thấy có gốc.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ phước nền thành quan hệ thẩm quyền có thanh — chủ thể có người dạy là người tu dưỡng có gu, cha mẹ mang phẩm tâm linh, sếp có đạo riêng. Vốn dòng truyền dạy hiển lộ qua chiều sâu, vai người học trò mang ngôn ngữ tinh tế bên trong, danh nhẹ qua phẩm gốc; người trên với chủ thể có ánh chung từ tầng nội tâm.

**Cách lệch hướng**: Khoa khí từ phước nền treo lên vùng quyền uy hóa thành tô vẽ tâm linh cho dòng truyền dạy — phòng vệ kiểu người dạy là bậc thầy giác ngộ, cha mẹ là bậc hiền nhân. Vùng Phụ Mẫu được phủ lớp ánh đẹp, đo người trên qua phẩm tâm linh thay vì người thật; chủ thể đồng nhất tự ngã với việc có dòng dạy cao siêu trên giấy.

**Tự xét**: khoa khí từ phước nền về vùng quyền uy — chủ thể đang nhận dòng truyền dạy có phẩm thật, hay đang trang trí ánh đẹp lên người trên? Cốt cách quan hệ này còn nguyên khi cởi lớp ánh xuống?$p$),

-- 3.4 Phi Kỵ nhập Phụ Mẫu ← Phúc Đức
($p$Phụ Mẫu$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Phúc Đức** — Cung Phúc Đức thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ phước nền — chiều sâu tâm linh và cội nguồn nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh nội tâm, không buông được phần linh hồn.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ phước nền thành chiều sâu không lướt — chủ thể ở lại lâu với khuôn cha mẹ, làm việc với di sản tâm linh của người dạy, không bỏ rơi câu hỏi gốc về dòng truyền dạy. Vốn quan hệ trục trên có khối nặng nội tâm, vai người học trò bền qua khúc rạn linh hồn, kiên trì với một dòng dạy dù nó có vùng tối.

**Cách lệch hướng**: Kỵ khí từ phước nền đeo vùng quyền uy hóa thành dây neo nghiệp truyền — phòng vệ kiểu mang lo của tổ tiên đặt lên cha mẹ thật, neo bản thể vào chấn thương dòng họ. Vùng Phụ Mẫu thành nơi trầm tích tâm linh ứ đọng, mọi người dạy được cảm nhận qua nỗi sợ cũ; chủ thể đồng nhất quan hệ trục trên với vết thương cội nguồn.

**Tự xét**: kỵ khí từ phước nền về vùng quyền uy — chủ thể đang chữa lành dòng nghiệp truyền, hay đang để di sản tâm linh đè lên người trên trước mặt? Cái ai bên trong còn phân biệt được người dạy thật và bóng tổ tiên?$p$),

-- =====================================================================
-- 4. Phụ Mẫu ← Điền Trạch
-- =====================================================================

-- 4.1 Phi Lộc nhập Phụ Mẫu ← Điền Trạch
($p$Phụ Mẫu$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Điền Trạch** — Cung Điền Trạch thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ kho và lãnh địa — không gian sống, gia đạo, tài sản dài bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có nền vật chất êm.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ kho thành quan hệ trục trên có chỗ đứng — chủ thể được cha mẹ chu cấp không gồng, người dạy có nơi gặp ổn định, sếp giữ vai trò dài. Vốn dòng truyền dạy có nền lãnh địa, vai người học trò không phải lo cơm áo trong khi học; quan hệ thẩm quyền lưu thông qua kênh có nơi chốn, tin cậy bồi đắp qua thời gian ở chung tần số.

**Cách lệch hướng**: Lộc khí từ kho đổ vào vùng quyền uy hóa thành quan hệ qua tài sản — phòng vệ kiểu thừa kế làm dây nối, neo dòng truyền dạy vào chu cấp. Chủ thể được cha mẹ nuôi dài mà không tách, người dạy được giữ qua kênh vật chất, sếp được chiều bằng tiện nghi; vùng Phụ Mẫu chảy lộc mà không có cốt riêng, người trên với chủ thể qua đồ chứ không qua phẩm.

**Tự xét**: lộc khí từ kho về vùng quyền uy — chủ thể đang được dòng truyền dạy nuôi đúng phẩm, hay đang để tài sản làm cầu trục trên? Quan hệ này còn cốt cách, hay đã neo vào nơi chốn?$p$),

-- 4.2 Phi Quyền nhập Phụ Mẫu ← Điền Trạch
($p$Phụ Mẫu$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Điền Trạch** — Cung Điền Trạch thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ lãnh địa — không gian sống, gia đạo, kho tích đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính lãnh thổ định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ lãnh địa thành cốt cấu trúc — chủ thể có khung không gian rõ với cha mẹ, đặt được luật nhà với người dạy đến chơi, có nơi đối thoại có quy với sếp. Vốn dòng truyền dạy có cấu trúc lãnh thổ, vai người học trò biết đứng trong vùng đất của mình; quan hệ thẩm quyền có khung gia đạo nâng đỡ, không lẫn vùng riêng-chung.

**Cách lệch hướng**: Quyền khí từ lãnh địa siết vùng quyền uy hóa thành dùng nhà làm đòn bẩy với người trên — phòng vệ kiểu chủ nhà cứng, neo cái tôi vào việc người trên phải vào sân mình. Vùng Phụ Mẫu thành lãnh thổ phân định, cha mẹ-người dạy-sếp được đo bằng việc có tôn quy của chủ thể không; dòng truyền dạy bị bóp lại trong khung lãnh địa.

**Tự xét**: quyền khí từ lãnh địa về vùng quyền uy — chủ thể đang dựng tương quan có nền, hay đang dùng nhà làm sàn áp người trên? Cái khung lãnh thổ này còn cho học, hay đã thành chỗ trị?$p$),

-- 4.3 Phi Khoa nhập Phụ Mẫu ← Điền Trạch
($p$Phụ Mẫu$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Điền Trạch** — Cung Điền Trạch thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ lãnh địa — không gian sống, gia đạo, kho tích mang phẩm trong quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua nơi chốn, được nhìn thấy qua nền lãnh thổ.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ lãnh địa thành quan hệ có thanh nơi chốn — chủ thể đón người dạy tại không gian có gu, gia đạo nhìn vào có nét, sếp bước vào nhà thấy phẩm. Vốn dòng truyền dạy hiển lộ qua tần số nơi ở, vai người học trò có lãnh thổ đẹp đỡ phẩm; quan hệ thẩm quyền mang ánh chung của lãnh địa, danh nhẹ qua nơi chủ thể neo gốc.

**Cách lệch hướng**: Khoa khí từ lãnh địa treo lên vùng quyền uy hóa thành sống vì cái nhìn của người trên vào nhà — phòng vệ kiểu bày biện đón sếp, người dạy, neo tự ngã vào ấn tượng người trên có với lãnh thổ mình. Vùng Phụ Mẫu được phủ lớp trang trí, đo cốt cách qua mặt nổi của không gian; dòng truyền dạy thành sàn diễn bài trí.

**Tự xét**: khoa khí từ lãnh địa về vùng quyền uy — chủ thể đang sống trong tần số đẹp thật, hay đang dựng cảnh đón người trên? Cốt cách quan hệ này còn khi cởi lớp bày biện?$p$),

-- 4.4 Phi Kỵ nhập Phụ Mẫu ← Điền Trạch
($p$Phụ Mẫu$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Điền Trạch** — Cung Điền Trạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ lãnh địa — không gian sống, gia đạo, kho tích nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh nơi chốn, không buông được phần đất nền.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ lãnh địa thành chiều sâu gắn bó — chủ thể bền với cha mẹ qua việc giữ nhà, ở lại với người dạy có nơi cố định, không nhảy sếp khi lãnh thổ chưa ổn. Vốn dòng truyền dạy có rễ ăn vào đất, vai người học trò trung thành kiểu có nơi chốn; quan hệ thẩm quyền dày qua việc cùng giữ một tần số sống dài hạn.

**Cách lệch hướng**: Kỵ khí từ lãnh địa đeo vùng quyền uy hóa thành dây nợ nơi chốn — phòng vệ kiểu mắc kẹt trong nhà cha mẹ, neo bản thể vào lãnh thổ người trên đặt sẵn. Vùng Phụ Mẫu thành nơi không thoát, sếp gắn với chỗ làm cũ, người dạy gắn với địa điểm cũ; chủ thể đồng nhất quan hệ trục trên với mảnh đất nén kín, đối tượng tan thì cảm thấy cốt cách cũng tan.

**Tự xét**: kỵ khí từ lãnh địa về vùng quyền uy — chủ thể đang gắn bó sâu, hay đang dùng nơi chốn buộc dòng truyền dạy lại? Cái ai bên trong còn nguyên khi tưởng tượng rời khỏi lãnh thổ này?$p$),

-- =====================================================================
-- 5. Phụ Mẫu ← Quan Lộc
-- =====================================================================

-- 5.1 Phi Lộc nhập Phụ Mẫu ← Quan Lộc
($p$Phụ Mẫu$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Quan Lộc** — Cung Quan Lộc thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vai trò công cộng — sự nghiệp, vị trí xã hội bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy chảy về qua kênh đóng góp, không qua nỗ lực kéo trực tiếp.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ vai trò thành quan hệ trục trên có nền nghề — chủ thể được người dạy tự tìm đến qua công việc, sếp xuất hiện như đối tác dài, cha mẹ tự hào trong âm thầm. Vốn dòng truyền dạy lan vào qua phẩm hành động, vai người học trò có duyên với người trên qua việc làm tử tế; tin cậy bồi đắp dài qua kênh nghề, lộc tới qua dụng tài chứ không qua phô.

**Cách lệch hướng**: Lộc khí từ vai trò đổ vào vùng quyền uy hóa thành đổi việc lấy quan hệ — phòng vệ kiểu cống hiến cho người dạy để được dìu, neo bản thể vào đóng góp được người trên ghi nhận. Vùng Phụ Mẫu chảy lộc mà chủ thể không tích cốt riêng, dòng truyền dạy thấm qua kênh phục vụ; quan hệ với cha mẹ-sếp đầy nhưng đường về cốt cách hụt.

**Tự xét**: lộc khí từ vai trò về vùng quyền uy — chủ thể đang đứng đúng phẩm trong sự nghiệp, hay đang dùng việc làm để đổi lấy ấm áp của người trên? Quan hệ này còn cốt mình, hay đã hóa kênh đổi?$p$),

-- 5.2 Phi Quyền nhập Phụ Mẫu ← Quan Lộc
($p$Phụ Mẫu$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Quan Lộc** — Cung Quan Lộc thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vai trò công cộng — sự nghiệp, vị trí trong tổ chức đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính sàn nghề nghiệp định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ vai trò thành cốt nghề trong quan hệ trục trên — chủ thể đối thoại với cha mẹ qua tư cách người làm nghề, đặt khung làm việc với người dạy, đối ứng sếp như đồng nghiệp. Vốn dòng truyền dạy có cấu trúc nghề, vai người học trò có vị thế trong tổ chức; quan hệ thẩm quyền có lực dựng từ phẩm hành động chứ không từ vai con.

**Cách lệch hướng**: Quyền khí từ vai trò siết vùng quyền uy hóa thành dùng chức danh áp người trên — phòng vệ kiểu mang vị thế nghề về đặt lên cha mẹ, đo người dạy qua hệ phân cấp công việc. Vùng Phụ Mẫu thành sàn so vai, sếp được kiểm tra-không-yên về thẩm quyền, cha mẹ bị giáo huấn ngược; chủ thể tốn lực giữ thế nghề trong vùng đáng lẽ là chỗ học.

**Tự xét**: quyền khí từ vai trò về vùng quyền uy — chủ thể đang dựng tương quan trưởng thành qua nghề, hay đang lấy chức danh đứng trên người trên? Cái cốt nghề này còn để học, hay đã thành đòn?$p$),

-- 5.3 Phi Khoa nhập Phụ Mẫu ← Quan Lộc
($p$Phụ Mẫu$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Quan Lộc** — Cung Quan Lộc thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vai trò công cộng — sự nghiệp, danh nghề mang phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua chính phẩm hành động ngoài xã hội.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ vai trò thành quan hệ thẩm quyền có thanh nghề — chủ thể được người dạy công nhận qua thành tựu sạch, cha mẹ thấy tự hào qua dấu ấn nghề, sếp coi như đồng nghiệp có tên. Vốn dòng truyền dạy hiển lộ qua phẩm việc làm, vai người học trò có ngôn ngữ tinh tế của nghề; danh nhẹ qua phẩm đóng góp, người trên với chủ thể có ánh chung từ sàn xã hội.

**Cách lệch hướng**: Khoa khí từ vai trò treo lên vùng quyền uy hóa thành mang thành tích về khoe — phòng vệ kiểu đứa con thành đạt, neo tự ngã vào việc người trên thấy mình có mặt trên báo. Vùng Phụ Mẫu được phủ lớp công trạng, đo cốt cách qua việc cha mẹ-sếp-người dạy có tự hào không; dòng truyền dạy thành sân khấu trình diễn thành tích.

**Tự xét**: khoa khí từ vai trò về vùng quyền uy — chủ thể đang xứng đáng được người trên thấy, hay đang sống cho việc họ tự hào? Cốt cách quan hệ này còn nguyên khi không có thành tích mới?$p$),

-- 5.4 Phi Kỵ nhập Phụ Mẫu ← Quan Lộc
($p$Phụ Mẫu$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Quan Lộc** — Cung Quan Lộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vai trò công cộng — sự nghiệp, áp lực vị trí nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh nghề, không buông được phần phẩm hành động.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ vai trò thành chiều sâu trung thành nghề-người — chủ thể bền với người dạy qua khúc khó của công việc, ở lại lâu với sếp khi tổ chức rạn, không bỏ rơi cha mẹ khi nghề đụng tường. Vốn dòng truyền dạy có khối nặng từ vai trò, vai người học trò có trọng lượng qua việc cùng chịu áp lực sự nghiệp với người trên.

**Cách lệch hướng**: Kỵ khí từ vai trò đeo vùng quyền uy hóa thành đổ áp lực nghề lên người trên — phòng vệ kiểu mang áp lực công việc về thành cách giao tiếp với cha mẹ, neo cảm xúc nghề vào quan hệ thẩm quyền. Vùng Phụ Mẫu thành nơi xả gánh sự nghiệp, người dạy bị biến thành nhà trị liệu nghề; chủ thể đồng nhất quan hệ trục trên với nỗi nặng của công việc.

**Tự xét**: kỵ khí từ vai trò về vùng quyền uy — chủ thể đang gắn bó sâu với người trên qua nghề, hay đang dùng họ làm chỗ trút áp lực? Cái ai bên trong còn phân biệt được người và sàn nghề?$p$),

-- =====================================================================
-- 6. Phụ Mẫu ← Nô Bộc
-- =====================================================================

-- 6.1 Phi Lộc nhập Phụ Mẫu ← Nô Bộc
($p$Phụ Mẫu$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Nô Bộc** — Cung Nô Bộc thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ bạn hữu và đồng đội — vốn quan hệ ngang hàng bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy được mạng lưới đời sống xã hội rót lộc xuống.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ bạn hữu thành quan hệ trục trên có cầu — chủ thể gặp người dạy qua bạn giới thiệu, sếp đến từ mạng quan hệ ngang, cha mẹ mềm hơn khi thấy chủ thể có vòng xã hội tử tế. Vốn dòng truyền dạy mở qua bạn đồng hành, vai người học trò có duyên với người trên qua kênh trung gian sạch; lộc tới qua đối tác chứ không qua tự xin.

**Cách lệch hướng**: Lộc khí từ bạn hữu đổ vào vùng quyền uy hóa thành dựa vào người ngoài để giao tiếp với người trên — phòng vệ kiểu nhờ bạn nói thay với cha mẹ, neo quan hệ trục trên vào trung gian. Vùng Phụ Mẫu chảy lộc qua người khác mà chủ thể không trực tiếp đứng, dòng truyền dạy thấm qua tay thứ ba; cốt cách tự đối thoại với người trên hụt một khoảng.

**Tự xét**: lộc khí từ bạn hữu về vùng quyền uy — chủ thể đang được mạng xã hội dìu đến đúng người trên, hay đang để bạn làm cầu thay phần phải tự đứng? Quan hệ này còn cốt mình, hay đã hóa qua tay?$p$),

-- 6.2 Phi Quyền nhập Phụ Mẫu ← Nô Bộc
($p$Phụ Mẫu$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Nô Bộc** — Cung Nô Bộc thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ bạn hữu — vốn quan hệ ngang hàng đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính mạng lưới xã hội định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ bạn hữu thành cốt đối thoại có hậu thuẫn — chủ thể đặt được ranh giới với cha mẹ vì có vòng đồng đội, đối ứng người dạy với tư cách người có cộng đồng, đứng giữa sếp với phẩm của bạn bên cạnh. Vốn dòng truyền dạy có cấu trúc do mạng xã hội nâng đỡ, vai người học trò không lẻ loi trước người trên; quan hệ thẩm quyền có lực qua việc đứng giữa đồng nghiệp.

**Cách lệch hướng**: Quyền khí từ bạn hữu siết vùng quyền uy hóa thành kéo phe đối lại người trên — phòng vệ kiểu lấy nhóm áp cha mẹ, dùng đồng đội bác người dạy, neo cái tôi vào đa số. Vùng Phụ Mẫu thành chiến tuyến, dòng truyền dạy bị mạng lưới ngang hàng đẩy lùi; chủ thể tốn lực giữ thế nhóm thay vì học trực tiếp từ trục trên.

**Tự xét**: quyền khí từ bạn hữu về vùng quyền uy — chủ thể đang dựng tương quan có nền cộng đồng, hay đang dùng phe áp người trên? Cái khung này còn để học, hay đã thành sàn đối đầu?$p$),

-- 6.3 Phi Khoa nhập Phụ Mẫu ← Nô Bộc
($p$Phụ Mẫu$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Nô Bộc** — Cung Nô Bộc thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ bạn hữu — vốn quan hệ ngang hàng tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua việc chủ thể đứng trong vòng người tử tế.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ bạn hữu thành quan hệ thẩm quyền có thanh ngang — chủ thể được người dạy để ý vì vòng bạn có gu, được sếp tin vì đứng giữa cộng đồng có tên, được cha mẹ yên tâm vì có người chung quanh. Vốn dòng truyền dạy hiển lộ qua bạn cùng tần số, vai người học trò có ngôn ngữ tinh tế của vòng đồng đẳng; danh nhẹ qua phẩm bạn bên cạnh.

**Cách lệch hướng**: Khoa khí từ bạn hữu treo lên vùng quyền uy hóa thành mượn ánh bạn để được người trên duyệt — phòng vệ kiểu khoe vòng quan hệ, neo tự ngã vào việc cha mẹ-sếp thấy mình có người sang. Vùng Phụ Mẫu được phủ lớp ánh từ bạn, đo cốt cách qua bạn của mình thay vì phẩm thật; dòng truyền dạy thấm qua kênh khoe chỗ đứng xã hội.

**Tự xét**: khoa khí từ bạn hữu về vùng quyền uy — chủ thể đang được nhìn qua phẩm thật của vòng tử tế, hay đang mượn ánh bạn cho người trên thấy? Cốt cách quan hệ này còn nguyên khi đứng một mình?$p$),

-- 6.4 Phi Kỵ nhập Phụ Mẫu ← Nô Bộc
($p$Phụ Mẫu$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Nô Bộc** — Cung Nô Bộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ bạn hữu — vốn quan hệ ngang hàng nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh từ người ngoài, không buông được phần xã hội.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ bạn hữu thành chiều sâu chia sẻ trục trên — chủ thể không lướt qua câu chuyện cha mẹ với bạn thân, ở lại lâu với khúc khó của người dạy cùng đồng đội. Vốn dòng truyền dạy có khối nặng được bạn cùng giữ, vai người học trò có chiều sâu khi nói về người trên trong vòng tin cậy; sự gắn bó với người trên dày qua tấm gương phản chiếu của bạn.

**Cách lệch hướng**: Kỵ khí từ bạn hữu đeo vùng quyền uy hóa thành tin lời bạn về người trên hơn người trên thật — phòng vệ kiểu dùng phán xét cộng đồng đo cha mẹ, neo cảm xúc vào câu chuyện vòng ngoài kể. Vùng Phụ Mẫu thành nơi nhận trọng lượng từ tin đồn, người dạy-sếp được cảm nhận qua lớp cảm xúc bạn bè đặt sẵn; chủ thể đồng nhất quan hệ trục trên với chấn thương kể lại.

**Tự xét**: kỵ khí từ bạn hữu về vùng quyền uy — chủ thể đang được vòng tin cậy chia gánh, hay đang để mạng lưới định nghĩa người trên thay mình? Cái ai bên trong còn nghe được người trên thật?$p$),

-- =====================================================================
-- 7. Phụ Mẫu ← Thiên Di
-- =====================================================================

-- 7.1 Phi Lộc nhập Phụ Mẫu ← Thiên Di
($p$Phụ Mẫu$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Thiên Di** — Cung Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng đi xa và sân ngoại — chuyển dịch, môi trường mới, người xứ lạ bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy lan vào qua kênh ra ngoài thế giới.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Thiên Di thành quan hệ trục trên có chiều mở — chủ thể gặp người dạy qua chuyến đi, sếp xuất hiện ở môi trường mới, cha mẹ hiểu mình hơn khi thấy mình ngoài đời. Vốn dòng truyền dạy đến qua chuyển động, vai người học trò có duyên với người trên ở vùng xa nhà; lộc tới qua việc bước ra, tin cậy bồi đắp qua kênh không quen.

**Cách lệch hướng**: Lộc khí từ Thiên Di đổ vào vùng quyền uy hóa thành phải đi xa mới gặp được người trên đúng — phòng vệ kiểu chỉ kết nối với cha mẹ-sếp khi không ở chung không gian, neo dòng truyền dạy vào khoảng cách. Vùng Phụ Mẫu chảy lộc qua kênh xa, mà gần lại thì kẹt; chủ thể đầu tư bản năng vào việc rời đi để được dìu, không học cách ở.

**Tự xét**: lộc khí từ vùng đi xa về vùng quyền uy — chủ thể đang để chuyển động dìu dòng truyền dạy, hay đang dùng khoảng cách làm điều kiện để được nuôi? Quan hệ này còn cốt mình khi đứng yên?$p$),

-- 7.2 Phi Quyền nhập Phụ Mẫu ← Thiên Di
($p$Phụ Mẫu$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Thiên Di** — Cung Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng đi xa — môi trường ngoài, kinh nghiệm xứ lạ đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính tầm nhìn mở rộng định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Thiên Di thành cốt đối thoại có biên độ — chủ thể đem cái nhìn từ ngoài về đặt lại tương quan với cha mẹ, có khung từ trải nghiệm xứ lạ để đối ứng người dạy, đứng giữa sếp với tư cách người đã đi nhiều. Vốn dòng truyền dạy có cấu trúc do thế giới mở nâng đỡ, vai người học trò có lực tự đứng nhờ ngữ cảnh rộng.

**Cách lệch hướng**: Quyền khí từ Thiên Di siết vùng quyền uy hóa thành mang chuẩn ngoài về áp người trong — phòng vệ kiểu so cha mẹ với nước ngoài, đo người dạy bằng tiêu chuẩn xa, neo cái tôi vào việc đã thấy nhiều hơn. Vùng Phụ Mẫu thành sàn so chuẩn, dòng truyền dạy bị bác trước khi nghe nếu không khớp khung mở; chủ thể tốn lực giữ thế người-từng-đi.

**Tự xét**: quyền khí từ vùng đi xa về vùng quyền uy — chủ thể đang dựng tương quan có chiều rộng, hay đang dùng tầm nhìn xa làm cớ đứng cao hơn người trên? Cái khung này còn để học, hay đã thành thước đo?$p$),

-- 7.3 Phi Khoa nhập Phụ Mẫu ← Thiên Di
($p$Phụ Mẫu$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Thiên Di** — Cung Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng đi xa — môi trường ngoài, danh ngoài địa giới tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua việc chủ thể được biết đến ngoài vùng quen.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Thiên Di thành quan hệ thẩm quyền có thanh ngoài biên — chủ thể được người dạy để ý vì có dấu ấn ở vùng xa, sếp tôn trọng vì có tên ở thị trường khác, cha mẹ tự hào âm thầm qua việc con được biết ngoài làng. Vốn dòng truyền dạy hiển lộ qua phẩm xứ lạ, vai người học trò mang ngôn ngữ tinh tế của thế giới mở; danh nhẹ qua phẩm xa.

**Cách lệch hướng**: Khoa khí từ Thiên Di treo lên vùng quyền uy hóa thành mượn danh xa về khoe người gần — phòng vệ kiểu gửi tin tức ngoài về để cha mẹ-sếp thấy mình có giá, neo tự ngã vào việc người trên trong nhà công nhận qua kênh ngoài. Vùng Phụ Mẫu được phủ lớp ánh xứ lạ, đo cốt cách qua việc người trong có nể danh ngoài không.

**Tự xét**: khoa khí từ vùng đi xa về vùng quyền uy — chủ thể đang được nhìn qua phẩm thật của hành trình, hay đang mượn ánh xa để người gần duyệt? Cốt cách quan hệ này còn nguyên không cần danh ngoài?$p$),

-- 7.4 Phi Kỵ nhập Phụ Mẫu ← Thiên Di
($p$Phụ Mẫu$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Thiên Di** — Cung Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng đi xa — chuyển dịch, xa cách, môi trường ngoài nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh khoảng cách, không buông được phần xa-gần.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Thiên Di thành chiều sâu giữ kết nối qua khoảng cách — chủ thể không bỏ rơi cha mẹ dù xa nhà, ở lại với người dạy qua chuyển dịch, bền với sếp dù ngữ cảnh đổi. Vốn dòng truyền dạy có khối nặng vượt biên, vai người học trò có trọng lượng giữ trục trên qua chuyển động; gắn bó kiểu rễ căng theo dây dài.

**Cách lệch hướng**: Kỵ khí từ Thiên Di đeo vùng quyền uy hóa thành nỗi nặng xa cách — phòng vệ kiểu mang tội rời cha mẹ, neo bản thể vào cảm giác đã bỏ người trên ở lại. Vùng Phụ Mẫu thành nơi đong nỗi nhớ và nỗi áy náy chuyển động, người dạy cũ thành dây kéo về, sếp xa thành vết tiếc; chủ thể đồng nhất quan hệ trục trên với khoảng trống địa lý.

**Tự xét**: kỵ khí từ vùng đi xa về vùng quyền uy — chủ thể đang giữ trục trên qua khoảng cách có sức, hay đang dùng nỗi nhớ làm dây buộc? Cái ai bên trong còn thấy mình ngoài vai người-đã-đi?$p$),

-- =====================================================================
-- 8. Phụ Mẫu ← Tật Ách
-- =====================================================================

-- 8.1 Phi Lộc nhập Phụ Mẫu ← Tật Ách
($p$Phụ Mẫu$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Tật Ách** — Cung Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng thân tâm và chấn thương ngầm — sức khỏe, vô thức, vùng tổn thương kín bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có lộc rót xuống từ chiều sâu ẩn của thân.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Tật Ách thành quan hệ trục trên có chiều thân thể — chủ thể được người trên chăm khi đau, gặp người dạy đúng lúc thân kiệt, có sếp hiểu nhịp sinh học. Vốn dòng truyền dạy đến qua kênh thân tâm, vai người học trò được dìu qua chính khúc cơ thể không ổn; quan hệ thẩm quyền lưu thông qua kênh chiêu nghiệm, tin cậy từ việc cùng đi qua khúc khó của thân.

**Cách lệch hướng**: Lộc khí từ Tật Ách đổ vào vùng quyền uy hóa thành dùng chấn thương làm cầu kết nối — phòng vệ kiểu phải đau mới được người trên dìu, neo quan hệ vào trạng thái cần được chăm. Vùng Phụ Mẫu chảy lộc qua kênh khổ, dòng truyền dạy thấm qua chiều bệnh; chủ thể đầu tư bản năng vào việc kẹt thân để được ấm.

**Tự xét**: lộc khí từ thân tâm về vùng quyền uy — chủ thể đang được dòng truyền dạy nuôi qua chiều sâu thân, hay đang dùng cơn đau làm kênh xin được dìu? Quan hệ này còn cốt mình khi thân yên?$p$),

-- 8.2 Phi Quyền nhập Phụ Mẫu ← Tật Ách
($p$Phụ Mẫu$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Tật Ách** — Cung Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng thân tâm — thân thể, vô thức, chấn thương ngầm đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính tầng kín của thân định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Tật Ách thành cốt đối thoại có nhịp thân — chủ thể đặt được ranh giới với cha mẹ qua cảm nhận cơ thể, đối ứng người dạy theo nhịp sinh học, đứng giữa sếp với tư cách người biết tự bảo vệ thân. Vốn dòng truyền dạy có cấu trúc do tầng thân tâm nâng đỡ, vai người học trò có lực tự đứng từ trong cơ thể.

**Cách lệch hướng**: Quyền khí từ Tật Ách siết vùng quyền uy hóa thành áp chấn thương ngầm lên người trên — phòng vệ kiểu đem ám ảnh kín đặt khung cho cha mẹ, dùng nỗi đau cũ để bác người dạy, neo cái tôi vào việc tự bảo vệ trước thẩm quyền. Vùng Phụ Mẫu thành sàn cảnh giác, dòng truyền dạy bị tầng kín nội tâm chặn ngay đầu.

**Tự xét**: quyền khí từ thân tâm về vùng quyền uy — chủ thể đang dựng tương quan có chiều thân, hay đang dùng nỗi đau cũ làm khung phòng vệ với người trên? Cái khung này còn cho học, hay đã thành áo giáp?$p$),

-- 8.3 Phi Khoa nhập Phụ Mẫu ← Tật Ách
($p$Phụ Mẫu$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Tật Ách** — Cung Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng thân tâm — thân thể, vô thức, chiêm nghiệm khổ tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua chiều sâu thân tâm chủ thể đi qua.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Tật Ách thành quan hệ thẩm quyền có thanh chiêm nghiệm — chủ thể được người dạy coi trọng vì đã làm việc với chấn thương mình, sếp lắng nghe vì có chiều sâu thân, cha mẹ thấy được phần con đã trưởng thành qua khổ. Vốn dòng truyền dạy hiển lộ qua phẩm chữa lành, vai người học trò mang ngôn ngữ tinh tế của tầng thân tâm; danh nhẹ qua phẩm đã đi qua khúc khó.

**Cách lệch hướng**: Khoa khí từ Tật Ách treo lên vùng quyền uy hóa thành đem chấn thương ra trưng — phòng vệ kiểu mượn câu chuyện vết thương để được người trên nhìn, neo tự ngã vào nhãn người-đã-đau. Vùng Phụ Mẫu được phủ ánh khổ đẹp, đo cốt cách qua việc người trên có cảm động không; dòng truyền dạy thấm qua kênh trình bày tổn thương.

**Tự xét**: khoa khí từ thân tâm về vùng quyền uy — chủ thể đang để chiều sâu thật được người trên thấy, hay đang dùng vết thương làm kênh được công nhận? Cốt cách quan hệ này còn nguyên khi không kể chuyện đau?$p$),

-- 8.4 Phi Kỵ nhập Phụ Mẫu ← Tật Ách
($p$Phụ Mẫu$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Tật Ách** — Cung Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng thân tâm — chấn thương ngầm, ám ảnh vô thức nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi tích tụ dư chấn của tầng kín, không buông được phần thân tâm.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Tật Ách thành chiều sâu nguyên thủy — chủ thể ở lại lâu với khuôn mẫu cha mẹ in lên cơ thể, làm việc với người dạy như nơi chữa dòng nghiệp truyền, không lướt qua phần thân tâm trong quan hệ thẩm quyền. Vốn dòng truyền dạy có khối từ tầng vô thức, vai người học trò có trọng lượng nội tâm sâu khi tiếp xúc người trên.

**Cách lệch hướng**: Kỵ khí từ Tật Ách đeo vùng quyền uy hóa thành chấn thương ngầm phóng lên hình mẫu người trên — phòng vệ kiểu mọi cha mẹ-sếp-người dạy đều mang gương mặt cũ, ám hóa quan hệ thẩm quyền thành sân lặp lại tổn thương sớm. Vùng Phụ Mẫu thành nơi nguyên thủy phun lên, người trên thật bị che bởi bóng cha mẹ vô thức; chủ thể không phân biệt được hiện tại với quá khứ.

**Tự xét**: kỵ khí từ thân tâm về vùng quyền uy — chủ thể đang chữa lành dòng nghiệp truyền qua quan hệ trục trên, hay đang để vô thức điều khiển cách nhìn người trên? Cái ai bên trong còn thấy người dạy thật ngoài bóng cũ?$p$),

-- =====================================================================
-- 9. Phụ Mẫu ← Tài Bạch
-- =====================================================================

-- 9.1 Phi Lộc nhập Phụ Mẫu ← Tài Bạch
($p$Phụ Mẫu$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Tài Bạch** — Cung Tài Bạch thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng tài tinh — dòng tiền, sức lưu chuyển vật chất bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy được chính kênh tài lộc rót xuống.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Tài Bạch thành quan hệ trục trên có nền vật chất êm — chủ thể có khả năng phụng dưỡng cha mẹ không gồng, đầu tư vào học với người dạy không chần chừ, mời sếp gặp gỡ qua kênh tài tinh tế. Vốn dòng truyền dạy có nhiên liệu vật chất, vai người học trò không bị tài hạn cản; lộc tài thấm vào quan hệ thẩm quyền qua phẩm dụng tài, tin cậy bồi đắp qua việc giúp được khi cần.

**Cách lệch hướng**: Lộc khí từ Tài Bạch đổ vào vùng quyền uy hóa thành dùng tiền làm cầu nối với người trên — phòng vệ kiểu chu cấp để được chấp nhận, neo quan hệ trục trên vào kênh tài. Vùng Phụ Mẫu chảy lộc qua dòng tiền, dòng truyền dạy thấm qua giao dịch; chủ thể đầu tư bản năng vào tài để mua sự dìu, cốt cách quan hệ thật hụt một khoảng.

**Tự xét**: lộc khí từ tài tinh về vùng quyền uy — chủ thể đang chia tài qua phẩm với người trên, hay đang dùng tiền làm kênh được dìu? Quan hệ này còn cốt mình khi rút phần vật chất ra?$p$),

-- 9.2 Phi Quyền nhập Phụ Mẫu ← Tài Bạch
($p$Phụ Mẫu$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Tài Bạch** — Cung Tài Bạch thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng tài tinh — dòng tiền, vật chất đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính sàn vật chất định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Tài Bạch thành cốt đối thoại có nền tài — chủ thể đặt được ranh giới với cha mẹ qua tự lập tài chính, đối ứng người dạy như đối tác có chi trả, đứng giữa sếp với phẩm người tự đứng được vật chất. Vốn dòng truyền dạy có cấu trúc do tài tinh nâng đỡ, vai người học trò có lực tự đứng từ kho riêng.

**Cách lệch hướng**: Quyền khí từ Tài Bạch siết vùng quyền uy hóa thành dùng tiền áp người trên — phòng vệ kiểu lấy chi phối tài làm thước đo cha mẹ, đo người dạy qua giá trả, neo cái tôi vào việc đã chu cấp ngược lại. Vùng Phụ Mẫu thành sàn giao dịch, dòng truyền dạy bị tài lực nén ngay đầu; chủ thể tốn lực giữ thế người-trả-tiền với người-cho-dạy.

**Tự xét**: quyền khí từ tài tinh về vùng quyền uy — chủ thể đang dựng tương quan có nền tự lập, hay đang dùng tài làm đòn với người trên? Cái khung này còn để học, hay đã thành sàn giao dịch?$p$),

-- 9.3 Phi Khoa nhập Phụ Mẫu ← Tài Bạch
($p$Phụ Mẫu$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Tài Bạch** — Cung Tài Bạch thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng tài tinh — dòng tiền, phẩm dụng tài tỏa thanh vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua phẩm cách tiêu dùng và cách giữ tài.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Tài Bạch thành quan hệ thẩm quyền có thanh tài — chủ thể được người dạy coi trọng vì cách dụng tài có gu, sếp tôn vì kỷ luật vật chất, cha mẹ yên vì con biết tiêu có phẩm. Vốn dòng truyền dạy hiển lộ qua phong cách tài, vai người học trò mang ngôn ngữ tinh tế của vùng tiền tài; danh nhẹ qua phẩm tiền sạch.

**Cách lệch hướng**: Khoa khí từ Tài Bạch treo lên vùng quyền uy hóa thành phô tài cho người trên thấy — phòng vệ kiểu khoe sự thành công vật chất với cha mẹ, neo tự ngã vào việc người trên nhìn ra mình có tài. Vùng Phụ Mẫu được phủ lớp ánh tài, đo cốt cách qua việc cha mẹ-sếp-người dạy có ấn tượng về tài lực không; dòng truyền dạy thấm qua kênh đo bằng tiền.

**Tự xét**: khoa khí từ tài tinh về vùng quyền uy — chủ thể đang có phẩm dụng tài thật được người trên thấy, hay đang trưng tài cho họ duyệt? Cốt cách quan hệ này còn nguyên không cần phô tài?$p$),

-- 9.4 Phi Kỵ nhập Phụ Mẫu ← Tài Bạch
($p$Phụ Mẫu$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Tài Bạch** — Cung Tài Bạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng tài tinh — dòng tiền, ám về tài nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh vật chất, không buông được phần tiền-bạc.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Tài Bạch thành chiều sâu trách nhiệm tài với người trên — chủ thể không lướt qua phần phụng dưỡng cha mẹ, ở lại lâu với cam kết tài với người dạy, bền với sếp qua khúc tài khó. Vốn dòng truyền dạy có khối từ trách nhiệm vật chất, vai người học trò có trọng lượng qua việc gánh phần tài cùng người trên.

**Cách lệch hướng**: Kỵ khí từ Tài Bạch đeo vùng quyền uy hóa thành nợ tài đè quan hệ — phòng vệ kiểu mang gánh tài cha mẹ đặt sẵn, neo bản thể vào kỳ vọng vật chất từ người trên. Vùng Phụ Mẫu thành sổ nợ vô hình, người dạy được nhớ qua khoản đã trả, sếp được giữ qua tiền lương; chủ thể đồng nhất quan hệ trục trên với áp lực vật chất kín, đối tượng tài hụt thì cảm thấy quan hệ tan.

**Tự xét**: kỵ khí từ tài tinh về vùng quyền uy — chủ thể đang gánh phần tài có trách nhiệm, hay đang để dòng tiền buộc dòng truyền dạy lại? Cái ai bên trong còn nguyên khi tách phần tài ra?$p$),

-- =====================================================================
-- 10. Phụ Mẫu ← Tử Tức
-- =====================================================================

-- 10.1 Phi Lộc nhập Phụ Mẫu ← Tử Tức
($p$Phụ Mẫu$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Tử Tức** — Cung Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng thế hệ sau và sáng tạo — con cái, học trò, mầm sáng tạo bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy chảy ngược lên qua thế hệ kế.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Tử Tức thành quan hệ trục trên có chiều mở qua đời sau — chủ thể có duyên với cha mẹ qua việc làm cha-mẹ chính mình, người dạy được xích lại qua đứa trẻ trong nhà, sếp mềm hơn khi thấy chủ thể nuôi dưỡng người sau. Vốn dòng truyền dạy lưu thông hai chiều, vai người học trò gặp người trên qua chính việc trao tiếp; lộc tới qua kênh thế hệ sau làm cầu.

**Cách lệch hướng**: Lộc khí từ Tử Tức đổ vào vùng quyền uy hóa thành dùng con-cháu-học-trò làm cầu nối — phòng vệ kiểu kết với cha mẹ qua đứa cháu, neo quan hệ trục trên vào trung gian thế hệ sau. Vùng Phụ Mẫu chảy lộc qua đời nhỏ, mà chủ thể-người trên trực tiếp lại kẹt; dòng truyền dạy thấm qua kênh gián tiếp, cốt cách trực thoại hụt.

**Tự xét**: lộc khí từ thế hệ sau về vùng quyền uy — chủ thể đang được dòng truyền dạy nuôi qua việc trao tiếp, hay đang dùng người sau làm cầu thay cho việc tự đối thoại? Quan hệ này còn cốt mình không qua trung gian?$p$),

-- 10.2 Phi Quyền nhập Phụ Mẫu ← Tử Tức
($p$Phụ Mẫu$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Tử Tức** — Cung Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng thế hệ sau — con cái, học trò, dự án sáng tạo đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính việc làm-cha-mẹ định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Tử Tức thành cốt đối thoại đã-thành-người-trên — chủ thể đặt được ranh giới với cha mẹ vì hiểu nỗi làm cha-mẹ, đối ứng người dạy với tư cách người đã từng dạy người khác, đứng giữa sếp với phẩm người-có-trách-nhiệm-thế-hệ. Vốn dòng truyền dạy có cấu trúc do vai trò trao tiếp nâng đỡ, vai người học trò có lực tự đứng nhờ đã ở phía bên kia.

**Cách lệch hướng**: Quyền khí từ Tử Tức siết vùng quyền uy hóa thành áp kinh nghiệm nuôi dạy lên người trên — phòng vệ kiểu giáo huấn cha mẹ về cách làm cha mẹ, neo cái tôi vào việc mình làm khá hơn. Vùng Phụ Mẫu thành sàn so cách dạy, người dạy bị bác bằng phương pháp riêng, sếp bị đo qua chuẩn quản lý của chủ thể; dòng truyền dạy bị thế hệ sau đảo ngôi.

**Tự xét**: quyền khí từ thế hệ sau về vùng quyền uy — chủ thể đang dựng tương quan có chiều thế hệ, hay đang dùng việc làm-cha-mẹ làm thước đo người trên? Cái khung này còn để học, hay đã thành đảo vị?$p$),

-- 10.3 Phi Khoa nhập Phụ Mẫu ← Tử Tức
($p$Phụ Mẫu$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Tử Tức** — Cung Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng thế hệ sau — con cái, học trò, sáng tạo tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua phẩm của đời kế chủ thể nuôi.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Tử Tức thành quan hệ thẩm quyền có thanh trao tiếp — chủ thể được cha mẹ tự hào qua đứa cháu có phẩm, người dạy coi trọng qua học trò chủ thể đào tạo, sếp tôn qua dự án sáng tạo có dấu ấn. Vốn dòng truyền dạy hiển lộ qua phẩm thế hệ kế, vai người học trò có ngôn ngữ tinh tế của người-đã-trao; danh nhẹ qua việc nuôi được người sau.

**Cách lệch hướng**: Khoa khí từ Tử Tức treo lên vùng quyền uy hóa thành mượn phẩm con-cháu-học-trò để được người trên duyệt — phòng vệ kiểu khoe đứa trẻ giỏi với ông bà, neo tự ngã vào việc người trên thấy mình thành công qua đời sau. Vùng Phụ Mẫu được phủ lớp ánh từ thế hệ kế, đo cốt cách qua phẩm của người chủ thể nuôi.

**Tự xét**: khoa khí từ thế hệ sau về vùng quyền uy — chủ thể đang để phẩm của việc trao tiếp được người trên thấy, hay đang dùng đời sau làm phông cho mình? Cốt cách quan hệ này còn nguyên không cần con khoe?$p$),

-- 10.4 Phi Kỵ nhập Phụ Mẫu ← Tử Tức
($p$Phụ Mẫu$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Tử Tức** — Cung Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng thế hệ sau — con cái, học trò, dự án sáng tạo nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh đời kế, không buông được phần thế hệ sau.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Tử Tức thành chiều sâu trách nhiệm dòng — chủ thể không lướt qua phần đời cha mẹ truyền cho, ở lại lâu với câu hỏi cách dạy lại, làm việc với người dạy như nơi xử lý dòng nghiệp truyền. Vốn dòng truyền dạy có khối từ tầng thế hệ, vai người học trò có trọng lượng qua việc cùng giữ chuỗi truyền với người trên.

**Cách lệch hướng**: Kỵ khí từ Tử Tức đeo vùng quyền uy hóa thành thế hệ sau làm thay đổi quan hệ với cha mẹ trong vùng tối — phòng vệ kiểu trách cha mẹ qua việc mình làm cha-mẹ vất vả, neo cảm xúc đời sau vào tổn thương đời trước. Vùng Phụ Mẫu thành sàn tính nợ thế hệ, người dạy được dùng làm gương để chứng cha mẹ thiếu sót; chủ thể đồng nhất quan hệ trục trên với gánh truyền chưa giải.

**Tự xét**: kỵ khí từ thế hệ sau về vùng quyền uy — chủ thể đang chữa lành dòng truyền giữa các đời, hay đang dùng việc làm-cha-mẹ làm bằng chứng tố cha mẹ? Cái ai bên trong còn nguyên ngoài vai con-và-cha-mẹ cùng lúc?$p$),

-- =====================================================================
-- 11. Phụ Mẫu ← Phu Thê
-- =====================================================================

-- 11.1 Phi Lộc nhập Phụ Mẫu ← Phu Thê
($p$Phụ Mẫu$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Phu Thê** — Cung Phu Thê thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng bạn đời — quan hệ đối ngẫu thân mật bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy được tấm gương đời sống đôi rót lộc xuống.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Phu Thê thành quan hệ trục trên có chiều đối ngẫu — chủ thể mềm với cha mẹ hơn nhờ bạn đời làm cầu, gặp người dạy qua duyên đôi, sếp tin hơn khi thấy chủ thể có nền hôn phối ổn. Vốn dòng truyền dạy lan vào qua kênh bạn đời, vai người học trò có duyên với người trên qua hình ảnh người ở cùng; lộc tới qua kênh kết đôi, tin cậy bồi đắp qua hai-người-cùng-đến.

**Cách lệch hướng**: Lộc khí từ Phu Thê đổ vào vùng quyền uy hóa thành dùng bạn đời làm cầu trục trên — phòng vệ kiểu nhờ vợ-chồng nói thay với cha mẹ, neo quan hệ thẩm quyền vào trung gian đôi. Vùng Phụ Mẫu chảy lộc qua đối ngẫu, mà chủ thể tự đối thoại trực tiếp với người trên thì kẹt; cốt cách độc lập trong dòng truyền dạy hụt một khoảng.

**Tự xét**: lộc khí từ bạn đời về vùng quyền uy — chủ thể đang được đôi dìu vào dòng truyền dạy, hay đang để bạn đời làm cầu thay phần phải tự đứng? Quan hệ này còn cốt mình khi đứng một mình trước người trên?$p$),

-- 11.2 Phi Quyền nhập Phụ Mẫu ← Phu Thê
($p$Phụ Mẫu$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Phu Thê** — Cung Phu Thê thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng bạn đời — quan hệ đối ngẫu đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính sàn hôn phối định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Phu Thê thành cốt đối thoại có nền đôi — chủ thể đặt được ranh giới với cha mẹ qua tư cách người đã có gia đình riêng, đối ứng người dạy với phẩm người làm chồng-vợ có cấu trúc, đứng giữa sếp với khung đời tư rõ. Vốn dòng truyền dạy có cấu trúc do hôn phối nâng đỡ, vai người học trò có lực tự đứng nhờ tổ ấm riêng.

**Cách lệch hướng**: Quyền khí từ Phu Thê siết vùng quyền uy hóa thành dùng bạn đời làm đòn với người trên — phòng vệ kiểu kéo bạn đời về phe để áp cha mẹ, neo cái tôi vào việc đã tách khỏi người trên qua hôn phối. Vùng Phụ Mẫu thành chiến tuyến đôi-trên, dòng truyền dạy bị bóp lại trong khung gia đình mới; chủ thể tốn lực giữ thế "đã thuộc về người khác" với người trên.

**Tự xét**: quyền khí từ bạn đời về vùng quyền uy — chủ thể đang dựng tương quan có nền đôi, hay đang dùng hôn phối làm sàn áp người trên? Cái khung này còn cho cha mẹ vào, hay đã thành cửa khóa?$p$),

-- 11.3 Phi Khoa nhập Phụ Mẫu ← Phu Thê
($p$Phụ Mẫu$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Phu Thê** — Cung Phu Thê thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng bạn đời — quan hệ đối ngẫu tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua phẩm của bạn đời chủ thể chọn.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Phu Thê thành quan hệ thẩm quyền có thanh đôi — chủ thể được người dạy coi trọng vì chọn được người ở cùng có phẩm, sếp tin hơn vì thấy đời tư có nét, cha mẹ yên qua việc bạn đời mang lại ánh sạch. Vốn dòng truyền dạy hiển lộ qua phẩm hôn phối, vai người học trò có ngôn ngữ tinh tế của người trong tương quan có gu; danh nhẹ qua phẩm bạn đời.

**Cách lệch hướng**: Khoa khí từ Phu Thê treo lên vùng quyền uy hóa thành mượn phẩm bạn đời để được người trên duyệt — phòng vệ kiểu khoe người yêu trước cha mẹ, neo tự ngã vào việc người trên duyệt qua bạn đời. Vùng Phụ Mẫu được phủ lớp ánh từ đôi, đo cốt cách qua người chủ thể chọn; dòng truyền dạy thấm qua kênh bạn đời thay mình.

**Tự xét**: khoa khí từ bạn đời về vùng quyền uy — chủ thể đang để phẩm đôi thật được người trên thấy, hay đang dùng bạn đời làm phông cho cốt cách mình? Cốt cách quan hệ này còn nguyên không qua người ở cùng?$p$),

-- 11.4 Phi Kỵ nhập Phụ Mẫu ← Phu Thê
($p$Phụ Mẫu$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Phu Thê** — Cung Phu Thê thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng bạn đời — quan hệ đối ngẫu nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh từ hôn phối, không buông được phần đối ngẫu.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Phu Thê thành chiều sâu chia gánh đôi — chủ thể không lướt qua khúc khó giữa bạn đời và cha mẹ, ở lại lâu với câu hỏi hai dòng-họ giao thoa, làm việc bền với người dạy qua khúc rạn của hôn phối. Vốn dòng truyền dạy có khối từ tầng đôi, vai người học trò có trọng lượng qua việc cùng giữ trục trên với bạn đời.

**Cách lệch hướng**: Kỵ khí từ Phu Thê đeo vùng quyền uy hóa thành mâu thuẫn đôi-trên đè quan hệ — phòng vệ kiểu mang câu chuyện vợ-chồng đặt lên cha mẹ, neo cảm xúc bạn đời vào quan hệ với người trên. Vùng Phụ Mẫu thành sàn tranh chấp giữa hai vai, người dạy bị kéo vào làm trọng tài; chủ thể đồng nhất quan hệ trục trên với khúc khó của hôn phối, không tách được người trên ra khỏi nỗi rạn đôi.

**Tự xét**: kỵ khí từ bạn đời về vùng quyền uy — chủ thể đang chia gánh đôi-trên có chiều sâu, hay đang để khúc rạn hôn phối phủ bóng lên người trên? Cái ai bên trong còn phân biệt được hai trục?$p$),

-- =====================================================================
-- 12. Phụ Mẫu ← Huynh Đệ
-- =====================================================================

-- 12.1 Phi Lộc nhập Phụ Mẫu ← Huynh Đệ
($p$Phụ Mẫu$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Phi Lộc nhập Phụ Mẫu ← Huynh Đệ** — Cung Huynh Đệ thiên can hóa tinh diệu chủ Lộc, lộc khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận dòng chảy thuận từ vùng anh chị em và cộng sự gần — quan hệ ngang trong nhà bồi đắp quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy chảy về qua kênh người ngang hàng đồng huyết hoặc đồng hệ.

**Cách đắc khí**: Vùng Phụ Mẫu thâu lộc khí từ Huynh Đệ thành quan hệ trục trên có chiều cùng-thế-hệ — chủ thể được anh chị em làm cầu với cha mẹ, đồng nghiệp gần dẫn vào người dạy, đối tác tin cẩn giới thiệu sếp. Vốn dòng truyền dạy lan vào qua hệ ngang trong nhà, vai người học trò có duyên với người trên qua tấm gương ruột thịt; lộc tới qua kênh chia chung huyết-hoặc-cùng-vai, tin cậy bồi đắp qua quan hệ đời.

**Cách lệch hướng**: Lộc khí từ Huynh Đệ đổ vào vùng quyền uy hóa thành dùng anh em làm cầu trục trên — phòng vệ kiểu để chị-anh nói thay với cha mẹ, neo quan hệ thẩm quyền vào trung gian ruột. Vùng Phụ Mẫu chảy lộc qua kênh ngang, mà chủ thể tự đối thoại trực tiếp với người trên thì hụt; dòng truyền dạy thấm qua tay anh em, cốt cách trực thoại của riêng mình ngắn lại.

**Tự xét**: lộc khí từ huynh đệ về vùng quyền uy — chủ thể đang được vai ngang dìu vào dòng truyền dạy, hay đang để anh em làm cầu thay phần phải tự đứng? Quan hệ này còn cốt mình không qua tay ruột?$p$),

-- 12.2 Phi Quyền nhập Phụ Mẫu ← Huynh Đệ
($p$Phụ Mẫu$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Phụ Mẫu ← Huynh Đệ** — Cung Huynh Đệ thiên can hóa tinh diệu chủ Quyền, quyền khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sức nắm từ vùng anh chị em — vai ngang trong nhà đặt khung cho quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy bị chính sàn huynh đệ định hình lại.

**Cách đắc khí**: Vùng Phụ Mẫu thâu quyền khí từ Huynh Đệ thành cốt đối thoại có hậu thuẫn ruột — chủ thể đặt được ranh giới với cha mẹ qua việc đứng cùng anh em, đối ứng người dạy với phẩm người có cộng sự gần, đứng giữa sếp với khung huynh-đệ ổn. Vốn dòng truyền dạy có cấu trúc do vai ngang nâng đỡ, vai người học trò không lẻ loi trước người trên; quan hệ thẩm quyền có lực qua việc đứng giữa hệ ruột.

**Cách lệch hướng**: Quyền khí từ Huynh Đệ siết vùng quyền uy hóa thành kéo anh em đối lại cha mẹ — phòng vệ kiểu lập phe ngang để áp người trên, neo cái tôi vào liên minh ruột-đối-trên. Vùng Phụ Mẫu thành chiến tuyến trong nhà, dòng truyền dạy bị mạng lưới huynh đệ đẩy lùi; chủ thể tốn lực giữ thế đồng-thế-hệ đối với cha mẹ.

**Tự xét**: quyền khí từ huynh đệ về vùng quyền uy — chủ thể đang dựng tương quan có nền vai ngang, hay đang dùng anh em làm phe áp người trên? Cái khung này còn để học, hay đã thành chiến tuyến trong nhà?$p$),

-- 12.3 Phi Khoa nhập Phụ Mẫu ← Huynh Đệ
($p$Phụ Mẫu$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Phụ Mẫu ← Huynh Đệ** — Cung Huynh Đệ thiên can hóa tinh diệu chủ Khoa, khoa khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận sự hiển lộ từ vùng anh chị em — vai ngang trong nhà tỏa phẩm vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy có ánh qua phẩm của hệ ruột chủ thể.

**Cách đắc khí**: Vùng Phụ Mẫu thâu khoa khí từ Huynh Đệ thành quan hệ thẩm quyền có thanh ruột — chủ thể được cha mẹ tự hào qua phẩm anh chị em chung, người dạy để ý vì hệ cộng sự gần có gu, sếp coi trọng vì thấy chủ thể giữ được tình ngang đẹp. Vốn dòng truyền dạy hiển lộ qua phẩm huynh đệ, vai người học trò mang ngôn ngữ tinh tế của hệ vai ngang; danh nhẹ qua phẩm tình anh em.

**Cách lệch hướng**: Khoa khí từ Huynh Đệ treo lên vùng quyền uy hóa thành mượn phẩm anh em để được người trên duyệt — phòng vệ kiểu khoe chị-anh sang trước cha mẹ, neo tự ngã vào ánh hệ ruột người trên thấy. Vùng Phụ Mẫu được phủ lớp ánh huynh đệ, đo cốt cách qua phẩm vai ngang; dòng truyền dạy thấm qua kênh khoe người trong nhà.

**Tự xét**: khoa khí từ huynh đệ về vùng quyền uy — chủ thể đang để phẩm tình ngang thật được người trên thấy, hay đang mượn anh em làm phông trước họ? Cốt cách quan hệ này còn nguyên một mình không?$p$),

-- 12.4 Phi Kỵ nhập Phụ Mẫu ← Huynh Đệ
($p$Phụ Mẫu$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Phụ Mẫu ← Huynh Đệ** — Cung Huynh Đệ thiên can hóa tinh diệu chủ Kỵ, kỵ khí đáp xuống cung Phụ Mẫu. Vùng quyền uy nhận trọng lượng cảm xúc từ vùng anh chị em — vai ngang trong nhà nén vào quan hệ với cha mẹ, người dạy, sếp; dòng truyền dạy thành nơi đeo gánh từ huynh đệ, không buông được phần ngang-trong-hệ.

**Cách đắc khí**: Vùng Phụ Mẫu thâu kỵ khí từ Huynh Đệ thành chiều sâu chia gánh ruột — chủ thể không lướt qua câu chuyện cùng cha mẹ với anh chị em, ở lại lâu với khúc khó của hệ ruột, làm việc bền với người dạy như nơi xử lý dòng nghiệp truyền chung. Vốn dòng truyền dạy có khối từ tầng huynh đệ, vai người học trò có trọng lượng qua việc cùng giữ cha mẹ với hệ ngang.

**Cách lệch hướng**: Kỵ khí từ Huynh Đệ đeo vùng quyền uy hóa thành so bì với anh em trước cha mẹ — phòng vệ kiểu cân ai được dìu hơn, neo cảm xúc vào tổn thương phân biệt đối xử. Vùng Phụ Mẫu thành sàn đo dòng truyền dạy chia ai nhiều hơn, người dạy bị kéo vào làm trọng tài; chủ thể đồng nhất quan hệ trục trên với vết thương ngang hàng nén kín, không phân biệt được người trên thật và bóng so bì.

**Tự xét**: kỵ khí từ huynh đệ về vùng quyền uy — chủ thể đang chia gánh dòng truyền dạy có chiều sâu, hay đang để vết so bì cũ phủ lên cha mẹ trước mặt? Cái ai bên trong còn phân biệt được người trên ngoài bóng anh em?$p$)

on conflict (target_palace, source_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
