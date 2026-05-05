-- Seed: tuvi_phi_hoa_emit — source = Thiên Di
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 target palaces.
-- Frame: phản chiếu, không phải bói. Thiên Di = vùng dịch chuyển, môi trường ngoài,
--   người lạ, đi xa, di cư, cách thế giới ngoài đón nhận, vận hậu vận.
--   Thiên Di phi Hóa X → target Y = kinh nghiệm dịch chuyển + cảm thức người lạ + cơ
--   duyên ngoại giới mang Hóa X tô màu vùng đời sống Y; đi xa hóa bệ phóng cho Y.
--   Thiên Di tự hóa = vòng dịch chuyển nội tại, ra ngoài rồi quay lại chính vùng ngoại giới.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Thiên Di → Mệnh
-- =====================================================================

-- 1.1 Thiên Di phi Lộc → Mệnh
($p$Thiên Di$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Mệnh** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Mệnh. Vùng dịch chuyển ngầm rót dòng chảy về bản thể — chủ thể nhận khí gốc qua cảm thức người lạ, qua những lần đi xa, lộc thấm vào cốt cách từ phía ngoại giới chứ không từ vùng quen.

**Cách đắc khí**: Bản mệnh nở ra khi rời vùng quen, ngoài-quê tự nhiên hơn ở-nhà; lộc khí lan vào tự ngã qua va chạm thế giới rộng, qua người không biết tên cũ. Chủ thể đứng vai người dung dị có gu khi đi xa, lộc tới qua kênh ngoại lai mà không cầu — cốt cách mềm hơn, đầy hơn, mỗi lần dịch chuyển là một lớp khí mới ngấm vào.

**Cách lệch hướng**: Lộc khí đổ về bản thể qua kênh ngoài hóa thành nghiện-đi — phòng vệ kiểu chỉ-thấy-mình-khi-rời-quê, neo tự ngã vào trạng thái du động. Bản mệnh chỉ đầy ở chỗ lạ, về vùng quen thì xẹp; vòng lặp tìm khí gốc bằng cách bỏ chỗ cũ, cốt cách hóa con thuyền không neo, có mà không tích.

**Tự xét**: lộc khí về tới bản thể qua kênh ngoại giới — chủ thể đang nuôi cốt cách bằng kinh nghiệm rộng, hay đang dùng đi xa để khỏi đối diện mình ở chỗ quen? Cái phần đầy này còn nguyên khi đứng yên một chỗ?$p$),

-- 1.2 Thiên Di phi Quyền → Mệnh
($p$Thiên Di$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Mệnh** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Mệnh. Vùng dịch chuyển đẩy sức nắm về bản thể — chủ thể tôi luyện cốt cách qua môi trường lạ, qua những lần phải tự đứng giữa người không quen; tự ngã được dựng lại bởi va đập ngoại giới.

**Cách đắc khí**: Bản mệnh có lực vì đã đi qua nhiều bối cảnh, đứng được giữa hệ thống lạ mà không vỡ; quyền khí lan vào cốt cách thành bản lĩnh đa-môi-trường. Chủ thể tự đặt khung cho mình ở bất cứ đâu, vai diễn xã hội rõ phẩm khắp nơi — quyền tới qua kinh nghiệm rộng, không qua chức tước.

**Cách lệch hướng**: Quyền khí dồn về bản thể từ ngoài hóa thành cứng kiểu phong sương — phòng vệ kiểu đã-đi-nhiều-nên-không-cần-ai, neo cái tôi vào kinh nghiệm dịch chuyển. Bản thể đeo giáp người-trải-đời, không cho ai dạy mình điều gì mới; vòng lặp tự khẳng định bằng quá khứ rời nhà, cốt cách hóa pháo đài đứng riêng.

**Tự xét**: quyền khí phóng từ ngoại giới về bản thể — chủ thể đang dựng cốt cách từ va chạm thật, hay đang đeo vai người-từng-đi để khỏi học mới? Cái khung này còn mở, hay đã đóng vì đã đi đủ?$p$),

-- 1.3 Thiên Di phi Khoa → Mệnh
($p$Thiên Di$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Mệnh** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Mệnh. Vùng dịch chuyển tỏa sự hiển lộ về bản thể — chủ thể được nhìn thấy qua kênh ngoại giới, mang phẩm về cốt cách từ ánh nhìn của người không quen; danh nhẹ tới qua sự dung dị giữa người lạ.

**Cách đắc khí**: Bản mệnh có thanh khi đứng giữa người không biết gốc cũ, cốt cách lộ phẩm tự nhiên trong môi trường rộng; khoa khí từ ngoài rót về, chủ thể được nhắc tên qua kênh đường dài, công nhận tới từ vai diễn ngoại quốc/ngoại tỉnh. Vai người mang nét sạch ở chỗ lạ, danh đến qua phẩm dung dị, không qua bệ đỡ vùng quen.

**Cách lệch hướng**: Khoa khí trưng từ ngoài về bản thể hóa thành sống-cho-mắt-người-không-thân — phòng vệ kiểu chỉ-tỏa-được-ở-xa, neo tự ngã vào ánh nhìn ngoại giới. Bản thể đo cốt cách bằng được người lạ khen, đồng nhất với vai người-nước-ngoài-mặc-định-có-gu; vùng quen không xác nhận thì tự ngã hụt, danh ngoài về tới rồi treo trên không.

**Tự xét**: khoa khí phóng từ ngoại giới về bản thể — chủ thể đang có phẩm thật khắp chỗ, hay chỉ tỏa được khi không ai biết gốc? Cốt cách bản mệnh có còn nguyên khi đứng giữa người thân?$p$),

-- 1.4 Thiên Di phi Kỵ → Mệnh
($p$Thiên Di$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Mệnh** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Mệnh. Vùng dịch chuyển nén trọng tâm cảm xúc về bản thể — chủ thể mang chủ đề đi-xa/môi-trường-lạ vào sâu trong cốt cách, mỗi lần ra ngoài là một lớp nặng đè xuống tự ngã, không buông được nỗi-niềm-khách.

**Cách đắc khí**: Bản mệnh có chiều sâu vì đã ở lại lâu với chủ đề ngoại giới, không lướt qua những lần lạc lõng. Chủ thể bền với hành trình dịch chuyển, kiên trì với câu hỏi "tôi là ai khi không có ai quen quanh"; tự ngã có khối vì đã nén qua nhiều khúc lạ, vai diễn xã hội bền vì gốc đã quan sát chính mình ở nhiều bối cảnh.

**Cách lệch hướng**: Kỵ khí đeo từ ngoài về bản thể hóa thành mặc cảm khách lạ thường trực — phòng vệ kiểu đi-đâu-cũng-thấy-mình-không-thuộc-về, neo cái tôi vào cảm thức kẻ ngoại lai. Bản thể đồng nhất tự ngã với vết thương dịch chuyển, vòng lặp ra-đi-rồi-thấy-trống; chấn thương về thuộc-về nén kín trong cốt cách, đi xa hóa cách trốn nỗi-không-có-chỗ.

**Tự xét**: kỵ khí về bản thể qua kênh ngoại giới — chủ thể đang chữa lành cảm thức khách lạ, hay đang để vai người-không-thuộc-về thành căn tính? Cái ai bên trong vẫn quan sát có còn thấy đường về với chính mình?$p$),

-- =====================================================================
-- 2. Thiên Di → Phụ Mẫu
-- =====================================================================

-- 2.1 Thiên Di phi Lộc → Phụ Mẫu
($p$Thiên Di$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Phụ Mẫu** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phụ Mẫu. Vùng dịch chuyển ngầm rót dòng chảy về vùng quyền uy — chủ thể gặp được người trên ở chỗ xa, người dạy đến qua kênh ngoại giới, lộc với cha mẹ thấm khi đã rời quê chứ không trong vòng tay quen.

**Cách đắc khí**: Có duyên với thầy ngoại tỉnh/ngoại quốc, được người trên xa lạ dìu dắt một cách tự nhiên; lộc khí lan vào quan hệ với cha mẹ qua khoảng cách, đi xa rồi mới hiểu khuôn cũ, mềm với gốc qua tầm nhìn rộng. Chủ thể đứng vai người được người dạy đường dài tin cậy, vốn quan hệ trục trên dày dần qua từng vùng đặt chân.

**Cách lệch hướng**: Lộc khí đổ về vùng người trên qua kênh xa hóa thành phải-rời-quê-mới-tốt-với-cha-mẹ — phòng vệ kiểu mềm-từ-xa, neo bản thể vào khoảng cách như điều kiện cho lộc khí. Bản thể không gần được người trên trong vùng quen, chỉ ấm khi cách nửa địa cầu; vòng quan hệ người dạy-cha-mẹ chảy mãi không tích, có mà không thấm vào đời thường.

**Tự xét**: lộc khí chảy về người trên qua khoảng cách — chủ thể đang được dìu thật, hay đang dùng xa-quê làm cách giữ ấm với người trên mà không phải chạm? Cái duyên này còn vào chiều sâu khi không có khoảng cách che?$p$),

-- 2.2 Thiên Di phi Quyền → Phụ Mẫu
($p$Thiên Di$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Phụ Mẫu** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phụ Mẫu. Vùng dịch chuyển đẩy sức nắm về vùng quyền uy — chủ thể dùng kinh nghiệm ngoại giới để đối thoại với cha mẹ, người dạy; tầm nhìn rộng thành lực tái định hình tương quan với người trên cũ.

**Cách đắc khí**: Có lực đặt ranh giới với cha mẹ vì đã thấy thế giới khác; quyền khí lan vào trục trên thành đối thoại có cấu trúc, không khúm núm cũng không phá. Chủ thể dụng được vai người-đã-đi-xa để dựng lại quan hệ với gốc, đề xuất được với người dạy xa quốc tịch, đứng ngang được giữa các hệ thống thẩm quyền thuộc nhiều vùng văn hóa khác nhau.

**Cách lệch hướng**: Quyền khí phóng về người trên từ ngoại giới hóa thành kẻ-cả-vì-đã-đi-xa — phòng vệ kiểu mang-chuẩn-nước-ngoài-về-dạy-cha-mẹ, neo cái tôi vào tầm nhìn rộng. Vòng lặp đối đầu tinh tế: chê khuôn cũ bằng ngôn ngữ chuẩn ngoài, bản thể tốn lực để chứng minh mình-đã-thoát; tương quan với gốc cứng dần dưới sức nắm của trải nghiệm ngoại lai.

**Tự xét**: quyền khí phóng về người trên qua kênh đi-xa — chủ thể đang dựng tương quan trưởng thành, hay đang dùng tầm nhìn rộng để khẳng định cốt cách trước người sinh ra mình? Cái sức nắm này còn cho gốc được khác?$p$),

-- 2.3 Thiên Di phi Khoa → Phụ Mẫu
($p$Thiên Di$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Phụ Mẫu** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phụ Mẫu. Vùng dịch chuyển tỏa sự hiển lộ về vùng quyền uy — chủ thể được người trên nhìn thấy qua kênh đi xa: bằng cấp ngoại quốc, học vấn xứ lạ, người dạy bên kia biên giới; danh trục trên đến qua hành trình dịch chuyển.

**Cách đắc khí**: Có duyên với học vị ngoại tỉnh/ngoại quốc, được công nhận chính danh ở vùng người trên xa lạ; khoa khí lan vào trục thẩm quyền qua kênh đường dài. Chủ thể mang phẩm về quê qua con dấu của hệ thống xa, vai diễn xã hội có thanh trong mắt cha mẹ vì tổ chức ngoại giới đã duyệt — danh tới qua phẩm tích từ va chạm rộng, không qua bệ đỡ trong nhà.

**Cách lệch hướng**: Khoa khí treo về người trên qua kênh xa hóa thành sống-vì-tấm-bằng-nước-ngoài — phòng vệ kiểu đứa-con-mang-vinh-quang-từ-xa, neo tự ngã vào con dấu ngoại giới làm vai trước cha mẹ. Bản thể đo cốt cách bằng học vị xứ lạ, đồng nhất tự ngã với phiên bản được người trên ở quê thấy qua thư mời ngoại quốc; thanh ngoài về tới rồi tan khi vùng người trên không còn duyệt.

**Tự xét**: khoa khí phóng về người trên qua hành trình xa — chủ thể đang xứng đáng được nhìn, hay đang dùng tấm bằng ngoại lai để mua ánh mắt người sinh ra mình? Cốt cách bản mệnh có còn nguyên khi không có con dấu xứ lạ?$p$),

-- 2.4 Thiên Di phi Kỵ → Phụ Mẫu
($p$Thiên Di$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Phụ Mẫu** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phụ Mẫu. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng quyền uy — chủ thể không buông được chủ đề cha mẹ qua khoảng cách, càng đi xa càng đeo nặng; mỗi lần dịch chuyển kéo dây ràng với người trên căng thêm.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề tương quan cha mẹ qua khoảng cách, không lướt qua nỗi nhớ-day, có khả năng làm việc sâu với khuôn mẫu thẩm quyền bên kia biên giới. Chủ thể bền với người trên ở xa, trung thành có gốc qua đường dài; kỵ khí về trục trên qua kênh đi xa thành chiều sâu dòng nghiệp truyền được nhìn từ tầm nhìn rộng.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về người trên hóa thành mặc cảm con đi xa thường trực — phòng vệ kiểu rời-quê-mà-không-thoát-cha-mẹ, neo bản thể vào tổn thương khoảng cách. Bản thể đi đâu cũng mang khuôn người trên áp lên thẩm quyền lạ, vòng lặp gọi-không-đáp-day-đứt; chấn thương con-không-ở-bên nén kín trong tự ngã, di cư hóa nỗi day không gọi tên.

**Tự xét**: kỵ khí đeo về người trên qua hành trình xa — chủ thể đang chữa lành dòng nghiệp truyền qua khoảng cách, hay đang dùng đi-xa để khỏi đối diện khuôn cha mẹ vẽ? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vai con xa quê?$p$),

-- =====================================================================
-- 3. Thiên Di → Phúc Đức
-- =====================================================================

-- 3.1 Thiên Di phi Lộc → Phúc Đức
($p$Thiên Di$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Phúc Đức** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phúc Đức. Vùng dịch chuyển rót dòng chảy về vùng phước nền và an lạc nội tâm — chủ thể nuôi tinh thần qua hành trình xa, kinh nghiệm ngoại giới thấm vào cội nguồn tâm linh, lộc đến qua kênh đường dài.

**Cách đắc khí**: Có duyên với hành hương, khóa tu ngoại tỉnh, đường tu đến từ vùng văn hóa khác; lộc khí lan vào phước nền qua mỗi chuyến đi, an không cần kích thích vì đã thấy đủ rộng. Chủ thể đứng vai người yên lặng có gốc đường dài, sinh khí dồi qua dịch chuyển — phước báu tích qua va chạm thế giới rộng, lộc tới qua chiều sâu ngoại lai không cầu.

**Cách lệch hướng**: Lộc khí chìm vào phước qua kênh đi-xa hóa thành nghiện-hành-trình-tâm-linh — phòng vệ kiểu chỉ-an-được-khi-rời-vùng-quen, neo bản thể vào khóa tu không dứt. Chủ thể chảy mãi không tích, đi để tìm đủ mà không bao giờ về đủ; vòng lặp đường tu-rời-vùng-quen hóa cái cớ tránh đời thực, an lạc xứ lạ tan ngay khi đáp xuống nhà.

**Tự xét**: lộc khí về tới phước nền qua hành trình xa — chủ thể đang nuôi cốt cách bằng chiều sâu ngoại giới, hay đang dùng đi-xa-tâm-linh làm tấm rèm che việc cần làm tại chỗ? Đủ này còn nguyên khi không có chuyến đi tiếp?$p$),

-- 3.2 Thiên Di phi Quyền → Phúc Đức
($p$Thiên Di$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Phúc Đức** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phúc Đức. Vùng dịch chuyển đẩy sức nắm về vùng phước nền — chủ thể dựng cấu trúc cho đời sống tinh thần qua kinh nghiệm ngoại giới, thực hành tâm linh có khung sau những hành trình xa, niềm tin được tự định nghĩa từ tầm nhìn rộng.

**Cách đắc khí**: Có cấu trúc cho thực hành nội tâm vì đã đối chiếu nhiều hệ niềm tin; quyền khí lan vào phước thành kỷ luật tu dưỡng có gốc đa-văn-hóa. Chủ thể tự dựng được lộ trình tâm linh không bị cuốn theo trào lưu, đứng giữa các đạo tràng xứ lạ mà không lạc; tự ngã có lực tự định nghĩa cái đủ qua chiều rộng kinh nghiệm.

**Cách lệch hướng**: Quyền khí siết vùng phước qua kênh ngoại giới hóa thành tự-ép-tu-theo-chuẩn-xa — phòng vệ kiểu kỷ luật tâm linh nhập khẩu, neo cái tôi vào hình ảnh người tỉnh thức kiểu phương xa. Bản thể đo phẩm bằng số chuyến khóa tu, kiểm tra-không-yên trong chính vùng đáng lẽ là chỗ buông; an lạc bị sức nắm ngoại lai bóp lại thành nghĩa vụ trình diễn.

**Tự xét**: quyền khí phóng về phước nền qua kinh nghiệm xa — chủ thể đang dựng đời sống tinh thần có gốc, hay đang nhập khẩu khuôn tu để khỏi đối diện vùng quen? Cái khung này còn cho an lạc thở, hay đã hóa kỷ luật?$p$),

-- 3.3 Thiên Di phi Khoa → Phúc Đức
($p$Thiên Di$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Phúc Đức** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phúc Đức. Vùng dịch chuyển tỏa sự hiển lộ về vùng phước nền — chủ thể được nhìn thấy qua chiều sâu tinh thần đến từ hành trình xa, danh nhẹ trong vùng tâm linh có gốc ngoại giới, phẩm an lạc lộ qua kinh nghiệm rộng.

**Cách đắc khí**: Có thanh trong vùng tu dưỡng vì đã đi qua nhiều đường tâm linh; khoa khí lan vào phước thành phẩm an có chiều, chủ thể đứng vai người yên lặng có gu giữa các cộng đồng tâm linh đa nguồn. Vai người mang ánh nhẹ trong vùng nội tâm đa văn hóa, danh tới qua sự dung dị có gốc đường dài — không cầu, không phô, mà người tự nhận ra phẩm.

**Cách lệch hướng**: Khoa khí trưng vùng phước qua kênh ngoại giới hóa thành sống-vì-vai-người-đã-thức-tỉnh-ở-xa — phòng vệ kiểu mặc áo tu nhập khẩu, neo tự ngã vào hình ảnh hành giả từng-đi-Đông-đi-Tây. Bản thể đo phẩm bằng số đạo tràng đã ghé, đồng nhất tự ngã với vai người-có-chiều-sâu-vì-đã-rời-vùng-quen; an lạc thật chìm sau lớp danh hành trình.

**Tự xét**: khoa khí phóng về phước nền qua kinh nghiệm xa — chủ thể đang có phẩm thật trong vùng tinh thần, hay đang dùng hành trình ngoại giới làm trang trí cho vai tu? Cốt cách bản mệnh có còn nguyên khi không kể được chuyến đi nào?$p$),

-- 3.4 Thiên Di phi Kỵ → Phúc Đức
($p$Thiên Di$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Phúc Đức** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phúc Đức. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng phước nền — chủ thể không buông được câu hỏi tinh thần qua hành trình xa, mỗi lần dịch chuyển nén thêm một lớp vào nội tâm, đường tu hóa nơi neo nặng.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề an-lạc-qua-dịch-chuyển, không lướt qua nỗi cô đơn tinh thần ở vùng lạ. Chủ thể bền với hành trình tu dưỡng dài hơi, kiên trì với câu hỏi "đâu là nhà của tâm" qua nhiều bối cảnh; kỵ khí về phước qua kênh đi-xa thành chiều sâu nội tâm có khối, vai diễn yên lặng có gốc trải qua khúc trống.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về phước nền hóa thành mặc cảm bất an thường trực — phòng vệ kiểu đi-mãi-mà-không-thấy-yên, neo bản thể vào trạng thái lưu vong tâm linh. Bản thể đồng nhất tự ngã với vai khách-vĩnh-cửu-trong-tinh-thần, vòng lặp tìm-đường-tu-rồi-trống; chấn thương về thuộc-về-cội nén kín trong vùng đáng lẽ là chỗ buông, an lạc tan dưới cảm thức không-có-chỗ-đặt-tâm.

**Tự xét**: kỵ khí đeo về phước nền qua hành trình xa — chủ thể đang đào sâu nội tâm qua dịch chuyển, hay đang dùng đi-mãi để khỏi đối diện cội tâm chính mình? Cái ai bên trong vẫn quan sát có còn thấy chỗ đặt chân?$p$),

-- =====================================================================
-- 4. Thiên Di → Điền Trạch
-- =====================================================================

-- 4.1 Thiên Di phi Lộc → Điền Trạch
($p$Thiên Di$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Điền Trạch** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Điền Trạch. Vùng dịch chuyển rót dòng chảy về vùng nhà cửa và tích sản — chủ thể tích được nền nhờ đi xa, nhà có hơi thở mở vì đã ngấm khí ngoại giới, lộc tới qua kênh dịch chuyển hóa thành nền vật chất.

**Cách đắc khí**: Có duyên mua được nhà ở vùng khác, sản nghiệp lan ra ngoài địa bàn quen; lộc khí lan vào Điền Trạch qua kênh đường dài, mỗi lần dịch chuyển là một lớp nền tích thêm. Chủ thể đứng vai người gốc nhiều vùng, nhà mang phong vị đa nơi — không khô không phô, vốn nền dày dần qua từng địa chỉ đặt chân.

**Cách lệch hướng**: Lộc khí đổ về nền qua kênh ngoại giới hóa thành chỉ-tích-được-khi-đã-rời-quê — phòng vệ kiểu gốc-thật-không-ở-chỗ-sinh, neo bản thể vào nhà-không-phải-nhà. Chủ thể chảy mãi không tích vào một nơi, có nhiều địa chỉ mà không có chỗ đặt rễ; vòng lặp dời-nhà-tìm-nền hóa cái cớ né bài học gắn bó với một mảnh đất.

**Tự xét**: lộc khí về tới nền qua hành trình xa — chủ thể đang mở rộng gốc một cách lành mạnh, hay đang dùng đi-xa để khỏi đặt rễ thật ở đâu? Cái nền này còn nguyên khi dừng lại một chỗ?$p$),

-- 4.2 Thiên Di phi Quyền → Điền Trạch
($p$Thiên Di$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Điền Trạch** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Điền Trạch. Vùng dịch chuyển đẩy sức nắm về vùng nhà cửa và tích sản — chủ thể chủ động dựng nền ở chỗ khác chỗ sinh ra, có lực tái cấu trúc gia đình từ kinh nghiệm xa, nắm sản nghiệp qua tầm nhìn rộng.

**Cách đắc khí**: Có lực dựng nhà ở vùng đất mới, đặt khung cho gia đình bằng kinh nghiệm đa văn hóa; quyền khí lan vào nền thành cấu trúc sản nghiệp đa-địa-bàn. Chủ thể tự định hình tổ ấm theo chuẩn mình thấy ở đâu cũng vận hành, vai chủ nhà có cốt — quyền tới qua việc dám rời mảnh đất gốc để dựng nền của riêng mình một cách có khung.

**Cách lệch hướng**: Quyền khí phóng về nền qua kênh ngoại giới hóa thành áp-chuẩn-nhà-xa-lên-nhà-mình — phòng vệ kiểu phải-có-tổ-ấm-kiểu-phương-xa, neo cái tôi vào hình ảnh gia chủ tầm-nhìn-rộng. Bản thể không cho người nhà sống theo nếp cũ, vòng lặp cải-tổ-không-yên; tổ ấm thành công trường, dụng quyền lên không gian sống thành sức siết, tình ấm khô dần dưới khung nhập khẩu.

**Tự xét**: quyền khí phóng về nền qua tầm nhìn xa — chủ thể đang dựng tổ có cấu trúc, hay đang đem chuẩn ngoại lai về siết nếp gốc? Cái khung này còn cho người nhà thở, hay phải tất cả vừa khuôn?$p$),

-- 4.3 Thiên Di phi Khoa → Điền Trạch
($p$Thiên Di$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Điền Trạch** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Điền Trạch. Vùng dịch chuyển tỏa sự hiển lộ về vùng nhà cửa và tích sản — chủ thể có nhà mang danh, sản nghiệp được nhìn thấy nhờ kênh đi-xa: căn nhà ở vùng khác, gia trang có phong vị xứ lạ, nền có tên trên bản đồ rộng.

**Cách đắc khí**: Có duyên với chỗ ở mang phẩm khác biệt, gia trang có gu đa văn hóa, sản nghiệp được người ngoài địa bàn nhắc tên với thiện cảm. Khoa khí lan vào Điền Trạch thành nhà có thanh, không phô mà có nét — vai người chủ tổ ấm dung dị có cốt, danh tới qua phẩm không gian sống tích từ va chạm rộng, không qua kích thước.

**Cách lệch hướng**: Khoa khí trưng vùng nền qua kênh ngoại giới hóa thành sống-vì-tổ-ấm-trông-quốc-tế — phòng vệ kiểu nhà-phải-có-vai-mang-về-từ-xa, neo tự ngã vào hình ảnh gia trang ngoại nhập. Bản thể đo cốt cách bằng độ trông-có-gu của không gian sống, đồng nhất tự ngã với vai người-có-nhà-trông-không-quê; phẩm thật của tổ ấm chìm sau lớp trang trí mượn từ xa.

**Tự xét**: khoa khí phóng về nền qua kênh đi-xa — chủ thể đang có nhà có phẩm thật, hay đang dùng tổ ấm làm sân khấu cho vai người-mang-tầm-nhìn-rộng? Cốt cách bản mệnh có còn nguyên khi nhà chỉ là chỗ sống thường?$p$),

-- 4.4 Thiên Di phi Kỵ → Điền Trạch
($p$Thiên Di$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Điền Trạch** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Điền Trạch. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng nhà cửa và tích sản — chủ thể không buông được chủ đề chỗ-đặt-rễ qua khoảng cách, mỗi lần dịch chuyển kéo nỗi-không-có-nhà-thật căng thêm; tổ ấm thành nơi neo nặng.

**Cách đắc khí**: Bản mệnh ở lại lâu với câu hỏi "nhà thật là gì" qua hành trình xa, không lướt qua cảm thức lạc nền. Chủ thể bền với việc dựng tổ ấm qua nhiều địa chỉ, kiên trì với chủ đề gốc rễ; kỵ khí về nền qua kênh đi-xa thành chiều sâu của người đã ngấm chuyện đặt-rễ ở nhiều đất, vai chủ nhà có khối vì đã trống nhiều lần.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về nền hóa thành mặc cảm vô-tổ-quốc thường trực — phòng vệ kiểu đi-đâu-cũng-thấy-không-phải-nhà, neo bản thể vào trạng thái khách thuê vĩnh viễn. Bản thể đồng nhất tự ngã với vai kẻ-không-có-mảnh-đất-nào-thuộc-về, vòng lặp dời-rồi-thấy-trống; chấn thương về cội nén kín trong vùng đáng lẽ là chỗ về, mỗi địa chỉ mới là một lớp lạ thêm.

**Tự xét**: kỵ khí đeo về nền qua hành trình xa — chủ thể đang chữa lành chuyện đặt-rễ qua dịch chuyển, hay đang dùng đi-mãi để khỏi đối diện việc dừng lại? Cái ai bên trong vẫn quan sát có còn thấy chỗ về?$p$),

-- =====================================================================
-- 5. Thiên Di → Quan Lộc
-- =====================================================================

-- 5.1 Thiên Di phi Lộc → Quan Lộc
($p$Thiên Di$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Quan Lộc** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Quan Lộc. Vùng dịch chuyển rót dòng chảy về vùng sự nghiệp và vai xã hội — chủ thể có việc mượt nhờ kênh đi xa, nghề vận hành được ở môi trường rộng, lộc tới qua chiều quốc tế hoặc liên-vùng chứ không qua bệ đỡ tại chỗ.

**Cách đắc khí**: Có duyên với nghề liên quan dịch chuyển, công tác xa, làm việc cho tổ chức ngoại quốc; lộc khí lan vào Quan Lộc qua kênh đường dài, sự nghiệp tự lưu chuyển qua các bối cảnh khác nhau mà không cần kêu gọi. Chủ thể đứng vai người làm ngoài địa bàn, vai xã hội đa văn hóa — vốn nghề dày dần qua từng vùng, lộc tới qua phẩm thích nghi rộng.

**Cách lệch hướng**: Lộc khí đổ về nghề qua kênh ngoại giới hóa thành chỉ-có-việc-khi-đi-xa — phòng vệ kiểu vai-tốt-thuộc-về-chỗ-khác, neo bản thể vào sự nghiệp lưu động. Bản thể không yên với một bàn làm việc cố định, vòng lặp chuyển-vùng-tìm-vai; lộc khí chảy mãi không tích vào một nghề chính, có việc mà không có gốc, sự nghiệp hóa hành trình không kết.

**Tự xét**: lộc khí về tới sự nghiệp qua kênh đi-xa — chủ thể đang mở rộng vai một cách bền, hay đang dùng dịch chuyển để né bài học ở lại với một nghề? Cái phần mượt này còn vào chiều sâu khi không có chuyến đi tiếp?$p$),

-- 5.2 Thiên Di phi Quyền → Quan Lộc
($p$Thiên Di$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Quan Lộc** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Quan Lộc. Vùng dịch chuyển đẩy sức nắm về vùng sự nghiệp — chủ thể có lực dẫn vai ở môi trường lạ, dụng quyền qua biên giới văn hóa, dựng cấu trúc nghề từ kinh nghiệm đa-vùng. Sự nghiệp được tôi luyện trong va chạm rộng.

**Cách đắc khí**: Có lực điều phối ở môi trường ngoại tỉnh/ngoại quốc, đặt khung cho dự án vận hành đa-địa-bàn; quyền khí lan vào nghề thành sức dẫn xuyên-vùng. Chủ thể tự định nghĩa được vai trong các hệ thống lạ mà không bị cuốn, đứng được giữa nhóm đa văn hóa với khung rõ — vai diễn xã hội có cốt qua nhiều bối cảnh, quyền tới qua phẩm thích nghi sâu.

**Cách lệch hướng**: Quyền khí phóng về nghề qua kênh ngoại giới hóa thành áp-chuẩn-xa-lên-nhóm-tại-chỗ — phòng vệ kiểu phải-vận-hành-kiểu-nước-ngoài, neo cái tôi vào tầm nhìn nhập khẩu. Bản thể không cho người tại chỗ làm theo nếp riêng, vòng lặp kiểm tra-không-yên với khung quốc tế; sự nghiệp cứng dưới sức nắm mượn từ xa, đồng đội ngộp dần dưới khuôn ngoại nhập.

**Tự xét**: quyền khí phóng về sự nghiệp qua tầm nhìn xa — chủ thể đang dựng vai có cấu trúc, hay đang dùng chuẩn ngoại lai để siết môi trường tại chỗ? Cái khung này còn cho nhóm thở, hay phải tất cả vận hành kiểu xa?$p$),

-- 5.3 Thiên Di phi Khoa → Quan Lộc
($p$Thiên Di$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Quan Lộc** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Quan Lộc. Vùng dịch chuyển tỏa sự hiển lộ về vùng sự nghiệp — chủ thể được nhìn thấy qua kênh đi-xa: tên trong dự án quốc tế, vai trong tổ chức ngoại quốc, danh nghề lan qua biên giới. Phẩm sự nghiệp đến qua va chạm rộng.

**Cách đắc khí**: Có thanh trong vai làm xa, được nhắc tên ở những vùng có tổ chức xuyên biên giới; khoa khí lan vào Quan Lộc thành phẩm nghề có chiều quốc tế. Chủ thể đứng vai người mang danh sạch trong môi trường đa văn hóa, công nhận chính danh tới qua kênh ngoại giới — vai diễn xã hội có thanh vì đã đứng đúng phẩm ở nhiều bối cảnh, danh không cầu mà có ánh xuyên-vùng.

**Cách lệch hướng**: Khoa khí treo vùng nghề qua kênh ngoại giới hóa thành sống-vì-vai-trên-LinkedIn-quốc-tế — phòng vệ kiểu chỉ-thấy-mình-có-phẩm-khi-được-nước-ngoài-nhắc, neo tự ngã vào danh xuyên biên giới. Bản thể đo cốt cách bằng tên-trong-tổ-chức-xa, đồng nhất tự ngã với vai người-mang-thanh-quốc-tế; phẩm thật của nghề chìm sau lớp danh ngoại lai.

**Tự xét**: khoa khí phóng về sự nghiệp qua kênh đi-xa — chủ thể đang có phẩm nghề thật, hay đang dùng danh xuyên-vùng làm bằng chứng cho cốt cách? Cốt cách bản mệnh có còn nguyên khi không có vai trong tổ chức xa?$p$),

-- 5.4 Thiên Di phi Kỵ → Quan Lộc
($p$Thiên Di$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Quan Lộc** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Quan Lộc. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng sự nghiệp — chủ thể không buông được chủ đề vai-mình-trong-môi-trường-lạ; mỗi lần dịch chuyển trong nghề đè thêm một lớp, sự nghiệp thành nơi neo nặng qua khoảng cách.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề vai trong môi trường ngoại giới, không lướt qua những lần lạc-vai ở chỗ lạ. Chủ thể bền với nghề có chiều dịch chuyển, kiên trì với câu hỏi "tôi vận hành thế nào ở chỗ không quen"; kỵ khí về sự nghiệp qua kênh đi-xa thành chiều sâu của người đã trầy nhiều bối cảnh, vai diễn có khối vì đã trống nhiều lần.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về nghề hóa thành mặc cảm người-không-thuộc-về-nhóm-này — phòng vệ kiểu đi-đâu-cũng-thấy-vai-mình-lệch, neo bản thể vào trạng thái nhân sự lưu vong. Bản thể đồng nhất tự ngã với vai kẻ-luôn-mới, vòng lặp đổi-công-ty-rồi-thấy-trống; chấn thương về thuộc-về-tổ-chức nén kín trong sự nghiệp, dịch chuyển nghề hóa cách trốn nỗi không-có-bàn-của-mình.

**Tự xét**: kỵ khí đeo về sự nghiệp qua hành trình xa — chủ thể đang chữa lành chuyện thuộc-về-nhóm qua dịch chuyển, hay đang dùng đổi chỗ làm để khỏi ở lại với một vai? Cái ai bên trong vẫn quan sát có còn thấy chỗ ngồi của mình?$p$),

-- =====================================================================
-- 6. Thiên Di → Nô Bộc
-- =====================================================================

-- 6.1 Thiên Di phi Lộc → Nô Bộc
($p$Thiên Di$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Nô Bộc** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Nô Bộc. Vùng dịch chuyển rót dòng chảy về vùng cộng đồng và bạn đường dài — chủ thể gặp được người qua kênh đi xa, mạng lưới xã hội rộng được mở qua dịch chuyển, lộc tới qua kênh người không cùng địa bàn gốc.

**Cách đắc khí**: Có duyên với bạn xa, đối tác xuyên biên giới, cộng đồng đa văn hóa; lộc khí lan vào Nô Bộc qua kênh đường dài, người tốt đến từ chỗ lạ một cách tự nhiên. Chủ thể đứng vai người có vốn quan hệ rộng, được tin cậy trong nhiều vòng tròn xa nhau — mạng lưới dày dần qua từng chuyến đi, lộc tới qua kết nối ngoại giới không cầu.

**Cách lệch hướng**: Lộc khí đổ về cộng đồng qua kênh xa hóa thành chỉ-có-bạn-thật-ở-chỗ-khác — phòng vệ kiểu thân-từ-xa, neo bản thể vào quan hệ qua khoảng cách. Bản thể không gần được người tại chỗ, chỉ ấm với bạn qua màn hình xuyên múi giờ; vòng quan hệ chảy mãi không tích sâu, có nhiều người mà không có vòng cốt gần.

**Tự xét**: lộc khí về tới cộng đồng qua kênh đi-xa — chủ thể đang mở vòng tròn một cách lành, hay đang dùng bạn-ở-xa để né việc gắn bó với người gần? Cái mạng này còn nguyên khi không có khoảng cách che?$p$),

-- 6.2 Thiên Di phi Quyền → Nô Bộc
($p$Thiên Di$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Nô Bộc** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Nô Bộc. Vùng dịch chuyển đẩy sức nắm về vùng cộng đồng — chủ thể có lực dựng nhóm xuyên biên giới, dẫn dắt cộng đồng đa văn hóa, đặt khung cho mạng lưới qua kinh nghiệm đi xa. Vai người tổ chức ở chiều rộng.

**Cách đắc khí**: Có lực điều phối nhóm liên-vùng, đặt cấu trúc cho cộng đồng có thành viên ở nhiều địa bàn; quyền khí lan vào Nô Bộc thành sức xây mạng có khung. Chủ thể đứng vai trưởng nhóm đa văn hóa, có cốt khi đối thoại với cộng đồng xa; vốn quan hệ rộng qua việc dám đặt khung chung cho người không cùng nền văn hóa.

**Cách lệch hướng**: Quyền khí phóng về cộng đồng qua kênh ngoại giới hóa thành áp-chuẩn-xa-lên-vòng-tròn — phòng vệ kiểu phải-điều-hành-nhóm-kiểu-quốc-tế, neo cái tôi vào tầm nhìn nhập khẩu trong việc dẫn người. Bản thể không cho thành viên tại chỗ tự vận hành theo nếp riêng, vòng lặp kiểm tra-không-yên với khung mượn từ xa; vốn quan hệ khô dần dưới sức nắm ngoại lai.

**Tự xét**: quyền khí phóng về cộng đồng qua tầm nhìn xa — chủ thể đang dựng nhóm có cấu trúc, hay đang đem chuẩn ngoại lai siết cách người gần kết nối? Cái khung này còn cho cộng đồng thở?$p$),

-- 6.3 Thiên Di phi Khoa → Nô Bộc
($p$Thiên Di$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Nô Bộc** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Nô Bộc. Vùng dịch chuyển tỏa sự hiển lộ về vùng cộng đồng — chủ thể được nhìn thấy qua kênh đi-xa trong vai bạn/đồng đội; danh trong vòng tròn đến qua tầm nhìn rộng, được nhắc tên ở nhiều cộng đồng xa nhau.

**Cách đắc khí**: Có thanh trong vai bạn đường-dài, được cộng đồng đa văn hóa nhắc tên với thiện cảm; khoa khí lan vào Nô Bộc thành tin cậy thầm lặng xuyên-vùng. Chủ thể đứng vai người mang phẩm sạch giữa nhiều vòng tròn xa, vai diễn xã hội có thanh trong cộng đồng đa nguồn — danh tới qua sự đứng đúng phẩm ở mỗi vùng đặt chân, không qua phô.

**Cách lệch hướng**: Khoa khí trưng vùng cộng đồng qua kênh ngoại giới hóa thành sống-vì-được-nhắc-trong-nhóm-quốc-tế — phòng vệ kiểu chỉ-thấy-mình-được-coi-trọng-ở-cộng-đồng-xa, neo tự ngã vào ánh nhìn của vòng tròn ngoại lai. Bản thể đo cốt cách bằng số lượt được nhắc trong nhóm xa, đồng nhất tự ngã với vai người-có-tên-trong-cộng-đồng-quốc-tế; phẩm thật mờ trong vòng gần.

**Tự xét**: khoa khí phóng về cộng đồng qua kênh đi-xa — chủ thể đang có phẩm thật giữa người, hay đang dùng danh trong nhóm xa làm bằng chứng cốt cách? Cốt cách bản mệnh có còn nguyên khi vòng gần không nói gì?$p$),

-- 6.4 Thiên Di phi Kỵ → Nô Bộc
($p$Thiên Di$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Nô Bộc** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Nô Bộc. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng cộng đồng — chủ thể không buông được chủ đề bạn-qua-khoảng-cách; mỗi lần dịch chuyển kéo dây ràng với người ở chỗ cũ căng thêm, vòng tròn xã hội thành nơi neo nặng.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề bạn đường-dài, không lướt qua nỗi-nhớ-người ở vùng đã rời. Chủ thể bền với mối quan hệ qua biên giới, kiên trì với người dù xa cách thời gian; kỵ khí về Nô Bộc qua kênh đi-xa thành lòng trung thành có gốc với những vòng tròn cũ, vai diễn bạn có khối qua nhiều khúc trống.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về cộng đồng hóa thành mặc cảm khách-vĩnh-viễn-trong-vòng-tròn — phòng vệ kiểu đi-đâu-cũng-không-thuộc-về-cộng-đồng-nào, neo bản thể vào cảm thức người-rìa. Bản thể đồng nhất tự ngã với vai kẻ-không-có-vòng-cốt, vòng lặp gặp-rồi-rời; chấn thương về thuộc-về-nhóm nén kín, dịch chuyển hóa cách trốn nỗi-không-có-bàn-tròn.

**Tự xét**: kỵ khí đeo về cộng đồng qua hành trình xa — chủ thể đang chữa lành chuyện thuộc-về-vòng-tròn, hay đang dùng đi-mãi để khỏi ở lại với một nhóm? Cái ai bên trong vẫn quan sát có còn thấy chỗ ngồi giữa người?$p$),

-- =====================================================================
-- 7. Thiên Di → Thiên Di (TỰ HÓA)
-- =====================================================================

-- 7.1 Thiên Di tự hóa Lộc
($p$Thiên Di$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Thiên Di tự hóa Lộc** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ vùng dịch chuyển rồi quay lại chính vùng ngoại giới. Dòng phước không lan sang cung khác, mà tự sinh tự nuôi trong chính vùng đi-xa — vùng dịch chuyển tự nó đầy, mỗi lần ra ngoài là một lớp khí mới ngấm vào chính kinh nghiệm dịch chuyển.

**Cách đắc khí**: Vùng ngoại giới tự nuôi mình, không cần vùng quen làm bệ đỡ; chủ thể đi đâu cũng tự đầy, lộc khí thấm vào chính cảm thức người lữ hành mà không phải gửi về vùng nào khác. Vai diễn người dung dị có gu giữa người lạ — tự tại như nước tự đầy, mỗi chuyến đi là một dòng riêng tự đủ, không cầu kết-quả ở chỗ khác.

**Cách lệch hướng**: Lộc khí trầm trong vùng dịch chuyển hóa thành nghiện-đi-không-mục-đích — phòng vệ kiểu thấy-đủ-chỉ-khi-đang-trên-đường, neo tự ngã vào trạng thái du động vĩnh viễn. Vòng lặp đi-rồi-lại-đi không kết được khí với vùng nào cố định, dòng phước chảy trong chính vùng ngoại giới mà không tích sang vùng đời thực; có hành trình mà không có cội.

**Tự xét**: lộc khí về tới ngoại giới rồi ở lại trong chính vùng dịch chuyển — chủ thể đang nuôi cốt cách bằng kinh nghiệm rộng, hay đang dùng đi-mãi để khỏi gửi gì về vùng đời thực? Đủ-trên-đường này còn vào chiều sâu, hay đã hóa cách trốn?$p$),

-- 7.2 Thiên Di tự hóa Quyền
($p$Thiên Di$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Thiên Di tự hóa Quyền** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ vùng dịch chuyển rồi quay lại nén vào chính vùng ngoại giới. Sức nắm không tỏa sang cung khác, mà tự dồn vào trong chính chuyện đi-xa — chủ thể tự đặt khung cho cách mình vận hành ở chỗ lạ, tự dựng phẩm cho hành trình.

**Cách đắc khí**: Vùng dịch chuyển có cấu trúc riêng, chủ thể tự định nghĩa thế nào là đi-cho-đúng, có kỷ luật trong việc chọn bối cảnh và đặt mình giữa người lạ. Tự ngã có lực tự dẫn ở mọi chỗ ngoài quen, vai diễn người-đi-xa có cốt — quyền khí thành sức tự bồi đắp phẩm hành trình, không cần ai đứng giữa khung mình tự dựng cho chuyến đi.

**Cách lệch hướng**: Quyền khí dội ngược trong vùng dịch chuyển, hóa thành tự ép mình phải-đi-mãi-cho-đúng-chuẩn — phòng vệ kiểu siết hành trình, neo cái tôi vào kỷ luật du động. Vòng lặp tự kiểm tra-không-yên trong chuyện đi-xa, mỗi chuyến đi thành màn trình diễn cho chính mình; khung tự dựng cho người-lữ-hành hóa giáp cứng, dịch chuyển mất chất buông.

**Tự xét**: quyền khí về tới ngoại giới rồi đè vào chính chuyện đi-xa — chủ thể đang dựng phẩm hành trình, hay đang tự siết để đi-cho-đúng-vai? Cái khung mình đặt cho dịch chuyển còn là chỗ thở, hay đã thành ngục di động?$p$),

-- 7.3 Thiên Di tự hóa Khoa
($p$Thiên Di$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Thiên Di tự hóa Khoa** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ vùng dịch chuyển rồi quay lại tỏa lên chính vùng ngoại giới. Sự hiển lộ không phóng sang cung khác, mà tự chiêm ngưỡng trong chính chuyện đi-xa — chủ thể tự thấy mình có phẩm khi ra ngoài, ánh hành trình tự nuôi lấy mình.

**Cách đắc khí**: Vùng dịch chuyển tự có thanh, chủ thể đứng giữa người lạ với thần thái sạch, không cần ai chứng kiến để biết mình đang đứng đúng phẩm. Vai người mang ánh nhẹ trên đường, danh tới qua phẩm tự nhận ra ở chỗ lạ — hiển mà không động, mỗi chuyến đi là một lần tự ngã được chính mình công nhận trong vùng ngoại giới mà không cầu khán giả.

**Cách lệch hướng**: Khoa khí quẩn trong vùng dịch chuyển hóa thành tự chiêm ngưỡng vai người-đã-đi-nhiều — phòng vệ kiểu nuôi hình ảnh nhà-lữ-hành-có-gu trong chính mình, neo tự ngã vào ánh hành trình tự thắp. Bản thể tự đẹp với mình trong vai du khách có chiều, đồng nhất tự ngã với phiên bản lý tưởng của người-đã-rời-quê; phẩm thật chìm sau lớp kể-chuyện-đường-dài cho chính mình.

**Tự xét**: khoa khí về tới ngoại giới rồi tỏa lên trong chính chuyện đi-xa — chủ thể đang có phẩm hành trình thật, hay đang giữ ảnh đẹp về mình-trên-đường với chính mình? Cái ai bên trong còn nguyên cốt cách, hay đã thành khán giả của vai lữ khách?$p$),

-- 7.4 Thiên Di tự hóa Kỵ
($p$Thiên Di$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Thiên Di tự hóa Kỵ** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ vùng dịch chuyển rồi quay lại đè vào chính vùng ngoại giới. Sức nén không trút sang cung khác, mà neo lại trong chính chuyện đi-xa — chủ thể tự dằn vặt với câu hỏi "tôi là ai khi không ở vùng quen", trọng tâm cảm xúc đặt ngay vào chính việc dịch chuyển.

**Cách đắc khí**: Vùng dịch chuyển có chiều sâu vì đã ở lại lâu với chủ đề ngoại giới, không lướt qua những lần lạc lõng. Chủ thể bền với câu hỏi "tôi vận hành thế nào ngoài vùng quen", kiên trì với chính cảm thức kẻ lữ hành; kỵ khí trong vùng đi-xa thành chiều sâu nội tại của người đã ngấm hành trình, vai diễn lữ khách có khối qua nhiều khúc trống.

**Cách lệch hướng**: Kỵ khí quẩn trong vùng dịch chuyển hóa thành vòng lặp tự đào về chuyện đi-xa — phòng vệ kiểu tự phán xét cách mình rời đi, neo cái tôi vào tổn thương không-thuộc-về. Bản thể bám chặt vào hình ảnh kẻ-lữ-hành-không-yên, đồng nhất tự ngã với cảm thức ngoại lai; chấn thương về cội nén kín ngay trong vùng đáng lẽ là chỗ mở, đi-mãi mà không buông được nỗi-không-có-chỗ.

**Tự xét**: kỵ khí về tới ngoại giới rồi đeo lại trong chính chuyện đi-xa — chủ thể đang đào sâu cảm thức lữ hành, hay đang ở lại với vai khách-vĩnh-viễn để khỏi đối diện cội? Cái ai bên trong vẫn quan sát có còn thấy đường về?$p$),

-- =====================================================================
-- 8. Thiên Di → Tật Ách
-- =====================================================================

-- 8.1 Thiên Di phi Lộc → Tật Ách
($p$Thiên Di$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Tật Ách** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tật Ách. Vùng dịch chuyển rót dòng chảy về vùng thân thể và vô thức — chủ thể được chữa lành qua đi xa, cơ thể nở ra trong môi trường mới, lớp mặt khuất được nới qua kinh nghiệm ngoại giới; lộc tới qua kênh dịch chuyển thấm vào tầng dưới.

**Cách đắc khí**: Cơ thể có hơi thở khi rời vùng quen, năng lượng sống lên qua thay đổi cảnh; lộc khí lan vào Tật Ách qua kênh đi xa, vô thức được nới ra ở chỗ không có khuôn cũ áp lên. Chủ thể đứng vai người tự chữa qua hành trình, sức khỏe bồi đắp qua chuyển động — bài học lưu vực dưới có duyên lộ ra nhẹ nhàng khi vùng quen ngừng trói tầng vô thức.

**Cách lệch hướng**: Lộc khí đổ về thân-vô-thức qua kênh ngoại giới hóa thành chỉ-thấy-khỏe-khi-đi-xa — phòng vệ kiểu né-mặt khuất-bằng-vé-máy-bay, neo bản thể vào chuyển động như cách thoát khỏi tầng dưới. Vòng lặp dịch chuyển để khỏi đối diện cơ thể tại chỗ, lộc thân chảy mãi không tích vào nếp sống đời thường; có sức ở chỗ lạ mà về quê thì xẹp.

**Tự xét**: lộc khí về tới thân-vô-thức qua kênh đi-xa — chủ thể đang thật sự được nới mặt khuất, hay đang dùng dịch chuyển làm cách trốn tầng dưới? Cái nhẹ này còn nguyên khi đứng yên với chính cơ thể mình?$p$),

-- 8.2 Thiên Di phi Quyền → Tật Ách
($p$Thiên Di$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Tật Ách** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tật Ách. Vùng dịch chuyển đẩy sức nắm về vùng thân thể và vô thức — chủ thể có lực dựng cấu trúc cho thân và mặt khuất qua kinh nghiệm ngoại giới: kỷ luật cơ thể tích từ va chạm rộng, quy tắc sống tự định nghĩa từ tầm nhìn xa.

**Cách đắc khí**: Có cấu trúc cho cơ thể qua việc đối chiếu nhiều nếp sống: dinh dưỡng có khung, vận động có nhịp, làm việc với mặt khuất có phương pháp tích từ kinh nghiệm đa-văn-hóa. Quyền khí lan vào Tật Ách thành sức tự định nghĩa lành-mạnh không bị cuốn theo trào lưu, chủ thể tự dựng được lộ trình thân-tâm có gốc đa-nguồn.

**Cách lệch hướng**: Quyền khí siết vùng thân-vô-thức qua kênh ngoại giới hóa thành tự ép cơ thể theo chuẩn-nhập-khẩu — phòng vệ kiểu kỷ luật thân nhập từ xa, neo cái tôi vào hình ảnh người-tự-quản-thân-kiểu-quốc-tế. Vòng lặp kiểm tra-không-yên với chỉ số sức khỏe theo chuẩn xa, mặt khuất không được nghe vì khung cứng; thân thể ngộp dưới sức nắm mượn từ ngoài.

**Tự xét**: quyền khí phóng về thân-vô-thức qua tầm nhìn xa — chủ thể đang dựng kỷ luật thân-tâm có gốc, hay đang đem chuẩn ngoại lai siết cơ thể mình? Cái khung này còn cho cơ thể thở, hay phải vận hành như máy?$p$),

-- 8.3 Thiên Di phi Khoa → Tật Ách
($p$Thiên Di$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Tật Ách** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tật Ách. Vùng dịch chuyển tỏa sự hiển lộ về vùng thân thể và vô thức — chủ thể có phẩm trong cách giữ thân và làm việc với mặt khuất đến qua kênh đi-xa; được nhìn thấy là người cân bằng nhờ kinh nghiệm rộng, danh thân-tâm tích từ va chạm đa văn hóa.

**Cách đắc khí**: Có thanh trong vùng thân-tâm vì đã đi qua nhiều phương pháp; khoa khí lan vào Tật Ách thành phẩm sống có chiều, chủ thể đứng vai người mang ánh nhẹ trong cách chăm thân và đối mặt vô thức. Vai người dung dị có gu trong nhịp sống, danh tới qua phẩm thân-tâm tích qua đường dài — không qua phô, mà người tự nhận ra cốt cách lành.

**Cách lệch hướng**: Khoa khí trưng vùng thân-vô-thức qua kênh ngoại giới hóa thành sống-vì-vai-người-có-lối sống-quốc-tế — phòng vệ kiểu dùng cách-chăm-thân nhập-khẩu làm trang trí, neo tự ngã vào hình ảnh người-cân-bằng-vì-đã-đi-nhiều. Bản thể đo phẩm bằng nếp sống trông-có-gu của người ở xa, đồng nhất tự ngã với vai mẫu mực nhập-khẩu; mặt khuất thật chìm sau lớp lối sống.

**Tự xét**: khoa khí phóng về thân-vô-thức qua kênh đi-xa — chủ thể đang có phẩm thân-tâm thật, hay đang dùng nếp sống ngoại lai làm sân khấu cho vai người-cân-bằng? Cốt cách bản mệnh có còn nguyên khi không ai nhìn cách mình sống?$p$),

-- 8.4 Thiên Di phi Kỵ → Tật Ách
($p$Thiên Di$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Tật Ách** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tật Ách. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng thân thể và vô thức — chủ thể không buông được căng thẳng từ dịch chuyển; cơ thể giữ lại dấu vết của mỗi chuyến đi, mặt khuất đeo theo cảm thức kẻ lạ, đường dài hằn vào tầng dưới.

**Cách đắc khí**: Bản mệnh ở lại lâu với tín hiệu cơ thể trong dịch chuyển, không lướt qua mệt-do-đi. Chủ thể bền với việc lắng nghe thân qua hành trình, kiên trì với chủ đề mặt khuất lộ ra ở chỗ lạ; kỵ khí về Tật Ách qua kênh đi-xa thành chiều sâu của người đã đối thoại lâu với cơ thể mình ngoài vùng quen, vai chăm thân có khối vì đã trầy đường.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về thân-vô-thức hóa thành mệt mỏi mãn tính của người-đi-mãi — phòng vệ kiểu thân kẹt theo dấu hành trình, neo bản thể vào trạng thái lệch nhịp tinh thần thường trực. Bản thể đồng nhất tự ngã với cơ thể vắt-kiệt-vì-dịch-chuyển, vòng lặp đi-rồi-ốm; chấn thương về cội nén kín trong tầng dưới, thân thành nơi gánh nỗi không-có-chỗ-về.

**Tự xét**: kỵ khí đeo về thân-vô-thức qua hành trình xa — chủ thể đang lắng nghe mặt khuất qua dịch chuyển, hay đang để cơ thể gánh việc đi-mãi để khỏi đối diện cội? Cái ai bên trong vẫn quan sát có còn thấy thân là nhà?$p$),

-- =====================================================================
-- 9. Thiên Di → Tài Bạch
-- =====================================================================

-- 9.1 Thiên Di phi Lộc → Tài Bạch
($p$Thiên Di$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Tài Bạch** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tài Bạch. Vùng dịch chuyển rót dòng chảy về vùng tiền tài — chủ thể có tài đến qua kênh ngoại giới: nghề liên quan đi xa, dòng tiền xuyên biên giới, lộc tài chảy theo kinh nghiệm rộng chứ không qua bệ đỡ địa phương.

**Cách đắc khí**: Có duyên với tài đến từ chỗ khác chỗ ở, dòng tiền lan vào tài cung qua kênh dịch chuyển một cách tự nhiên; lộc khí thấm qua nghề có chiều quốc tế, đầu tư đa-vùng, đối tác xa. Chủ thể đứng vai người dụng tài qua tầm nhìn rộng, vốn dày dần qua từng địa bàn — tài tới qua phẩm thích nghi nhiều bối cảnh, không qua phô tại chỗ.

**Cách lệch hướng**: Lộc khí đổ về tài qua kênh ngoại giới hóa thành chỉ-có-tiền-khi-đi-xa — phòng vệ kiểu vốn-thật-thuộc-về-chỗ-khác, neo bản thể vào dòng tiền lưu động. Bản thể không tích được vào tài khoản gốc, vòng lặp chuyển-vùng-kiếm-thu; tài chảy mãi không tích vào nền cố định, có dòng mà không có vốn, thâu mà không tụ.

**Tự xét**: lộc khí về tới tài qua kênh đi-xa — chủ thể đang mở rộng nguồn lực một cách bền, hay đang dùng dịch chuyển để né bài học tích vốn tại chỗ? Cái dòng này còn nguyên khi đứng yên một địa bàn?$p$),

-- 9.2 Thiên Di phi Quyền → Tài Bạch
($p$Thiên Di$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Tài Bạch** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tài Bạch. Vùng dịch chuyển đẩy sức nắm về vùng tiền tài — chủ thể có lực điều phối tài qua biên giới, dựng cấu trúc dòng tiền từ kinh nghiệm xa, dụng vốn theo tầm nhìn đa-văn-hóa; tài được tôi luyện trong va chạm rộng.

**Cách đắc khí**: Có lực dựng kênh tài đa-địa-bàn, đặt khung cho dòng tiền vận hành xuyên-vùng; quyền khí lan vào tài cung thành sức nắm vốn có cấu trúc rộng. Chủ thể tự định nghĩa được luật tài cho mình ở mọi bối cảnh, đứng được giữa hệ thống tiền tệ lạ — vai dụng tài có cốt qua nhiều thị trường, quyền tới qua phẩm thích nghi tài chính sâu.

**Cách lệch hướng**: Quyền khí phóng về tài qua kênh ngoại giới hóa thành áp-chuẩn-tài-xa-lên-cách-chi-tiêu-tại-chỗ — phòng vệ kiểu phải-quản-tiền-kiểu-quốc-tế, neo cái tôi vào tầm nhìn vốn nhập khẩu. Vòng lặp kiểm tra-không-yên với khung tài chính mượn từ xa, dụng quyền lên dòng tiền thành sức siết; tài cứng dưới khung ngoại lai, không cho mình tự nhiên với cách dụng tài bản địa.

**Tự xét**: quyền khí phóng về tài qua tầm nhìn xa — chủ thể đang dựng cấu trúc tài có gốc, hay đang đem chuẩn vốn ngoại lai siết cách mình sống? Cái khung này còn cho dòng tài thở?$p$),

-- 9.3 Thiên Di phi Khoa → Tài Bạch
($p$Thiên Di$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Tài Bạch** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tài Bạch. Vùng dịch chuyển tỏa sự hiển lộ về vùng tiền tài — chủ thể có phẩm trong cách dụng tài đến qua kênh đi-xa; danh tài lan qua biên giới, vốn được nhìn thấy ở vùng ngoài địa bàn gốc, tài có thanh nhờ tầm nhìn rộng.

**Cách đắc khí**: Có thanh trong vai người dụng tài đa-vùng, được nhắc tên ở những thị trường xa với thiện cảm; khoa khí lan vào Tài Bạch thành phẩm vốn có chiều quốc tế. Chủ thể đứng vai người mang ánh nhẹ trong tài, vai diễn xã hội có thanh ở vùng tiền tệ ngoại giới — danh tài tới qua phẩm dụng tích từ va chạm rộng, không qua phô tài địa phương.

**Cách lệch hướng**: Khoa khí treo vùng tài qua kênh ngoại giới hóa thành sống-vì-tài-được-thấy-ở-thị-trường-xa — phòng vệ kiểu dùng vốn ngoại tệ làm vai trước người gần, neo tự ngã vào hình ảnh tài chính có chiều quốc tế. Bản thể đo cốt cách bằng tên-trong-thị-trường-xa, đồng nhất tự ngã với vai dụng tài kiểu phương xa; phẩm tài thật chìm sau lớp danh xuyên-vùng.

**Tự xét**: khoa khí phóng về tài qua kênh đi-xa — chủ thể đang có phẩm dụng tài thật, hay đang dùng danh tài xuyên-vùng làm bằng chứng cốt cách? Cốt cách bản mệnh có còn nguyên khi tài không có ánh ngoại giới?$p$),

-- 9.4 Thiên Di phi Kỵ → Tài Bạch
($p$Thiên Di$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Tài Bạch** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tài Bạch. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng tiền tài — chủ thể không buông được chủ đề tài-qua-khoảng-cách; mỗi lần dịch chuyển kéo nỗi-lo-tài căng thêm, tài cung thành nơi neo nặng qua hành trình xa.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề dụng tài qua khoảng cách, không lướt qua nỗi day về vốn ở chỗ lạ. Chủ thể bền với việc tích lũy qua nhiều thị trường, kiên trì với câu hỏi "tài có gốc ở đâu khi mình không ở một chỗ"; kỵ khí về tài qua kênh đi-xa thành chiều sâu của người đã trầy nhiều dòng tiền, vai dụng tài có khối qua khúc trống.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về tài hóa thành mặc cảm vốn-không-thuộc-về-đâu — phòng vệ kiểu lo-tài-thường-trực-vì-không-ổn-định-vùng, neo bản thể vào trạng thái lưu vong tài chính. Bản thể đồng nhất tự ngã với cảm thức kẻ-không-có-tài-khoản-gốc, vòng lặp kiếm-rồi-mất-do-tỷ-giá; chấn thương về an toàn vật chất nén kín trong tài, đi-xa hóa cách trốn nỗi-không-có-vốn-bền.

**Tự xét**: kỵ khí đeo về tài qua hành trình xa — chủ thể đang chữa lành chuyện vốn-có-gốc qua dịch chuyển, hay đang dùng đi-mãi để khỏi ở lại với một dòng tiền? Cái ai bên trong vẫn quan sát có còn thấy gốc tài?$p$),

-- =====================================================================
-- 10. Thiên Di → Tử Tức
-- =====================================================================

-- 10.1 Thiên Di phi Lộc → Tử Tức
($p$Thiên Di$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Tử Tức** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tử Tức. Vùng dịch chuyển rót dòng chảy về vùng con cái và sáng tạo — chủ thể có con/dự án sinh ra ở xa, sản phẩm nở ra trong môi trường ngoại giới, lộc thế hệ kế tới qua kênh đi xa chứ không trong vùng quen.

**Cách đắc khí**: Có duyên sinh thành ở vùng đất khác chỗ gốc, nuôi con/dự án qua tầm nhìn rộng; lộc khí lan vào Tử Tức qua kênh dịch chuyển, sáng tạo nở qua va chạm đa văn hóa. Chủ thể đứng vai người trao gửi ở chiều rộng, sản phẩm và thế hệ kế mang phong vị nhiều vùng — lộc tới qua phẩm nuôi sinh tích từ kinh nghiệm xa, không qua khuôn truyền thống tại chỗ.

**Cách lệch hướng**: Lộc khí đổ về thế hệ kế qua kênh ngoại giới hóa thành chỉ-sinh-được-khi-rời-quê — phòng vệ kiểu sản-phẩm-thật-thuộc-về-chỗ-khác, neo bản thể vào việc dời đi để sinh ra. Vòng lặp đẻ-dự-án-ở-xa rồi không nuôi tiếp được khi về, lộc thế hệ chảy mãi không tích thành dòng truyền bền; có sản phẩm mà không có nếp duy trì.

**Tự xét**: lộc khí về tới Tử Tức qua kênh đi-xa — chủ thể đang trao gửi một cách bền, hay đang dùng dịch chuyển để né bài học nuôi sản phẩm tại chỗ? Cái dòng truyền này còn nguyên khi không có chuyến đi tiếp?$p$),

-- 10.2 Thiên Di phi Quyền → Tử Tức
($p$Thiên Di$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Tử Tức** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tử Tức. Vùng dịch chuyển đẩy sức nắm về vùng con cái và sáng tạo — chủ thể có lực dựng dự án xuyên biên giới, nuôi con theo khung tích từ kinh nghiệm xa, định hình thế hệ kế bằng tầm nhìn đa-văn-hóa.

**Cách đắc khí**: Có lực dựng cấu trúc cho sản phẩm/con qua tầm nhìn đa-vùng, đặt khung nuôi dạy kết tinh từ va chạm rộng; quyền khí lan vào Tử Tức thành sức bồi đắp thế hệ kế có chiều. Chủ thể tự định nghĩa cách trao gửi không bị cuốn theo nếp địa phương, vai chủ dự án có cốt qua nhiều bối cảnh; quyền tới qua phẩm dẫn dắt thế hệ kế có gốc đa-nguồn.

**Cách lệch hướng**: Quyền khí phóng về thế hệ kế qua kênh ngoại giới hóa thành áp-chuẩn-nuôi-từ-xa-lên-con-tại-chỗ — phòng vệ kiểu phải-nuôi-dạy-kiểu-phương-xa, neo cái tôi vào tầm nhìn nhập khẩu. Bản thể không cho con/dự án phát triển theo nếp gốc, vòng lặp kiểm tra-không-yên với khung mượn từ xa; sản phẩm và con ngộp dưới chuẩn ngoại lai.

**Tự xét**: quyền khí phóng về Tử Tức qua tầm nhìn xa — chủ thể đang dựng cấu trúc trao gửi có gốc, hay đang đem chuẩn ngoại lai siết cách thế hệ kế lớn lên? Cái khung này còn cho con/dự án thở?$p$),

-- 10.3 Thiên Di phi Khoa → Tử Tức
($p$Thiên Di$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Tử Tức** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tử Tức. Vùng dịch chuyển tỏa sự hiển lộ về vùng con cái và sáng tạo — chủ thể có con/dự án mang phẩm đến qua kênh đi-xa: con học ở xứ lạ, sản phẩm có danh xuyên biên giới, thế hệ kế được nhìn thấy ở vùng ngoại giới.

**Cách đắc khí**: Có thanh trong vai người sinh thành/sáng tạo qua đường dài, sản phẩm và con được nhắc tên ở những vùng xa với thiện cảm; khoa khí lan vào Tử Tức thành phẩm thế hệ kế có chiều quốc tế. Vai diễn người trao gửi mang ánh nhẹ qua tầm nhìn rộng — danh tới qua phẩm nuôi sinh tích từ va chạm xa, không qua phô khoe con/dự án ở vùng quen.

**Cách lệch hướng**: Khoa khí trưng vùng thế hệ kế qua kênh ngoại giới hóa thành sống-vì-con-có-thành-tích-quốc-tế — phòng vệ kiểu phải-nuôi-được-dự-án-được-vùng-xa-công-nhận, neo tự ngã vào hình ảnh người sinh thành có vai-quốc-tế. Bản thể đo cốt cách bằng danh con/sản phẩm ở chỗ xa, đồng nhất tự ngã với vai cha-mẹ/tác-giả mang vinh quang ngoại nhập; phẩm thật của thế hệ kế chìm sau lớp danh xuyên-vùng.

**Tự xét**: khoa khí phóng về Tử Tức qua kênh đi-xa — chủ thể đang nuôi thế hệ kế có phẩm thật, hay đang dùng con/dự án làm sân khấu cho vai người-có-thành-tích-quốc-tế? Cốt cách bản mệnh có còn nguyên khi không có vai vinh quang ngoại nhập?$p$),

-- 10.4 Thiên Di phi Kỵ → Tử Tức
($p$Thiên Di$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Tử Tức** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tử Tức. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng con cái và sáng tạo — chủ thể không buông được chủ đề con/dự án qua khoảng cách; mỗi lần dịch chuyển kéo nỗi-day-về-thế-hệ-kế căng thêm, vùng trao gửi thành nơi neo nặng.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề con/dự án qua khoảng cách, không lướt qua nỗi-không-ở-bên-thế-hệ-kế. Chủ thể bền với việc nuôi dạy qua nhiều bối cảnh, kiên trì với câu hỏi "trao gì cho lớp sau khi mình luôn dịch chuyển"; kỵ khí về Tử Tức qua kênh đi-xa thành chiều sâu của người đã ngấm chuyện trao gửi qua đường dài, vai sinh thành có khối.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về thế hệ kế hóa thành mặc cảm cha-mẹ/tác-giả-vắng — phòng vệ kiểu rời-quê-mà-day-vì-không-ở-bên-con, neo bản thể vào tổn thương khoảng cách trao gửi. Bản thể đi đâu cũng mang nỗi day về dự án/con, vòng lặp gửi-không-tới-tay; chấn thương về truyền-tiếp nén kín trong tự ngã, dịch chuyển hóa cách trốn việc đối diện với thế hệ kế đang lớn không có mình bên cạnh.

**Tự xét**: kỵ khí đeo về Tử Tức qua hành trình xa — chủ thể đang chữa lành dòng truyền qua khoảng cách, hay đang dùng đi-xa để khỏi đối diện việc thế hệ kế đang lớn? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vai người-vắng?$p$),

-- =====================================================================
-- 11. Thiên Di → Phu Thê
-- =====================================================================

-- 11.1 Thiên Di phi Lộc → Phu Thê
($p$Thiên Di$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Phu Thê** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phu Thê. Vùng dịch chuyển rót dòng chảy về vùng bạn đời — chủ thể gặp người yêu/bạn đời qua kênh đi xa, đối tác đời mở ra trong môi trường ngoại giới, lộc đôi tới qua dịch chuyển chứ không qua mai mối tại chỗ.

**Cách đắc khí**: Có duyên với người khác vùng văn hóa, bạn đời đến từ chỗ xa quê gốc; lộc khí lan vào Phu Thê qua kênh đường dài, quan hệ đôi nuôi nhau qua tầm nhìn rộng. Chủ thể đứng vai người ghép đôi qua kinh nghiệm va chạm đa văn hóa, vai bạn đời có chiều — lộc tới qua phẩm chấp nhận khác biệt, ghép đôi tích qua việc cùng đi qua nhiều bối cảnh.

**Cách lệch hướng**: Lộc khí đổ về bạn đời qua kênh ngoại giới hóa thành chỉ-yêu-được-người-ở-xa — phòng vệ kiểu thân-mật-từ-khoảng-cách, neo bản thể vào quan hệ đôi qua biên giới. Bản thể không gần được người tại chỗ trong vai bạn đời, vòng lặp yêu-rồi-cách-rồi-tan; lộc đôi chảy mãi không tích vào đời sống chung thường nhật, có dòng mà không có mâm cơm.

**Tự xét**: lộc khí về tới bạn đời qua kênh đi-xa — chủ thể đang mở khả năng ghép đôi một cách lành, hay đang dùng khoảng cách để né bài học sống-cùng-mỗi-ngày? Cái duyên này còn nguyên khi không có múi giờ ngăn?$p$),

-- 11.2 Thiên Di phi Quyền → Phu Thê
($p$Thiên Di$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Phu Thê** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phu Thê. Vùng dịch chuyển đẩy sức nắm về vùng bạn đời — chủ thể có lực dựng quan hệ đôi qua tầm nhìn xa, đặt khung cho cuộc sống chung từ kinh nghiệm đa-văn-hóa, định hình lại cách cục ghép đôi từ va chạm rộng.

**Cách đắc khí**: Có lực dựng cấu trúc đời đôi qua kinh nghiệm đa-vùng, đặt khung cho cách hai người vận hành cùng nhau từ tầm nhìn rộng; quyền khí lan vào Phu Thê thành sức xây quan hệ đôi có chiều. Chủ thể tự định nghĩa được luật chơi đôi không bị cuốn theo nếp địa phương, vai bạn đời có cốt qua nhiều bối cảnh — quyền tới qua phẩm dẫn dắt đôi có gốc đa-nguồn.

**Cách lệch hướng**: Quyền khí phóng về bạn đời qua kênh ngoại giới hóa thành áp-chuẩn-vợ-chồng-từ-xa-lên-người-tại-chỗ — phòng vệ kiểu phải-yêu-kiểu-nước-ngoài, neo cái tôi vào tầm nhìn quan hệ đôi nhập khẩu. Bản thể không cho người yêu giữ nếp gốc, vòng lặp kiểm tra-không-yên với khung quan hệ mượn từ xa; tình ấm khô dần dưới sức nắm ngoại lai, đôi cứng dưới khuôn nhập.

**Tự xét**: quyền khí phóng về bạn đời qua tầm nhìn xa — chủ thể đang dựng quan hệ có cấu trúc, hay đang đem chuẩn yêu-đương ngoại lai siết người gần? Cái khung này còn cho hai người thở?$p$),

-- 11.3 Thiên Di phi Khoa → Phu Thê
($p$Thiên Di$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Phu Thê** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phu Thê. Vùng dịch chuyển tỏa sự hiển lộ về vùng bạn đời — chủ thể có quan hệ đôi mang phẩm đến qua kênh đi-xa: bạn đời có gốc xa, đôi được nhìn thấy là cặp có chiều quốc tế, danh ghép đôi tích từ va chạm văn hóa rộng.

**Cách đắc khí**: Có thanh trong vai bạn đời qua đường dài, đôi được nhắc tên ở những vùng văn hóa khác với thiện cảm; khoa khí lan vào Phu Thê thành phẩm quan hệ đôi có chiều đa-văn-hóa. Chủ thể đứng vai người ghép đôi mang ánh nhẹ qua biên giới, vai vợ/chồng có thanh trong môi trường rộng — danh đôi tới qua phẩm hiểu nhau xuyên-vùng, không qua phô.

**Cách lệch hướng**: Khoa khí trưng vùng bạn đời qua kênh ngoại giới hóa thành sống-vì-vai-cặp-đôi-trông-quốc-tế — phòng vệ kiểu phải-có-người-yêu-mang-tầm-nhìn-xa, neo tự ngã vào hình ảnh đôi-có-chiều-văn-hóa. Bản thể đo cốt cách bằng độ trông-có-gu của người yêu trong mắt vòng tròn, đồng nhất tự ngã với vai vợ/chồng nhập-khẩu; tình thật của hai người chìm sau lớp danh đôi xuyên-vùng.

**Tự xét**: khoa khí phóng về bạn đời qua kênh đi-xa — chủ thể đang có tình thật với người, hay đang dùng đôi-có-chiều-quốc-tế làm sân khấu cho cốt cách? Cốt cách bản mệnh có còn nguyên khi không có ánh ngoại giới phủ lên đôi?$p$),

-- 11.4 Thiên Di phi Kỵ → Phu Thê
($p$Thiên Di$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Phu Thê** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phu Thê. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng bạn đời — chủ thể không buông được chủ đề người-yêu-qua-khoảng-cách; mỗi lần dịch chuyển kéo dây ràng với bạn đời căng thêm, quan hệ đôi thành nơi neo nặng qua biên giới.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề tình qua khoảng cách, không lướt qua nỗi-nhớ-day với bạn đời ở xa. Chủ thể bền với người yêu qua biên giới, kiên trì với mối quan hệ dù cách trở; kỵ khí về Phu Thê qua kênh đi-xa thành lòng chung thủy có gốc qua đường dài, vai bạn đời có khối qua khúc trống của khoảng cách.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về bạn đời hóa thành mặc cảm yêu-người-không-thuộc-về-nhau — phòng vệ kiểu chỉ-an-trong-tình-khi-có-khoảng-cách, neo bản thể vào quan hệ đôi qua màn hình. Bản thể đồng nhất tự ngã với vai người-yêu-từ-xa-vĩnh-viễn, vòng lặp gặp-rồi-cách-rồi-day; chấn thương về thuộc-về-nhau nén kín, dịch chuyển hóa cách trốn nỗi-không-có-người-bên-cạnh-mỗi-sáng.

**Tự xét**: kỵ khí đeo về bạn đời qua hành trình xa — chủ thể đang chữa lành chuyện thuộc-về-nhau qua dịch chuyển, hay đang dùng khoảng cách để khỏi đối diện việc sống-chung-thật? Cái ai bên trong vẫn quan sát có còn thấy chỗ ngồi cạnh người yêu?$p$),

-- =====================================================================
-- 12. Thiên Di → Huynh Đệ
-- =====================================================================

-- 12.1 Thiên Di phi Lộc → Huynh Đệ
($p$Thiên Di$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Thiên Di phi Lộc → Huynh Đệ** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Huynh Đệ. Vùng dịch chuyển rót dòng chảy về vùng đồng đẳng gốc — chủ thể nuôi quan hệ với anh chị em/bạn cốt cán qua kênh đi xa, dây ràng vòng cốt nở ra qua dịch chuyển, lộc tới qua chiều ngoại giới chứ không qua sự gần gũi tại chỗ.

**Cách đắc khí**: Có duyên với anh em/bạn cốt qua khoảng cách, vòng cốt cán mở ra qua trải nghiệm đa văn hóa của mỗi người; lộc khí lan vào Huynh Đệ qua kênh đường dài, tình ngang hàng nuôi nhau qua tầm nhìn rộng. Chủ thể đứng vai người giữ vòng cốt qua biên giới, đồng đội cộng tác xuyên-vùng — vốn quan hệ ngang hàng dày dần qua việc cùng đi qua nhiều địa bàn.

**Cách lệch hướng**: Lộc khí đổ về vòng cốt qua kênh ngoại giới hóa thành chỉ-thân-được-với-anh-em-khi-mỗi-người-một-nơi — phòng vệ kiểu tình-ngang-hàng-từ-xa, neo bản thể vào quan hệ vòng cốt qua khoảng cách. Bản thể không gần được anh chị em tại chỗ, vòng lặp tránh-họp-mặt-vùng-quen; lộc ngang hàng chảy mãi không tích vào tình thân thường nhật.

**Tự xét**: lộc khí về tới vòng cốt qua kênh đi-xa — chủ thể đang nuôi tình ngang hàng một cách bền, hay đang dùng dịch chuyển để né việc gần anh em hằng ngày? Cái duyên này còn nguyên khi mỗi người ở cạnh nhau?$p$),

-- 12.2 Thiên Di phi Quyền → Huynh Đệ
($p$Thiên Di$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Thiên Di phi Quyền → Huynh Đệ** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Huynh Đệ. Vùng dịch chuyển đẩy sức nắm về vùng đồng đẳng gốc — chủ thể có lực dựng hợp tác ngang hàng qua biên giới, định hình lại tương quan với anh chị em/bạn cốt từ tầm nhìn xa, đặt khung cộng tác đa-vùng cho vòng cốt cán.

**Cách đắc khí**: Có lực điều phối nhóm cốt cán xuyên biên giới, đặt cấu trúc cho hợp tác ngang hàng đa-địa-bàn; quyền khí lan vào Huynh Đệ thành sức xây vòng cốt có khung. Chủ thể tự định nghĩa được vai trong nhóm anh em/người đồng sáng lập qua tầm nhìn rộng, vai đồng đội có cốt qua nhiều bối cảnh — quyền tới qua phẩm dẫn dắt vòng ngang có gốc đa-nguồn.

**Cách lệch hướng**: Quyền khí phóng về vòng cốt qua kênh ngoại giới hóa thành áp-chuẩn-cộng-tác-xa-lên-anh-em-tại-chỗ — phòng vệ kiểu phải-làm-việc-với-vòng-cốt-kiểu-quốc-tế, neo cái tôi vào tầm nhìn nhập khẩu. Bản thể không cho anh em/đồng đội giữ nếp riêng, vòng lặp kiểm tra-không-yên với khung mượn từ xa; tình ngang hàng cứng dưới sức nắm ngoại lai.

**Tự xét**: quyền khí phóng về vòng cốt qua tầm nhìn xa — chủ thể đang dựng hợp tác có cấu trúc, hay đang đem chuẩn ngoại lai siết cách anh em làm việc? Cái khung này còn cho người ngang hàng thở?$p$),

-- 12.3 Thiên Di phi Khoa → Huynh Đệ
($p$Thiên Di$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Thiên Di phi Khoa → Huynh Đệ** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Huynh Đệ. Vùng dịch chuyển tỏa sự hiển lộ về vùng đồng đẳng gốc — chủ thể có phẩm trong vai anh/chị/em đến qua kênh đi-xa; được vòng cốt nhìn thấy là người mang tầm nhìn rộng, danh ngang hàng tích từ kinh nghiệm xuyên biên giới.

**Cách đắc khí**: Có thanh trong vai người ngang hàng đường-dài, được anh em/người đồng sáng lập nhắc tên với thiện cảm sau những lần đi xa; khoa khí lan vào Huynh Đệ thành tin cậy thầm lặng giữa người ngang qua chiều rộng. Chủ thể đứng vai người mang ánh nhẹ giữa vòng cốt nhờ kinh nghiệm đa-văn-hóa — danh ngang hàng tới qua phẩm dung dị tích từ va chạm xa, không qua phô vai trí thức trong nhà.

**Cách lệch hướng**: Khoa khí trưng vòng cốt qua kênh ngoại giới hóa thành sống-vì-được-anh-em-coi-là-người-mở-mang — phòng vệ kiểu phải-có-vai-người-đã-đi-nhiều-trong-vòng-cốt, neo tự ngã vào ánh nhìn của vòng cốt với vai người-tầm-nhìn-rộng. Bản thể đo cốt cách bằng cách anh em nhìn mình so với họ, đồng nhất tự ngã với vai người-rời-vòng-thành-công; phẩm thật giữa người ngang hàng chìm sau lớp danh xuyên-vùng.

**Tự xét**: khoa khí phóng về vòng cốt qua kênh đi-xa — chủ thể đang có phẩm thật giữa anh em, hay đang dùng vai người-đã-đi-nhiều làm bằng chứng cho cốt cách trước vòng cốt? Cốt cách bản mệnh có còn nguyên khi vòng cốt không nhìn mình như người-đã-rời-quê?$p$),

-- 12.4 Thiên Di phi Kỵ → Huynh Đệ
($p$Thiên Di$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Thiên Di phi Kỵ → Huynh Đệ** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Huynh Đệ. Vùng dịch chuyển nén trọng tâm cảm xúc về vùng đồng đẳng gốc — chủ thể không buông được chủ đề anh chị em/bạn cốt qua khoảng cách; mỗi lần dịch chuyển kéo dây ràng với vòng cốt căng thêm, đồng đẳng gốc thành nơi neo nặng qua biên giới.

**Cách đắc khí**: Bản mệnh ở lại lâu với chủ đề vòng cốt qua khoảng cách, không lướt qua nỗi day với anh em/bạn cốt ở vùng đã rời. Chủ thể bền với người ngang hàng qua đường dài, kiên trì với cách cục vòng cốt dù cách thời gian; kỵ khí về Huynh Đệ qua kênh đi-xa thành lòng trung thành có gốc với vòng cốt cũ, vai đồng đội có khối qua khúc trống.

**Cách lệch hướng**: Kỵ khí đeo từ ngoại giới về vòng cốt hóa thành mặc cảm bỏ-rơi-anh-em-khi-mình-đi — phòng vệ kiểu rời-quê-mà-day-vì-không-đứng-bên-vòng-cốt-ngày-thường, neo bản thể vào tổn thương khoảng cách đồng đẳng gốc. Bản thể đem khuôn vòng cốt cũ áp lên mọi quan hệ ngang hàng sau, vòng lặp so-rồi-day; chấn thương về chỗ-dựa-thuở-nhỏ nén kín, dịch chuyển hóa cách trốn việc đối diện với anh em đang già đi không có mình.

**Tự xét**: kỵ khí đeo về vòng cốt qua hành trình xa — chủ thể đang chữa lành cách cục thuở nhỏ qua dịch chuyển, hay đang dùng đi-xa để khỏi đối diện vòng cốt đang già đi? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài vai người-đã-rời-vòng?$p$)

on conflict (source_palace, target_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
