-- Seed: tuvi_phi_hoa_emit — source = Tài Bạch
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 target palaces.
-- Frame: phản chiếu, không phải bói. Tài Bạch = vùng dòng tài, thu chi, tài sản di động,
--   cách kiếm tiền, niềm tin về tiền, quan hệ với vật chất.
--   Tài Bạch phi Hóa X → target Y = vùng tiền tài đẩy năng lượng kiểu X về vùng đời sống Y.
--     Tiền/giá trị vật chất tô màu vùng đích, hoặc tâm thái về tiền ám lên vùng đó.
--   Tài Bạch tự hóa = vòng tài nội tại, dòng phát ra rồi quay lại chính vùng tiền tài.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Tài Bạch → Mệnh
-- =====================================================================

-- 1.1 Tài Bạch phi Lộc → Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Mệnh** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Mệnh. Vùng tiền tài ngầm dẫn dòng chảy về cốt cách bản thể — niềm tin về tiền và cách dụng tài nuôi ngược lại tự ngã, lộc thấm từ vật chất vào chiều khí của chính chủ thể.

**Cách đắc khí**: Tài tinh tỏa khí lành về Mệnh, chủ thể thấy mình đầy ngay cả khi chưa có nhiều — tiền không định nghĩa cốt cách mà bồi đắp cho cốt cách. Vai diễn xã hội ung dung trong chuyện vật chất, đo cân nhẹ tay; tự ngã có gốc, lộc tới tự nhiên thành phẩm sống có gu mà không phô của cải.

**Cách lệch hướng**: Lộc khí từ tài đổ về bản thể hóa thành tự đồng nhất với dư dả — phòng vệ kiểu tự ngã đo bằng số dư, neo cốt cách vào cảm giác đủ vật chất. Khi dòng tài chững, tự ngã hụt theo; bản thể tan vào vai người có của, đồng nhất tự ngã với khả năng mua được, chấn thương về xứng đáng nén vào lớp tài sản.

**Tự xét**: lộc khí từ vùng tiền tài đang chảy về cốt cách — chủ thể đang để tiền nuôi cốt cách, hay đang dùng tiền để dựng cốt cách? Cái ai bên trong vẫn quan sát có còn nguyên khi dòng tài lặng đi?$p$),

-- 1.2 Tài Bạch phi Quyền → Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Mệnh** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Mệnh. Vùng tiền tài đẩy sức nắm về cốt cách bản thể — chủ thể dùng năng lực tài chính để định hình tự ngã, lấy chủ động trong dụng tài làm khung cho chính mình.

**Cách đắc khí**: Tài tinh đặt khung cho Mệnh, chủ thể có cốt vì có quyền tự quyết với đồng tiền của mình — không lệ thuộc, không khúm núm vì túng. Tự ngã đứng vững nhờ kỷ luật tài chính, vai diễn xã hội có lực; quyền dụng tài thành bản lĩnh, dựng cấu trúc đời sống bằng chính dòng tiền tự chủ.

**Cách lệch hướng**: Quyền khí từ tài siết vào bản thể hóa thành cốt cách cứng quanh đồng tiền — phòng vệ kiểu kiểm soát hết các đầu chi, neo tự ngã vào năng lực kiếm và giữ. Bản thể đo phẩm bằng quyền chi phối tài chính, vòng lặp kiểm tra-không-yên với tiền, không buông tay được vì sợ mất khung mình tự dựng.

**Tự xét**: quyền khí từ vùng tài về tới cốt cách — chủ thể đang dụng tài để tự đứng, hay đang dùng quyền tiền để khỏi phải mềm? Cái khung tài chính này còn cho cốt cách thở, hay đã hóa giáp siết ngầm?$p$),

-- 1.3 Tài Bạch phi Khoa → Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Mệnh** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Mệnh. Vùng tiền tài tỏa sự hiển lộ về cốt cách bản thể — cách dụng tài có gu và thẩm mỹ, lộ ra phẩm chất sạch trong chính chủ thể, danh tới qua kênh tài chính tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Mệnh, chủ thể có ngôn ngữ đẹp về tiền — biết tiêu, biết để, biết cho. Vai người ẩn lặng có gu trong chuyện vật chất, cốt cách lộ phẩm qua cách đo cân tinh tế; danh không cầu mà có ánh, tin cậy thầm lặng vì chủ thể giữ được sạch trong dòng tài.

**Cách lệch hướng**: Khoa khí từ tài tỏa lên bản thể hóa thành sống vì hình ảnh có gu vật chất — phòng vệ kiểu trình diễn cách tiêu tiền, neo tự ngã vào thẩm mỹ tài chính. Bản thể đo phẩm bằng độ đẹp của lựa chọn vật chất, đồng nhất tự ngã với gu mua sắm; danh treo lên dòng tài, sợ lộ chỗ thật.

**Tự xét**: khoa khí từ vùng tài tỏa lên cốt cách — chủ thể đang có phẩm thật trong dụng tài, hay đang giữ ánh nhìn người ngoài về cách mình tiêu? Cốt cách bản mệnh có còn nguyên khi không ai biết mình tiêu thế nào?$p$),

-- 1.4 Tài Bạch phi Kỵ → Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Mệnh** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Mệnh. Vùng tiền tài nén trọng tâm cảm xúc về cốt cách bản thể — chủ thể không buông được câu hỏi gốc về tiền với tự ngã, đề tài vật chất thành nơi nặng nhất trong chính cốt cách.

**Cách đắc khí**: Tài tinh đào sâu vào Mệnh, chủ thể ở lại lâu với câu hỏi "tiền là gì với tôi", không lướt qua, không giả vờ không quan trọng. Tự ngã có khối, có trọng lượng — bản thể trưởng thành qua việc ngồi yên với chủ đề khan hiếm hay dư đủ; bài học buông sâu nằm ngay trong tương quan giữa cốt cách và đồng tiền.

**Cách lệch hướng**: Kỵ khí từ tài đè vào bản thể hóa thành tự đồng nhất với câu chuyện thiếu — phòng vệ kiểu nén bản thân vào "tôi không xứng có", neo cốt cách vào tổn thương sớm về tiền. Bản thể đeo theo nỗi lo vật chất triền miên, đồng nhất tự ngã với số dư tài khoản, chấn thương về đủ-thiếu nén kín thành căn tính.

**Tự xét**: kỵ khí từ vùng tiền tài đeo về cốt cách — chủ thể đang đào sâu mối quan hệ với vật chất, hay đang dùng nỗi lo tiền để khỏi nhìn vào chỗ khác? Cái ai bên trong vẫn quan sát còn thấy mình ngoài câu chuyện về tiền?$p$),

-- =====================================================================
-- 2. Tài Bạch → Phụ Mẫu
-- =====================================================================

-- 2.1 Tài Bạch phi Lộc → Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Phụ Mẫu** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phụ Mẫu. Vùng tiền tài tỏa dòng chảy về vùng quyền uy — chủ thể ngầm dẫn lộc khí qua kênh tài chính tới cha mẹ, người dạy, tổ chức; tài lan vào quan hệ trục trên thành chiều cấp dưỡng và biết ơn.

**Cách đắc khí**: Tài tinh thấm về Phụ Mẫu, chủ thể chu cấp cha mẹ một cách tự nhiên không gồng, đầu tư cho người dạy không tính ngắn. Vai người con có sức gánh phần vật chất cho gia đình, vốn quan hệ bồi đắp dài với người dạy; lộc khí lan qua chi phí học hành, biếu tặng, hỗ trợ — tài thành ngôn ngữ của lòng tôn kính có phẩm.

**Cách lệch hướng**: Lộc khí từ tài đổ lên trên hóa thành chiều một phía — phòng vệ kiểu mua sự ấm áp của cha mẹ, neo bản thể vào việc chu cấp để được công nhận. Chủ thể chảy tiền mãi không tích cho mình, cho người trên cảm giác đáng tin cậy mà quên giữ phần dưỡng lại; vai con ngoan hóa khuôn, dòng tài thay lời nhận diện chưa nói được.

**Tự xét**: lộc khí tài chính chảy về phía người trên — chủ thể đang chia phước thật, hay đang dùng tiền để mua chỗ trong lòng họ? Phần được chấp nhận này còn nguyên cốt cách, hay đã đổi cốt cách lấy bình an với cha mẹ?$p$),

-- 2.2 Tài Bạch phi Quyền → Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Phụ Mẫu** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phụ Mẫu. Vùng tiền tài đẩy sức nắm về vùng quyền uy — chủ thể dùng năng lực tài chính để định hình lại tương quan với cha mẹ và tổ chức, tài thành đòn bẩy đối thoại với người trên.

**Cách đắc khí**: Tài tinh đặt khung cho Phụ Mẫu, chủ thể có lực đứng ngang với cha mẹ qua khả năng tự lo cho mình và gánh phần chung; ranh giới tài chính rõ ràng với người trên, không khúm núm vì cần, không phá vỡ vì nợ. Quyền dụng tài thành chỗ dựa cho đối thoại trưởng thành, vai trụ cột đặt được khung dưỡng lại cha mẹ có cấu trúc.

**Cách lệch hướng**: Quyền khí từ tài siết lên trên hóa thành chi phối ngầm bằng tiền — phòng vệ kiểu nắm túi để có tiếng nói, neo cái tôi vào việc cấp dưỡng có điều kiện. Vòng lặp kiểm tra-không-yên về xem cha mẹ tiêu gì, đồng nhất việc chăm với việc kiểm; quan hệ trục trên hóa hợp đồng tài chính căng, sức nắm thay vì lực dựng thành lực ép.

**Tự xét**: quyền khí từ tài phóng về người trên — chủ thể đang dựng tương quan trưởng thành qua tự chủ tài chính, hay đang dùng tiền làm dây nắm họ? Cái khung tài này còn cho ai cũng có chỗ thở, hay đã hóa lực kiểm soát?$p$),

-- 2.3 Tài Bạch phi Khoa → Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Phụ Mẫu** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phụ Mẫu. Vùng tiền tài tỏa sự hiển lộ về vùng quyền uy — chủ thể ngầm muốn cha mẹ và tổ chức thấy mình có phẩm trong chuyện tiền, danh tài lan tới tai người trên qua kênh tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Phụ Mẫu, chủ thể được cha mẹ tin tưởng giao việc tài chính của nhà, người dạy mời cùng dự án có tiền; lựa chọn vật chất sạch khiến người trên gật đầu. Vai con có gu trong dòng họ, danh tới qua việc dụng tài đúng phẩm — tin cậy thầm lặng từ phía cấp trên, khoa khí lan vào tương quan trục trên bằng chính cách chủ thể quản tiền.

**Cách lệch hướng**: Khoa khí từ tài treo lên Phụ Mẫu hóa thành sống vì ánh nhìn người trên về tiền — phòng vệ kiểu báo công vật chất với cha mẹ, neo tự ngã vào lời khen "đứa con biết lo". Bản thể đo phẩm bằng việc cha mẹ kể với người ngoài thế nào, đồng nhất tự ngã với hình ảnh thành đạt trong mắt người dạy; tài chính hóa đạo cụ giữ thể diện gia đình.

**Tự xét**: khoa khí từ tài phóng về người trên — chủ thể đang có phẩm tài chính thật, hay đang dụng tiền để được người trên công nhận? Cốt cách bản mệnh có còn nguyên khi cha mẹ không ai biết mình kiếm được bao nhiêu?$p$),

-- 2.4 Tài Bạch phi Kỵ → Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Phụ Mẫu** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phụ Mẫu. Vùng tiền tài nén trọng tâm cảm xúc về vùng quyền uy — chuyện tiền với cha mẹ và tổ chức thành nơi nặng nhất, dây neo vật chất giữa chủ thể và người trên không buông được.

**Cách đắc khí**: Tài tinh đào sâu vào Phụ Mẫu, chủ thể ở lại lâu với chủ đề trách nhiệm tài chính cho gia đình, không trốn cũng không cắt. Có khả năng làm việc sâu với khuôn mẫu thiếu-đủ truyền từ cha mẹ, bền với cấp trên qua khúc tài chính khó; kỵ khí về vùng trên thành lực đào dòng nghiệp truyền về tiền — bài học buông sâu nằm trong tương quan tài với người sinh ra mình.

**Cách lệch hướng**: Kỵ khí từ tài dồn lên trên hóa thành dây neo nặng — phòng vệ kiểu con cái nợ tiền cha mẹ vĩnh viễn, neo bản thể vào tổn thương sớm về vật chất trong nhà. Bản thể đi đâu cũng mang khuôn cũ áp lên cấp trên, lặp lại vòng cấp dưỡng-oán giận, chấn thương về tiền và quyền uy nén kín thành phản ứng tự động.

**Tự xét**: kỵ khí từ tài đeo về người trên — chủ thể đang chữa lành dòng nghiệp truyền về tiền, hay đang trao đời tài chính của mình cho khuôn cha mẹ vẽ? Cái ai bên trong vẫn quan sát có còn thấy được mình ngoài vai con-nợ?$p$),

-- =====================================================================
-- 3. Tài Bạch → Phúc Đức
-- =====================================================================

-- 3.1 Tài Bạch phi Lộc → Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Phúc Đức** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phúc Đức. Vùng tiền tài tỏa dòng chảy về vùng phước nền — chủ thể ngầm dẫn tài về tâm linh, gia tộc, hoạt động bồi đắp phước; tài đổi sang phước, dòng vật chất thấm vào chiều sâu nội an.

**Cách đắc khí**: Tài tinh chảy vào Phúc Đức, chủ thể có duyên với cúng dường, làm thiện không phô, đầu tư cho cội nguồn; tiền không tích thành tham mà lan thành phước. Vai người ẩn lặng có gu trong việc cho đi, vốn tinh thần bồi đắp dài qua từng đợt rót tài về vùng phước; lộc khí thành ngôn ngữ của lòng biết ơn, tài thấm vào nội an không cần ai biết.

**Cách lệch hướng**: Lộc khí từ tài đổ về phước hóa thành tiêu tài để mua bình an — phòng vệ kiểu đóng góp như đổi chác với vô hình, neo bản thể vào cảm giác "đã làm phước rồi nên xứng có". Chủ thể chảy tiền vào tâm linh để né phần đời thực, vòng lặp cho đi-thấy nhẹ-quên giữ; phước báu hóa hàng đổi, tài bay đi theo cảm giác thanh thản tạm.

**Tự xét**: lộc khí tài chính chảy về phước nền — chủ thể đang đổi tài thành phước thật, hay đang dùng tiền cúng dường để né câu hỏi gốc về đủ? Đủ-bên-trong này còn vào chiều sâu, hay đã được mua bằng đồng tiền đổi an?$p$),

-- 3.2 Tài Bạch phi Quyền → Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Phúc Đức** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phúc Đức. Vùng tiền tài đẩy sức nắm về vùng phước nền — chủ thể có chủ động trong việc dùng tiền cho tâm linh và gia tộc, dựng được cấu trúc cấp dưỡng cội nguồn bằng dòng tài.

**Cách đắc khí**: Tài tinh đặt khung cho Phúc Đức, chủ thể có kỷ luật phân bổ phần tài cho thực hành tâm linh, cho gia tộc, cho thiện nguyện — không thả trôi cũng không phô diễn. Vai người dựng nguồn phước có chiến lược, đầu tư bản năng vào kênh dài; quyền dụng tài thành lực bồi nền đời sống tinh thần, định hình được "đủ" theo cách của mình.

**Cách lệch hướng**: Quyền khí từ tài siết vùng phước hóa thành kiểm soát luôn cả tâm linh — phòng vệ kiểu lấy ngân sách tu tập làm thước, neo cái tôi vào việc đo phước theo số tiền chi. Chủ thể đo độ thiêng bằng độ chi tiết kế hoạch quyên góp, vòng lặp kiểm tra-không-yên trong chính vùng đáng lẽ là chỗ buông; phước nền bị sức nắm bóp lại thành nghĩa vụ tài chính.

**Tự xét**: quyền khí từ tài phóng về phước nền — chủ thể đang dựng đạo của mình bằng dòng tài, hay đang dùng kiểm soát tiền làm thêm một sàn để khỏi buông? Cái khung tài này còn cho phước thở, hay đã hóa cái lồng tinh tế?$p$),

-- 3.3 Tài Bạch phi Khoa → Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Phúc Đức** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phúc Đức. Vùng tiền tài tỏa sự hiển lộ về vùng phước nền — cách chủ thể dụng tài cho tâm linh và gia tộc có gu, có thẩm mỹ; danh thiện nguyện lan nhẹ qua kênh tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Phúc Đức, chủ thể có ngôn ngữ đẹp khi nói về cho đi, có gu khi chọn nơi cúng dường; tài thấm vào phước báu thành phẩm có ánh, lan vào gia tộc thành duyên mềm. Vai người tu dưỡng có thẩm mỹ vật chất, danh tới qua việc bồi phước đúng phẩm — tin cậy thầm lặng trong vùng tâm linh vì cách chủ thể dùng tiền sạch.

**Cách lệch hướng**: Khoa khí từ tài treo lên phước hóa thành thiện nguyện trình diễn — phòng vệ kiểu đăng đàn việc thiện, neo tự ngã vào hình ảnh người tâm linh có của. Bản thể đo độ sâu phước báu bằng mắt người ngoài thấy bao nhiêu, đồng nhất tự ngã với câu nói đẹp về sự cho; phước thật chìm sau lớp ngôn ngữ tinh tế và con số được công bố.

**Tự xét**: khoa khí từ tài phóng về phước nền — chủ thể đang đổi tài thành phước thật, hay đang trang trí lòng từ cho người khác thấy? Cốt cách bản mệnh có còn nguyên khi không ai biết mình đã cho đi bao nhiêu?$p$),

-- 3.4 Tài Bạch phi Kỵ → Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Phúc Đức** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phúc Đức. Vùng tiền tài nén trọng tâm cảm xúc về vùng phước nền — chủ thể không buông được câu hỏi gốc giữa tiền và đủ, đề tài vật chất ám lên chính chỗ đáng lẽ là chỗ an.

**Cách đắc khí**: Tài tinh đào sâu vào Phúc Đức, chủ thể ở lại lâu với câu hỏi "tiền với phước có cùng dòng không"; không lướt qua câu hỏi gốc về đủ. Có khả năng làm việc sâu với khuôn mẫu khan hiếm-dư đủ ở chiều tâm linh, bền với một con đường tu dưỡng không nhảy hệ vì tài; kỵ khí về vùng phước thành lực đào — bài học buông sâu nằm trong tương quan giữa vật chất và an lạc nội tâm.

**Cách lệch hướng**: Kỵ khí từ tài đeo phước nền hóa thành lo nội tâm về tiền không nguôi — phòng vệ kiểu hoài nghi mọi cảm giác đủ vì sợ thiếu, neo bản thể vào nỗi bất an vật chất kéo vào tâm linh. Chủ thể đào mãi cùng một lỗ trống giữa cho và giữ, đồng nhất tự ngã với câu chuyện không-bao-giờ-an-được; an lạc bị dòng tài kéo trầm.

**Tự xét**: kỵ khí từ tài đeo về phước nền — chủ thể đang đi vào chiều sâu của câu hỏi đủ, hay đang lấy nỗi lo tiền làm cớ để khỏi tin mình đủ? Cái ai bên trong còn thấy đáy của câu hỏi này ngoài câu chuyện về tiền?$p$),

-- =====================================================================
-- 4. Tài Bạch → Điền Trạch
-- =====================================================================

-- 4.1 Tài Bạch phi Lộc → Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Điền Trạch** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Điền Trạch. Vùng tiền tài tỏa dòng chảy về vùng kho và lãnh địa — chủ thể ngầm chuyển tài động thành tài tĩnh, lộc thấm từ dòng vào kho, từ tiền vào không gian sống và đất đai.

**Cách đắc khí**: Tài tinh chảy về Điền Trạch, chủ thể có duyên gom dòng thành kho — tích lũy tự nhiên, mua được nơi chốn không gồng, đầu tư bất động sản thuận tay. Vai người dựng tổ ấm có gu, vốn tài bồi đắp dài thành lãnh địa thật; lộc khí thấm vào không gian sống, nhà cửa nuôi ngược lại dòng tài, dòng-kho tương khí thành chiều bền.

**Cách lệch hướng**: Lộc khí từ tài đổ về kho hóa thành chảy mãi không tích đủ — phòng vệ kiểu mua liên tục để cảm thấy có nền, neo bản thể vào việc gom vật chất. Chủ thể chuyển tiền thành đồ, thành đất, thành tài sản cố định mà không thấy đủ; vòng lặp gom-không-yên, lãnh địa phình to mà bên trong không an, kho hóa cái cớ để không nhìn vào câu hỏi đủ thật.

**Tự xét**: lộc khí từ vùng tài chảy về kho — chủ thể đang xây tổ ấm thật, hay đang lấp lỗ trống bên trong bằng vật chất tích lũy? Lãnh địa này còn là chỗ nuôi dưỡng, hay đã hóa kho không bao giờ đủ?$p$),

-- 4.2 Tài Bạch phi Quyền → Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Điền Trạch** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Điền Trạch. Vùng tiền tài đẩy sức nắm về vùng kho và lãnh địa — chủ thể chủ động trong việc dùng dòng tài để dựng cấu trúc tài sản, định hình lãnh địa bằng kỷ luật vật chất.

**Cách đắc khí**: Tài tinh đặt khung cho Điền Trạch, chủ thể có chiến lược tích lũy có lớp — phân bổ giữa thanh khoản và cố định, nắm được sơ đồ tài sản của mình. Vai người dựng kho có cấu trúc, đầu tư bản năng vào kênh dài; quyền dụng tài thành lực dựng nền, nhà cửa và đất đai thành chỗ đứng có khung mình tự đặt.

**Cách lệch hướng**: Quyền khí từ tài siết vào kho hóa thành kiểm soát ngặt từng tài sản — phòng vệ kiểu nắm chặt mọi giấy tờ, neo cái tôi vào danh mục sở hữu. Chủ thể không buông tay được với lãnh địa, vòng lặp kiểm tra-không-yên về định giá tài sản, đo cốt cách bằng diện tích đất đứng tên; sức nắm trên kho hóa căng, không tin ai khác được giao chìa khóa.

**Tự xét**: quyền khí từ tài phóng về kho — chủ thể đang dựng nền vật chất bền, hay đang dùng kiểm soát tài sản để khỏi cảm giác trôi? Cái khung này còn cho lãnh địa thở, hay đã thành chuồng ngầm?$p$),

-- 4.3 Tài Bạch phi Khoa → Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Điền Trạch** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Điền Trạch. Vùng tiền tài tỏa sự hiển lộ về vùng kho và lãnh địa — cách dụng tài để dựng nơi chốn có gu, không gian sống và tài sản lộ phẩm tinh tế qua từng lựa chọn.

**Cách đắc khí**: Tài tinh hiển khí về Điền Trạch, chủ thể có gu trong việc chọn nơi ở, trang trí có ngôn ngữ, đầu tư có thẩm mỹ; tài thấm vào kho thành phẩm có ánh. Vai người ẩn lặng có gu trong sở hữu, danh tới qua không gian mình kiến tạo — tin cậy thầm lặng vì lãnh địa nói thay lời, dòng-kho tương khí thành chiều đẹp có cốt.

**Cách lệch hướng**: Khoa khí từ tài treo lên kho hóa thành sở hữu để khoe — phòng vệ kiểu đăng nhà đăng xe, neo tự ngã vào hình ảnh có lãnh địa đẹp. Bản thể đo phẩm bằng độ ưng mắt của không gian trong mắt người ngoài, đồng nhất tự ngã với gu trang trí; lãnh địa hóa sàn diễn, kho tài sản thành đạo cụ giữ thể diện.

**Tự xét**: khoa khí từ tài phóng về kho — chủ thể đang dựng nơi chốn có phẩm thật, hay đang giữ ánh nhìn người ngoài về lãnh địa? Cốt cách bản mệnh có còn nguyên khi không ai vào nhà mình thấy?$p$),

-- 4.4 Tài Bạch phi Kỵ → Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Điền Trạch** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Điền Trạch. Vùng tiền tài nén trọng tâm cảm xúc về vùng kho và lãnh địa — chủ thể không buông được câu hỏi gốc về có-một-nơi-thuộc-về, đề tài tài sản cố định ám nặng lên chiều an cư.

**Cách đắc khí**: Tài tinh đào sâu vào Điền Trạch, chủ thể ở lại lâu với chủ đề an cư và sở hữu, không lướt qua bằng cách thuê tạm bợ tinh thần. Có khả năng làm việc sâu với khuôn mẫu mất gốc-có gốc, kiên trì dựng kho qua khúc khó; kỵ khí về vùng kho thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và nơi mình thuộc về.

**Cách lệch hướng**: Kỵ khí từ tài đè vào kho hóa thành ám ảnh sở hữu nơi chốn — phòng vệ kiểu phải-có-nhà-mới-yên, neo bản thể vào tổn thương sớm về mất chỗ ở. Chủ thể bám chặt từng tài sản cố định, đồng nhất tự ngã với địa chỉ; mất kho thì cốt cách hụt theo, vòng lặp lo mất nhà đeo nặng dù tài chính đang đủ.

**Tự xét**: kỵ khí từ tài đeo về kho — chủ thể đang chữa lành dòng nghiệp về nơi chốn, hay đang dùng tài sản làm phao để khỏi đối diện cảm giác không thuộc về? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài bốn bức tường?$p$),

-- =====================================================================
-- 5. Tài Bạch → Quan Lộc
-- =====================================================================

-- 5.1 Tài Bạch phi Lộc → Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Quan Lộc** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Quan Lộc. Vùng tiền tài tỏa dòng chảy về vùng vai trò công cộng — chủ thể ngầm dẫn tài làm đòn bẩy nghề, lộc thấm từ dòng tiền vào sự nghiệp, vốn động làm nhiên liệu cho sàn diễn xã hội.

**Cách đắc khí**: Tài tinh chảy về Quan Lộc, chủ thể đầu tư cho sự nghiệp tự nhiên — học phí, công cụ, dự án — không gồng vì tiếc tiền. Vai người dựng nghề có gốc tài, vốn quan hệ và vốn tài cùng bồi đắp dài; lộc khí thành nhiên liệu cho hành động công cộng, tiền và việc tương khí, nghề nuôi tài và tài nuôi nghề thành vòng tròn thuận.

**Cách lệch hướng**: Lộc khí từ tài đổ về nghề hóa thành chảy tiền vào việc không tích — phòng vệ kiểu đầu tư liên tục để thấy mình đang tiến, neo bản thể vào cảm giác bận rộn xây dựng. Chủ thể chi cho khóa học, công cụ, văn phòng mãi mà chưa thấy việc thật ra hình; vòng lặp đầu tư-không-thâu, vốn động hóa lan man, tài nuôi vai diễn thay vì nuôi cốt nghề.

**Tự xét**: lộc khí tài chính chảy về vai công cộng — chủ thể đang dùng tài làm đòn bẩy nghề thật, hay đang tiêu tiền để cảm thấy mình đang làm? Phần đầu tư này có đang vào cốt nghề, hay đang bay theo cảm giác đang-tiến?$p$),

-- 5.2 Tài Bạch phi Quyền → Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Quan Lộc** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Quan Lộc. Vùng tiền tài đẩy sức nắm về vùng vai trò công cộng — chủ thể dùng năng lực tài chính để định hình sự nghiệp, tài thành đòn bẩy quyền lực trong sàn diễn nghề.

**Cách đắc khí**: Tài tinh đặt khung cho Quan Lộc, chủ thể chủ động trong dụng tài để dựng nghề — khởi nghiệp có vốn, đầu tư có chiến lược, đặt giá đúng phẩm. Vai người dựng cấu trúc kinh doanh có lực, đo cân giữa rủi ro và xây dựng; quyền dụng tài thành lực điều phối sự nghiệp, tự định đoạt giá trị mình mang ra mà không phụ thuộc người khác phong.

**Cách lệch hướng**: Quyền khí từ tài siết vào nghề hóa thành cứng trong dụng tiền cho sự nghiệp — phòng vệ kiểu kiểm soát từng đồng cho từng việc, neo cái tôi vào chỉ số hiệu suất cá nhân. Chủ thể không buông tay được với ngân sách dự án, vòng lặp đo tính-không-yên, đồng nhất tự ngã với năng lực biến tiền thành kết quả; sức nắm trên đồng vốn hóa căng, mất phần tài thì hụt cả vai diễn.

**Tự xét**: quyền khí từ tài phóng về vai công cộng — chủ thể đang dụng vốn để dựng nghề có cốt, hay đang dùng kiểm soát tiền để khỏi mềm trong việc? Cái khung tài-nghề này còn cho thở, hay đã hóa khung siết?$p$),

-- 5.3 Tài Bạch phi Khoa → Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Quan Lộc** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Quan Lộc. Vùng tiền tài tỏa sự hiển lộ về vùng vai trò công cộng — cách dụng tài trong nghề có gu, có thẩm mỹ; danh nghề lan tới qua kênh tài chính tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Quan Lộc, chủ thể được công nhận vì cách dụng tiền đẹp trong nghề — đặt giá có gu, đầu tư có lý, không bòn cũng không phô. Vai người làm nghề có thanh, danh tới qua phẩm tài chính trong việc; tin cậy thầm lặng từ phía thị trường vì cách chủ thể đo cân tiền-việc, khoa khí lan vào sự nghiệp thành phẩm có ánh sạch.

**Cách lệch hướng**: Khoa khí từ tài treo lên nghề hóa thành dụng tiền để gây thanh thế — phòng vệ kiểu chi sang để được nhìn là chuyên nghiệp, neo tự ngã vào hình ảnh người làm nghề có của. Bản thể đo phẩm bằng độ đẹp của lựa chọn vật chất trong việc, đồng nhất tự ngã với gu nghề có tiền; danh nghề treo lên dòng chi tiêu, sợ bộ mặt vỡ khi tài lặng.

**Tự xét**: khoa khí từ tài phóng về vai công cộng — chủ thể đang có phẩm tài-nghề thật, hay đang dụng tiền để giữ hình ảnh nghề trong mắt người? Cốt cách bản mệnh có còn nguyên khi không ai biết mình thu chi thế nào trong việc?$p$),

-- 5.4 Tài Bạch phi Kỵ → Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Quan Lộc** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Quan Lộc. Vùng tiền tài nén trọng tâm cảm xúc về vùng vai trò công cộng — chuyện tiền và nghề bám chặt vào nhau, đề tài thu nhập ám lên chính sàn diễn nghề nghiệp.

**Cách đắc khí**: Tài tinh đào sâu vào Quan Lộc, chủ thể ở lại lâu với câu hỏi "việc của tôi xứng đáng với tiền nào", không lướt qua. Có khả năng làm việc sâu với khuôn mẫu giá trị-thu nhập, kiên trì với một đường nghề qua khúc tài khó; kỵ khí về vùng nghề thành lực đào — bài học buông sâu nằm trong tương quan giữa hành động công cộng và đồng tiền nó mang về.

**Cách lệch hướng**: Kỵ khí từ tài đè vào nghề hóa thành ám ảnh thu nhập — phòng vệ kiểu chỉ-làm-việc-có-tiền-ngay, neo bản thể vào tổn thương về việc không được trả xứng. Chủ thể đo vai diễn xã hội bằng số trên phiếu lương, đồng nhất tự ngã với mức kiếm; vòng lặp lo việc không ra tiền, sợ chọn sai nghề mất cơ hội tài, sự nghiệp thành chiến trường tài chính nội tâm không nguôi.

**Tự xét**: kỵ khí từ tài đeo về vai công cộng — chủ thể đang chữa lành dòng giá trị-thu nhập, hay đang dùng nỗi lo tiền để khỏi nhìn vào câu hỏi mình thật sự muốn làm gì? Cái ai bên trong còn thấy được mình ngoài việc đếm tiền?$p$),

-- =====================================================================
-- 6. Tài Bạch → Nô Bộc
-- =====================================================================

-- 6.1 Tài Bạch phi Lộc → Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Nô Bộc** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Nô Bộc. Vùng tiền tài tỏa dòng chảy về vùng mạng lưới vận hành — chủ thể ngầm dẫn tài qua bạn bè, đồng nghiệp, đối tác; tiền lan vào quan hệ dụng-lợi thành chất gắn kết.

**Cách đắc khí**: Tài tinh chảy về Nô Bộc, chủ thể mời người được, đầu tư cho mối quan hệ công việc không tính ngắn — bao bữa, hỗ trợ kẹt, góp vốn đúng người. Vai người được mời lại, tin cậy thầm lặng trong nhóm vận hành; lộc khí lan vào mạng lưới thành vốn quan hệ bồi đắp dài, tài-người tương khí, dòng tiền nuôi dòng cộng tác và ngược lại.

**Cách lệch hướng**: Lộc khí từ tài đổ về mạng hóa thành chảy tiền vào người không tích — phòng vệ kiểu mua sự được lòng, neo bản thể vào vai người hào phóng. Chủ thể bao mãi không ai trả lại tương xứng, cho đối tác thấy đáng tin mà quên đo phần được; vòng lặp cho-không-thâu trong quan hệ dụng, tài bay theo lời cảm ơn nhanh quên.

**Tự xét**: lộc khí tài chính chảy về mạng lưới — chủ thể đang nuôi vốn quan hệ thật, hay đang đổi tiền lấy cảm giác được vây quanh? Phần cho ra này còn nguyên cốt cách, hay đã hóa cách mua chỗ trong nhóm?$p$),

-- 6.2 Tài Bạch phi Quyền → Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Nô Bộc** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Nô Bộc. Vùng tiền tài đẩy sức nắm về vùng mạng lưới vận hành — chủ thể dùng năng lực tài chính để định hình quan hệ với đối tác, cộng sự, người dưới; tài thành đòn bẩy điều phối nhóm.

**Cách đắc khí**: Tài tinh đặt khung cho Nô Bộc, chủ thể có khả năng đứng đầu trong vai góp vốn — định được phần ai làm gì, phân chia lợi ích có cấu trúc, không lẫn tình với dụng. Vai người dẫn nhóm bằng nguồn lực rõ ràng, đo cân giữa cho và đòi; quyền dụng tài thành lực dựng đối tác, ranh giới tài chính trong mạng lưới rõ phẩm.

**Cách lệch hướng**: Quyền khí từ tài siết vào mạng hóa thành chi phối người bằng tiền — phòng vệ kiểu nắm túi của nhóm để có tiếng nói, neo cái tôi vào việc-không-có-tôi-thì-không-có-tiền. Chủ thể không buông tay được với hợp đồng, vòng lặp kiểm tra-không-yên về cộng sự dùng tiền thế nào, đồng nhất việc nắm tài với việc nắm người; quan hệ vận hành hóa hợp đồng căng, sức nắm thay tin cậy.

**Tự xét**: quyền khí từ tài phóng về mạng lưới — chủ thể đang dựng đối tác trưởng thành, hay đang dùng tiền làm dây dắt người? Cái khung tài-người này còn cho ai cũng thở, hay đã hóa lực kéo ngầm?$p$),

-- 6.3 Tài Bạch phi Khoa → Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Nô Bộc** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Nô Bộc. Vùng tiền tài tỏa sự hiển lộ về vùng mạng lưới vận hành — cách dụng tài trong quan hệ dụng-lợi có gu, danh tài chính lan qua bạn bè và đối tác bằng kênh tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Nô Bộc, chủ thể có thẩm mỹ trong cách chia lợi, mời gọi cộng sự, chiêu đãi đối tác; danh tài lan trong mạng lưới thành phẩm. Vai người ẩn lặng có gu, được giới thiệu giữa nhóm như "biết dụng tài", vốn quan hệ bồi đắp dài qua các đợt đầu tư có ngôn ngữ; tin cậy thầm lặng vì cách chủ thể đo cân tiền với người sạch.

**Cách lệch hướng**: Khoa khí từ tài treo lên mạng hóa thành dùng tiền để gây tiếng trong nhóm — phòng vệ kiểu trả hoá đơn để được nhớ, neo tự ngã vào vai người-có-tiếng-trong-vòng-bạn. Bản thể đo phẩm bằng việc đối tác kể lại mình thế nào, đồng nhất tự ngã với hình ảnh hào phóng có gu; danh hóa đạo cụ giữ chỗ, dòng tài thành sàn diễn xã giao.

**Tự xét**: khoa khí từ tài phóng về mạng lưới — chủ thể đang có phẩm thật trong dụng tài với người, hay đang dùng tiền để giữ vị trí trong nhóm? Cốt cách bản mệnh có còn nguyên khi không ai biết mình từng chi gì cho ai?$p$),

-- 6.4 Tài Bạch phi Kỵ → Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Nô Bộc** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Nô Bộc. Vùng tiền tài nén trọng tâm cảm xúc về vùng mạng lưới vận hành — chuyện tiền với cộng sự, đối tác, bạn bè bám chặt thành nơi nặng nhất, đề tài tài chính ám lên chiều dụng-lợi.

**Cách đắc khí**: Tài tinh đào sâu vào Nô Bộc, chủ thể ở lại lâu với chủ đề tiền trong quan hệ — không né, không lướt qua, không giả vờ không đo. Có khả năng làm việc sâu với khuôn mẫu cho-nhận trong mạng lưới, kiên trì với cộng sự qua khúc tài khó; kỵ khí về vùng dụng thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và những người mình đi cùng giai đoạn.

**Cách lệch hướng**: Kỵ khí từ tài đè vào mạng hóa thành lo bị chiếm thành quả — phòng vệ kiểu nghi mọi đối tác sẽ ăn phần, neo bản thể vào tổn thương cũ về bị bùng nợ hay chia không công bằng. Chủ thể đeo theo nỗi cay đắng tài chính với người đã đi qua, đồng nhất tự ngã với vai người-bị-chia-không-đủ; quan hệ vận hành hóa chiến trường nội tâm âm ỉ.

**Tự xét**: kỵ khí từ tài đeo về mạng lưới — chủ thể đang chữa lành dòng cho-nhận trong dụng-lợi, hay đang ôm nỗi đau tài chính với người đã đi để khỏi mở mạng mới? Cái ai bên trong còn thấy được mình ngoài câu chuyện ai-đã-lấy-của-mình?$p$),

-- =====================================================================
-- 7. Tài Bạch → Thiên Di
-- =====================================================================

-- 7.1 Tài Bạch phi Lộc → Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Thiên Di** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Thiên Di. Vùng tiền tài tỏa dòng chảy về vùng dịch chuyển — chủ thể ngầm dẫn tài ra ngoài vùng quen, lộc thấm vào di chuyển, du lịch, làm ăn xa; tiền lan ra theo bước chân thành phẩm gặp người gặp việc.

**Cách đắc khí**: Tài tinh chảy về Thiên Di, chủ thể đi xa thì mở vốn — di chuyển không gồng tài, công tác sinh duyên kinh tế, nước ngoài và xa quê thành dòng nuôi. Vai người đến đâu cũng nhẹ tay tiền, vốn quan hệ bồi đắp dài qua các chuyến đi; lộc khí thành nhiên liệu cho mở rộng, tài-bước chân tương khí, ra ngoài vùng quen càng thấy dòng chảy thuận.

**Cách lệch hướng**: Lộc khí từ tài đổ về dịch chuyển hóa thành chi tiêu để cảm thấy mình đang đi — phòng vệ kiểu trốn vào những chuyến đi tốn kém, neo bản thể vào vai người luôn chuyển động. Chủ thể chảy tiền vào vé máy bay, khách sạn, trải nghiệm xa nhà; vòng lặp đi-không-tích, tài bay theo cảm giác mới và lạ, ra ngoài để khỏi đối diện chỗ cần đứng yên.

**Tự xét**: lộc khí tài chính chảy về vùng dịch chuyển — chủ thể đang mở vận thật qua bước chân, hay đang dùng tài để chạy khỏi chỗ đứng? Phần đi ra này còn vào chiều sâu khám phá, hay đã hóa cuộc trốn có gu?$p$),

-- 7.2 Tài Bạch phi Quyền → Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Thiên Di** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Thiên Di. Vùng tiền tài đẩy sức nắm về vùng dịch chuyển — chủ thể dùng năng lực tài chính để chủ động ngoài vùng quen, tài thành đòn bẩy đi xa và mở rộng có cấu trúc.

**Cách đắc khí**: Tài tinh đặt khung cho Thiên Di, chủ thể có chiến lược dụng tiền cho dịch chuyển — định cư có kế, đầu tư xuyên biên có lý, khởi sự ở môi trường lạ có nền vốn. Vai người đứng vững ở vùng không thuộc về, đo cân giữa rủi ro và mở rộng; quyền dụng tài thành lực dựng vận ngoài, ra ngoài vùng quen mà có khung tự đặt, không thả trôi cũng không co lại.

**Cách lệch hướng**: Quyền khí từ tài siết vào dịch chuyển hóa thành cứng trong cách dụng tiền khi đi xa — phòng vệ kiểu lập kế hoạch đến từng đồng cho mỗi chuyến, neo cái tôi vào việc kiểm soát mọi biến số ngoại cảnh. Chủ thể không thả lỏng được khi rời vùng quen, vòng lặp đo-tính-không-yên ở môi trường lạ; sức nắm trên dòng tài hóa căng, dịch chuyển đáng lẽ là mở lại thành sàn kiểm soát mở rộng.

**Tự xét**: quyền khí từ tài phóng về vùng dịch chuyển — chủ thể đang dụng vốn để mở vận có khung, hay đang dùng kiểm soát tài để khỏi mềm khi ra khỏi vùng quen? Cái khung tài-bước chân này còn cho thở, hay đã hóa rào ngầm?$p$),

-- 7.3 Tài Bạch phi Khoa → Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Thiên Di** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Thiên Di. Vùng tiền tài tỏa sự hiển lộ về vùng dịch chuyển — cách dụng tài khi đi xa có gu, danh tài chính lan ra ngoài vùng quen qua kênh tinh tế và thẩm mỹ.

**Cách đắc khí**: Tài tinh hiển khí về Thiên Di, chủ thể có ngôn ngữ đẹp khi tiêu xa nhà — chọn nơi ở có gu khi đi công tác, chi cho trải nghiệm có ý nghĩa, không phô không nhếch nhác. Vai người được người ngoài nhớ vì cách dụng tài tinh tế, tin cậy thầm lặng từ phía môi trường lạ; khoa khí lan vào dịch chuyển thành phẩm có ánh, dòng tài và bước chân cùng kể một câu chuyện sạch.

**Cách lệch hướng**: Khoa khí từ tài treo lên dịch chuyển hóa thành đi xa để được nhìn đã đi — phòng vệ kiểu đăng tài hành trình, neo tự ngã vào hình ảnh người sang khi rời nhà. Bản thể đo phẩm bằng việc người ngoài thấy mình tiêu thế nào ở nơi xa, đồng nhất tự ngã với gu du lịch và làm ăn xuyên biên; danh treo lên những chuyến đi đắt tiền, sợ chỗ thật bị lộ khi không có khán giả.

**Tự xét**: khoa khí từ tài phóng về vùng dịch chuyển — chủ thể đang có phẩm thật khi ra ngoài, hay đang dụng tài để giữ hình ảnh người đi sang? Cốt cách bản mệnh có còn nguyên khi đi xa mà không ai biết mình đã đi?$p$),

-- 7.4 Tài Bạch phi Kỵ → Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Thiên Di** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Thiên Di. Vùng tiền tài nén trọng tâm cảm xúc về vùng dịch chuyển — chuyện tiền và đi xa bám chặt vào nhau, đề tài tài chính ám lên chiều ra ngoài vùng quen.

**Cách đắc khí**: Tài tinh đào sâu vào Thiên Di, chủ thể ở lại lâu với câu hỏi "đi xa có nuôi được mình không"; không lướt qua bằng các chuyến đi vô lo. Có khả năng làm việc sâu với khuôn mẫu rời gốc-mở vận, kiên trì với một con đường ra ngoài qua khúc tài khó; kỵ khí về vùng dịch chuyển thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và sự dám rời vùng quen.

**Cách lệch hướng**: Kỵ khí từ tài đè vào dịch chuyển hóa thành ám ảnh tiền khi ra ngoài — phòng vệ kiểu chỉ-đi-khi-có-đủ-vốn-an-toàn-tuyệt-đối, neo bản thể vào tổn thương về việc lưu lạc thiếu. Chủ thể đo mỗi bước ra ngoài bằng số dư cần phải còn, đồng nhất tự ngã với vai người-không-được-phép-mạo-hiểm; vận ngoài bị nỗi lo tài kéo trầm, không dám mở dù hoàn cảnh đã sẵn.

**Tự xét**: kỵ khí từ tài đeo về vùng dịch chuyển — chủ thể đang chữa lành dòng nghiệp về rời gốc, hay đang dùng nỗi lo tiền để ở lại chỗ đã chật? Cái ai bên trong còn thấy được mình ngoài câu chuyện không-đủ-an-toàn-để-đi?$p$),

-- =====================================================================
-- 8. Tài Bạch → Tật Ách
-- =====================================================================

-- 8.1 Tài Bạch phi Lộc → Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Tật Ách** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tật Ách. Vùng tiền tài tỏa dòng chảy về vùng vô thức và thân — chủ thể ngầm chuyển tài thành nguồn dưỡng thân tâm, lộc thấm vào sức khỏe, vào việc chăm phần ẩn của mình.

**Cách đắc khí**: Tài tinh chảy về Tật Ách, chủ thể đầu tư cho thân không gồng — khám sức khỏe đều, chăm thân kỹ, chi cho trị liệu tâm lý không tiếc. Vai người chăm thân có gu, vốn dưỡng bồi đắp dài qua từng đợt rót tài về vùng ẩn; lộc khí thành nhiên liệu cho việc chữa lành, tài-thân tương khí, dòng tiền lan vào chiều sâu nội tâm thành phẩm an thật.

**Cách lệch hướng**: Lộc khí từ tài đổ về thân hóa thành chi tiêu để dỗ dành nỗi đau — phòng vệ kiểu mua sự dễ chịu cho thân, neo bản thể vào vai người tự chăm có gu. Chủ thể chảy tiền vào điểm dưỡng, thực phẩm chức năng, khóa chữa lành liên tục mà phần thật không lành; vòng lặp tiêu-không-thâu, tài bay theo cảm giác đã-tự-yêu-bản-thân, bóng tối thật chìm sau lớp tiêu dùng an lành.

**Tự xét**: lộc khí tài chính chảy về vùng ẩn — chủ thể đang nuôi thân-tâm thật, hay đang đổi tiền lấy cảm giác đang chăm mình? Phần đầu tư này còn vào chiều sâu chữa lành, hay đã hóa tiêu dùng để né bóng?$p$),

-- 8.2 Tài Bạch phi Quyền → Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Tật Ách** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tật Ách. Vùng tiền tài đẩy sức nắm về vùng vô thức và thân — chủ thể dùng năng lực tài chính để chủ động trong chăm sức khỏe và xử lý phần ẩn, tài thành đòn bẩy kỷ luật thân tâm.

**Cách đắc khí**: Tài tinh đặt khung cho Tật Ách, chủ thể có cấu trúc đầu tư cho thân — bảo hiểm sức khỏe có lớp, chi cho trị liệu có lộ trình, dụng tài cho chăm thân không thả trôi. Vai người dựng nền sức khỏe có khung, đo cân giữa phòng và chữa; quyền dụng tài thành lực điều phối thân tâm, vòng tự-chăm có hệ thống chứ không cảm tính.

**Cách lệch hướng**: Quyền khí từ tài siết vào thân hóa thành kiểm soát ngặt mọi chỉ số sức khỏe bằng tiền — phòng vệ kiểu lấy ngân sách an lành làm thước, neo cái tôi vào năng lực-mua-được-mọi-can-thiệp. Chủ thể không buông tay được với kế hoạch chăm thân, vòng lặp kiểm tra-không-yên về cơ thể; sức nắm bằng tiền trên thân hóa căng, vùng đáng lẽ là chỗ buông thành thêm sàn kiểm soát.

**Tự xét**: quyền khí từ tài phóng về vùng ẩn — chủ thể đang dụng tài để dựng nền sức khỏe bền, hay đang dùng kiểm soát tiền-thân để khỏi mềm với phần dễ vỡ trong mình? Cái khung này còn cho thân thở, hay đã hóa giáp ngầm?$p$),

-- 8.3 Tài Bạch phi Khoa → Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Tật Ách** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tật Ách. Vùng tiền tài tỏa sự hiển lộ về vùng vô thức và thân — cách dụng tài cho sức khỏe và phần ẩn có gu, danh chăm thân lan nhẹ qua kênh tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Tật Ách, chủ thể có ngôn ngữ đẹp khi nói về việc chăm thân tâm — chọn nơi trị liệu có gu, đầu tư an lành có thẩm mỹ; tài thấm vào vùng ẩn thành phẩm có ánh. Vai người ẩn lặng có gu trong việc dưỡng mình, danh tới qua việc dụng tài cho thân đúng phẩm — tin cậy thầm lặng vì cách chủ thể tự chăm sạch, khoa khí lan vào chiều sâu thành phẩm thực.

**Cách lệch hướng**: Khoa khí từ tài treo lên thân hóa thành chăm thân để được nhìn đã chăm — phòng vệ kiểu đăng đàn quy trình chữa lành, neo tự ngã vào hình ảnh người tỉnh thức có ngân sách an lành. Bản thể đo độ sâu chữa lành bằng độ đẹp của lựa chọn dịch vụ, đồng nhất tự ngã với gu chăm thân; phần thật trong bóng chìm sau lớp ngôn ngữ và con số chi cho self-chăm sóc.

**Tự xét**: khoa khí từ tài phóng về vùng ẩn — chủ thể đang chăm phần thật của mình, hay đang trang trí việc tự chăm cho người ngoài thấy? Cốt cách bản mệnh có còn nguyên khi không ai biết mình chi gì cho thân tâm?$p$),

-- 8.4 Tài Bạch phi Kỵ → Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Tật Ách** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tật Ách. Vùng tiền tài nén trọng tâm cảm xúc về vùng vô thức và thân — chuyện tiền và sức khỏe bám chặt vào nhau, đề tài tài chính ám lên chính chiều thân và bóng tâm lý.

**Cách đắc khí**: Tài tinh đào sâu vào Tật Ách, chủ thể ở lại lâu với câu hỏi "tiền và thân của tôi liên hệ thế nào", không lướt qua. Có khả năng làm việc sâu với khuôn mẫu thân-vốn truyền từ thuở nhỏ — bệnh sinh từ lo tiền, vận sinh từ áp lực thân; kỵ khí về vùng ẩn thành lực đào, bài học buông sâu nằm trong tương quan giữa dòng tài và phản ứng cơ thể.

**Cách lệch hướng**: Kỵ khí từ tài đè vào thân hóa thành áp lực tài chính ám vào thể chất — phòng vệ kiểu nén lo tiền vào dạ dày, vào giấc ngủ, vào mọi triệu chứng. Bản thể đeo theo nỗi sợ-thiếu-không-chữa-được, đồng nhất tự ngã với vai người-bệnh-do-lo-tiền; chấn thương về xứng đáng có nén kín thành phản ứng thân tự động, vùng đáng lẽ là cửa thiền hóa kho chứa lo vật chất.

**Tự xét**: kỵ khí từ tài đeo về vùng ẩn — chủ thể đang chữa lành dòng nghiệp tiền-thân, hay đang để nỗi lo tài chính sống thay mình trong cơ thể? Cái ai bên trong vẫn quan sát còn thấy mình ngoài cảm giác mệt vì tiền?$p$),

-- =====================================================================
-- 9. Tài Bạch → Tài Bạch (TỰ HÓA)
-- =====================================================================

-- 9.1 Tài Bạch tự hóa Lộc
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Tài Bạch tự hóa Lộc** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính vùng tiền tài. Dòng tài không lan ra cung khác, mà tự sinh tự dưỡng — vùng dòng tài tự nuôi mình bằng dòng chảy nội tại, vốn động sinh khí cho chính nó, không cần tô màu vùng đời sống nào ngoài.

**Cách đắc khí**: Vùng tiền tài tự đầy, không gồng để có; lộc khí nhập tài cung, chủ thể an với dòng thu chi của mình mà không cần ngoại cảnh xác nhận đủ. Đầu tư bản năng vào kênh dài, vai diễn tài chính ung dung, đo cân nhẹ tay — tự tại như nước tự đầy, dòng thu nuôi dòng chi mà không cạn, có gu trong dụng tài mà không phô.

**Cách lệch hướng**: Lộc khí trầm trong vùng tài, dòng riêng không lan, hóa thành tự thỏa mãn nhỏ với số dư — phòng vệ kiểu khép kín có ngân sách, đủ với mình mà không thấy cần lan ra. Vùng tài nuôi mình quá kỹ, cho ra ngoài thì ngại, vòng lặp tự đầy tự cạn; tiền chảy quanh chính nó mà không kết được khí với phần đời sống khác.

**Tự xét**: lộc khí về tới chính vùng tiền tài rồi ở lại — chủ thể đang nuôi dòng tài trong sạch, hay đang tự khép vào nội tại? Đủ-trong-túi này đang là chiều sâu, hay đang là cái cớ để không bước ra với vốn của mình?$p$),

-- 9.2 Tài Bạch tự hóa Quyền
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Tài Bạch tự hóa Quyền** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính vùng tiền tài. Sức nắm không tỏa ra cung khác, mà tự dồn vào dòng tài — vùng vốn động tự đặt khung cho mình, tự dựng cấu trúc thu chi, không đợi ai phong cũng không cần ai duyệt.

**Cách đắc khí**: Vùng tiền tài tự định hình, có cốt có khung — chủ thể tự kỷ luật trong dụng tài mà không khô. Tự ngã tài chính có lực tự dẫn, vòng thu chi rõ phẩm, đặt giới hạn cho chính dòng tiền của mình; dụng quyền lên chính vốn động thành bản lĩnh không phô, mỗi đồng có chỗ có lý mà vẫn để chỗ thở.

**Cách lệch hướng**: Quyền khí dội ngược vào dòng tài hóa thành tự đòi hỏi quá tay với đồng vốn — phòng vệ kiểu siết bản thân theo từng khoản, neo cái tôi vào kỷ luật chi tiêu cứng nhắc. Vòng lặp tự kiểm tra-không-yên với số dư, dòng tài hóa giáp ngầm, dễ lệch thành tự cô lập trong khung tài chính mình tự dựng — không tin mình tiêu nổi, không cho phép mình lan ra.

**Tự xét**: quyền khí về tới chính vùng tiền tài rồi đè vào — chủ thể đang dựng cấu trúc tài lành, hay đang tự siết để khỏi mềm với chính dòng vốn của mình? Khung tài này còn là chỗ đứng, hay đã hóa cái lồng tinh tế bên trong?$p$),

-- 9.3 Tài Bạch tự hóa Khoa
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Tài Bạch tự hóa Khoa** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính vùng tiền tài. Sự hiển lộ không phóng ra cung khác, mà tự chiêm ngưỡng nội tại — vùng dòng tài tự thấy mình có phẩm, tự nuôi hình ảnh tài chính từ trong ra, danh tài không cầu mà có ánh nội bộ.

**Cách đắc khí**: Vùng tiền tài tự có thanh, dòng thu chi lộ phẩm mà không phô; chủ thể đứng giữa tài sản của mình mà thần thái sạch, không cần kêu, không cần khoe. Vai người ẩn lặng có gu với dòng tài, tự ngã tài chính được chính mình công nhận trước — danh tới qua phẩm dụng tiền chứ không qua sức kiếm, hiển mà không động.

**Cách lệch hướng**: Khoa khí quẩn trong dòng tài, hóa thành tự chiêm ngưỡng số dư kẹt lại — phòng vệ kiểu giữ hình ảnh tài chính nội tâm, neo tự ngã vào con số mình tự thấy đẹp. Chủ thể tự đẹp với mức tiêu dùng của mình mà không kiểm chứng được ngoài, dòng tài hóa tấm gương soi ngược; đồng nhất tự ngã với phiên bản tài chính lý tưởng, không tỏa được ra ngoài.

**Tự xét**: khoa khí về tới chính vùng tiền tài rồi tỏa lên trong — chủ thể đang có phẩm thật trong dụng tài, hay đang giữ ảnh đẹp tài chính với chính mình? Cái ai bên trong đang nhìn còn nguyên cốt cách, hay đã thành khán giả của tự ngã tài chính?$p$),

-- 9.4 Tài Bạch tự hóa Kỵ
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Tài Bạch tự hóa Kỵ** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính vùng tiền tài. Sức nén không trút sang cung khác, mà neo lại trong dòng tài — vùng vốn động tự dằn vặt với chính nó, trọng tâm cảm xúc về tiền đặt ngay vào chính chuyện tiền, không buông cho dòng được.

**Cách đắc khí**: Vùng tiền tài có chiều sâu không bỏ rơi mình, kiên trì với câu hỏi "tôi quan hệ thế nào với tiền" qua khúc khó. Chủ thể ở lại lâu với chủ đề thu chi mà không trốn, không tiêu xả để khỏi nghĩ; dòng tài có khối, có trọng lượng — bài học buông sâu trong cấu trúc, tự ngã tài chính trưởng thành qua việc ngồi yên với số dư, dù lên dù xuống.

**Cách lệch hướng**: Kỵ khí quẩn trong dòng tài, hóa thành vòng lặp tự đào về tiền — phòng vệ kiểu tự phán xét mỗi khoản chi, neo cái tôi vào tổn thương cũ về xứng đáng có. Bản thể bám chặt vào hình ảnh tài chính mình đang là, sợ mất khung nhận diện; chấn thương về đủ-thiếu nén kín trong vùng tiền tài, không trôi, kiểm tra số dư mà không yên.

**Tự xét**: kỵ khí về tới chính vùng tiền tài rồi đeo lại — chủ thể đang đào sâu mối quan hệ với vật chất, hay đang ở lại với câu chuyện tiền cũ để khỏi đổi? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi vòng lặp số dư?$p$),

-- =====================================================================
-- 10. Tài Bạch → Tử Tức
-- =====================================================================

-- 10.1 Tài Bạch phi Lộc → Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Tử Tức** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tử Tức. Vùng tiền tài tỏa dòng chảy về vùng kế thừa và sáng tạo — chủ thể ngầm dẫn tài về con cái, học trò, dự án tinh thần; tiền lan vào việc nuôi dưỡng cái sinh ra từ mình, vốn động tô màu vùng kế tục.

**Cách đắc khí**: Tài tinh chảy về Tử Tức, chủ thể nuôi con không gồng tài, đầu tư vào học trò không tính ngắn, rót vốn cho dự án sinh ra từ mình một cách mượt. Vai người gieo có gu, vốn tài bồi đắp dài thành dòng nuôi sáng tạo; lộc khí thấm vào sinh lực, sản phẩm và con cái cùng được dưỡng bằng dòng tài tự nhiên, không kèm điều kiện.

**Cách lệch hướng**: Lộc khí từ tài đổ về kế thừa hóa thành chi tiền để cảm thấy mình đang nuôi — phòng vệ kiểu mua sự yên tâm cho con, neo bản thể vào vai cha mẹ hoặc chủ dự án hào phóng. Chủ thể chảy tiền vào con, vào sản phẩm liên tục mà thiếu chiều có mặt thật; vòng lặp đầu tư-không-thâu, dòng tài thay sự hiện diện, đứa con sinh học hay sáng tạo được nuôi bằng tiền nhưng không bằng người.

**Tự xét**: lộc khí tài chính chảy về vùng kế thừa — chủ thể đang nuôi dưỡng thật, hay đang dùng tiền thay phần có mặt? Phần đầu tư này còn vào chiều sâu chăm dạy, hay đã hóa cách trả nợ tinh thần bằng dòng tài?$p$),

-- 10.2 Tài Bạch phi Quyền → Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Tử Tức** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tử Tức. Vùng tiền tài đẩy sức nắm về vùng kế thừa và sáng tạo — chủ thể dùng năng lực tài chính để định hình con cái, học trò, dự án; tài thành đòn bẩy điều phối cái mình sinh ra.

**Cách đắc khí**: Tài tinh đặt khung cho Tử Tức, chủ thể có chiến lược đầu tư cho con — quỹ học hành có cấu trúc, lộ trình tài chính rõ ràng cho dự án sáng tạo. Vai người dựng kế thừa có khung, đo cân giữa cấp dưỡng và buông tay; quyền dụng tài thành lực dựng nền cho thế hệ kế tiếp, sản phẩm tinh thần được nuôi có hệ thống chứ không cảm tính.

**Cách lệch hướng**: Quyền khí từ tài siết vào kế thừa hóa thành chi phối con bằng tiền — phòng vệ kiểu cấp dưỡng có điều kiện, neo cái tôi vào vai người-không-có-tôi-thì-không-có-vốn. Chủ thể không buông tay được với ngân sách cho con, kiểm tra-không-yên về chi tiêu của học trò; quan hệ kế thừa hóa hợp đồng tài chính căng, dụng quyền tiền lên thế hệ kế tiếp thành lực ép thay vì lực dựng.

**Tự xét**: quyền khí từ tài phóng về vùng kế thừa — chủ thể đang dựng nền cho thế hệ kế tiếp, hay đang dùng tiền làm dây dắt con và dự án? Cái khung tài này còn cho cái mình sinh ra thở, hay đã hóa lực kéo ngầm?$p$),

-- 10.3 Tài Bạch phi Khoa → Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Tử Tức** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tử Tức. Vùng tiền tài tỏa sự hiển lộ về vùng kế thừa và sáng tạo — cách dụng tài cho con, học trò, sản phẩm có gu; danh "biết đầu tư cho thế hệ kế" lan qua kênh tinh tế.

**Cách đắc khí**: Tài tinh hiển khí về Tử Tức, chủ thể có ngôn ngữ đẹp khi đầu tư cho con — chọn trường có gu, chọn người dạy có thẩm mỹ, rót vốn cho sản phẩm có nguyên tắc. Vai người gieo có thanh, danh tới qua việc dụng tài cho thế hệ kế đúng phẩm; tin cậy thầm lặng vì cách chủ thể dưỡng cái sinh ra sạch, khoa khí lan vào kế thừa thành phẩm có ánh.

**Cách lệch hướng**: Khoa khí từ tài treo lên kế thừa hóa thành nuôi con để khoe — phòng vệ kiểu đăng đàn việc đầu tư cho con, neo tự ngã vào hình ảnh phụ huynh có tầm. Bản thể đo phẩm bằng việc người ngoài thấy con mình được dạy thế nào, đồng nhất tự ngã với gu lựa chọn cho con; con cái và sản phẩm hóa đạo cụ giữ thể diện, danh treo lên dòng chi cho thế hệ kế.

**Tự xét**: khoa khí từ tài phóng về vùng kế thừa — chủ thể đang gieo có phẩm thật, hay đang dụng tiền nuôi con và dự án để được nhìn là người tử tế? Cốt cách bản mệnh có còn nguyên khi không ai biết mình đầu tư gì cho con?$p$),

-- 10.4 Tài Bạch phi Kỵ → Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Tử Tức** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tử Tức. Vùng tiền tài nén trọng tâm cảm xúc về vùng kế thừa và sáng tạo — chuyện tiền với con, học trò, sản phẩm bám chặt thành nơi nặng nhất, đề tài tài chính ám lên chiều nuôi dưỡng cái mình sinh ra.

**Cách đắc khí**: Tài tinh đào sâu vào Tử Tức, chủ thể ở lại lâu với chủ đề trách nhiệm tài chính cho con và dự án, không cắt vội cũng không né. Có khả năng làm việc sâu với khuôn mẫu cấp dưỡng-truyền lại, kiên trì với việc nuôi đứa con sinh học hay tinh thần qua khúc tài khó; kỵ khí về vùng kế thừa thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và sự sống nó nuôi.

**Cách lệch hướng**: Kỵ khí từ tài đè vào kế thừa hóa thành lo vô tận về tiền nuôi con — phòng vệ kiểu nén áp lực vốn vào tương lai con cái, neo bản thể vào tổn thương sớm về thiếu thốn truyền đời. Chủ thể đeo theo nỗi sợ-không-đủ-cho-con, đồng nhất tự ngã với vai cha-mẹ-không-bao-giờ-cấp-dưỡng-đủ; sáng tạo và con cái thành chiến trường tài chính nội tâm âm ỉ.

**Tự xét**: kỵ khí từ tài đeo về vùng kế thừa — chủ thể đang chữa lành dòng cấp dưỡng truyền đời, hay đang dùng nỗi lo tiền cho con để khỏi đối diện câu hỏi "tôi đang truyền tần số gì"? Cái ai bên trong vẫn quan sát còn thấy được mình ngoài vai người-phải-lo-đủ?$p$),

-- =====================================================================
-- 11. Tài Bạch → Phu Thê
-- =====================================================================

-- 11.1 Tài Bạch phi Lộc → Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Phu Thê** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phu Thê. Vùng tiền tài tỏa dòng chảy về vùng thân mật — chủ thể ngầm dẫn tài về vợ chồng và người yêu, lộc thấm từ dòng tiền vào quan hệ một-một sâu nhất, tài thành ngôn ngữ của tình.

**Cách đắc khí**: Tài tinh chảy về Phu Thê, chủ thể chu cấp người thân mật một cách tự nhiên không gồng — bao bữa, mua quà, gánh phần chi chung không tính. Vai người yêu có gốc tài, vốn quan hệ thân mật bồi đắp dài qua từng đợt rót dòng tài lành; lộc khí thấm vào vùng cộng hưởng đôi, tài-tình tương khí, tiền nuôi tình và tình nuôi cái dụng tài thành phẩm.

**Cách lệch hướng**: Lộc khí từ tài đổ về thân mật hóa thành dùng tiền tỏ tình — phòng vệ kiểu mua sự yêu thương, neo bản thể vào vai người chu cấp được nhớ đến. Chủ thể chảy tiền cho bạn đời liên tục mà chưa nhận được sự cộng hưởng tương xứng; vòng lặp cho-không-thâu trong tình, dòng tài thay lời nói thật, đối phương được dưỡng bằng vật chất nhưng thiếu mặt thật.

**Tự xét**: lộc khí tài chính chảy về vùng thân mật — chủ thể đang nuôi tình thật bằng dòng tài, hay đang dùng tiền thay sự có mặt? Phần cho bạn đời này còn nguyên cốt cách, hay đã hóa cách mua chỗ trong lòng người yêu?$p$),

-- 11.2 Tài Bạch phi Quyền → Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Phu Thê** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phu Thê. Vùng tiền tài đẩy sức nắm về vùng thân mật — chủ thể dùng năng lực tài chính để định hình tương quan với vợ chồng và người yêu, tài thành đòn bẩy điều phối quan hệ một-một.

**Cách đắc khí**: Tài tinh đặt khung cho Phu Thê, chủ thể chủ động trong dụng tài chung với bạn đời — phân chia thu chi rõ phẩm, đầu tư cùng nhau có lý, đặt được giới hạn tài chính trong tình không khô. Vai người yêu có cốt vì có vốn tự chủ, đo cân giữa cho và đòi; quyền dụng tài trong tình thành lực dựng tương quan trưởng thành, không gánh hết cũng không bị gánh.

**Cách lệch hướng**: Quyền khí từ tài siết vào thân mật hóa thành chi phối bạn đời bằng tiền — phòng vệ kiểu nắm túi để có tiếng nói trong tình, neo cái tôi vào vai người-quyết-định-vì-trả-tiền. Chủ thể không buông tay được với chi tiêu của vợ/chồng, vòng lặp kiểm tra-không-yên về cách bạn đời dụng tiền; quan hệ một-một hóa hợp đồng tài chính căng, sức nắm thay tin cậy, tình trầm theo lực kiểm soát.

**Tự xét**: quyền khí từ tài phóng về vùng thân mật — chủ thể đang dựng tương quan trưởng thành qua tự chủ tài chính, hay đang dùng tiền làm dây dắt người yêu? Cái khung tài-tình này còn cho cả hai thở, hay đã hóa lực kéo ngầm?$p$),

-- 11.3 Tài Bạch phi Khoa → Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Phu Thê** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phu Thê. Vùng tiền tài tỏa sự hiển lộ về vùng thân mật — cách dụng tài trong tình có gu, danh "biết yêu có phẩm" lan qua kênh tinh tế của dòng tài.

**Cách đắc khí**: Tài tinh hiển khí về Phu Thê, chủ thể có ngôn ngữ đẹp khi tiêu cho người yêu — chọn quà có gu, lên kế hoạch chung có thẩm mỹ, đầu tư cho ngày kỷ niệm có ý nghĩa. Vai người yêu có thanh, danh tới qua phẩm dụng tài trong tình; tin cậy thầm lặng từ phía bạn đời vì cách chủ thể đo cân tiền-tình sạch, khoa khí lan vào quan hệ thành phẩm có ánh không phô.

**Cách lệch hướng**: Khoa khí từ tài treo lên thân mật hóa thành tình trình diễn qua dòng tài — phòng vệ kiểu đăng quà to, neo tự ngã vào hình ảnh người yêu hào phóng có gu. Bản thể đo phẩm tình bằng việc người ngoài thấy mình tặng gì, đồng nhất tự ngã với gu chi cho bạn đời; tình hóa sàn diễn, dòng tài thay sự cộng hưởng thật, danh treo lên những món quà đẹp mà chỗ thật trống.

**Tự xét**: khoa khí từ tài phóng về vùng thân mật — chủ thể đang yêu có phẩm thật, hay đang dụng tài để giữ hình ảnh đẹp đôi với người ngoài? Cốt cách bản mệnh có còn nguyên khi không ai biết mình tặng gì cho bạn đời?$p$),

-- 11.4 Tài Bạch phi Kỵ → Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Phu Thê** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phu Thê. Vùng tiền tài nén trọng tâm cảm xúc về vùng thân mật — chuyện tiền với vợ chồng và người yêu bám chặt thành nơi nặng nhất, đề tài tài chính ám lên chiều cộng hưởng một-một.

**Cách đắc khí**: Tài tinh đào sâu vào Phu Thê, chủ thể ở lại lâu với chủ đề tiền trong tình, không né, không lướt, không giả vờ không đo. Có khả năng làm việc sâu với khuôn mẫu cho-nhận trong quan hệ thân mật, kiên trì với bạn đời qua khúc tài khó; kỵ khí về vùng tình thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và người mình chia gối.

**Cách lệch hướng**: Kỵ khí từ tài đè vào thân mật hóa thành so đo tiền với bạn đời — phòng vệ kiểu đếm từng khoản, neo bản thể vào tổn thương về việc bị thiệt trong tình. Chủ thể đeo theo nỗi cay đắng tài chính với người yêu cũ hoặc hiện tại, đồng nhất tự ngã với vai người-bị-chia-không-công-bằng; quan hệ một-một hóa chiến trường nội tâm về tiền âm ỉ, tình bị dòng tài kéo trầm.

**Tự xét**: kỵ khí từ tài đeo về vùng thân mật — chủ thể đang chữa lành dòng cho-nhận trong tình, hay đang ôm nỗi đau tiền với bạn đời để khỏi mở lòng lại? Cái ai bên trong còn thấy được mình ngoài câu chuyện ai-trả-cho-ai-bao-nhiêu?$p$),

-- =====================================================================
-- 12. Tài Bạch → Huynh Đệ
-- =====================================================================

-- 12.1 Tài Bạch phi Lộc → Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Tài Bạch phi Lộc → Huynh Đệ** — Tài cung thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Huynh Đệ. Vùng tiền tài tỏa dòng chảy về vùng đồng đẳng gốc — chủ thể ngầm dẫn tài về anh chị em ruột và bạn cốt cán, lộc thấm từ dòng tiền vào quan hệ ngang hàng nguyên thủy, tài thành chất gắn kết tình nghĩa.

**Cách đắc khí**: Tài tinh chảy về Huynh Đệ, chủ thể giúp anh em không tính, gánh phần cho bạn cốt cán khi kẹt, đầu tư cho quan hệ tình nghĩa không kèm điều kiện. Vai người được nhớ đến vì sự rộng tay với người cùng tầng, vốn tình nghĩa bồi đắp dài qua từng đợt rót tài lành; lộc khí thấm vào chỗ dựa cảm xúc nguyên thủy, tài-tình tương khí trong vòng đồng đẳng gốc.

**Cách lệch hướng**: Lộc khí từ tài đổ về đồng đẳng hóa thành chảy tiền cho anh em không tích — phòng vệ kiểu mua sự được lòng người cùng tầng, neo bản thể vào vai người-luôn-có-mặt-khi-cần-tiền. Chủ thể bao mãi không có ai trả lại tương xứng, cho thấy đáng tin mà quên giữ phần dưỡng cho mình; vòng lặp cho-không-thâu trong vùng tình, tài bay theo lời cảm ơn nhanh quên.

**Tự xét**: lộc khí tài chính chảy về vùng đồng đẳng gốc — chủ thể đang nuôi tình nghĩa thật, hay đang đổi tiền lấy chỗ trong vòng anh em? Phần cho ra này còn nguyên cốt cách, hay đã hóa cách mua sự thuộc về?$p$),

-- 12.2 Tài Bạch phi Quyền → Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Tài Bạch phi Quyền → Huynh Đệ** — Tài cung thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Huynh Đệ. Vùng tiền tài đẩy sức nắm về vùng đồng đẳng gốc — chủ thể dùng năng lực tài chính để định hình tương quan với anh em và bạn cốt cán, tài thành đòn bẩy đặt khung trong vùng tình nghĩa.

**Cách đắc khí**: Tài tinh đặt khung cho Huynh Đệ, chủ thể có khả năng đứng vai trụ cột trong nhà — đề xuất chia gánh, định ranh giới tài chính với anh em rõ phẩm, không lẫn tình với dụng. Vai người dẫn dòng tài trong vùng đồng đẳng có cốt, đo cân giữa cho và đòi không khô; quyền dụng tài trong tình nghĩa thành lực dựng tương quan ngang hàng trưởng thành, ranh giới rõ mà gốc tình vẫn còn.

**Cách lệch hướng**: Quyền khí từ tài siết vào đồng đẳng hóa thành chi phối anh em bằng tiền — phòng vệ kiểu nắm dòng tiền của nhà để có tiếng nói, neo cái tôi vào vai người-trả-thay-nên-được-nghe. Chủ thể không buông tay được với chuyện tài chính của anh em, vòng lặp kiểm tra-không-yên về cách bạn cốt cán dụng tiền; tình nghĩa hóa hợp đồng tài chính căng, sức nắm thay sự đồng cảm.

**Tự xét**: quyền khí từ tài phóng về vùng đồng đẳng gốc — chủ thể đang dựng tương quan ngang hàng trưởng thành, hay đang dùng tiền làm dây dắt anh em? Cái khung tài-tình này còn cho cả vòng thở, hay đã hóa lực kéo ngầm?$p$),

-- 12.3 Tài Bạch phi Khoa → Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Tài Bạch phi Khoa → Huynh Đệ** — Tài cung thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Huynh Đệ. Vùng tiền tài tỏa sự hiển lộ về vùng đồng đẳng gốc — cách dụng tài với anh em và bạn cốt cán có gu, danh "biết đối với người cùng tầng" lan qua kênh tinh tế của dòng tài.

**Cách đắc khí**: Tài tinh hiển khí về Huynh Đệ, chủ thể có ngôn ngữ đẹp khi giúp anh em — chọn cách cho có gu, đầu tư chung với bạn cốt cán có thẩm mỹ, không phô không nhếch. Vai người ẩn lặng có gu trong vùng tình nghĩa, danh tới qua phẩm dụng tài với người cùng tầng; tin cậy thầm lặng vì cách chủ thể đo cân tiền-tình trong nhà sạch, khoa khí lan vào đồng đẳng gốc thành phẩm có ánh.

**Cách lệch hướng**: Khoa khí từ tài treo lên đồng đẳng hóa thành dùng tiền để gây tiếng trong vòng tình nghĩa — phòng vệ kiểu trả hoá đơn cho anh em để được nhớ là người tử tế, neo tự ngã vào hình ảnh người-cho-trong-nhà-có-gu. Bản thể đo phẩm bằng việc anh em kể lại mình thế nào với người ngoài, đồng nhất tự ngã với gu hào phóng trong vùng gốc; tình nghĩa hóa sàn diễn nhỏ, dòng tài thay sự cộng cảm thật.

**Tự xét**: khoa khí từ tài phóng về vùng đồng đẳng gốc — chủ thể đang có phẩm thật trong dụng tài với anh em, hay đang dụng tiền để giữ vai trong nhà? Cốt cách bản mệnh có còn nguyên khi không ai biết mình từng cho ai bao nhiêu trong vòng tình?$p$),

-- 12.4 Tài Bạch phi Kỵ → Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Tài Bạch phi Kỵ → Huynh Đệ** — Tài cung thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Huynh Đệ. Vùng tiền tài nén trọng tâm cảm xúc về vùng đồng đẳng gốc — chuyện tiền với anh em ruột và bạn cốt cán bám chặt thành nơi nặng nhất, đề tài tài chính ám lên chiều tình nghĩa nguyên thủy.

**Cách đắc khí**: Tài tinh đào sâu vào Huynh Đệ, chủ thể ở lại lâu với chủ đề tiền trong nhà và với bạn cốt cán, không cắt vội cũng không trốn. Có khả năng làm việc sâu với khuôn mẫu cấp dưỡng-cạnh tranh giữa anh em, kiên trì với người ngang hàng qua khúc tài khó; kỵ khí về vùng đồng đẳng thành lực đào — bài học buông sâu nằm trong tương quan giữa dòng tài và sợi dây tình nghĩa cốt lõi.

**Cách lệch hướng**: Kỵ khí từ tài đè vào đồng đẳng hóa thành cay đắng tài chính trong nhà — phòng vệ kiểu so đo phần ai được, neo bản thể vào tổn thương sớm về cấp dưỡng không công bằng giữa anh em. Chủ thể đeo theo cảm giác bị-chia-không-đủ trong vòng gốc, đồng nhất tự ngã với vai người-gánh-thay-cả-nhà; tình nghĩa hóa chiến trường tài chính âm ỉ, chỗ dựa cảm xúc nguyên thủy bị dòng tài kéo trầm.

**Tự xét**: kỵ khí từ tài đeo về vùng đồng đẳng gốc — chủ thể đang chữa lành dòng cấp dưỡng-cạnh tranh trong nhà, hay đang ôm nỗi đau tiền với anh em để khỏi đặt lại tương quan? Cái ai bên trong còn thấy được mình ngoài câu chuyện ai-được-nhiều-hơn-trong-vòng-gốc?$p$)

on conflict (source_palace, target_palace, mutagen_key) do update set
  meaning = excluded.meaning;
