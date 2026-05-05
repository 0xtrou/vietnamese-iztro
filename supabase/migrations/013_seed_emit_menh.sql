-- Seed: tuvi_phi_hoa_emit — source = Mệnh
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 target palaces.
-- Frame: phản chiếu, không phải bói. Mệnh = bản thể, cái tôi cốt lõi, khí gốc của chủ thể.
--   Mệnh phi Hóa X → target Y = bản thể đẩy năng lượng kiểu X về vùng đời sống Y.
--   Mệnh tự hóa = vòng năng lượng nội tại, dòng phát ra rồi quay lại chính bản thể.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Mệnh → Mệnh (TỰ HÓA)
-- =====================================================================

-- 1.1 Mệnh tự hóa Lộc
($p$Mệnh$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Mệnh tự hóa Lộc** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính bản thể. Dòng phước không lan ra cung khác, mà tự sinh tự dưỡng — bản mệnh tự nuôi mình bằng dòng chảy nội tại, khí thấm vào cốt cách thay vì rót ra ngoài.

**Cách đắc khí**: Bản mệnh tự đầy, không gồng để có; lộc tinh nhập bản thể, chủ thể an với chính mình mà không cần ngoại cảnh xác nhận. Cốt cách bản mệnh ung dung, vai diễn xã hội nhẹ tay, sống có gu mà không phô — tự tại như nước tự đầy, không tràn không cạn.

**Cách lệch hướng**: Lộc khí trầm trong, dòng riêng không lan, hóa thành tự thỏa mãn nhỏ — phòng vệ kiểu khép kín có duyên, đủ với mình mà không thấy cần dự phần. Bản thể nuôi mình quá kỹ, cho ra ngoài thì ngại, vòng lặp tự đầy tự cạn không kết được khí với người.

**Tự xét**: lộc khí về tới bản thể rồi ở lại — chủ thể đang nuôi cốt cách hay đang tự khép vào trong? Đủ-bên-trong này đang là chiều sâu, hay đang là cái cớ để không bước ra?$p$),

-- 1.2 Mệnh tự hóa Quyền
($p$Mệnh$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Mệnh tự hóa Quyền** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính bản thể. Sức nắm không tỏa ra cung khác, mà tự dồn vào trong — bản mệnh tự đặt khung cho mình, tự dựng cấu trúc cho cốt cách, không đợi ai phong, không cần ai duyệt.

**Cách đắc khí**: Bản mệnh tự định hình, có cốt có khung, đứng trong đời mà không cần dựa vai. Tự ngã có lực tự dẫn, vai diễn xã hội rõ phẩm — chủ thể tự đặt giới hạn cho mình, kỷ luật mà không khô, dụng quyền lên chính mình thành bản lĩnh không phô.

**Cách lệch hướng**: Quyền khí dội ngược, hóa thành tự đòi hỏi quá tay — phòng vệ kiểu siết bản thân, neo cái tôi vào kỷ luật, cứng với mình mà ngoài không ai đang ép. Vòng lặp tự kiểm tra-không-yên, cốt cách hóa giáp cứng, dễ lệch thành tự cô lập trong khung mình tự dựng.

**Tự xét**: quyền khí về tới bản thể rồi đè vào — chủ thể đang dựng cốt cách, hay đang tự siết để khỏi mềm? Khung mình tự đặt còn là chỗ đứng, hay đã hóa thành ngục bên trong?$p$),

-- 1.3 Mệnh tự hóa Khoa
($p$Mệnh$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Mệnh tự hóa Khoa** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính bản thể. Sự hiển lộ không phóng ra cung khác, mà tự chiêm ngưỡng nội tại — bản mệnh tự thấy mình có phẩm, tự nuôi hình ảnh từ trong ra, danh không cầu mà có ánh.

**Cách đắc khí**: Bản mệnh tự có thanh, cốt cách lộ phẩm mà không phô; chủ thể đứng giữa người mà thần thái sạch, không cần kêu, không cần khoe. Vai người ẩn lặng có gu, tự ngã được chính mình công nhận trước — danh tới qua phẩm chứ không qua sức, hiển mà không động.

**Cách lệch hướng**: Khoa khí quẩn trong, hóa thành tự chiêm ngưỡng kẹt lại — phòng vệ kiểu giữ hình ảnh nội tâm, neo tự ngã vào cái đẹp mình tự thấy. Bản thể tự đẹp với mình mà không kiểm chứng được ngoài, cốt cách hóa tấm gương soi ngược, đồng nhất tự ngã với phiên bản lý tưởng.

**Tự xét**: khoa khí về tới bản thể rồi tỏa lên trong — chủ thể đang có phẩm thật, hay đang giữ ảnh đẹp với chính mình? Cái ai bên trong đang nhìn còn nguyên cốt cách, hay đã thành khán giả của tự ngã?$p$),

-- 1.4 Mệnh tự hóa Kỵ
($p$Mệnh$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Mệnh tự hóa Kỵ** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính bản thể. Sức nén không trút sang cung khác, mà neo lại trong cốt cách — bản mệnh tự dằn vặt với chính mình, trọng tâm cảm xúc đặt ngay vào bản thể, không buông cho mình được.

**Cách đắc khí**: Bản mệnh có chiều sâu không bỏ rơi mình, kiên trì với cốt cách qua khúc khó. Chủ thể ở lại lâu với câu hỏi "tôi là ai", không lướt qua, không trốn — tự ngã có khối, có trọng lượng, vai diễn xã hội bền vì gốc đã neo. Đây là bài học buông sâu trong cấu trúc.

**Cách lệch hướng**: Kỵ khí quẩn trong, hóa thành vòng lặp tự đào — phòng vệ kiểu tự phán xét, neo cái tôi vào tổn thương cũ, đồng nhất tự ngã với vết thương. Bản thể bám chặt vào hình ảnh mình đang là, sợ mất khung nhận diện; chấn thương về xứng đáng nén lại trong cốt cách, không trôi.

**Tự xét**: kỵ khí về tới bản thể rồi đeo lại — chủ thể đang đào sâu cốt cách, hay đang ở lại với vết thương để khỏi phải đổi? Cái ai bên trong vẫn quan sát có còn thấy đường ra?$p$),

-- =====================================================================
-- 2. Mệnh → Phụ Mẫu
-- =====================================================================

-- 2.1 Mệnh phi Lộc → Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Phụ Mẫu** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phụ Mẫu. Bản thể ngầm dẫn dòng chảy về vùng quyền uy, cha mẹ và người dạy — chủ thể tỏa khí thuận về phía người trên, lộc tới qua kênh tiếp nhận chứ không qua đối kháng.

**Cách đắc khí**: Bản mệnh mềm với người trên một cách tự nhiên, tiếp nhận quyền uy không gồng; lộc khí lan vào quan hệ với cha mẹ, sếp, người dạy bảo. Chủ thể đứng vai người được dìu, được trao gửi, có duyên với người dạy — lộc tới qua chiều thâu nhận, vốn dày dần qua từng lớp người dẫn đường.

**Cách lệch hướng**: Lộc khí đổ về trên hóa thành chiều một phía — phòng vệ kiểu con ngoan, neo bản thể vào kỳ vọng người trên, cho đi sự dễ chịu mà quên giữ phần cho mình. Bản thể tan vào vai diễn được ưu ái, đồng nhất tự ngã với cái nhìn của cha mẹ, không phân biệt ai đang chọn.

**Tự xét**: lộc khí chảy về phía người trên — chủ thể đang được dìu thật, hay đang đổi cốt cách lấy sự ấm áp của họ? Cái phần được chấp thuận này còn nguyên bản thể, hay đã hóa khuôn?$p$),

-- 2.2 Mệnh phi Quyền → Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Phụ Mẫu** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phụ Mẫu. Bản thể đẩy sức nắm về vùng quyền uy — chủ thể ngầm muốn định hình lại tương quan với cha mẹ, người dạy, cơ quan thẩm quyền; không nhận khuôn cũ thụ động, mà có ý dựng lại.

**Cách đắc khí**: Bản mệnh có lực đối thoại với người trên, không khúm núm cũng không phá; chủ thể đặt được ranh giới với cha mẹ, đề xuất được với sếp, dụng quyền của mình một cách có cấu trúc. Tự ngã đứng ngang với uy quyền, vai diễn xã hội có cốt — quyền khí thành lực dựng lại quan hệ trục trên.

**Cách lệch hướng**: Quyền khí đẩy lên trên hóa thành đối đầu ngầm — phòng vệ kiểu phản kháng có hệ thống, neo cái tôi vào việc không-giống-cha-mẹ, cứng với mọi hình thức quyền uy. Vòng lặp kiểm tra-bác bỏ, bản thể tốn lực để không bị định hình, hóa thành đối kháng trở thành căn tính.

**Tự xét**: quyền khí phóng về người trên — chủ thể đang dựng tương quan trưởng thành, hay đang phản kháng để khẳng định cốt cách? Cái tôi này đang tự đứng, hay vẫn đang dựa vào việc chống lại?$p$),

-- 2.3 Mệnh phi Khoa → Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Phụ Mẫu** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phụ Mẫu. Bản thể tỏa sự hiển lộ về vùng quyền uy — chủ thể ngầm muốn được người trên nhìn thấy, được công nhận chính thức, mang tên mang tuổi qua kênh học vị, người dạy, tổ chức.

**Cách đắc khí**: Bản mệnh có duyên với người dạy, được nhắc tên ở những vùng có thẩm quyền; chủ thể nhận bằng cấp, công nhận chính danh, có vai trò sạch trong mắt người trên. Vai người được người dạy tin cậy thầm lặng, danh không cầu mà có — khoa khí lan vào vùng quyền uy thành phẩm có chứng.

**Cách lệch hướng**: Khoa khí treo lên trên hóa thành sống vì ánh nhìn người trên — phòng vệ kiểu đứa con xuất sắc, neo tự ngã vào sự công nhận của cha mẹ và sếp. Bản thể đo cốt cách qua con dấu, đồng nhất với tấm bằng và lời khen; không có duyệt từ trên, tự ngã hụt một khoảng không lấp.

**Tự xét**: khoa khí phóng về người trên — chủ thể đang xứng đáng được nhìn, hay đang sống cho cái nhìn của họ? Cốt cách bản mệnh có còn nguyên khi không ai trên xác nhận?$p$),

-- 2.4 Mệnh phi Kỵ → Phụ Mẫu
($p$Mệnh$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Phụ Mẫu** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phụ Mẫu. Bản thể nén trọng tâm cảm xúc về vùng quyền uy — chủ thể không buông được mối quan hệ với cha mẹ, sếp, người dạy; vùng người trên thành nơi neo nặng nhất trong cấu trúc đời sống.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề cha mẹ và quyền uy, không lướt qua, không cắt vội; có khả năng làm việc sâu với khuôn mẫu thẩm quyền nội tại. Chủ thể bền với người dạy qua khúc khó, trung thành có gốc — kỵ khí về vùng trên thành chiều sâu dòng nghiệp truyền được nhìn thấy.

**Cách lệch hướng**: Kỵ khí dồn lên trên hóa thành dây neo nặng — phòng vệ kiểu con cái không lớn, neo bản thể vào tổn thương sớm với cha mẹ. Bản thể đi đâu cũng mang khuôn cũ áp lên người có quyền, lặp lại vòng phục tùng-phản kháng, chấn thương nguyên thủy nén kín trong tự ngã.

**Tự xét**: kỵ khí đeo về người trên — chủ thể đang chữa lành dòng nghiệp truyền, hay đang trao đời mình cho khuôn cha mẹ vẽ? Cái ai bên trong vẫn quan sát có còn thấy được mình ngoài vai con?$p$),

-- =====================================================================
-- 3. Mệnh → Phúc Đức
-- =====================================================================

-- 3.1 Mệnh phi Lộc → Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Phúc Đức** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phúc Đức. Bản thể tỏa dòng chảy về vùng phước nền và an lạc nội tâm — chủ thể ngầm đầu tư khí gốc vào nội an, vào cội nguồn tâm linh, lộc thấm vào chiều sâu chứ không trồi lên bề mặt.

**Cách đắc khí**: Bản mệnh có duyên với cảm giác đủ, an không cần kích thích; lộc khí lan vào tâm linh, vào hoạt động bồi đắp phước, vào kết nối với gia tộc. Chủ thể đứng vai người yên lặng có gốc, sinh khí dồi mà không phô — phước báu tích qua chính cốt cách, lộc tới qua kênh nội tại không cầu.

**Cách lệch hướng**: Lộc khí chìm vào phước hóa thành tự thỏa mãn yên — phòng vệ kiểu an phận có triết lý, neo bản thể vào việc đủ-rồi-không-cần. Chủ thể chảy mãi không tích, cho ra cảm giác thanh thản mà bỏ phần đời thực; vòng lặp tự đầy nội tâm hóa cái cớ để không động vào vùng khó.

**Tự xét**: lộc khí về tới phước nền — chủ thể đang nuôi cốt cách bằng chiều sâu, hay đang dùng an lạc làm tấm rèm che việc cần làm? Đủ này còn vào chiều sâu, hay đã hóa nhàn rỗi?$p$),

-- 3.2 Mệnh phi Quyền → Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Phúc Đức** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phúc Đức. Bản thể đẩy sức nắm về vùng phước nền — chủ thể ngầm muốn chủ động trong tâm linh, có khung cho thực hành nội tâm, định hình lại quan hệ với cội nguồn và niềm tin.

**Cách đắc khí**: Bản mệnh có cấu trúc cho đời sống tinh thần, kỷ luật trong thực hành tâm linh, không thả trôi cũng không mê tín; chủ thể dựng được lộ trình tu dưỡng cho mình. Tự ngã có lực đứng giữa các hệ thống niềm tin mà không bị cuốn — quyền khí thành sức tự định nghĩa cái đủ, vai chủ động bồi phước.

**Cách lệch hướng**: Quyền khí siết vùng phước hóa thành tự ép tu — phòng vệ kiểu kỷ luật tâm linh, neo cái tôi vào hình ảnh người tỉnh thức. Bản thể đo phẩm bằng số giờ thiền, kiểm tra-không-yên trong chính vùng đáng lẽ là chỗ buông; an lạc bị sức nắm bóp lại thành nghĩa vụ.

**Tự xét**: quyền khí phóng về phước nền — chủ thể đang dựng đạo của mình, hay đang dùng tâm linh làm thêm một sàn để kiểm soát? Cái khung này còn cho thở, hay đã thành cái lồng tinh tế?$p$),

-- 3.3 Mệnh phi Khoa → Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Phúc Đức** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phúc Đức. Bản thể tỏa sự hiển lộ về vùng phước nền — chủ thể ngầm muốn đời sống tâm linh có thanh, được nhìn thấy có gu, mang phẩm trong cách an với chính mình.

**Cách đắc khí**: Bản mệnh có ngôn ngữ tinh tế cho chiều sâu, nói được về nội tâm mà không sáo; khoa khí lan vào tâm linh thành phẩm có ánh, vào gia tộc thành duyên mềm. Chủ thể đứng vai người tu dưỡng có thẩm mỹ, danh tới qua sự an thật — phước báu hiển nhẹ, tin cậy thầm lặng trong vùng tâm linh.

**Cách lệch hướng**: Khoa khí treo lên phước hóa thành tâm linh trình diễn — phòng vệ kiểu người tỉnh thức được nhìn, neo tự ngã vào hình ảnh thiền sư đời thường. Bản thể đo độ sâu nội tâm bằng mắt người ngoài, đồng nhất tự ngã với câu nói đẹp về sự buông; phước thật chìm đi sau lớp ngôn từ.

**Tự xét**: khoa khí phóng về phước nền — chủ thể đang an thật, hay đang trang trí sự an cho người khác thấy? Cốt cách bản mệnh có còn nguyên khi không ai biết mình đang tu?$p$),

-- 3.4 Mệnh phi Kỵ → Phúc Đức
($p$Mệnh$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Phúc Đức** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phúc Đức. Bản thể nén trọng tâm cảm xúc về vùng phước nền — chủ thể không buông được câu hỏi gốc về ý nghĩa, về cội nguồn, về cảm giác đủ; vùng nội an thành nơi nặng nhất trong cấu trúc.

**Cách đắc khí**: Bản mệnh có chiều sâu không lướt qua phần linh hồn, ở lại lâu với câu hỏi "tôi an với gì". Chủ thể bền với một con đường tu dưỡng, không nhảy hệ; kỵ khí về vùng phước thành lực đào — bài học buông sâu nằm chính trong cốt cách, lực đi vào trong có thật.

**Cách lệch hướng**: Kỵ khí đeo phước nền hóa thành lo nội tâm không nguôi — phòng vệ kiểu hoài nghi triền miên, neo bản thể vào cảm giác thiếu-đủ. Bản thể đào mãi cùng một chỗ trống, đồng nhất tự ngã với nỗi bất an cội rễ; lỗ trống bên trong càng đào càng sâu, không lấp được bằng ngoại cảnh nào.

**Tự xét**: kỵ khí đeo về phước nền — chủ thể đang đi vào chiều sâu, hay đang ở lại với cảm giác thiếu để khỏi phải tin mình đủ? Cái ai bên trong còn thấy đáy của câu hỏi này?$p$),

-- =====================================================================
-- 4. Mệnh → Điền Trạch
-- =====================================================================

-- 4.1 Mệnh phi Lộc → Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Điền Trạch** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Điền Trạch. Bản thể tỏa dòng chảy về vùng kho và lãnh địa — chủ thể ngầm dẫn lộc khí vào không gian sống, đất đai, tài sản tích lâu; lộc thấm vào nơi chốn chứ không trôi qua dòng.

**Cách đắc khí**: Bản mệnh có duyên với không gian thuộc về mình, nhà cửa đến qua kênh tự nhiên; lộc khí lan vào kho, vào tích tài dài, vào tần số nơi ở. Chủ thể đứng vai người dựng được tổ ấm có gu, vốn cố định bồi đắp dần — lộc tới qua phẩm của không gian, qua việc giữ chứ không qua đua.

**Cách lệch hướng**: Lộc khí dồn vào kho hóa thành bám chấp tài sản — phòng vệ kiểu lấy bốn bức tường làm cốt cách, neo bản thể vào sở hữu. Bản thể đầu tư bản năng vào việc tích, mà không thấy phần tích nào đủ; vòng lặp xây-rồi-vẫn-thiếu, vùng đáng lẽ là tổ ấm hóa pháo đài.

**Tự xét**: lộc khí về tới kho và đất — chủ thể đang xây nơi thuộc về mình, hay đang dùng nơi chốn làm khung cho cái tôi? Tần số không gian này còn phản chiếu cốt cách, hay đã thành mặt nạ vật chất?$p$),

-- 4.2 Mệnh phi Quyền → Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Điền Trạch** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Điền Trạch. Bản thể đẩy sức nắm về vùng lãnh địa — chủ thể ngầm muốn chủ động dựng không gian, đặt khung cho nhà cửa, gia đạo, kho tích; quyền khí thành lực kiến tạo lãnh thổ.

**Cách đắc khí**: Bản mệnh có lực dựng nhà, sắp xếp không gian theo ý mình, định hình gia đạo bên trong; quyền khí lan vào kho thành kỷ luật tích tài. Chủ thể đứng vai người chủ trương trong vùng đất của mình, có khả năng định nơi ở thành môi trường nuôi dưỡng — tự ngã có lãnh địa, vai diễn có nền.

**Cách lệch hướng**: Quyền khí siết lãnh địa hóa thành kiểm soát không gian — phòng vệ kiểu chủ nhà cứng tay, neo cái tôi vào việc đặt mọi thứ đúng chỗ. Bản thể không cho người sống cùng được thở theo nhịp họ, gia đạo thành sàn diễn của ý mình; lãnh thổ rõ nhưng không khí trong nhà mỏng dần.

**Tự xét**: quyền khí phóng về lãnh địa — chủ thể đang dựng nơi nuôi dưỡng, hay đang cai quản từng góc để cốt cách thấy yên? Cái khung không gian này còn để sống, hay đã thành chỗ trị?$p$),

-- 4.3 Mệnh phi Khoa → Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Điền Trạch** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Điền Trạch. Bản thể tỏa sự hiển lộ về vùng kho và không gian — chủ thể ngầm muốn nơi ở mang phẩm, được nhìn thấy có gu, lãnh địa thành phần biểu hiện cốt cách ra ngoài.

**Cách đắc khí**: Bản mệnh có thẩm mỹ trong sắp đặt, tần số không gian sạch, nhà mang dấu ấn riêng; khoa khí lan vào kho thành phẩm có thanh. Chủ thể đứng vai người có nơi chốn được người nhắc đến, không gian sống là chân dung lặng — danh nhẹ mà bền, lãnh địa phản chiếu phẩm của bản thể.

**Cách lệch hướng**: Khoa khí trưng lãnh địa hóa thành sống vì cái nhìn vào nhà mình — phòng vệ kiểu nội thất phải đẹp với khách, neo tự ngã vào không gian được chụp ảnh. Bản thể đo cốt cách qua trang trí, đồng nhất với hình ảnh tổ ấm; nhà thật sống trong đó hụt dần khi mọi vật phải giữ vai trình diễn.

**Tự xét**: khoa khí phóng về lãnh địa — chủ thể đang sống trong không gian của mình, hay đang dựng sân khấu cho cốt cách? Tần số nhà này còn cho mình thở, hay đã thành phần trưng?$p$),

-- 4.4 Mệnh phi Kỵ → Điền Trạch
($p$Mệnh$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Điền Trạch** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Điền Trạch. Bản thể nén trọng tâm cảm xúc về vùng lãnh địa — chủ thể không buông được chủ đề nhà cửa, đất đai, kho tích; vùng nơi chốn thành nơi neo nặng nhất, gắn bó sâu với một mảnh đất hoặc nỗi không-có-nhà.

**Cách đắc khí**: Bản mệnh kiên trì với một nơi ở, không nhảy chỗ, có khả năng giữ lãnh địa qua khúc khó; kỵ khí về kho thành chiều sâu của việc tích lâu. Chủ thể bền với gia đạo, ở lại với không gian khi người khác đã rời — gắn bó kiểu rễ ăn sâu, vai trò người giữ tần số nơi chốn dài hạn.

**Cách lệch hướng**: Kỵ khí đeo lãnh địa hóa thành bám chấp đất và kho — phòng vệ kiểu lấy tài sản làm chứng cốt cách, neo bản thể vào sự an toàn vật chất. Vòng lặp lo mất nhà mất đất, kiểm tra-không-yên về tích trữ; không gian đáng lẽ là tổ ấm thành nơi đếm, đối tượng tan thì cái tôi cũng tan.

**Tự xét**: kỵ khí đeo về lãnh địa — chủ thể đang gắn bó sâu, hay đang dùng tài sản làm vỏ giữ bản thể? Cái ai bên trong vẫn quan sát có còn nguyên khi tưởng tượng nhà này không còn?$p$),

-- =====================================================================
-- 5. Mệnh → Quan Lộc
-- =====================================================================

-- 5.1 Mệnh phi Lộc → Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Quan Lộc** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Quan Lộc. Bản thể tỏa dòng chảy về vùng vai trò công cộng — chủ thể ngầm dẫn khí gốc vào sự nghiệp, vào sân khấu xã hội; lộc thấm vào việc làm chứ không qua áp lực, vai diễn tới mà không cầu.

**Cách đắc khí**: Bản mệnh thuận dòng trong công việc đúng phẩm, sự nghiệp tới qua kênh tự nhiên không gồng; lộc khí lan vào vai trò thành chất lượng đóng góp dày. Chủ thể đứng vai người làm có duyên, được giao việc dài, tin cậy thầm lặng trong tổ chức — lộc tới qua phẩm của hành động, qua dụng tài chứ không qua phô.

**Cách lệch hướng**: Lộc khí trôi vào vai diễn hóa thành cuốn theo công việc — phòng vệ kiểu người tốt việc ở mọi vị trí, neo bản thể vào sự bận rộn dễ chịu. Bản thể chảy mãi qua các vai mà không tích cốt riêng, đồng nhất tự ngã với việc đang làm; khi vai mất thì cái tôi cũng hụt một khoảng.

**Tự xét**: lộc khí về tới vai trò — chủ thể đang đứng đúng phẩm, hay đang để công việc dìu cốt cách đi đâu cũng được? Cái "tôi làm gì" còn khác cái "tôi là ai" không?$p$),

-- 5.2 Mệnh phi Quyền → Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Quan Lộc** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Quan Lộc. Bản thể đẩy sức nắm về vùng vai trò công cộng — chủ thể ngầm muốn chủ động trong sự nghiệp, định hình vai diễn xã hội, dựng cấu trúc cho con đường nghề; quyền khí thành lực phóng vào sân khấu chung.

**Cách đắc khí**: Bản mệnh có cốt cho vai trò, dẫn dắt được, đặt được khung cho công việc; quyền khí lan vào sự nghiệp thành lực điều phối có hướng. Chủ thể đứng vai người dựng được sân chơi của mình, có khả năng đóng vai chính trong cấu trúc xã hội — tự ngã có sức kéo dài dự án, vai diễn có cốt vận hành.

**Cách lệch hướng**: Quyền khí siết vai diễn hóa thành cứng với vị trí — phòng vệ kiểu phải-là-chủ, neo cái tôi vào danh xưng và cấp bậc. Bản thể không nhả chỗ, không tin người khác làm được, vòng lặp tự gánh-không-buông; sân khấu công cộng thành nơi gồng liên tục, đo cốt cách bằng quyền hạn nắm trong tay.

**Tự xét**: quyền khí phóng về vai trò — chủ thể đang dựng đóng góp thật, hay đang dùng vị trí làm khung giữ cốt cách? Cái tôi này tự đứng, hay đang dựa vào ghế?$p$),

-- 5.3 Mệnh phi Khoa → Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Quan Lộc** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Quan Lộc. Bản thể tỏa sự hiển lộ về vùng vai trò công cộng — chủ thể ngầm muốn được biết đến qua việc làm, mang tên qua sự nghiệp; danh đến qua kênh chính thức, vai diễn có thanh.

**Cách đắc khí**: Bản mệnh có thanh danh sạch trong nghề, được công nhận xứng đáng, không cầu mà có ánh; khoa khí lan vào vai trò thành phẩm có chứng. Chủ thể đứng vai người được nhắc đến vì việc làm tinh tế, danh lan qua kênh chuyên môn, không phô — khoa khí thành sức ảnh hưởng nhẹ mà bền trong cấu trúc xã hội.

**Cách lệch hướng**: Khoa khí treo lên vai diễn hóa thành sống vì danh xưng và lời khen — phòng vệ kiểu phải-được-công-nhận, neo tự ngã vào hồ sơ và bằng cấp. Bản thể đo cốt cách qua chức danh, đồng nhất tự ngã với vai đang đóng; mất danh xưng thì hụt một khoảng cốt không lấp được.

**Tự xét**: khoa khí phóng về vai trò — chủ thể đang đóng góp xứng phẩm, hay đang sống cho mắt nhìn của khán giả? Cốt cách bản mệnh có còn nguyên khi không ai gọi tên chức danh?$p$),

-- 5.4 Mệnh phi Kỵ → Quan Lộc
($p$Mệnh$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Quan Lộc** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Quan Lộc. Bản thể nén trọng tâm cảm xúc về vùng vai trò công cộng — chủ thể không buông được câu hỏi về sứ mệnh, về vị trí đúng của mình; vùng sự nghiệp thành nơi neo nặng, đào đi đào lại.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với một con đường nghề, ở lại lâu qua khúc khó, không nhảy việc lướt qua. Kỵ khí về vai trò thành lực bền — chủ thể có khả năng đào sâu một lĩnh vực, không buông cho mình dễ dãi; bài học buông sâu nằm trong cách định nghĩa thành công, vai diễn có khối lâu năm.

**Cách lệch hướng**: Kỵ khí đeo vai diễn hóa thành ám ảnh sự nghiệp — phòng vệ kiểu nghiện việc có triết lý, neo cái tôi vào việc làm, đồng nhất tự ngã với vai đang đóng. Vòng lặp kiểm tra-không-đủ-tốt, bản thể không cho mình nghỉ; chấn thương về xứng đáng nén lại trong áp lực phải đạt.

**Tự xét**: kỵ khí đeo về vai trò — chủ thể đang đào sâu sứ mệnh, hay đang cày để khỏi phải nhìn vào trong? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài bộ đồ công sở?$p$),

-- =====================================================================
-- 6. Mệnh → Nô Bộc
-- =====================================================================

-- 6.1 Mệnh phi Lộc → Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Nô Bộc** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Nô Bộc. Bản thể tỏa dòng chảy về vùng mạng lưới vận hành — chủ thể ngầm đầu tư khí gốc vào bạn bè, đối tác, quý nhân; lộc thấm qua kênh xã hội rộng, tới mà không gọi.

**Cách đắc khí**: Bản mệnh có duyên kết nối, mạng lưới mở dễ, đối tác đến qua kênh tự nhiên; lộc khí lan vào vùng dụng-lợi thành cộng đồng nuôi dưỡng đôi bên. Chủ thể đứng vai người được nhớ đến khi có việc, vốn quan hệ bồi đắp dài — quý nhân hiện đúng lúc, lộc tới qua chiều người chứ không qua đua.

**Cách lệch hướng**: Lộc khí đổ vào mạng lưới hóa thành cả nể không phân biệt — phòng vệ kiểu người dễ chịu với tất cả, neo bản thể vào lòng tin của số đông. Bản thể cho ra liên tục mà quên giữ phần, đồng nhất tự ngã với vai người tốt giữa đám; "tình" lẫn "dụng" không tách, dòng chảy hóa thất thoát ngầm.

**Tự xét**: lộc khí về tới mạng lưới — chủ thể đang trao đổi tần số xứng đáng, hay đang cho ra để được giữ chỗ trong vòng tròn? Cốt cách còn nguyên khi đứng một mình ngoài đám?$p$),

-- 6.2 Mệnh phi Quyền → Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Nô Bộc** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Nô Bộc. Bản thể đẩy sức nắm về vùng mạng lưới vận hành — chủ thể ngầm muốn dẫn dắt nhóm, định hình mạng lưới, có tiếng nói trong vòng đối tác; quyền khí thành lực điều phối ra xã hội rộng.

**Cách đắc khí**: Bản mệnh có lực dẫn nhóm, tổ chức được mạng lưới, chọn được đồng đẳng đúng tần số; quyền khí lan vào Nô Bộc thành sức xây cộng đồng có hướng. Chủ thể đứng vai người dựng được sân chơi với người khác, dùng được đối tác, định hình được hợp tác — tự ngã có vốn vận hành, mạng lưới có cấu trúc.

**Cách lệch hướng**: Quyền khí siết vùng dụng-lợi hóa thành kiểm soát mạng lưới — phòng vệ kiểu phải-là-trung-tâm, neo cái tôi vào việc nắm thông tin và quan hệ. Bản thể không tin đối tác tự làm, vòng lặp gánh hộ-rồi-trách; mạng lưới mệt vì luôn phải xoay quanh ý mình, "lực" thành áp lên người ngang vai.

**Tự xét**: quyền khí phóng về mạng lưới — chủ thể đang điều phối có lực, hay đang dùng nhóm làm sàn cho cốt cách? Cái tôi này còn cho người khác có vai, hay tất cả phải xoay quanh mình?$p$),

-- 6.3 Mệnh phi Khoa → Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Nô Bộc** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Nô Bộc. Bản thể tỏa sự hiển lộ về vùng mạng lưới — chủ thể ngầm muốn được biết đến trong vòng tròn xã hội, có thanh danh giữa đối tác, mang tên qua kênh quan hệ rộng.

**Cách đắc khí**: Bản mệnh có duyên với cộng đồng có gu, được nhắc tên trong vòng đối tác, có vốn quan hệ tinh tế; khoa khí lan vào Nô Bộc thành tin cậy thầm lặng giữa người ngang. Chủ thể đứng vai người được giới thiệu sạch, danh lan qua mạng lưới — quý nhân tới qua tiếng tăm phẩm, không qua phô.

**Cách lệch hướng**: Khoa khí trưng vùng mạng lưới hóa thành sống vì hình ảnh giữa nhóm — phòng vệ kiểu phải-có-mặt-ở-đúng-chỗ, neo tự ngã vào danh sách bạn bè. Bản thể đo cốt cách qua người mình đứng cùng, đồng nhất với vai trong vòng tròn; mạng lưới mở rộng mà tin cậy thật mỏng dần, danh thay cho gốc.

**Tự xét**: khoa khí phóng về mạng lưới — chủ thể đang được nhớ vì phẩm thật, hay đang giữ vai để được ngồi trong vòng đó? Cốt cách bản mệnh có còn nguyên khi rời khỏi nhóm này?$p$),

-- 6.4 Mệnh phi Kỵ → Nô Bộc
($p$Mệnh$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Nô Bộc** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Nô Bộc. Bản thể nén trọng tâm cảm xúc về vùng mạng lưới — chủ thể không buông được mối quan hệ với bạn bè, đối tác, cấp dưới-cấp trên trong vận hành; vùng dụng-lợi thành nơi neo nặng, dây ràng kéo dài.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với đồng đẳng đã chọn, không bỏ rơi đối tác qua khúc khó; kỵ khí về Nô Bộc thành lòng trung thành có gốc trong vai vận hành. Chủ thể bền với một nhóm dài hạn, ở lại với cộng đồng đúng nghĩa — bài học buông sâu nằm trong việc phân biệt "tình" và "dụng" để không kiệt khí.

**Cách lệch hướng**: Kỵ khí đeo mạng lưới hóa thành lệ thuộc cảm xúc vào nhóm — phòng vệ kiểu sợ bị bỏ rơi, neo bản thể vào sự được chấp nhận. Bản thể cả nể, không cắt đối tác lệch tần số, lặp lại vòng bị thao túng-bị chiếm công; chấn thương về thuộc-về nén lại trong vai người trung thành quá tay.

**Tự xét**: kỵ khí đeo về mạng lưới — chủ thể đang gắn bó có chọn, hay đang ở lại vì sợ đứng một mình? Cái ai bên trong vẫn quan sát có còn nguyên cốt cách ngoài vai bạn bè?$p$),

-- =====================================================================
-- 7. Mệnh → Thiên Di
-- =====================================================================

-- 7.1 Mệnh phi Lộc → Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Thiên Di** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Thiên Di. Bản thể tỏa dòng chảy về vùng dịch chuyển — chủ thể ngầm dẫn khí gốc ra ngoài vùng quen, lộc thấm vào di chuyển, gặp người lạ, môi trường rộng; ra ngoài thành chiều thuận tự nhiên của bản thể.

**Cách đắc khí**: Bản mệnh sáng hơn khi rời nhà, lộc khí lan ra môi trường ngoài thành duyên gặp người, gặp việc; chủ thể đứng vai người đi xa mà nên, vốn được thế giới mở cửa. Vai diễn xã hội rộng nhẹ tay, di cư hay công tác xa thành kênh nuôi cốt cách — lộc tới qua chiều dịch chuyển, qua ai-cũng-không-biết-tên.

**Cách lệch hướng**: Lộc khí trôi ra ngoài hóa thành chạy trốn có duyên — phòng vệ kiểu cứ-đi-là-ổn, neo bản thể vào sự lạ. Bản thể không ở lại đủ lâu để vùng nào hóa cốt, đồng nhất tự ngã với phiên bản đang trên đường; vòng lặp đi-rồi-lại-đi, dòng chảy hóa lan man không tích.

**Tự xét**: lộc khí về tới vùng ngoài — chủ thể đang mở cốt cách qua dịch chuyển, hay đang dùng đường đi làm nơi không phải đối diện chính mình? Cái phiên bản khi không ai biết tên có thật hơn, hay chỉ tự do hơn?$p$),

-- 7.2 Mệnh phi Quyền → Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Thiên Di** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Thiên Di. Bản thể đẩy sức nắm về vùng dịch chuyển — chủ thể ngầm muốn chủ động trong việc đi, định hình môi trường ngoài, có tiếng nói khi rời vùng quen; quyền khí phóng vào sân chơi xã hội rộng.

**Cách đắc khí**: Bản mệnh có lực ở vùng lạ, dẫn dắt được trong môi trường mới, không bị môi trường ngoài cuốn; quyền khí lan vào Thiên Di thành sức tự đặt mình giữa bối cảnh khác. Chủ thể đứng vai người đi đâu cũng dựng được sàn — tự ngã có cốt khi lìa gốc, vai diễn xã hội ngoài có cấu trúc rõ.

**Cách lệch hướng**: Quyền khí siết vùng ngoài hóa thành phải-là-người-dẫn-ở-mọi-nơi — phòng vệ kiểu không chịu hòa vào bối cảnh, neo cái tôi vào việc đặt khung của mình lên môi trường khác. Bản thể không cho không gian mới dạy lại mình, vòng lặp áp đặt-bất-tương-ứng; di chuyển thành nơi diễn lại cùng vai.

**Tự xét**: quyền khí phóng về vùng ngoài — chủ thể đang có cốt giữa môi trường lạ, hay đang dựng cùng cái khung ở mọi nơi để khỏi phải đổi? Đi xa này có cho phép bản thể được lay, hay vẫn nguyên một phiên bản?$p$),

-- 7.3 Mệnh phi Khoa → Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Thiên Di** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Thiên Di. Bản thể tỏa sự hiển lộ về vùng dịch chuyển — chủ thể ngầm muốn được nhìn thấy ở môi trường ngoài, mang tên qua bối cảnh xa, danh lan qua kênh người-không-quen.

**Cách đắc khí**: Bản mệnh có thanh ở môi trường lạ, được người ngoài đón nhận có thiện cảm; khoa khí lan vào Thiên Di thành phẩm trong cách hiện diện công cộng. Chủ thể đứng vai người đi đâu cũng để lại tên sạch, vốn ấn tượng tinh tế lan rộng — danh đến qua sự xuất hiện đúng phẩm ở bối cảnh ngoài, không qua phô.

**Cách lệch hướng**: Khoa khí treo vùng ngoài hóa thành sống vì ấn tượng người lạ — phòng vệ kiểu phải-có-vai-đẹp-ở-mọi-bối-cảnh, neo tự ngã vào hình ảnh người ngoài thấy. Bản thể đo cốt cách qua phản hồi của khán giả không quen, đồng nhất tự ngã với phiên bản trình diễn; rời sân khấu công cộng thì cốt mỏng.

**Tự xét**: khoa khí phóng về vùng ngoài — chủ thể đang xuất hiện thật, hay đang dựng vai cho người lạ ngắm? Cái phần được nhìn ở môi trường ngoài có khớp với phần đang sống trong nhà không?$p$),

-- 7.4 Mệnh phi Kỵ → Thiên Di
($p$Mệnh$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Thiên Di** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Thiên Di. Bản thể nén trọng tâm cảm xúc về vùng dịch chuyển — chủ thể không buông được chủ đề ra-ngoài; di chuyển, di cư, môi trường lạ thành vùng có dây neo nặng, đi cũng đeo, ở cũng đeo.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với một vùng đất xa, không lướt qua bối cảnh; kỵ khí về Thiên Di thành lực gắn bó với một nơi không phải gốc. Chủ thể bền với di cư, ở lại với khúc khó của môi trường mới — bài học buông sâu nằm trong việc nhận ra điểm bất biến đằng sau mọi bối cảnh.

**Cách lệch hướng**: Kỵ khí đeo vùng ngoài hóa thành lo về thế giới — phòng vệ kiểu thấy đời ngoài kia toàn rủi, neo bản thể vào cảnh giác ra ngoài. Vòng lặp muốn-đi-mà-sợ, kiểm tra-không-yên về môi trường rộng; chấn thương ngầm về việc không thuộc về đâu nén lại trong cảm giác lạc giữa các bối cảnh.

**Tự xét**: kỵ khí đeo về vùng ngoài — chủ thể đang ở sâu trong dịch chuyển, hay đang mang nỗi không-có-chỗ ra mọi đường đi? Cái ai bên trong vẫn quan sát có nhận ra điểm không đổi qua tất cả bối cảnh?$p$),

-- =====================================================================
-- 8. Mệnh → Tật Ách
-- =====================================================================

-- 8.1 Mệnh phi Lộc → Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Tật Ách** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tật Ách. Bản thể tỏa dòng chảy về vùng vô thức và thân — chủ thể ngầm dẫn khí gốc xuống lưu vực dưới, lộc thấm vào cơ thể, vào mặt khuất, vào phần ẩn của tâm trí; dòng nuôi đi vào trong chứ không tỏa ra.

**Cách đắc khí**: Bản mệnh có duyên với chính cơ thể, cảm được tín hiệu từ thân, khí lan vào vô thức thành sức chữa lành tự nhiên; lộc khí về Tật Ách thành kênh nội quan êm. Chủ thể đứng vai người làm việc với chính bóng tối mình bằng sự tử tế, sinh khí dày dần qua mỗi lần ngồi với phần ẩn — đây là cửa thiền nội tại được mở nhẹ.

**Cách lệch hướng**: Lộc khí đổ vào vô thức hóa thành nuông chiều mặt khuất — phòng vệ kiểu tự thương có triết lý, neo bản thể vào việc lý giải cơ chế phòng vệ thay vì đổi. Bản thể tử tế với chính tổn thương đến mức không động được, dòng chảy thành vùng đệm cho khuôn mẫu phản ứng cũ tiếp tục chạy.

**Tự xét**: lộc khí về tới lưu vực dưới — chủ thể đang dìu mặt khuất đi vào ánh, hay đang nuôi dưỡng chính phần đáng được chuyển hóa? Cái tử tế với mình này còn là chữa lành, hay đã thành chỗ trú cho khuôn cũ?$p$),

-- 8.2 Mệnh phi Quyền → Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Tật Ách** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tật Ách. Bản thể đẩy sức nắm về vùng vô thức và thân — chủ thể ngầm muốn chủ động với cơ thể, định hình lại mặt khuất, đặt khung cho phần ẩn; quyền khí phóng vào lưu vực dưới thành lực kiểm soát cái không thấy.

**Cách đắc khí**: Bản mệnh có kỷ luật với thân, có khung cho thực hành chữa lành, không thả trôi khuôn mẫu phản ứng; quyền khí lan vào Tật Ách thành lực dựng lại tương quan với chính cơ thể. Chủ thể đứng vai người làm chủ phòng vệ của mình, có khả năng đặt giới hạn cho chính cơn cuộn nội tại — tự ngã có sức điều phối tầng dưới.

**Cách lệch hướng**: Quyền khí siết vùng vô thức hóa thành đè nén mặt khuất — phòng vệ kiểu tâm trí cứng phải thắng cơ thể, neo cái tôi vào việc kiểm soát cảm xúc. Bản thể coi tín hiệu thân là kẻ phá rối, vòng lặp ép-rồi-bùng; cơ thể thành chiến trường thay vì người cố vấn, áp lực dồn lại biểu hiện qua kênh không kiểm soát được.

**Tự xét**: quyền khí phóng về lưu vực dưới — chủ thể đang chủ động chữa lành, hay đang dùng ý chí đè cái không vừa khung? Cơ thể này còn là đồng minh, hay đã thành kẻ phải trị?$p$),

-- 8.3 Mệnh phi Khoa → Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Tật Ách** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tật Ách. Bản thể tỏa sự hiển lộ về vùng vô thức và thân — chủ thể ngầm muốn phần ẩn được nhìn thấy, có ngôn ngữ cho mặt khuất, mang phẩm vào cách nói về tổn thương.

**Cách đắc khí**: Bản mệnh có ngôn ngữ tinh tế cho chiều sâu nội tâm, nói được về vô thức mà không sáo; khoa khí lan vào Tật Ách thành phẩm trong cách kể câu chuyện chữa lành. Chủ thể đứng vai người làm việc với mặt khuất một cách có thẩm mỹ, sức ảnh hưởng nhẹ qua việc mở chính phần ẩn của mình — danh đến qua chân thật có thanh.

**Cách lệch hướng**: Khoa khí treo lên vô thức hóa thành kể chuyện vết thương cho người ngắm — phòng vệ kiểu sang chấn có phong cách, neo tự ngã vào hình ảnh người đã trải qua. Bản thể đo cốt cách qua câu chuyện đau đẹp, đồng nhất tự ngã với vết thương đã được kể lại; chữa lành thật chìm sau lớp ngôn từ trình diễn.

**Tự xét**: khoa khí phóng về lưu vực dưới — chủ thể đang để phần ẩn thật hiển ra, hay đang dùng câu chuyện đau để xây thanh? Cốt cách bản mệnh có còn nguyên khi không ai biết về vết thương?$p$),

-- 8.4 Mệnh phi Kỵ → Tật Ách
($p$Mệnh$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Tật Ách** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tật Ách. Bản thể nén trọng tâm cảm xúc về vùng vô thức và thân — chủ thể không buông được tổn thương cũ, không lướt qua tín hiệu cơ thể; lưu vực dưới thành nơi neo nặng nhất, cũng là cửa thiền sâu nhất.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với chính mặt khuất, ở lại với phần ẩn qua khúc khó, không trốn vào bận rộn. Kỵ khí về Tật Ách thành lực đào — chủ thể có khả năng làm việc dài hạn với một khuôn mẫu phòng vệ, một vết thương gốc; bài học buông sâu đặt ngay trong cấu trúc, cửa thiền nội tại được mời đi vào.

**Cách lệch hướng**: Kỵ khí đeo lưu vực dưới hóa thành ám ảnh tự đào — phòng vệ kiểu tự phán xét, neo bản thể vào tổn thương như căn tính. Vòng lặp tra hỏi cùng một vết thương, đồng nhất tự ngã với cái bị tổn; thân thành nơi nén dồn, dấu hiệu kéo dài là tiếng kêu của bài học bị đào mãi không cho lành.

**Tự xét**: kỵ khí đeo về lưu vực dưới — chủ thể đang ngồi với mặt khuất để chuyển hóa, hay đang giữ tổn thương vì nó đã quá thân với cốt cách? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vết thương?$p$),

-- =====================================================================
-- 9. Mệnh → Tài Bạch
-- =====================================================================

-- 9.1 Mệnh phi Lộc → Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Tài Bạch** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tài Bạch. Bản thể ngầm dẫn lộc khí về vùng dòng tài, lộc theo tinh ấy rót vào tài cung — thấm chứ không tràn, ngấm chứ không phô, vật chất tới qua kênh tự nhiên của bản mệnh.

**Cách đắc khí**: Lộc khí đến qua trực giác bản nhân, tài tinh tự lưu chuyển, không cần kêu gọi; Mệnh-Tài tương khí, vật chất tới mà không gọi, đến mà không cầu. Chủ thể đứng vai người ẩn lặng có gu, được người tin cậy giao việc dài — cách dụng tài qua phẩm, qua cảm tinh tế, không qua sức không qua phô.

**Cách lệch hướng**: Lộc khí dễ chìm thành dòng riêng — bản nhân cảm được giá trị mà ngại định, đo cân bằng mắt người ngoài. Khí ngầm hóa phòng vệ kiểu khiêm nhường, neo tự ngã vào việc không-cần-tiền, thâu mà không tích, có mà không trổ; vùng Tài Bạch đáng lẽ là dòng phước hóa nỗi lo không gọi tên.

**Tự xét**: lộc khí đến qua kênh ngầm, bản mệnh có nhận đủ tỏ để giữ, hay chỉ đủ để truyền tiếp? Chủ thể đang để dòng dẫn vào chiều sâu của tài, hay đang phủ bóng lên chính dòng đang chảy về phía mình?$p$),

-- 9.2 Mệnh phi Quyền → Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Tài Bạch** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tài Bạch. Bản thể đẩy sức nắm về vùng dòng tài — chủ thể ngầm muốn chủ động với tiền, định hình lại quan hệ với vật chất; quyền khí phóng vào tài tinh thành lực dựng cấu trúc tài chính.

**Cách đắc khí**: Bản mệnh có cốt với tiền, dụng tài có khung, kỷ luật trong thu chi không khô; quyền khí lan vào Tài Bạch thành lực điều phối tài chính có hướng. Chủ thể đứng vai người tự định nghĩa cái đủ, có khả năng dựng kênh thu nhập theo phẩm mình muốn — tự ngã có sức nắm dòng, tâm thức tài chủ động.

**Cách lệch hướng**: Quyền khí siết vùng tài hóa thành kiểm soát chi li — phòng vệ kiểu phải-là-chủ-mọi-đồng, neo cái tôi vào việc không bị phụ thuộc tài chính. Bản thể không tin dòng tự chảy, vòng lặp gồng-không-buông; tiền thành sàn diễn cho ý chí, dụng tài hóa cuộc đối đầu thay vì kênh tự nhiên.

**Tự xét**: quyền khí phóng về vùng tài — chủ thể đang chủ động dụng tài, hay đang dùng tiền làm khung giữ cốt cách? Sức nắm này còn cho dòng được chảy, hay đã thành đập chặn?$p$),

-- 9.3 Mệnh phi Khoa → Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Tài Bạch** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tài Bạch. Bản thể tỏa sự hiển lộ về vùng dòng tài — chủ thể ngầm muốn cách dùng tiền có phẩm, được nhìn thấy có gu trong vật chất; danh nhẹ qua kênh tài chính tinh tế.

**Cách đắc khí**: Bản mệnh có thẩm mỹ trong dụng tài, không phô không khoe, tiền chảy qua những kênh có thanh; khoa khí lan vào Tài Bạch thành phẩm trong cách tiêu xài và đầu tư. Chủ thể đứng vai người có gu vật chất sạch, được tin cậy thầm lặng trong việc cầm tài — danh không cầu mà có ánh trong vùng tiền.

**Cách lệch hướng**: Khoa khí trưng vùng tài hóa thành sống vì hình ảnh tài chính — phòng vệ kiểu tiêu để được nhìn, neo tự ngã vào dấu hiệu địa vị qua đồ vật. Bản thể đo cốt cách qua những thứ đang sở hữu cho người khác thấy, đồng nhất tự ngã với phong cách chi tiêu; tiền thật bị che bởi lớp vỏ hiển diện.

**Tự xét**: khoa khí phóng về vùng tài — chủ thể đang dụng tài có phẩm thật, hay đang dùng tiền để giữ lớp vỏ cốt cách? Cái có gu này còn từ bên trong, hay đã thành buổi chụp ảnh không tắt?$p$),

-- 9.4 Mệnh phi Kỵ → Tài Bạch
($p$Mệnh$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Tài Bạch** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tài Bạch. Bản thể nén trọng tâm cảm xúc về vùng dòng tài — chủ thể không buông được chủ đề tiền, đo giá trị bản thân qua vật chất; vùng tài bạch thành nơi neo nặng, dây ràng tâm lý sâu.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với việc xây tài, ở lại lâu với một kênh thu nhập, không lướt qua khúc khó; kỵ khí về Tài Bạch thành lực bền trong dụng tài. Chủ thể có khả năng làm việc dài hạn với câu chuyện tài, đào sâu tâm thức tài — bài học buông sâu nằm trong cách định nghĩa cái đủ, vai người ở lại với khó khăn tài chính.

**Cách lệch hướng**: Kỵ khí đeo vùng tài hóa thành lo tiền không nguôi — phòng vệ kiểu khan hiếm có triết lý, neo bản thể vào số dư tài khoản. Bản thể đồng nhất tự ngã với mức thu nhập, vòng lặp kiểm tra-không-đủ; chấn thương về xứng đáng nén lại trong vùng tiền, đối tượng tan thì cái tôi cũng tan theo con số.

**Tự xét**: kỵ khí đeo về vùng tài — chủ thể đang đào sâu tâm thức tài, hay đang để con số đo lại cốt cách mỗi ngày? Cái ai bên trong vẫn quan sát có còn nguyên khi tài khoản về không?$p$),

-- =====================================================================
-- 10. Mệnh → Tử Tức
-- =====================================================================

-- 10.1 Mệnh phi Lộc → Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Tử Tức** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tử Tức. Bản thể tỏa dòng chảy về vùng kế thừa — chủ thể ngầm dẫn khí gốc vào con cái, học trò, sản phẩm, sáng tạo; lộc thấm vào những gì sinh ra từ mình, sinh lực lan ra qua kênh tạo sinh.

**Cách đắc khí**: Bản mệnh có duyên với việc nuôi dưỡng, sinh ra được nhiều thứ một cách tự nhiên; lộc khí lan vào Tử Tức thành sức sáng tạo dày, học trò tới qua kênh tự đến. Chủ thể đứng vai người truyền tần số mềm cho thế hệ sau — đứa con tinh thần, dự án, cuốn sách đến mà không gồng, sinh khí chảy ra qua phẩm chứ không qua ép.

**Cách lệch hướng**: Lộc khí đổ vào kế thừa hóa thành cho con/sản phẩm tất cả — phòng vệ kiểu cha mẹ-người-tạo dễ chịu quá tay, neo bản thể vào việc nuôi. Bản thể chảy hết vào những thứ sinh ra từ mình, đồng nhất tự ngã với đứa con đứa dự án; kiệt khí ngầm vì không giữ phần cho cốt cách gốc.

**Tự xét**: lộc khí về tới vùng kế thừa — chủ thể đang truyền tần số sạch, hay đang đổ cốt cách vào đứa con/sản phẩm để tự thấy mình có nghĩa? Cái sinh ra này còn được tự đi đường nó, hay đã hóa cái cớ cho bản thể tồn tại?$p$),

-- 10.2 Mệnh phi Quyền → Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Tử Tức** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tử Tức. Bản thể đẩy sức nắm về vùng kế thừa — chủ thể ngầm muốn định hình con cái, học trò, sản phẩm theo khung mình thấy đúng; quyền khí phóng vào những gì sinh ra thành lực kiến tạo dài.

**Cách đắc khí**: Bản mệnh có lực dựng được sản phẩm, dạy được học trò, đặt khung cho dự án dài hạn; quyền khí lan vào Tử Tức thành sức điều phối quá trình tạo sinh. Chủ thể đứng vai người dẫn dắt thế hệ sau có cấu trúc, vai diễn cha mẹ/người tạo có cốt — tự ngã có khả năng truyền lực cho cái mình sinh ra.

**Cách lệch hướng**: Quyền khí siết vùng kế thừa hóa thành kiểm soát con/dự án — phòng vệ kiểu phải-định-hình-mọi-bước, neo cái tôi vào việc đứa con/sản phẩm phải đi đúng hướng mình. Bản thể không tin chúng tự lớn, vòng lặp gánh-rồi-trách; cái sinh ra mệt vì luôn phải vừa khuôn người tạo, sinh lực bị nắm tay quá chặt.

**Tự xét**: quyền khí phóng về kế thừa — chủ thể đang dẫn dắt có lực, hay đang dùng đứa con/dự án làm sàn cho cốt cách mình? Cái khung này còn cho cái sinh ra được thở, hay đã hóa khuôn ép?$p$),

-- 10.3 Mệnh phi Khoa → Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Tử Tức** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tử Tức. Bản thể tỏa sự hiển lộ về vùng kế thừa — chủ thể ngầm muốn những gì sinh ra mang phẩm, được nhìn thấy có gu; danh đến qua đứa con/sản phẩm/học trò, qua kênh tạo sinh.

**Cách đắc khí**: Bản mệnh có thẩm mỹ trong cách tạo, đứa con tinh thần ra đời với phẩm; khoa khí lan vào Tử Tức thành sức ảnh hưởng nhẹ qua chính sản phẩm, học trò, con cái. Chủ thể đứng vai người để lại tần số sạch trong những gì sinh ra — danh không cầu mà có ánh, học trò/đứa con mang được phẩm của người tạo ra ngoài.

**Cách lệch hướng**: Khoa khí treo lên kế thừa hóa thành sống vì danh con/sản phẩm — phòng vệ kiểu phải-có-đứa-con-đẹp, neo tự ngã vào thành tựu đứa con/dự án/học trò. Bản thể đo cốt cách qua thành công cái sinh ra, đồng nhất tự ngã với chúng; chúng phải mang vai trình diễn cho người tạo ra, phẩm thật bị che bởi áp lực hiển.

**Tự xét**: khoa khí phóng về kế thừa — chủ thể đang truyền phẩm thật, hay đang dùng cái sinh ra làm tấm gương cho danh mình? Cốt cách bản mệnh có còn nguyên khi đứa con/sản phẩm không thành?$p$),

-- 10.4 Mệnh phi Kỵ → Tử Tức
($p$Mệnh$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Tử Tức** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tử Tức. Bản thể nén trọng tâm cảm xúc về vùng kế thừa — chủ thể không buông được con cái, sản phẩm, học trò; vùng những-gì-sinh-ra-từ-mình thành nơi neo nặng nhất, dây ràng sâu vào sinh lực.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với cái mình tạo, ở lại với dự án qua khúc khó, không bỏ rơi đứa con/học trò khi gập ghềnh; kỵ khí về Tử Tức thành lòng bền có gốc trong vai nuôi dưỡng. Chủ thể có khả năng làm việc dài hạn với một sản phẩm, một thế hệ kế tiếp — bài học buông sâu nằm trong việc cho cái sinh ra được rời ra đường riêng.

**Cách lệch hướng**: Kỵ khí đeo kế thừa hóa thành lo về con/dự án không nguôi — phòng vệ kiểu phải-giữ-cái-sinh-ra, neo bản thể vào sự tồn tại của chúng. Bản thể đồng nhất tự ngã với đứa con/sản phẩm, vòng lặp kiểm tra-không-yên về tương lai chúng; lặp lại cách cục cha mẹ qua đứa con mình, đối tượng tan thì cái tôi cũng tan.

**Tự xét**: kỵ khí đeo về kế thừa — chủ thể đang nuôi dưỡng có gốc, hay đang giữ cái sinh ra để khỏi đối diện sự rời? Cái ai bên trong còn nguyên khi đứa con/sản phẩm không cần mình nữa?$p$),

-- =====================================================================
-- 11. Mệnh → Phu Thê
-- =====================================================================

-- 11.1 Mệnh phi Lộc → Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Phu Thê** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phu Thê. Bản thể tỏa dòng chảy về vùng thân mật — chủ thể ngầm dẫn khí gốc vào quan hệ vợ chồng, người yêu, đối tác cam kết sâu; lộc thấm vào kết nối 1:1, tới mà không gọi.

**Cách đắc khí**: Bản mệnh có duyên với người bạn đời đúng tần số, bạn đời đến qua kênh tự nhiên không gồng; lộc khí lan vào Phu Thê thành chất lượng kết nối thân mật mềm. Chủ thể đứng vai người yêu được, được yêu lại không sợ, mở lòng có gu — lộc tới qua chiều cộng hưởng, vốn quan hệ thân mật bồi đắp dài qua tin cậy thầm lặng.

**Cách lệch hướng**: Lộc khí đổ vào thân mật hóa thành tan vào bạn đời — phòng vệ kiểu cho hết để được giữ, neo bản thể vào sự được yêu. Bản thể chảy hết khí gốc vào người kia, đồng nhất tự ngã với vai người bạn đời; bạn đời tan thì cốt cách hụt một khoảng, dòng phước thân mật hóa lệ thuộc dễ chịu.

**Tự xét**: lộc khí về tới thân mật — chủ thể đang cộng hưởng với một tần số khác, hay đang dùng bạn đời làm dòng tự nuôi cái thiếu trong mình? Cốt cách còn nguyên khi đứng riêng ngoài quan hệ?$p$),

-- 11.2 Mệnh phi Quyền → Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Phu Thê** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phu Thê. Bản thể đẩy sức nắm về vùng thân mật — chủ thể ngầm muốn chủ động trong quan hệ vợ chồng/người yêu, định hình lại tương quan thân mật, có tiếng nói trong cam kết sâu.

**Cách đắc khí**: Bản mệnh có lực đối thoại với bạn đời, không khúm núm cũng không phá; chủ thể đặt được ranh giới trong quan hệ, dựng được cấu trúc cho cam kết. Tự ngã đứng ngang với người yêu, vai diễn vợ/chồng có cốt — quyền khí thành lực dựng cộng tác có khung, không nuốt nhau cũng không né.

**Cách lệch hướng**: Quyền khí siết thân mật hóa thành kiểm soát bạn đời — phòng vệ kiểu phải-định-hình-quan-hệ, neo cái tôi vào việc nắm tay lái cảm xúc người kia. Bản thể không cho bạn đời được khác mình, vòng lặp đòi-hỏi-không-thỏa; thân mật mệt vì luôn phải xoay quanh ý mình, "người-khác" bị buộc vào khuôn cốt cách chủ thể.

**Tự xét**: quyền khí phóng về thân mật — chủ thể đang dựng quan hệ trưởng thành, hay đang dùng người yêu làm sàn cho cốt cách? Cái khung này còn cho hai tần số riêng được tồn tại, hay đã hóa độc thoại có hai người?$p$),

-- 11.3 Mệnh phi Khoa → Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Phu Thê** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phu Thê. Bản thể tỏa sự hiển lộ về vùng thân mật — chủ thể ngầm muốn quan hệ với bạn đời mang phẩm, được nhìn thấy có gu, mang tên qua kênh đối tác cam kết sâu.

**Cách đắc khí**: Bản mệnh có thẩm mỹ trong cách yêu, bạn đời đến với phẩm tinh tế; khoa khí lan vào Phu Thê thành chất lượng kết nối có thanh. Chủ thể đứng vai người yêu có gu, quan hệ thân mật mang dấu ấn riêng, tin cậy thầm lặng giữa hai người — danh nhẹ trong vùng tình cảm, phẩm cộng hưởng không phô.

**Cách lệch hướng**: Khoa khí trưng thân mật hóa thành sống vì hình ảnh đôi bên — phòng vệ kiểu phải-có-cuộc-tình-đẹp, neo tự ngã vào ấn tượng quan hệ trong mắt người ngoài. Bản thể đo cốt cách qua phong cách yêu, đồng nhất tự ngã với hình ảnh cặp đôi; bạn đời phải mang vai phụ cho danh chủ thể, kết nối thật chìm sau lớp trình diễn.

**Tự xét**: khoa khí phóng về thân mật — chủ thể đang yêu thật có phẩm, hay đang dựng cặp đôi cho khán giả ngắm? Cái có gu này còn từ cốt cách, hay đã thành tập ảnh sống?$p$),

-- 11.4 Mệnh phi Kỵ → Phu Thê
($p$Mệnh$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Phu Thê** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phu Thê. Bản thể nén trọng tâm cảm xúc về vùng thân mật — chủ thể không buông được bạn đời, không lướt qua chủ đề tình cảm; vùng quan hệ 1:1 thành nơi neo nặng nhất, gương sắc nhất phản chiếu phần ẩn.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với một bạn đời, ở lại qua khúc khó, không bỏ chạy khi quan hệ vào vùng phải mài giũa lẫn nhau; kỵ khí về Phu Thê thành lực chữa lành qua kết nối thân mật. Chủ thể có khả năng làm việc dài hạn với phóng chiếu của mình, bài học buông sâu nằm chính trong việc thấy bạn đời như chính họ thay vì gương phóng chiếu.

**Cách lệch hướng**: Kỵ khí đeo thân mật hóa thành ám ảnh bạn đời — phòng vệ kiểu sợ mất người yêu, neo bản thể vào sự được giữ. Vòng lặp kiểm tra-không-yên về tình cảm, đồng nhất tự ngã với vai trong quan hệ; chấn thương về thuộc-về nén lại trong tình trường, đối tượng tan thì cốt cách cũng tan theo.

**Tự xét**: kỵ khí đeo về thân mật — chủ thể đang ở sâu trong cộng hưởng, hay đang giữ bạn đời để khỏi đối diện chính mình? Cái ai bên trong vẫn quan sát có còn nguyên ngoài vai người yêu/người được yêu?$p$),

-- =====================================================================
-- 12. Mệnh → Huynh Đệ
-- =====================================================================

-- 12.1 Mệnh phi Lộc → Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Mệnh phi Lộc → Huynh Đệ** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Huynh Đệ. Bản thể tỏa dòng chảy về vùng đồng đẳng gốc — chủ thể ngầm dẫn khí gốc vào anh chị em, bạn cốt cán cùng tầng; lộc thấm vào chỗ dựa cảm xúc nguyên thủy, vào "tình" chứ không qua "dụng".

**Cách đắc khí**: Bản mệnh có duyên với người ngang hàng từ gốc, có chỗ dựa cảm xúc kín bền; lộc khí lan vào Huynh Đệ thành sự hỗ trợ đôi bên không tính. Chủ thể đứng vai người được anh chị em/bạn cốt tin cậy thầm lặng, gốc cảm xúc dày — lộc tới qua chiều "cùng tầng từ thuở sớm", vốn ngang hàng bồi đắp qua thời gian.

**Cách lệch hướng**: Lộc khí đổ vào "tình" hóa thành cả nể với người ngang — phòng vệ kiểu không-thể-từ-chối-anh-em, neo bản thể vào lòng trung thành đầu đời. Bản thể cho ra mãi với vòng cốt mà quên giữ ranh giới, đồng nhất tự ngã với vai người luôn-có-mặt; "tình" đè cả "dụng", dòng chảy hóa thất thoát cảm xúc.

**Tự xét**: lộc khí về tới đồng đẳng gốc — chủ thể đang nuôi dưỡng đôi bên, hay đang dùng vòng cốt làm chỗ tránh phải đứng riêng? Cái chỗ dựa này còn lành, hay đã thành dây buộc vào vai cũ?$p$),

-- 12.2 Mệnh phi Quyền → Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Mệnh phi Quyền → Huynh Đệ** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Huynh Đệ. Bản thể đẩy sức nắm về vùng đồng đẳng gốc — chủ thể ngầm muốn chủ động trong quan hệ với anh chị em, bạn cốt cán cùng tầng; có tiếng nói trong vòng đồng đẳng đầu đời.

**Cách đắc khí**: Bản mệnh có lực giữ vai trong vòng cốt, không thụ động cũng không phá; chủ thể dựng được sự hợp tác ngang hàng có cấu trúc, người đồng sáng lập quan hệ vững. Tự ngã đứng được giữa anh chị em mà không phục tùng, vai diễn người ngang vai có cốt — quyền khí lan vào Huynh Đệ thành sức xây nhóm cốt có khung.

**Cách lệch hướng**: Quyền khí siết vòng cốt hóa thành cạnh tranh ngầm với anh em — phòng vệ kiểu phải-hơn-vòng-trong, neo cái tôi vào vị trí trong đồng đẳng gốc. Bản thể không cho người ngang được làm khác mình, vòng lặp đua-không-buông; cách cục anh em hóa khuôn áp lên mọi quan hệ ngang hàng sau, "tình" mỏng dần dưới sức nắm.

**Tự xét**: quyền khí phóng về đồng đẳng gốc — chủ thể đang dựng hợp tác ngang hàng, hay đang đua với vòng cốt để khẳng định cốt cách? Cái sức nắm này còn cho người ngang được khác, hay tất cả phải vừa khuôn?$p$),

-- 12.3 Mệnh phi Khoa → Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Mệnh phi Khoa → Huynh Đệ** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Huynh Đệ. Bản thể tỏa sự hiển lộ về vùng đồng đẳng gốc — chủ thể ngầm muốn được anh chị em/bạn cốt nhìn thấy có phẩm, có thanh trong vòng cốt cán; danh nhẹ qua kênh ngang hàng đầu đời.

**Cách đắc khí**: Bản mệnh có phẩm trong vai anh/chị/em, được vòng cốt nhắc đến với thiện cảm; khoa khí lan vào Huynh Đệ thành tin cậy thầm lặng giữa người ngang. Chủ thể đứng vai người mang ánh nhẹ giữa đồng đẳng — người đồng sáng lập mang thanh, bạn cốt cán có gu; danh đến qua sự đứng đúng vai trong vòng tình nghĩa, không qua phô.

**Cách lệch hướng**: Khoa khí trưng vòng cốt hóa thành so phẩm với anh em — phòng vệ kiểu phải-được-nhắc-tốt-trong-nhà, neo tự ngã vào vị trí danh dự ở vòng cốt. Bản thể đo cốt cách qua mắt nhìn của người ngang đầu đời, đồng nhất tự ngã với vai "đứa con xuất sắc của vòng tròn"; phẩm thật chìm sau lớp so sánh ngầm.

**Tự xét**: khoa khí phóng về đồng đẳng gốc — chủ thể đang có phẩm thật giữa vòng cốt, hay đang sống cho cái nhìn của anh chị em? Cốt cách bản mệnh có còn nguyên khi vòng cốt không nói gì?$p$),

-- 12.4 Mệnh phi Kỵ → Huynh Đệ
($p$Mệnh$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Mệnh phi Kỵ → Huynh Đệ** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Huynh Đệ. Bản thể nén trọng tâm cảm xúc về vùng đồng đẳng gốc — chủ thể không buông được chủ đề anh chị em/bạn cốt; vùng vòng cốt cán thành nơi neo nặng nhất, dây ràng từ thuở sớm còn nguyên.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với người ngang hàng từ gốc, không bỏ rơi anh em qua khúc khó, gắn bó với vòng cốt qua thời gian. Kỵ khí về Huynh Đệ thành lòng trung thành có gốc trong vùng "tình" — chủ thể bền với bạn cốt cán, ở lại với cách cục đầu đời để chữa lành; bài học buông sâu nằm trong việc thấy được khuôn cũ thay vì lặp lại.

**Cách lệch hướng**: Kỵ khí đeo vòng cốt hóa thành dây ràng cảm xúc đầu đời — phòng vệ kiểu sợ bị bỏ rơi bởi anh em, neo bản thể vào cách cục cộng tác/cạnh tranh thuở nhỏ. Bản thể mang khuôn vòng cốt áp lên mọi quan hệ ngang hàng sau, vòng lặp so bì-không-yên; chấn thương nguyên thủy về chỗ dựa kín nén lại trong cảm giác cô đơn ngay giữa nhóm rộng.

**Tự xét**: kỵ khí đeo về đồng đẳng gốc — chủ thể đang chữa lành cách cục thuở nhỏ, hay đang đem vòng cốt cán cũ ra so với mọi người ngang hàng sau? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vai trong nhà?$p$)

on conflict (source_palace, target_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
