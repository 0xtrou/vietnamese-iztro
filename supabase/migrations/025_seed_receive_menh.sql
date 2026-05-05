-- Seed: tuvi_phi_hoa_receive — target = Mệnh
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 source palaces.
-- Frame: phản chiếu, không phải bói. Mệnh = bản thể, cái tôi cốt lõi, khí gốc của chủ thể.
--   Phi Hóa X nhập Mệnh ← source Y = dòng năng lượng kiểu X từ vùng đời sống Y đáp xuống bản thể,
--   tô màu cốt cách + cách nhận diện cái tôi.
--   Mệnh tự hóa = mirror góc nhìn (Mệnh tự tô màu chính nó — vòng nội tại).
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Mệnh ← Mệnh (TỰ HÓA — mirror góc nhìn)
-- =====================================================================

-- 1.1 Mệnh tự hóa Lộc
($p$Mệnh$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Mệnh tự hóa Lộc** — lộc khí phát từ bản thể rồi quay về tô lại chính cốt cách, dòng phước không xuất ra cung khác mà tự thấm vào khí gốc của chủ thể. Bản mệnh nhận lộc qua kênh nội tại, tự ngã tự ấm, không cần ngoại cảnh rót vào.

**Cách đắc khí**: Cốt cách bản mệnh tự đầy, đứng giữa đời mà thần thái không gồng; chủ thể cảm được cái đủ ngay trong khí gốc, vai diễn xã hội nhẹ vì không phải gánh thêm. Tự ngã có chất riêng, sống có gu mà không phô — bản thể nhận lộc từ chính mình thành chiều ung dung, tin cậy thầm lặng vào nội lực.

**Cách lệch hướng**: Lộc khí về tới bản thể rồi đọng, hóa thành tự đủ khép kín — phòng vệ kiểu duyên ngầm, neo cốt cách vào việc không-cần-ai. Cảm thức bản thân đầy mà không lan, đồng nhất tự ngã với cảm giác an nội tại; cho ra ngoài thì ngại, tương quan với người hóa nhạt vì khí không xuất.

**Tự xét**: lộc khí tự nuôi cốt cách — chủ thể đang vào chiều sâu bản thể, hay đang dùng cái đủ làm rào? Cái ai bên trong còn muốn dự phần, hay đã quen với một mình?$p$),

-- 1.2 Mệnh tự hóa Quyền
($p$Mệnh$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Mệnh tự hóa Quyền** — quyền khí phát từ bản thể rồi quay về nén lại trong chính cốt cách, sức nắm không tỏa sang cung khác mà dồn vào khí gốc. Bản mệnh nhận quyền từ chính mình, tự ngã tự đặt khung, cảm thức bản thân được dựng lên qua kỷ luật nội tại.

**Cách đắc khí**: Cốt cách bản mệnh có cốt có khung, chủ thể đứng vững mà không cần dựa vai; tự ngã tự dẫn, tự ra ranh giới, vai diễn xã hội rõ phẩm vì gốc đã có cấu trúc. Bản thể nhận lực điều phối từ chính mình thành bản lĩnh không phô, đo cân bằng nội tại chứ không bằng mắt người ngoài.

**Cách lệch hướng**: Quyền khí về tới bản thể rồi siết, hóa thành tự ép — phòng vệ kiểu giáp cứng, neo cái tôi vào kỷ luật, đồng nhất tự ngã với khả năng kiểm soát. Vòng lặp tự kiểm tra-không-yên, cốt cách hóa khuôn cứng; bản thể ngại mềm vì sợ mất cấu trúc, chấn thương về xứng đáng nén kín dưới lớp tự đòi hỏi.

**Tự xét**: quyền khí tự nén cốt cách — chủ thể đang dựng nội lực, hay đang siết để khỏi vỡ? Khung này còn là chỗ đứng, hay đã hóa ngục bên trong mà chính mình giữ chìa?$p$),

-- 1.3 Mệnh tự hóa Khoa
($p$Mệnh$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Mệnh tự hóa Khoa** — khoa khí phát từ bản thể rồi quay về tỏa lên chính cốt cách, sự hiển lộ không phóng sang cung khác mà tự chiếu lên khí gốc. Bản mệnh nhận danh từ chính mình, tự ngã tự thấy phẩm, hình ảnh nội tại được nuôi từ trong ra.

**Cách đắc khí**: Cốt cách bản mệnh tự có thanh, chủ thể đứng giữa người mà thần thái sạch không cần kêu; tự ngã được chính mình công nhận trước khi đợi mắt ngoài. Vai người ẩn lặng có gu, danh tới qua phẩm chứ không qua sức — bản thể nhận hiển lộ từ chính mình thành sự tự tôn nhẹ, tin cậy thầm lặng vào chất riêng.

**Cách lệch hướng**: Khoa khí về tới bản thể rồi quẩn, hóa thành tự chiêm ngưỡng — phòng vệ kiểu giữ ảnh đẹp nội tâm, neo tự ngã vào phiên bản lý tưởng mình tự dựng. Cốt cách hóa tấm gương soi ngược, đồng nhất với hình mình muốn là; bản thể ngại va vào hiện thực vì sợ vỡ ảnh, sống vì cái nhìn của chính mình về mình.

**Tự xét**: khoa khí tự tỏa lên cốt cách — chủ thể đang có phẩm thật, hay đang giữ chân dung lý tưởng? Cái ai bên trong vẫn quan sát có còn nhận ra mình ngoài lớp gương?$p$),

-- 1.4 Mệnh tự hóa Kỵ
($p$Mệnh$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Mệnh tự hóa Kỵ** — kỵ khí phát từ bản thể rồi quay về đè lên chính cốt cách, sức nén không trút sang cung khác mà neo lại trong khí gốc. Bản mệnh nhận trọng lượng cảm xúc từ chính mình, tự ngã tự đeo, cảm thức bản thân nặng vì không buông được mình.

**Cách đắc khí**: Cốt cách bản mệnh có khối, có chiều sâu không bỏ rơi mình qua khúc khó; chủ thể ở lại lâu với câu hỏi "tôi là ai", không lướt, không trốn. Tự ngã có trọng lượng, vai diễn xã hội bền vì gốc đã neo — bản thể nhận kỵ từ chính mình thành kiên trì với chính mình, bài học buông sâu trong cấu trúc.

**Cách lệch hướng**: Kỵ khí về tới bản thể rồi đào, hóa thành vòng lặp tự phán xét — phòng vệ kiểu tự dằn vặt, neo cốt cách vào tổn thương cũ, đồng nhất tự ngã với vết thương. Bản thể bám chặt vào hình ảnh mình đang là, sợ mất khung nhận diện; chấn thương nguyên thủy nén kín trong tự ngã, không trôi.

**Tự xét**: kỵ khí tự đeo cốt cách — chủ thể đang đào sâu bản thể, hay đang ở lại với vết thương để khỏi đổi? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi vòng?$p$),

-- =====================================================================
-- 2. Mệnh ← Phụ Mẫu
-- =====================================================================

-- 2.1 Phi Lộc nhập Mệnh ← Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng quyền uy đáp xuống bản thể. Dòng phước từ cha mẹ, người dạy, người dẫn đường rót vào cốt cách — bản mệnh nhận khí ấm từ trên, tự ngã được nền sẵn từ dòng nghiệp truyền.

**Cách đắc khí**: Cốt cách bản mệnh có nền vững từ sớm, chủ thể được dìu trong khí ấm của người trên, vai diễn xã hội nhẹ vì gốc đã được nuôi. Tự ngã tin cậy thầm lặng vào người có quyền, mở lòng với người dạy mà không gồng — bản thể thâu lộc từ Phụ Mẫu thành chiều an, có duyên với người dạy bảo, vốn quan hệ trục trên bồi đắp dài.

**Cách lệch hướng**: Lộc khí từ trên thấm quá sâu, hóa thành cốt cách tan vào kỳ vọng — phòng vệ kiểu con ngoan có duyên, neo bản thể vào sự ấm áp người trên cho. Tự ngã đồng nhất với cái nhìn của cha mẹ, đo phẩm bằng nụ cười người dẫn đường; rời khỏi tấm chăn ấy thì hụt khí, cảm thức bản thân chao.

**Tự xét**: lộc khí từ người trên thấm vào cốt cách — chủ thể đang được dìu thật, hay đang vay khí ấm để khỏi tự dựng? Cái phần được nuôi này còn nguyên bản thể, hay đã hóa khuôn của họ?$p$),

-- 2.2 Phi Quyền nhập Mệnh ← Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng quyền uy đáp xuống bản thể. Sức nắm của cha mẹ, người dạy, cơ quan thẩm quyền nén vào cốt cách — bản mệnh nhận lực định hình từ trên, tự ngã được khung sớm bởi người trên dựng.

**Cách đắc khí**: Cốt cách bản mệnh có cấu trúc từ sớm, chủ thể được người trên đặt khung rõ, biết đứng ở đâu trong trật tự. Tự ngã có cốt vì đã thấm kỷ luật của dòng nghiệp truyền, vai diễn xã hội rõ ranh giới — bản thể nhận quyền từ Phụ Mẫu thành lực có gốc, biết dụng cấu trúc thừa hưởng mà không phá khung tổ tiên.

**Cách lệch hướng**: Quyền khí từ trên đè quá tay, hóa thành cốt cách bị áp khuôn — phòng vệ kiểu phục tùng có hệ thống, neo cái tôi vào việc làm vừa lòng người có quyền. Bản thể không tách được tự ngã khỏi kỳ vọng cha mẹ, vòng lặp kiểm tra-không-yên với mọi quyết định lớn; chấn thương về tự chủ nén kín dưới lớp ngoan ngoãn.

**Tự xét**: quyền khí từ người trên định hình cốt cách — chủ thể đang dựng tự ngã trên nền họ cho, hay đang sống tiếp khung họ vẽ? Khung này còn là chỗ tựa, hay đã thành mệnh lệnh không lời?$p$),

-- 2.3 Phi Khoa nhập Mệnh ← Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng quyền uy đáp xuống bản thể. Sự hiển lộ của cha mẹ, người dạy, học vị tỏa lên cốt cách — bản mệnh được người trên bảo chứng, tự ngã có lớp danh thừa hưởng từ dòng nghiệp truyền.

**Cách đắc khí**: Cốt cách bản mệnh có thanh từ sớm, chủ thể được nhắc tên qua kênh người dạy, mang lớp tinh tế thừa hưởng. Tự ngã có phẩm vì đã được người trên công nhận trước, vai diễn xã hội sạch trong mắt người có thẩm quyền — bản thể nhận khoa từ Phụ Mẫu thành tin cậy thầm lặng có chứng, danh tới qua dòng dạy bảo chứ không qua phô.

**Cách lệch hướng**: Khoa khí từ trên rọi quá kỹ, hóa thành cốt cách phụ thuộc ánh nhìn — phòng vệ kiểu đứa con xuất sắc, neo tự ngã vào lời khen của cha mẹ và sếp. Bản thể đo phẩm qua con dấu người trên đóng, đồng nhất với tấm bằng và sự công nhận chính thức; không có duyệt từ trên, tự ngã hụt một khoảng không lấp được.

**Tự xét**: khoa khí từ người trên tô danh cốt cách — chủ thể đang xứng đáng được nhìn, hay đang sống cho cái nhìn họ? Cốt cách bản mệnh có còn nguyên khi không ai trên xác nhận?$p$),

-- 2.4 Phi Kỵ nhập Mệnh ← Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng quyền uy đáp xuống bản thể. Trọng lượng cảm xúc của cha mẹ, người dạy, cơ quan thẩm quyền neo vào cốt cách — bản mệnh mang dây nặng từ dòng nghiệp truyền, tự ngã hằn dấu sớm.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề cội nguồn, chủ thể không lướt qua câu chuyện cha mẹ; có khả năng làm việc bền với khuôn mẫu thẩm quyền nội tại. Tự ngã ở lại lâu với dòng nghiệp truyền, không trốn — bản thể nhận kỵ từ Phụ Mẫu thành kiên trì chữa trục trên, vai diễn xã hội có gốc vì đã đối diện được tổn thương sớm.

**Cách lệch hướng**: Kỵ khí từ trên đè quá nặng, hóa thành cốt cách hằn khuôn cũ — phòng vệ kiểu con cái không lớn, neo bản thể vào tổn thương sớm với cha mẹ. Tự ngã đi đâu cũng mang nguyên ảnh người trên áp lên người có quyền, lặp vòng phục tùng-phản kháng; chấn thương nguyên thủy nén kín trong cảm thức bản thân, không trôi.

**Tự xét**: kỵ khí từ người trên đeo vào cốt cách — chủ thể đang chữa lành dòng nghiệp, hay đang sống tiếp vết thương họ để lại? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vai con?$p$),

-- =====================================================================
-- 3. Mệnh ← Phúc Đức
-- =====================================================================

-- 3.1 Phi Lộc nhập Mệnh ← Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng phước nền đáp xuống bản thể. Dòng chảy từ cội nguồn tâm linh, an lạc nội tại, phước báu tổ tiên rót vào cốt cách — bản mệnh nhận khí ấm từ chiều sâu, tự ngã có nền yên từ gốc.

**Cách đắc khí**: Cốt cách bản mệnh có chất an không gồng, chủ thể tự đầy không cần kích thích, vai diễn xã hội nhẹ vì gốc đã yên. Tự ngã thấm phước báu tổ tiên, sinh khí dồi mà không phô — bản thể nhận lộc từ Phúc Đức thành chiều ung dung có cốt, tin cậy thầm lặng vào dòng phước nội tại, đứng giữa đời mà không chao theo gió.

**Cách lệch hướng**: Lộc khí từ phước nền thấm quá sâu, hóa thành cốt cách hài lòng dễ — phòng vệ kiểu an phận có triết lý, neo bản thể vào việc đủ-rồi-không-cần-thêm. Tự ngã đồng nhất với cảm giác bình yên, lấy nó làm tấm rèm che việc cần làm; cho ra ngoài thì ngại, vai diễn xã hội nhạt vì khí không xuất.

**Tự xét**: lộc khí từ phước nền nuôi cốt cách — chủ thể đang vào chiều sâu bản thể, hay đang dùng an lạc làm chỗ trốn? Đủ này còn vào chiều sâu, hay đã hóa nhàn?$p$),

-- 3.2 Phi Quyền nhập Mệnh ← Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng phước nền đáp xuống bản thể. Sức nắm từ cội nguồn tâm linh, hệ niềm tin, kỷ luật nội tâm nén vào cốt cách — bản mệnh nhận lực định hình từ chiều sâu, tự ngã được khung bởi đạo gốc.

**Cách đắc khí**: Cốt cách bản mệnh có cấu trúc nội tâm rõ, chủ thể đứng vững vì có nền tâm linh làm trục; tự ngã không bị cuốn theo các hệ niềm tin ngoài vì đã có khung riêng. Vai diễn xã hội bền, kỷ luật mà không khô — bản thể nhận quyền từ Phúc Đức thành lực tự định nghĩa cái đủ, đo cân bằng bằng trục trong chứ không bằng mắt người ngoài.

**Cách lệch hướng**: Quyền khí từ phước nền siết quá tay, hóa thành cốt cách tự ép tu — phòng vệ kiểu kỷ luật tâm linh, neo cái tôi vào hình ảnh người tỉnh thức. Tự ngã đo phẩm bằng số giờ thiền, vòng lặp kiểm tra-không-yên trong chính vùng đáng lẽ là chỗ buông; chấn thương về xứng đáng nén dưới lớp đạo hạnh tự đặt.

**Tự xét**: quyền khí từ phước nền dựng cốt cách — chủ thể đang có nền nội tâm, hay đang mượn đạo làm áo giáp? Khung tự dựng này còn là trục, hay đã thành nghĩa vụ?$p$),

-- 3.3 Phi Khoa nhập Mệnh ← Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng phước nền đáp xuống bản thể. Sự hiển lộ từ cội nguồn tâm linh, gia tộc, đạo hạnh tỏa lên cốt cách — bản mệnh có lớp danh ngầm từ phước báu, tự ngã mang ánh tinh tế thừa hưởng từ chiều sâu.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch một cách lặng lẽ, chủ thể được người khác cảm thấy có chiều mà không cần phô; tự ngã có phẩm vì gốc tâm linh đã nuôi đủ. Vai người ẩn lặng có gu, được tin cậy thầm lặng vì khí gốc không lệch — bản thể nhận khoa từ Phúc Đức thành sự công nhận đến qua chính tần số mình mang, danh không cầu mà có ánh.

**Cách lệch hướng**: Khoa khí từ phước nền tỏa quá nhẹ, hóa thành cốt cách bám hình ảnh người sâu sắc — phòng vệ kiểu đứa trẻ già trước tuổi, neo tự ngã vào việc được nhìn là người có chiều. Bản thể đồng nhất với vai trầm tinh, đo phẩm qua việc người khác cảm được sự lặng của mình; không có ánh nhìn đó, tự ngã hụt nhẹ.

**Tự xét**: khoa khí từ phước nền tô lên cốt cách — chủ thể đang có chiều thật, hay đang giữ vẻ sâu cho người khác cảm? Cái ai bên trong vẫn quan sát có thấy mình ngoài lớp lặng?$p$),

-- 3.4 Phi Kỵ nhập Mệnh ← Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng phước nền đáp xuống bản thể. Trọng lượng cảm xúc từ cội nguồn, gia tộc, câu hỏi đạo gốc neo vào cốt cách — bản mệnh mang dây nặng từ chiều sâu, tự ngã hằn dấu của những vết thương tổ tiên chưa giải.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với câu hỏi cội nguồn, chủ thể không lướt qua chủ đề tâm linh và gia tộc; có khả năng ở lại lâu với những câu hỏi không có đáp án sẵn. Tự ngã có khối, vai diễn xã hội bền vì đã đối diện được phần khó của phước nền — bản thể nhận kỵ từ Phúc Đức thành kiên trì với bài học buông sâu, không trốn vào lạc quan rỗng.

**Cách lệch hướng**: Kỵ khí từ phước nền đè quá lâu, hóa thành cốt cách u uất nội tại — phòng vệ kiểu cô đơn có triết lý, neo bản thể vào cảm giác mình mang nghiệp gia tộc. Tự ngã đồng nhất với buồn gốc, đào mãi chiều sâu không lên được mặt; chấn thương nguyên thủy nén kín trong cảm thức bản thân, hóa thành căn tính không buông.

**Tự xét**: kỵ khí từ phước nền đeo vào cốt cách — chủ thể đang chữa lành nghiệp gốc, hay đang đồng nhất mình với vết của tổ tiên? Đường ra khỏi chiều sâu này còn thấy được không?$p$),

-- =====================================================================
-- 4. Mệnh ← Điền Trạch
-- =====================================================================

-- 4.1 Phi Lộc nhập Mệnh ← Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kiến tạo lãnh địa đáp xuống bản thể. Dòng chảy từ nhà cửa, đất đai, không gian sống rót vào cốt cách — bản mệnh nhận khí ấm từ vùng nơi chốn, tự ngã có nền vững từ tài sản tích lũy và tần số nơi ở.

**Cách đắc khí**: Cốt cách bản mệnh có chất ổn từ gốc, chủ thể an với chính mình hơn khi có nơi chốn rõ; tự ngã thấm tần số không gian, vai diễn xã hội nhẹ vì gốc vật chất đã yên. Bản thể có duyên với việc xây lãnh địa, dụng tài sản tích thành chiều an cho cốt cách — lộc về qua vốn dài, tin cậy thầm lặng vào dòng phước cố định.

**Cách lệch hướng**: Lộc khí từ Điền Trạch thấm quá đầy, hóa thành cốt cách dựa vào sở hữu — phòng vệ kiểu người có nhà, neo bản thể vào tài sản và không gian tích lũy. Tự ngã đồng nhất với mảnh đất mình giữ, đo cốt cách qua kích thước lãnh địa; rời khỏi vùng quen thì hụt khí, cảm thức bản thân chao theo địa danh.

**Tự xét**: lộc khí từ vùng lãnh địa nuôi cốt cách — chủ thể đang dùng nơi chốn làm nền cho bản thể, hay đang để bản thể tan vào lãnh địa? Tự ngã còn nguyên khi không có chỗ thuộc về?$p$),

-- 4.2 Phi Quyền nhập Mệnh ← Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kiến tạo lãnh địa đáp xuống bản thể. Sức nắm từ nhà cửa, đất đai, kho tài sản nén vào cốt cách — bản mệnh nhận lực định hình từ vùng nơi chốn, tự ngã được dựng khung qua việc làm chủ không gian.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có lãnh địa làm trục, chủ thể đứng vững khi có không gian thuộc về mình; tự ngã có khả năng dựng cấu trúc vật chất rồi từ đó dựng cấu trúc nội tại. Vai diễn xã hội rõ phẩm vì gốc đã có khung — bản thể nhận quyền từ Điền Trạch thành lực tự dựng lãnh địa, dụng không gian thành cách định nghĩa cái tôi.

**Cách lệch hướng**: Quyền khí từ Điền Trạch siết quá tay, hóa thành cốt cách bám lãnh địa — phòng vệ kiểu phải-có-mới-yên, neo cái tôi vào việc kiểm soát không gian. Tự ngã đo bản lĩnh qua bao nhiêu mét vuông giữ được, vòng lặp tích-không-đủ; chấn thương về an toàn nén trong nhu cầu phải sở hữu, không buông cho lỏng được.

**Tự xét**: quyền khí từ vùng lãnh địa định hình cốt cách — chủ thể đang dựng tự ngã trên nền vững, hay đang dùng lãnh địa để khỏi mềm? Mất nơi chốn thì cốt cách có còn?$p$),

-- 4.3 Phi Khoa nhập Mệnh ← Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kiến tạo lãnh địa đáp xuống bản thể. Sự hiển lộ từ nhà cửa, không gian sống, gia đạo bên trong tỏa lên cốt cách — bản mệnh được nhìn qua nơi chốn mình tạo, tự ngã có lớp danh ngầm từ tần số lãnh địa.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch nhờ tần số nơi ở thanh, chủ thể được người cảm là có gu qua chính không gian mình kiến tạo; tự ngã có phẩm thấm vào từng chi tiết lãnh địa. Vai người có lãnh địa đẹp lặng lẽ, tin cậy thầm lặng vì nơi chốn nói thay — bản thể nhận khoa từ Điền Trạch thành danh đến qua phẩm không gian, không qua phô.

**Cách lệch hướng**: Khoa khí từ Điền Trạch tô quá kỹ, hóa thành cốt cách lệ thuộc hình ảnh nơi chốn — phòng vệ kiểu người có gu nhà cửa, neo tự ngã vào sự công nhận về không gian mình tạo. Bản thể đo phẩm qua việc khách vào có khen lãnh địa không, đồng nhất tự ngã với vẻ ngoài của nhà; chấn thương về xứng đáng nén dưới lớp trang trí.

**Tự xét**: khoa khí từ vùng lãnh địa tô lên cốt cách — chủ thể đang có phẩm thật, hay đang để không gian nói thay bản thể? Mất nơi chốn thì cốt cách còn hiển?$p$),

-- 4.4 Phi Kỵ nhập Mệnh ← Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kiến tạo lãnh địa đáp xuống bản thể. Trọng lượng cảm xúc từ nhà cửa, đất đai, gia đạo bên trong neo vào cốt cách — bản mệnh mang dây nặng từ vùng nơi chốn, tự ngã hằn dấu của những không gian không yên.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề lãnh địa, chủ thể không lướt qua câu hỏi nhà-thuộc-về-đâu; có khả năng ở lại lâu với việc dựng tần số riêng cho không gian. Tự ngã bền với chủ đề an cư, kiên trì qua các lần dời chỗ — bản thể nhận kỵ từ Điền Trạch thành chiều sâu trong việc gọi tên cái thuộc về, không trốn vào tạm bợ.

**Cách lệch hướng**: Kỵ khí từ Điền Trạch đè quá nặng, hóa thành cốt cách bám lãnh địa cũ — phòng vệ kiểu người không rời được nhà tổ, neo bản thể vào không gian cố định. Tự ngã đồng nhất với bốn bức tường, sợ mất chỗ vì sợ mất chính mình; vòng lặp lo không gian, chấn thương về gốc rễ nén kín trong cảm thức bản thân.

**Tự xét**: kỵ khí từ vùng lãnh địa đeo vào cốt cách — chủ thể đang chữa lành chuyện gốc rễ, hay đang để bốn bức tường định nghĩa mình? Cái ai bên trong còn thấy mình ngoài địa chỉ?$p$),

-- =====================================================================
-- 5. Mệnh ← Quan Lộc
-- =====================================================================

-- 5.1 Phi Lộc nhập Mệnh ← Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vai trò công cộng đáp xuống bản thể. Dòng chảy từ sự nghiệp, chức vụ, vai trò xã hội rót vào cốt cách — bản mệnh nhận khí thuận từ vai diễn, tự ngã được nuôi qua chính việc đứng vai trên sân khấu xã hội.

**Cách đắc khí**: Cốt cách bản mệnh có chất ổn từ vai mình đóng, chủ thể thuận dòng trong công việc và từ đó tự ngã được củng cố; vai diễn xã hội thuận, không gồng. Tự ngã có duyên với chức năng mình đảm trách, sống trong vai mà không tan vào vai — bản thể nhận lộc từ Quan Lộc thành chiều ung dung có vị trí, đứng vai diễn được cảm là sạch và đúng chỗ.

**Cách lệch hướng**: Lộc khí từ Quan Lộc thấm quá đầy, hóa thành cốt cách dính vào danh xưng — phòng vệ kiểu người-có-chức, neo bản thể vào vai trò công khai. Tự ngã đồng nhất với danh thiếp, đo cốt cách qua chức vụ; mất vai thì hụt khí, cảm thức bản thân không đứng được nếu không có nhãn.

**Tự xét**: lộc khí từ vai diễn nuôi cốt cách — chủ thể đang được vai phù hợp dìu, hay đang mượn vai để có cái tôi? Tự ngã còn nguyên khi không có vai gì đang đóng?$p$),

-- 5.2 Phi Quyền nhập Mệnh ← Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vai trò công cộng đáp xuống bản thể. Sức nắm từ chức vụ, vai trò, sứ mệnh nén vào cốt cách — bản mệnh nhận lực định hình từ vai diễn, tự ngã được dựng khung qua chính trách nhiệm xã hội.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có vai làm trục, chủ thể đứng vững nhờ trách nhiệm rõ; tự ngã có khung từ việc dụng quyền trong công việc, kỷ luật mà không khô. Vai diễn xã hội có lực, dẫn dắt được — bản thể nhận quyền từ Quan Lộc thành bản lĩnh có chứng, dụng vai thành cách định nghĩa cái tôi có cấu trúc.

**Cách lệch hướng**: Quyền khí từ Quan Lộc siết quá tay, hóa thành cốt cách phải-có-vai-mới-yên — phòng vệ kiểu nghiện việc có hệ thống, neo cái tôi vào năng suất và chức vụ. Tự ngã đo phẩm bằng chỉ tiêu tự đặt, vòng lặp kiểm tra-không-yên với hiệu suất; chấn thương về xứng đáng nén dưới lớp luôn-phải-làm-được.

**Tự xét**: quyền khí từ vai diễn định hình cốt cách — chủ thể đang dựng tự ngã trên nền trách nhiệm, hay đang dùng việc để khỏi đối mặt với mình ngoài vai? Khung này còn là chỗ đứng, hay đã thành ngục lao động?$p$),

-- 5.3 Phi Khoa nhập Mệnh ← Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vai trò công cộng đáp xuống bản thể. Sự hiển lộ từ thanh danh, vị trí, vai diễn xã hội tỏa lên cốt cách — bản mệnh được nhìn qua chính chỗ đứng công khai, tự ngã có lớp danh từ vai mình đảm trách.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch trong vai diễn, chủ thể được công nhận xứng đáng qua chức năng đảm nhận; tự ngã có phẩm vì việc làm có chất. Vai diễn xã hội thanh, không phô — bản thể nhận khoa từ Quan Lộc thành tin cậy thầm lặng có chứng, danh đến qua công việc đúng chỗ chứ không qua đánh bóng.

**Cách lệch hướng**: Khoa khí từ Quan Lộc tô quá kỹ, hóa thành cốt cách lệ thuộc thanh danh — phòng vệ kiểu người-được-biết, neo tự ngã vào lời khen công khai. Bản thể đồng nhất với danh xưng, đo cốt cách qua bao nhiêu người nhắc tên; không có công nhận xã hội, tự ngã hụt một khoảng không lấp được, sống vì thể diện vai diễn.

**Tự xét**: khoa khí từ vai diễn tô lên cốt cách — chủ thể đang xứng đáng được nhìn, hay đang sống cho ánh đèn sân khấu? Cái ai bên trong vẫn quan sát có thấy mình ngoài tên?$p$),

-- 5.4 Phi Kỵ nhập Mệnh ← Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vai trò công cộng đáp xuống bản thể. Trọng lượng cảm xúc từ chức vụ, vai trò xã hội, sứ mệnh nén vào cốt cách — bản mệnh mang dây nặng từ vùng vai diễn, tự ngã hằn dấu của những vai chưa làm xong.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề vai diễn, chủ thể không lướt qua câu hỏi mình đứng vai gì; có khả năng ở lại lâu với công việc khó, không bỏ giữa chừng. Tự ngã có khối từ trách nhiệm đã chịu, vai diễn xã hội bền — bản thể nhận kỵ từ Quan Lộc thành kiên trì với sứ mệnh, không trốn vào dễ dãi.

**Cách lệch hướng**: Kỵ khí từ Quan Lộc đè quá nặng, hóa thành cốt cách bám vai cũ — phòng vệ kiểu người-không-được-thất-bại, neo bản thể vào sự nghiệp như là chính mình. Tự ngã đồng nhất với chức danh, sợ rớt vai vì sợ mất bản thể; vòng lặp công việc không buông, chấn thương về giá trị bản thân nén kín dưới lớp trách nhiệm.

**Tự xét**: kỵ khí từ vai diễn đeo vào cốt cách — chủ thể đang đào sâu sứ mệnh, hay đang để công việc nuốt cái tôi? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài việc?$p$),

-- =====================================================================
-- 6. Mệnh ← Nô Bộc
-- =====================================================================

-- 6.1 Phi Lộc nhập Mệnh ← Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng bằng hữu và đồng đẳng đáp xuống bản thể. Dòng chảy từ bạn bè, cộng sự, mạng lưới ngang vai rót vào cốt cách — bản mệnh nhận khí ấm từ vùng người ngang, tự ngã được nuôi qua quan hệ đồng đẳng.

**Cách đắc khí**: Cốt cách bản mệnh có chất mở từ chính tương quan với người ngang, chủ thể tin cậy thầm lặng vào bạn bè và cộng sự; tự ngã được phản chiếu qua người đồng hành mà không gồng. Vai diễn xã hội nhẹ vì có người đứng cùng, vốn quan hệ ngang bồi đắp dài — bản thể nhận lộc từ Nô Bộc thành chiều ấm có gốc, biết cho và nhận trong tương quan đồng đẳng.

**Cách lệch hướng**: Lộc khí từ Nô Bộc thấm quá đầy, hóa thành cốt cách dựa vào người ngang — phòng vệ kiểu sống-trong-nhóm, neo bản thể vào tương quan bạn bè. Tự ngã đồng nhất với mạng lưới, đo cốt cách qua việc được đám đông chấp nhận; rời khỏi nhóm thì hụt khí, cảm thức bản thân chao theo dư luận đồng đẳng.

**Tự xét**: lộc khí từ vùng người ngang nuôi cốt cách — chủ thể đang được tương quan dìu, hay đang vay khí ấm từ đám đông? Tự ngã còn nguyên khi đứng một mình giữa nhóm?$p$),

-- 6.2 Phi Quyền nhập Mệnh ← Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng bằng hữu và đồng đẳng đáp xuống bản thể. Sức nắm từ bạn bè, cộng sự, mạng lưới nén vào cốt cách — bản mệnh nhận lực định hình từ vùng người ngang, tự ngã được dựng khung qua động lực ganh đua và đối chiếu đồng đẳng.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có người ngang làm gương, chủ thể đặt tự ngã trên nền tương quan có chất; tự ngã có khung từ việc đối chiếu và học từ đồng đẳng. Vai diễn xã hội rõ vì có nhóm tham chiếu, dẫn dắt được trong vòng bạn bè — bản thể nhận quyền từ Nô Bộc thành bản lĩnh có gốc, dụng tương quan ngang thành cách dựng cái tôi.

**Cách lệch hướng**: Quyền khí từ Nô Bộc siết quá tay, hóa thành cốt cách phải-vượt-người-ngang — phòng vệ kiểu so kè ngầm, neo cái tôi vào việc hơn-bạn-bè. Tự ngã đo phẩm qua bảng xếp hạng vô hình giữa đồng đẳng, vòng lặp kiểm tra-không-yên với vị thế trong nhóm; chấn thương về địa vị nén dưới lớp cạnh tranh thầm.

**Tự xét**: quyền khí từ vùng người ngang định hình cốt cách — chủ thể đang dựng tự ngã trên nền tương quan, hay đang dùng so kè để có cái tôi? Khung này còn là chỗ học, hay đã thành đua mệt?$p$),

-- 6.3 Phi Khoa nhập Mệnh ← Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng bằng hữu và đồng đẳng đáp xuống bản thể. Sự hiển lộ từ bạn bè, cộng sự, vòng tròn xã hội tỏa lên cốt cách — bản mệnh được nhìn qua tương quan ngang, tự ngã có lớp danh ngầm từ chính uy tín trong vòng đồng đẳng.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch trong vòng bạn bè, chủ thể được tin cậy thầm lặng giữa đồng đẳng; tự ngã có phẩm vì uy tín ngang được nuôi qua thời gian. Vai diễn xã hội thanh, không phô — bản thể nhận khoa từ Nô Bộc thành danh đến qua kênh truyền miệng đồng đẳng, được nhắc tên trong các vòng có chất chứ không qua đánh bóng.

**Cách lệch hướng**: Khoa khí từ Nô Bộc tô quá kỹ, hóa thành cốt cách lệ thuộc dư luận nhóm — phòng vệ kiểu người-có-tiếng-trong-vòng, neo tự ngã vào lời khen của bạn bè. Bản thể đồng nhất với hình ảnh trong nhóm, đo cốt cách qua việc đám đông đồng đẳng nói gì; không có ánh nhìn ấy, tự ngã hụt một khoảng không lấp.

**Tự xét**: khoa khí từ vùng người ngang tô lên cốt cách — chủ thể đang có phẩm thật, hay đang sống cho dư luận bạn bè? Cốt cách bản mệnh còn nguyên khi vòng tròn không nhắc tên?$p$),

-- 6.4 Phi Kỵ nhập Mệnh ← Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng bằng hữu và đồng đẳng đáp xuống bản thể. Trọng lượng cảm xúc từ bạn bè, cộng sự, mạng lưới neo vào cốt cách — bản mệnh mang dây nặng từ vùng người ngang, tự ngã hằn dấu của những tương quan chưa giải.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề bằng hữu, chủ thể không lướt qua những tương quan đồng đẳng quan trọng; có khả năng ở lại lâu với cộng sự qua khúc khó. Tự ngã có khối từ những bài học về tin cậy ngang đã học — bản thể nhận kỵ từ Nô Bộc thành kiên trì với người chọn ở lại, vai diễn xã hội bền vì biết phân biệt mạng lưới.

**Cách lệch hướng**: Kỵ khí từ Nô Bộc đè quá nặng, hóa thành cốt cách bám vào nhóm — phòng vệ kiểu sợ-bị-bỏ-rơi-bởi-bạn, neo bản thể vào sự thuộc về vòng tròn. Tự ngã đồng nhất với cảm giác thuộc về nhóm, sợ mất tương quan ngang vì sợ mất chính mình; vòng lặp kiểm tra mức được chấp nhận, chấn thương về thuộc-về nén kín trong cảm thức bản thân.

**Tự xét**: kỵ khí từ vùng người ngang đeo vào cốt cách — chủ thể đang chữa lành chuyện thuộc-về, hay đang để nhóm định nghĩa cái tôi? Cái ai bên trong còn thấy mình ngoài tư cách thành viên?$p$),

-- =====================================================================
-- 7. Mệnh ← Thiên Di
-- =====================================================================

-- 7.1 Phi Lộc nhập Mệnh ← Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dịch chuyển và môi trường ngoài đáp xuống bản thể. Dòng chảy từ ngoại cảnh, người ngoài, các vùng đất xa rót vào cốt cách — bản mệnh nhận khí thuận từ chuyển động, tự ngã được nuôi qua chính việc rời nhà và gặp gỡ.

**Cách đắc khí**: Cốt cách bản mệnh có chất mở từ ngoại cảnh, chủ thể thuận dòng khi ra khỏi vùng quen; tự ngã được phản chiếu qua những người không quen biết, lộc về qua kênh dịch chuyển. Vai diễn xã hội nhẹ vì gặp ai cũng có duyên ngầm — bản thể nhận lộc từ Thiên Di thành chiều ấm có gốc, đời ngoài rộng mà cốt cách không tan, biết tựa vào chuyển động để tự sinh khí.

**Cách lệch hướng**: Lộc khí từ Thiên Di thấm quá đầy, hóa thành cốt cách phải-đi-mới-có — phòng vệ kiểu chạy ngầm, neo bản thể vào trạng thái chuyển động. Tự ngã đồng nhất với cảm giác mới mẻ, đo cốt cách qua bao nhiêu vùng đất đã đi; dừng lại thì hụt khí, cảm thức bản thân chao khi không còn lộ trình mới.

**Tự xét**: lộc khí từ vùng dịch chuyển nuôi cốt cách — chủ thể đang để ngoại cảnh dìu, hay đang dùng đường đi để khỏi đối mặt với mình lúc đứng yên? Tự ngã còn nguyên khi không có chuyến nào sắp tới?$p$),

-- 7.2 Phi Quyền nhập Mệnh ← Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dịch chuyển và môi trường ngoài đáp xuống bản thể. Sức nắm từ ngoại cảnh, người ngoài, các vùng đất xa nén vào cốt cách — bản mệnh nhận lực định hình từ vùng ngoài, tự ngã được dựng khung qua việc làm chủ chuyển động và môi trường không quen.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có khả năng cầm cương ngoại cảnh, chủ thể đứng vững trong môi trường lạ; tự ngã có khung từ việc tự dẫn đường mình đi. Vai diễn xã hội có lực ở vùng đất mới, dẫn dắt được khi không có cấu trúc sẵn — bản thể nhận quyền từ Thiên Di thành bản lĩnh có gốc, dụng chuyển động thành cách dựng cái tôi tự chủ.

**Cách lệch hướng**: Quyền khí từ Thiên Di siết quá tay, hóa thành cốt cách phải-kiểm-soát-mọi-vùng — phòng vệ kiểu lập kế hoạch chi tiết, neo cái tôi vào việc không-được-lệch-lộ-trình. Tự ngã đo phẩm bằng độ chắc của lịch trình, vòng lặp kiểm tra-không-yên với những biến đổi ngoài; chấn thương về kiểm soát nén dưới lớp luôn-có-phương-án-B.

**Tự xét**: quyền khí từ vùng dịch chuyển định hình cốt cách — chủ thể đang dựng tự chủ trên đường đi, hay đang dùng kế hoạch để khỏi gặp bất ngờ? Cái tôi này còn linh hoạt, hay đã thành cứng?$p$),

-- 7.3 Phi Khoa nhập Mệnh ← Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dịch chuyển và môi trường ngoài đáp xuống bản thể. Sự hiển lộ từ ngoại cảnh, người ngoài, vùng đất xa tỏa lên cốt cách — bản mệnh được nhìn qua chính việc bước ra khỏi nhà, tự ngã có lớp danh từ vai người đi rộng.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch ở môi trường mới, chủ thể được người ngoài cảm là có chiều mà chính người quen có khi không thấy; tự ngã có phẩm thấm qua trải nghiệm rộng. Vai người đã đi nhiều mà không phô, tin cậy thầm lặng vì có chất từ kinh nghiệm — bản thể nhận khoa từ Thiên Di thành danh đến qua kênh người ngoài giới thiệu, hiển mà không động.

**Cách lệch hướng**: Khoa khí từ Thiên Di tô quá kỹ, hóa thành cốt cách bám vai người-đi-rộng — phòng vệ kiểu kể chuyện đường xa, neo tự ngã vào hình ảnh người có trải nghiệm quốc tế. Bản thể đo phẩm qua dấu thị thực, đồng nhất tự ngã với danh sách nơi đã đến; không có chuyến mới, tự ngã hụt nhẹ vì cảm thức bản thân thiếu nhiên liệu.

**Tự xét**: khoa khí từ vùng dịch chuyển tô lên cốt cách — chủ thể đang có chiều thật từ trải nghiệm, hay đang giữ vai người-đã-đi cho người khác xem? Cốt cách còn nguyên khi đứng tại chỗ?$p$),

-- 7.4 Phi Kỵ nhập Mệnh ← Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dịch chuyển và môi trường ngoài đáp xuống bản thể. Trọng lượng cảm xúc từ ngoại cảnh, người ngoài, các vùng đất xa neo vào cốt cách — bản mệnh mang dây nặng từ vùng chuyển động, tự ngã hằn dấu của những lần ra khỏi nhà.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề ngoại cảnh, chủ thể không lướt qua câu hỏi mình thuộc về đâu trong thế giới rộng; có khả năng ở lại lâu với cảm giác xa lạ mà không trốn về. Tự ngã có khối từ việc đối diện được với chính mình ở vùng đất không quen — bản thể nhận kỵ từ Thiên Di thành kiên trì với chuyển động, không né bằng cách ở lì một chỗ.

**Cách lệch hướng**: Kỵ khí từ Thiên Di đè quá nặng, hóa thành cốt cách lo ngoại cảnh — phòng vệ kiểu cảnh giác liên tục, neo bản thể vào việc canh chừng môi trường ngoài. Tự ngã mang sẵn lo trước khi rời nhà, vòng lặp tính toán rủi ro chuyến đi; chấn thương về an toàn ngoài nén kín trong cảm thức bản thân, hóa thành căng cứng khi gặp không quen.

**Tự xét**: kỵ khí từ vùng dịch chuyển đeo vào cốt cách — chủ thể đang chữa lành chuyện ngoại cảnh, hay đang để nỗi lo định nghĩa mình ngoài cửa? Cái ai bên trong còn thấy đường đi mà không cần canh?$p$),

-- =====================================================================
-- 8. Mệnh ← Tật Ách
-- =====================================================================

-- 8.1 Phi Lộc nhập Mệnh ← Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng thân thể và nỗi đau gốc đáp xuống bản thể. Dòng chảy từ sức khỏe, cảm xúc nguyên thủy, vùng tổn thương sớm rót vào cốt cách — bản mệnh nhận khí ấm từ chính chỗ đau, tự ngã được nuôi qua thân và vùng nghiệp thân.

**Cách đắc khí**: Cốt cách bản mệnh có chất an từ thân, chủ thể có duyên với cơ thể mình, biết lắng nghe tín hiệu thân; tự ngã được nuôi qua cảm thức cơ thể đầy đặn. Vai diễn xã hội nhẹ vì gốc thân đã được lắng nghe — bản thể nhận lộc từ Tật Ách thành chiều ung dung có rễ trong thân, dụng cảm tinh tế từ cơ thể như nguồn vốn dài, không qua phô.

**Cách lệch hướng**: Lộc khí từ Tật Ách thấm quá đầy, hóa thành cốt cách lệ thuộc cảm giác thân — phòng vệ kiểu tự chiều cơ thể, neo bản thể vào việc làm dịu mình bằng kích thích thân. Tự ngã đồng nhất với cảm giác dễ chịu, đo cốt cách qua mức độ thân thoải mái; thiếu cảm giác êm thì hụt khí, cảm thức bản thân chao theo trạng thái thân.

**Tự xét**: lộc khí từ vùng thân nuôi cốt cách — chủ thể đang gốc trong thân, hay đang dùng cảm giác êm để khỏi nhìn chỗ đau? Tự ngã còn nguyên khi thân không dễ chịu?$p$),

-- 8.2 Phi Quyền nhập Mệnh ← Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng thân thể và nỗi đau gốc đáp xuống bản thể. Sức nắm từ sức khỏe, cảm xúc nguyên thủy, vùng tổn thương sớm nén vào cốt cách — bản mệnh nhận lực định hình từ chính thân, tự ngã được dựng khung qua việc làm chủ cơ thể và phản ứng nội tại.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có quyền với thân, chủ thể đứng vững nhờ kỷ luật cơ thể; tự ngã có khung từ việc dụng quyền lên chính phản ứng của mình. Vai diễn xã hội bền vì gốc thân vững, chủ động chăm sức khỏe — bản thể nhận quyền từ Tật Ách thành bản lĩnh có rễ trong thân, dụng kỷ luật thân thành cách định nghĩa cái tôi tự chủ.

**Cách lệch hướng**: Quyền khí từ Tật Ách siết quá tay, hóa thành cốt cách hành thân — phòng vệ kiểu kỷ luật cứng với cơ thể, neo cái tôi vào việc kiểm soát phản ứng. Tự ngã đo phẩm bằng mức nén được cơn đau, vòng lặp kiểm tra-không-yên với cảm xúc thân; chấn thương nguyên thủy nén kín dưới lớp tự cứng với mình.

**Tự xét**: quyền khí từ vùng thân định hình cốt cách — chủ thể đang dựng tự chủ trên thân lành, hay đang siết thân để khỏi cảm chỗ đau? Khung này còn là chỗ đứng, hay đã thành lưỡi dao quay vào trong?$p$),

-- 8.3 Phi Khoa nhập Mệnh ← Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng thân thể và nỗi đau gốc đáp xuống bản thể. Sự hiển lộ từ sức khỏe, cảm xúc nguyên thủy, vùng tổn thương sớm tỏa lên cốt cách — bản mệnh được nhìn qua chính cảm thức cơ thể, tự ngã có lớp tinh tế từ vùng thân hằn nhạy.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch trong thân, chủ thể được người cảm là có cảm xúc tinh tế; tự ngã có phẩm vì gốc thân đã hằn lớp nhạy. Vai người tinh tế lặng lẽ, tin cậy thầm lặng vì cảm được điều người khác chưa nói — bản thể nhận khoa từ Tật Ách thành sự công nhận đến qua chiều sâu thân, danh không cầu mà có do chính cảm thức nội tại đẹp.

**Cách lệch hướng**: Khoa khí từ Tật Ách tô quá kỹ, hóa thành cốt cách bám hình ảnh người mong manh có chiều — phòng vệ kiểu mỹ học vết thương, neo tự ngã vào sự nhạy cảm để được nhìn. Bản thể đồng nhất với vai người dễ tổn thương, đo phẩm qua việc người khác cảm được nỗi đau mình; mất ánh nhìn đó, tự ngã hụt vì cảm thức bản thân quen với vai ấy.

**Tự xét**: khoa khí từ vùng thân tô lên cốt cách — chủ thể đang có chiều thật từ trải nghiệm thân, hay đang giữ vẻ mong manh cho người khác cảm? Cái ai bên trong còn thấy mình ngoài lớp nhạy?$p$),

-- 8.4 Phi Kỵ nhập Mệnh ← Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng thân thể và nỗi đau gốc đáp xuống bản thể. Trọng lượng cảm xúc từ sức khỏe, vết thương nguyên thủy, vùng nghiệp thân neo vào cốt cách — bản mệnh mang dây nặng nhất từ vùng thân, tự ngã hằn dấu sâu của tổn thương sớm.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề thân và nỗi đau gốc, chủ thể không trốn vào việc khỏe trên bề mặt; có khả năng ở lại lâu với cảm xúc khó mà không lướt qua. Tự ngã có khối từ việc dám nhìn vết thương trong thân — bản thể nhận kỵ từ Tật Ách thành kiên trì làm việc với gốc, vai diễn xã hội bền vì đã đối diện được phần đau cốt lõi, bài học buông sâu.

**Cách lệch hướng**: Kỵ khí từ Tật Ách đè quá nặng, hóa thành cốt cách đồng nhất với vết thương — phòng vệ kiểu sống-trong-vai-người-bệnh, neo bản thể vào nỗi đau gốc. Tự ngã không tách được khỏi tổn thương sớm, sợ lành vì sợ mất khung nhận diện; vòng lặp đào sâu không lên được, chấn thương nguyên thủy hóa thành căn tính, không buông cho mình.

**Tự xét**: kỵ khí từ vùng thân đeo vào cốt cách — chủ thể đang chữa lành tổn thương gốc, hay đang để vết thương định nghĩa mình? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi vai người đau?$p$),

-- =====================================================================
-- 9. Mệnh ← Tài Bạch
-- =====================================================================

-- 9.1 Phi Lộc nhập Mệnh ← Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng tiền tài và dòng tiền đáp xuống bản thể. Dòng chảy từ thu nhập, cách kiếm và tiêu, mối quan hệ với tiền rót vào cốt cách — bản mệnh nhận khí ấm từ vùng tài, tự ngã được nuôi qua chính cách tiền vận hành.

**Cách đắc khí**: Cốt cách bản mệnh có chất ổn vì gốc tài yên, chủ thể an với cách mình kiếm và tiêu; tự ngã thấm chiều dày của vốn tích lũy không gồng. Vai diễn xã hội nhẹ vì không phải lo nền tài, dụng tiền có gu mà không phô — bản thể nhận lộc từ Tài Bạch thành chiều ung dung có rễ trong dòng tiền, tin cậy thầm lặng vào khả năng tự sinh tài qua phẩm.

**Cách lệch hướng**: Lộc khí từ Tài Bạch thấm quá đầy, hóa thành cốt cách dựa vào tài — phòng vệ kiểu người-có-tiền, neo bản thể vào số dư tài khoản. Tự ngã đồng nhất với mức thu nhập, đo cốt cách qua khả năng chi; mất nguồn tiền thì hụt khí, cảm thức bản thân chao vì quen tựa vào dòng tài.

**Tự xét**: lộc khí từ vùng tài nuôi cốt cách — chủ thể đang được dòng tiền dìu, hay đang vay khí ấm từ vốn để có cái tôi? Tự ngã còn nguyên khi tài khoản về 0?$p$),

-- 9.2 Phi Quyền nhập Mệnh ← Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng tiền tài và dòng tiền đáp xuống bản thể. Sức nắm từ thu nhập, cách kiếm và tiêu, mối quan hệ với tiền nén vào cốt cách — bản mệnh nhận lực định hình từ vùng tài, tự ngã đo bản thân bằng tiền và được dựng khung qua khả năng tài chính.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có quyền với tiền, chủ thể đứng vững nhờ chủ động dòng tài; tự ngã có khung từ việc dụng tiền có cấu trúc, không thả trôi. Vai diễn xã hội có lực vì gốc tài chắc, dẫn được câu chuyện chi tiêu — bản thể nhận quyền từ Tài Bạch thành bản lĩnh có gốc, dụng tài thành cách định nghĩa cái tôi có chủ.

**Cách lệch hướng**: Quyền khí từ Tài Bạch siết quá tay, hóa thành cốt cách đo bản thân bằng số — phòng vệ kiểu kế toán nội tâm, neo cái tôi vào con số tài chính. Tự ngã đo phẩm qua thu nhập, vòng lặp kiểm tra-không-yên với mức kiếm; chấn thương về xứng đáng nén dưới lớp luôn-phải-đủ-tài, tiền hóa thước đo thay cho cốt cách.

**Tự xét**: quyền khí từ vùng tài định hình cốt cách — chủ thể đang dựng tự ngã trên gốc tài lành, hay đang dùng số đo để khỏi nhìn mình? Khung này còn là chỗ đứng, hay đã thành ngục tiền?$p$),

-- 9.3 Phi Khoa nhập Mệnh ← Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng tiền tài và dòng tiền đáp xuống bản thể. Sự hiển lộ từ thu nhập, cách kiếm và tiêu, mối quan hệ với tiền tỏa lên cốt cách — bản mệnh được nhìn qua phẩm tài, tự ngã có lớp danh từ chính cách tiền vận hành.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch trong chuyện tiền, chủ thể được tin cậy thầm lặng về tài chính; tự ngã có phẩm vì gu kiếm và tiêu có chất. Vai người dụng tài có gu, không phô — bản thể nhận khoa từ Tài Bạch thành danh đến qua chính cách xử lý tiền có thẩm mỹ, tài tinh chạy qua kênh tinh tế chứ không qua đánh bóng số.

**Cách lệch hướng**: Khoa khí từ Tài Bạch tô quá kỹ, hóa thành cốt cách bám hình ảnh người-có-gu-tiền — phòng vệ kiểu lối sống có sàn, neo tự ngã vào việc được nhìn là người biết dụng tài. Bản thể đo phẩm qua mức chi tiêu được người ngoài cảm, đồng nhất với gu vật chất; không có ánh nhìn đó, tự ngã hụt một khoảng vì cảm thức bản thân quen với vai ấy.

**Tự xét**: khoa khí từ vùng tài tô lên cốt cách — chủ thể đang có gu tài thật, hay đang giữ vẻ sang cho người khác cảm? Cốt cách còn nguyên khi không trưng được chi tiêu?$p$),

-- 9.4 Phi Kỵ nhập Mệnh ← Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Tài Bạch** — Tài Bạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng tiền tài và dòng tiền đáp xuống bản thể. Trọng lượng cảm xúc từ thu nhập, cách kiếm và tiêu, mối quan hệ với tiền neo vào cốt cách — bản mệnh mang dây nặng từ vùng tài, tự ngã hằn dấu của những chuyện tiền chưa giải.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề tiền, chủ thể không lướt qua câu hỏi giá trị-bản-thân-vs-số-dư; có khả năng ở lại lâu với những bài học khó về tài. Tự ngã có khối từ việc dám nhìn mối quan hệ với tiền — bản thể nhận kỵ từ Tài Bạch thành kiên trì làm việc với chủ đề xứng đáng, vai diễn xã hội bền vì gốc tài đã được nhìn thẳng.

**Cách lệch hướng**: Kỵ khí từ Tài Bạch đè quá nặng, hóa thành cốt cách đo mình bằng tiền — phòng vệ kiểu lo-không-đủ-mãi, neo bản thể vào nỗi sợ thiếu. Tự ngã đồng nhất với cảm giác chưa đủ, sợ hết tiền vì sợ mất chính mình; vòng lặp tính toán không yên, chấn thương về xứng đáng nén kín dưới lớp lo tài chính, tiền hóa thước đo cốt cách.

**Tự xét**: kỵ khí từ vùng tài đeo vào cốt cách — chủ thể đang chữa lành chuyện xứng đáng, hay đang để tiền định nghĩa mình? Cái ai bên trong còn thấy mình ngoài số dư?$p$),

-- =====================================================================
-- 10. Mệnh ← Tử Tức
-- =====================================================================

-- 10.1 Phi Lộc nhập Mệnh ← Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng con cái và sáng tạo đáp xuống bản thể. Dòng chảy từ con cái, học trò, sản phẩm sáng tạo, dự án non rót vào cốt cách — bản mệnh nhận khí ấm từ vùng tạo tác, tự ngã được nuôi qua những gì mình sinh ra hoặc ươm.

**Cách đắc khí**: Cốt cách bản mệnh có chất tươi từ vùng sáng tạo, chủ thể an với chính mình hơn khi đang nuôi một việc gì đang lớn; tự ngã thấm cảm thức người-có-gì-để-cho. Vai diễn xã hội nhẹ vì có dòng sinh thuận, dụng sáng tạo có gu — bản thể nhận lộc từ Tử Tức thành chiều ung dung có gốc trong việc tạo tác, tin cậy thầm lặng vào khả năng ươm.

**Cách lệch hướng**: Lộc khí từ Tử Tức thấm quá đầy, hóa thành cốt cách dựa vào điều mình tạo — phòng vệ kiểu người-luôn-có-dự-án, neo bản thể vào trạng thái đang-sáng-tạo. Tự ngã đồng nhất với sản phẩm vừa làm, đo cốt cách qua việc có gì để khoe; không có dự án mới thì hụt khí, cảm thức bản thân chao khi vùng tạo tác lặng.

**Tự xét**: lộc khí từ vùng sáng tạo nuôi cốt cách — chủ thể đang được dòng tạo dìu, hay đang dùng dự án để có cái tôi? Tự ngã còn nguyên khi không có gì đang ươm?$p$),

-- 10.2 Phi Quyền nhập Mệnh ← Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng con cái và sáng tạo đáp xuống bản thể. Sức nắm từ con cái, học trò, sản phẩm sáng tạo nén vào cốt cách — bản mệnh nhận lực định hình từ vùng tạo tác, tự ngã được dựng khung qua việc làm chủ những gì mình sinh ra.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có quyền với điều mình tạo, chủ thể đứng vững nhờ chủ động trong sáng tạo và truyền đạt; tự ngã có khung từ việc dẫn dắt thế hệ sau hoặc dự án non. Vai diễn xã hội có lực vì gốc tạo tác chắc — bản thể nhận quyền từ Tử Tức thành bản lĩnh có gốc, dụng việc ươm thành cách định nghĩa cái tôi có chủ.

**Cách lệch hướng**: Quyền khí từ Tử Tức siết quá tay, hóa thành cốt cách kiểm soát điều mình tạo — phòng vệ kiểu cha mẹ trực thăng hoặc người tạo tác cứng, neo cái tôi vào việc dự án phải đi đúng đường mình vẽ. Tự ngã đo phẩm qua việc con/học trò/dự án giống mình ra sao, vòng lặp kiểm tra-không-yên với điều đáng lẽ phải lớn theo đường riêng.

**Tự xét**: quyền khí từ vùng sáng tạo định hình cốt cách — chủ thể đang dựng tự ngã qua việc nuôi, hay đang siết điều mình ươm để giữ cái tôi? Khung này còn cho người mới thở, hay đã thành kẹp?$p$),

-- 10.3 Phi Khoa nhập Mệnh ← Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng con cái và sáng tạo đáp xuống bản thể. Sự hiển lộ từ con cái, học trò, sản phẩm sáng tạo tỏa lên cốt cách — bản mệnh được nhìn qua chính những gì mình sinh ra, tự ngã có lớp danh từ phẩm tạo tác.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch qua điều mình tạo, chủ thể được người cảm là có chiều qua sản phẩm hoặc qua người mình dạy; tự ngã có phẩm vì việc ươm có chất. Vai người tạo tác có gu, tin cậy thầm lặng vì tác phẩm nói thay — bản thể nhận khoa từ Tử Tức thành danh đến qua phẩm điều mình sinh ra, hiển mà không động.

**Cách lệch hướng**: Khoa khí từ Tử Tức tô quá kỹ, hóa thành cốt cách lệ thuộc thành tích con/dự án — phòng vệ kiểu cha mẹ khoe con hoặc nhà sáng tạo phụ thuộc lượt nhìn, neo tự ngã vào phản hồi về điều mình tạo. Bản thể đo phẩm qua việc dự án có được khen, đồng nhất tự ngã với sản phẩm; không có công nhận điều mình ươm, tự ngã hụt một khoảng.

**Tự xét**: khoa khí từ vùng sáng tạo tô lên cốt cách — chủ thể đang có phẩm thật qua tạo tác, hay đang để dự án nói thay bản thể? Cốt cách còn nguyên khi điều mình tạo lặng?$p$),

-- 10.4 Phi Kỵ nhập Mệnh ← Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng con cái và sáng tạo đáp xuống bản thể. Trọng lượng cảm xúc từ con cái, học trò, sản phẩm sáng tạo neo vào cốt cách — bản mệnh mang dây nặng từ vùng tạo tác, tự ngã hằn dấu của những điều ươm chưa thành.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề điều mình sinh ra, chủ thể không lướt qua câu hỏi mình truyền lại gì; có khả năng ở lại lâu với dự án khó hoặc người mình dạy qua khúc khó. Tự ngã có khối từ trách nhiệm với điều đã ươm — bản thể nhận kỵ từ Tử Tức thành kiên trì với sáng tạo dài hơi, không bỏ giữa chừng.

**Cách lệch hướng**: Kỵ khí từ Tử Tức đè quá nặng, hóa thành cốt cách đồng nhất với điều mình tạo — phòng vệ kiểu sống-cho-con hoặc sống-cho-tác-phẩm, neo bản thể vào việc dự án phải thành. Tự ngã không tách được khỏi điều ươm, sợ dự án hỏng vì sợ mất chính mình; vòng lặp lo điều mình tạo, chấn thương về xứng đáng nén kín dưới lớp trách nhiệm sáng tạo.

**Tự xét**: kỵ khí từ vùng sáng tạo đeo vào cốt cách — chủ thể đang nuôi điều mình ươm vì lành, hay đang để dự án định nghĩa mình? Cái ai bên trong còn thấy mình ngoài tác phẩm?$p$),

-- =====================================================================
-- 11. Mệnh ← Phu Thê
-- =====================================================================

-- 11.1 Phi Lộc nhập Mệnh ← Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng bạn đời và quan hệ thân mật đáp xuống bản thể. Dòng chảy từ người bạn đời, đối tác lứa đôi, đối tác kinh doanh sâu rót vào cốt cách — bản mệnh nhận khí ấm từ vùng đối ngẫu, tự ngã được nuôi qua quan hệ mặt-đối-mặt sâu.

**Cách đắc khí**: Cốt cách bản mệnh có chất ấm từ tương quan thân mật, chủ thể được phản chiếu thuận qua bạn đời mà không gồng; tự ngã thấm chiều dày của tin cậy lứa đôi. Vai diễn xã hội nhẹ vì có người đứng kề, vốn quan hệ trục đối ngẫu bồi đắp dài — bản thể nhận lộc từ Phu Thê thành chiều ung dung có gốc trong tương quan, biết cho và nhận trong khoảng cách hai người.

**Cách lệch hướng**: Lộc khí từ Phu Thê thấm quá đầy, hóa thành cốt cách dựa vào bạn đời — phòng vệ kiểu sống-có-đôi-mới-yên, neo bản thể vào sự hiện diện của người kia. Tự ngã đồng nhất với cặp đôi, đo cốt cách qua việc có người bên cạnh; rời khỏi tương quan ấy thì hụt khí, cảm thức bản thân chao khi đứng một mình.

**Tự xét**: lộc khí từ vùng bạn đời nuôi cốt cách — chủ thể đang được tương quan dìu, hay đang vay khí ấm từ người kia để có cái tôi? Tự ngã còn nguyên khi không có ai bên cạnh?$p$),

-- 11.2 Phi Quyền nhập Mệnh ← Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng bạn đời và quan hệ thân mật đáp xuống bản thể. Sức nắm từ người bạn đời, đối tác lứa đôi, đối tác kinh doanh sâu nén vào cốt cách — bản mệnh nhận lực định hình từ vùng đối ngẫu, tự ngã được dựng khung qua chính tương quan với người kề.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có người ngang dội lực, chủ thể đứng vững nhờ tương quan đối ngẫu có chất; tự ngã có khung từ việc đối thoại sâu với người kề. Vai diễn xã hội có ranh giới rõ vì gốc tương quan đã rèn — bản thể nhận quyền từ Phu Thê thành bản lĩnh có gốc, dụng quan hệ thành cách định nghĩa cái tôi qua đối ngẫu.

**Cách lệch hướng**: Quyền khí từ Phu Thê siết quá tay, hóa thành cốt cách phải-thắng-trong-cặp — phòng vệ kiểu kiểm soát người kề, neo cái tôi vào vai trò chủ động trong tương quan. Tự ngã đo phẩm qua việc có nắm được bạn đời không, vòng lặp kiểm tra-không-yên với động lực quyền lực hai người; chấn thương về tự chủ nén dưới lớp luôn-phải-định-hình-họ.

**Tự xét**: quyền khí từ vùng bạn đời định hình cốt cách — chủ thể đang dựng tự ngã qua đối thoại lành, hay đang dùng kiểm soát người kề để có cái tôi? Khung này còn để hai người thở, hay đã thành dây kéo?$p$),

-- 11.3 Phi Khoa nhập Mệnh ← Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng bạn đời và quan hệ thân mật đáp xuống bản thể. Sự hiển lộ từ người bạn đời, đối tác lứa đôi tỏa lên cốt cách — bản mệnh được nhìn qua chính tương quan đối ngẫu, tự ngã có lớp danh từ chất lượng người mình chọn đứng cùng.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch qua tương quan, chủ thể được người cảm là có gu qua chính bạn đời mình; tự ngã có phẩm vì người chọn đi cùng có chất. Vai diễn xã hội thanh, không phô — bản thể nhận khoa từ Phu Thê thành danh đến qua tương quan đối ngẫu đẹp, được tin cậy thầm lặng vì cặp đôi nói thay.

**Cách lệch hướng**: Khoa khí từ Phu Thê tô quá kỹ, hóa thành cốt cách lệ thuộc hình ảnh cặp đôi — phòng vệ kiểu trưng bày tương quan, neo tự ngã vào việc bạn đời mình được nhìn ra sao. Bản thể đo phẩm qua diện mạo cặp đôi, đồng nhất tự ngã với hình ảnh đôi mình; không có ánh nhìn về tương quan, tự ngã hụt một khoảng vì cảm thức bản thân quen với vai ấy.

**Tự xét**: khoa khí từ vùng bạn đời tô lên cốt cách — chủ thể đang có phẩm thật qua tương quan, hay đang để cặp đôi nói thay bản thể? Cốt cách còn nguyên khi không có người kề trưng?$p$),

-- 11.4 Phi Kỵ nhập Mệnh ← Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng bạn đời và quan hệ thân mật đáp xuống bản thể. Trọng lượng cảm xúc từ người bạn đời, đối tác lứa đôi, đối tác kinh doanh sâu neo vào cốt cách — bản mệnh mang dây nặng từ vùng đối ngẫu, tự ngã hằn dấu của những tương quan kề chưa giải.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề tương quan, chủ thể không lướt qua câu hỏi đối ngẫu sâu; có khả năng ở lại lâu với người kề qua khúc khó, không bỏ tương quan vội. Tự ngã có khối từ những bài học về thân mật đã chịu — bản thể nhận kỵ từ Phu Thê thành kiên trì trong tình thân, vai diễn xã hội bền vì gốc tương quan đã được nhìn thẳng.

**Cách lệch hướng**: Kỵ khí từ Phu Thê đè quá nặng, hóa thành cốt cách đồng nhất với người kề — phòng vệ kiểu không-có-họ-không-là-mình, neo bản thể vào sự hiện diện của bạn đời. Tự ngã tan vào tương quan, sợ mất người kia vì sợ mất chính mình; vòng lặp bám dính cặp đôi, chấn thương về thuộc-về nén kín trong cảm thức bản thân, người kia tan thì cái tôi cũng tan.

**Tự xét**: kỵ khí từ vùng bạn đời đeo vào cốt cách — chủ thể đang chữa lành chuyện thân mật, hay đang để người kề định nghĩa mình? Cái ai bên trong còn thấy mình ngoài tương quan?$p$),

-- =====================================================================
-- 12. Mệnh ← Huynh Đệ
-- =====================================================================

-- 12.1 Phi Lộc nhập Mệnh ← Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Phi Lộc nhập Mệnh ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng anh chị em và đồng đẳng gần đáp xuống bản thể. Dòng chảy từ anh chị em, bạn thân chí cốt, đồng nghiệp gần rót vào cốt cách — bản mệnh nhận khí ấm từ vùng người ngang gần, tự ngã được nuôi qua tương quan ngang hàng có gốc.

**Cách đắc khí**: Cốt cách bản mệnh có chất ấm từ tương quan ngang gần, chủ thể được phản chiếu thuận qua anh chị em hoặc bạn chí cốt; tự ngã thấm chiều ấm của tin cậy đồng đẳng có gốc dài. Vai diễn xã hội nhẹ vì có hậu phương ngang — bản thể nhận lộc từ Huynh Đệ thành chiều ung dung có rễ trong tương quan ngang gần, biết cho và nhận trong vòng người mình tin nhất.

**Cách lệch hướng**: Lộc khí từ Huynh Đệ thấm quá đầy, hóa thành cốt cách dựa vào người thân ngang — phòng vệ kiểu luôn-có-anh-em, neo bản thể vào sự hiện diện của vòng tròn ruột. Tự ngã đồng nhất với vai trong gia đình ngang hoặc nhóm chí cốt, đo cốt cách qua việc có người bên; rời khỏi vòng ấy thì hụt khí, cảm thức bản thân chao.

**Tự xét**: lộc khí từ vùng anh chị em nuôi cốt cách — chủ thể đang được tương quan ngang gần dìu, hay đang vay khí ấm từ vòng ruột để có cái tôi? Tự ngã còn nguyên khi đứng ngoài hậu phương ngang?$p$),

-- 12.2 Phi Quyền nhập Mệnh ← Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Mệnh ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng anh chị em và đồng đẳng gần đáp xuống bản thể. Sức nắm từ anh chị em, bạn thân chí cốt, đồng nghiệp gần nén vào cốt cách — bản mệnh nhận lực định hình từ vùng người ngang gần, tự ngã được dựng khung qua động lực đối chiếu trong vòng ruột.

**Cách đắc khí**: Cốt cách bản mệnh có cốt vì có anh chị em hoặc bạn chí cốt làm gương đối chiếu, chủ thể đặt tự ngã trên nền tương quan ngang gần có chất; tự ngã có khung từ việc học và đối thoại sâu với người ruột. Vai diễn xã hội rõ vì có vòng tham chiếu chắc — bản thể nhận quyền từ Huynh Đệ thành bản lĩnh có gốc, dụng tương quan ngang gần thành cách dựng cái tôi.

**Cách lệch hướng**: Quyền khí từ Huynh Đệ siết quá tay, hóa thành cốt cách phải-vượt-anh-chị-em — phòng vệ kiểu so kè trong nhà hoặc trong vòng ruột, neo cái tôi vào việc hơn người gần. Tự ngã đo phẩm qua bảng xếp hạng ngầm trong vòng nhỏ, vòng lặp kiểm tra-không-yên với vị thế trong gia đình ngang; chấn thương về địa vị thân nén dưới lớp cạnh tranh ngầm.

**Tự xét**: quyền khí từ vùng anh chị em định hình cốt cách — chủ thể đang dựng tự ngã qua đối chiếu lành, hay đang dùng so kè trong vòng ruột để có cái tôi? Khung này còn là chỗ học, hay đã thành đua trong nhà?$p$),

-- 12.3 Phi Khoa nhập Mệnh ← Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Mệnh ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng anh chị em và đồng đẳng gần đáp xuống bản thể. Sự hiển lộ từ anh chị em, bạn thân chí cốt, đồng nghiệp gần tỏa lên cốt cách — bản mệnh được nhìn qua chính vòng người ngang gần, tự ngã có lớp danh từ uy tín trong vòng ruột.

**Cách đắc khí**: Cốt cách bản mệnh có thần thái sạch trong vòng anh chị em, chủ thể được tin cậy thầm lặng giữa người ruột; tự ngã có phẩm vì uy tín ngang gần được nuôi qua thời gian. Vai diễn xã hội thanh, không phô — bản thể nhận khoa từ Huynh Đệ thành danh đến qua kênh truyền tin cậy của vòng ruột, được nhắc tên qua người gần chứ không qua đánh bóng.

**Cách lệch hướng**: Khoa khí từ Huynh Đệ tô quá kỹ, hóa thành cốt cách lệ thuộc dư luận vòng ruột — phòng vệ kiểu phải-được-anh-chị-em-công-nhận, neo tự ngã vào lời khen trong nhà hoặc nhóm chí cốt. Bản thể đồng nhất với hình ảnh trong vòng ruột, đo cốt cách qua việc người gần nói gì; không có ánh nhìn ấy, tự ngã hụt một khoảng không lấp.

**Tự xét**: khoa khí từ vùng anh chị em tô lên cốt cách — chủ thể đang có phẩm thật, hay đang sống cho dư luận vòng ruột? Cốt cách bản mệnh còn nguyên khi vòng gần không nhắc tên?$p$),

-- 12.4 Phi Kỵ nhập Mệnh ← Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Mệnh ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng anh chị em và đồng đẳng gần đáp xuống bản thể. Trọng lượng cảm xúc từ anh chị em, bạn thân chí cốt, đồng nghiệp gần neo vào cốt cách — bản mệnh mang dây nặng từ vùng người ngang gần, tự ngã hằn dấu của những tương quan ruột chưa giải.

**Cách đắc khí**: Cốt cách bản mệnh có chiều sâu với chủ đề anh chị em, chủ thể không lướt qua những tương quan ngang gần phức tạp; có khả năng ở lại lâu với người ruột qua khúc khó. Tự ngã có khối từ những bài học về tương quan thân ngang đã chịu — bản thể nhận kỵ từ Huynh Đệ thành kiên trì với vòng ruột, vai diễn xã hội bền vì biết phân biệt và giữ gốc với người gần.

**Cách lệch hướng**: Kỵ khí từ Huynh Đệ đè quá nặng, hóa thành cốt cách bám vai trong nhà — phòng vệ kiểu mãi-là-em-út hoặc mãi-là-chị-cả, neo bản thể vào vai cũ trong gia đình ngang. Tự ngã đồng nhất với chỗ đứng trong vòng ruột, sợ thay đổi vị trí trong nhà vì sợ mất chính mình; vòng lặp tương quan ngang lặp khuôn cũ, chấn thương về thân-tình nén kín trong cảm thức bản thân.

**Tự xét**: kỵ khí từ vùng anh chị em đeo vào cốt cách — chủ thể đang chữa lành tương quan ruột, hay đang để vai cũ trong nhà định nghĩa mình? Cái ai bên trong còn thấy mình ngoài thứ tự sinh?$p$)

on conflict (target_palace, source_palace, mutagen_key) do update set meaning = excluded.meaning, updated_at = now();
