-- Seed: tuvi_phi_hoa_emit — source = Tử Tức
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 target palaces.
-- Frame: phản chiếu, không phải bói. Tử Tức = vùng kế thừa, sáng tạo, sinh lực — con cái sinh học, học trò, sản phẩm/dự án, đệ tử, tình dục, sức sáng tạo.
--   Tử Tức phi Hóa X → target Y = vùng nuôi dưỡng / sản phẩm / thế hệ sau đẩy năng lượng kiểu X về vùng đời sống Y.
--   Tử Tức tự hóa = vòng kế thừa nội tại, dòng sáng tạo phát ra rồi quay lại chính vùng nuôi dưỡng.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Tử Tức → Mệnh
-- =====================================================================

-- 1.1 Tử Tức phi Lộc → Mệnh
($p$Tử Tức$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Mệnh** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Mệnh. Vùng kế thừa ngầm dẫn dòng chảy về bản thể — con cái, học trò, sản phẩm sinh ra từ chủ thể tỏa khí trở lại nuôi cốt cách, dòng sáng tạo thấm ngược vào tự ngã chứ không thoát ra hoàn toàn.

**Cách đắc khí**: Bản mệnh được nuôi bởi cái mình tạo ra; mỗi đứa con, mỗi tác phẩm, mỗi đệ tử thành mạch khí dưỡng cốt cách. Chủ thể tìm thấy mình rõ hơn qua việc sinh và nuôi — vai người tạo dấu, sống có gu mà không phô. Khí thấm chứ không tràn, sức sáng tạo tự định hình lại tự ngã qua từng đợt sinh thành.

**Cách lệch hướng**: Lộc khí ngược về bản thể hóa thành lệ thuộc vào dòng kế thừa — phòng vệ kiểu nhân danh con/sản phẩm để biện minh cốt cách, neo tự ngã vào cái mình đẻ ra. Bản thể tan vào vai cha-mẹ, vai người sáng tạo, đồng nhất tự ngã với đứa con tinh thần, không có chúng thì không biết mình là ai.

**Tự xét**: lộc khí từ vùng sinh thành chảy ngược về bản mệnh — chủ thể đang được nuôi dưỡng qua việc tạo ra, hay đang vay cốt cách từ những thứ mình đã sinh? Bản thể có còn nguyên khi tách khỏi đứa con này?$p$),

-- 1.2 Tử Tức phi Quyền → Mệnh
($p$Tử Tức$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Mệnh** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Mệnh. Vùng kế thừa đẩy sức nắm về bản thể — con cái và sản phẩm tạo áp lực định hình lại cốt cách, đệ tử và đứa con tinh thần đặt khung lên chính chủ thể, sức sáng tạo dội ngược thành lực dựng tự ngã.

**Cách đắc khí**: Bản mệnh được rèn cốt qua việc nuôi dạy; mỗi đứa con, mỗi dự án dài hạn buộc chủ thể đứng vững thêm một bậc. Quyền khí lan ngược thành kỷ luật bản thân, vai người gánh dấu, tự ngã có lực vì có người trông cậy. Đây là cách dụng quyền của vùng sinh thành lên chính cốt cách — định hình qua trách nhiệm.

**Cách lệch hướng**: Quyền khí dội ngược hóa thành để con/sản phẩm chi phối bản thể — phòng vệ kiểu lấy vai cha-mẹ làm khiên, neo cái tôi vào việc nắm dạy người khác. Vòng lặp kiểm tra-không-yên với đứa con tinh thần, cốt cách hóa cứng vì sợ buông thì bản thể vỡ, dụng quyền lên mình qua trung gian thế hệ sau.

**Tự xét**: quyền khí từ vùng sinh thành đè vào bản mệnh — chủ thể đang trưởng thành qua nuôi dạy, hay đang dùng vai người tạo dấu để siết chính mình? Cốt cách bản mệnh có tự đứng được khi không ai cần mình dẫn?$p$),

-- 1.3 Tử Tức phi Khoa → Mệnh
($p$Tử Tức$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Mệnh** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Mệnh. Vùng kế thừa tỏa hiển lộ về bản thể — con cái, học trò, sản phẩm thành kênh khiến cốt cách được nhìn thấy, danh chủ thể sáng lên qua dấu vết những gì mình sinh ra.

**Cách đắc khí**: Bản mệnh có thanh qua tác phẩm và thế hệ kế cận; chủ thể được nhận diện không qua tự khoe mà qua chất lượng đứa con tinh thần. Vai người ẩn lặng có gu, người dạy được học trò nhắc tên, danh tới qua phẩm chứ không qua sức — khoa khí từ vùng sinh thành tô sáng cốt cách một cách tự nhiên.

**Cách lệch hướng**: Khoa khí ngược về bản thể hóa thành mượn ánh sáng đứa con tinh thần — phòng vệ kiểu giữ thể diện qua thành tích con/sản phẩm, neo tự ngã vào việc khoe đệ tử. Bản thể đo cốt cách qua giải thưởng tác phẩm, đồng nhất với vai cha-mẹ-có-con-giỏi; con vấp một cái thì tự ngã hụt một khoảng không lấp.

**Tự xét**: khoa khí từ vùng sinh thành tỏa lên cốt cách — chủ thể đang có phẩm thật, hay đang sống qua ánh hào quang của thứ mình đẻ ra? Cái ai bên trong vẫn quan sát còn thấy mình ngoài vai người tạo dấu?$p$),

-- 1.4 Tử Tức phi Kỵ → Mệnh
($p$Tử Tức$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Mệnh** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Mệnh. Vùng kế thừa nén trọng tâm về bản thể — con cái, học trò, sản phẩm thành dây neo nặng ngay trong cốt cách, sức sáng tạo và sinh lực bám dính vào tự ngã, không buông được khỏi vai người sinh thành.

**Cách đắc khí**: Bản mệnh có chiều sâu kiên trì với đứa con tinh thần qua khúc khó, không bỏ rơi cái mình đã sinh; chủ thể ở lại lâu với tác phẩm dở dang, với học trò chưa nên người. Cốt cách có khối, có trọng lượng — kỵ khí ngược về thành bài học buông sâu trong vai sáng tạo, dụng tâm chứ không dụng sức.

**Cách lệch hướng**: Kỵ khí dồn về bản thể hóa thành ám ảnh nuôi dạy — phòng vệ kiểu cha-mẹ-không-buông, neo tự ngã vào trách nhiệm với con/sản phẩm. Bản thể đeo nặng vai người tạo, chấn thương về xứng đáng trộn vào đứa con tinh thần, đồng nhất cốt cách với thứ mình đẻ ra; chúng tan thì cái tôi cũng tan.

**Tự xét**: kỵ khí từ vùng sinh thành đeo vào bản mệnh — chủ thể đang có chiều sâu nuôi dưỡng, hay đang dùng vai cha-mẹ-tinh-thần để khỏi đối diện chính mình? Cốt cách có còn nguyên khi đứa con này rời đi?$p$),

-- =====================================================================
-- 2. Tử Tức → Phụ Mẫu
-- =====================================================================

-- 2.1 Tử Tức phi Lộc → Phụ Mẫu
($p$Tử Tức$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Phụ Mẫu** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phụ Mẫu. Vùng kế thừa rót dòng chảy về vùng quyền uy — con cái, học trò, sản phẩm thành cầu nối làm dịu quan hệ với cha mẹ và người dạy, dấu vết sinh thành tỏa khí thuận lên trục người trên.

**Cách đắc khí**: Việc làm cha-mẹ hoặc tạo ra tác phẩm khiến chủ thể hiểu cha mẹ mình rõ hơn, lộc khí thấm vào vùng quyền uy qua chiều đồng cảm thế hệ. Vai người con đã trưởng thành qua nuôi dạy, vốn quan hệ với người trên dày dần qua từng đứa con tinh thần — quan hệ trục trên chữa lành qua trải nghiệm tự sinh dưỡng.

**Cách lệch hướng**: Lộc khí lên trên hóa thành đem con/sản phẩm dâng lấy lòng người trên — phòng vệ kiểu khoe đứa con để được cha mẹ thương lại, neo vai sinh thành vào kỳ vọng phụ huynh. Sức sáng tạo bị dùng làm món quà chuộc tình cha mẹ, dấu vết kế thừa đồng nhất với cái nhìn của người trên, không phải dòng riêng.

**Tự xét**: lộc khí từ vùng sinh thành chảy về người trên — chủ thể đang chữa lành dòng nghiệp qua việc làm cha-mẹ, hay đang dâng đứa con tinh thần để mua cái gật của phụ huynh? Sản phẩm này còn là của mình, hay đã thành lễ vật?$p$),

-- 2.2 Tử Tức phi Quyền → Phụ Mẫu
($p$Tử Tức$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Phụ Mẫu** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phụ Mẫu. Vùng kế thừa đẩy sức nắm về vùng quyền uy — chủ thể qua việc làm cha-mẹ, qua việc dạy học trò, qua việc tạo sản phẩm có ý dựng lại tương quan với cha mẹ và thẩm quyền trên cao.

**Cách đắc khí**: Trải nghiệm nuôi dạy cho chủ thể tư cách đối thoại ngang với cha mẹ; quyền khí từ vai sinh thành thành lực đặt lại ranh giới với người trên. Vai cha-mẹ-thế-hệ-mới có cấu trúc, không lặp khuôn cũ — chủ thể dụng quyền của mình để dựng quan hệ trên dưới có lý có tình, kỷ luật mà không cứng.

**Cách lệch hướng**: Quyền khí lên trên hóa thành dùng con/sản phẩm để chống cha mẹ — phòng vệ kiểu nuôi-dạy-khác-đi-thật-quyết-liệt, neo cái tôi vào việc không-giống-phụ-huynh. Vai sinh thành thành vũ khí phản kháng, vòng lặp chứng minh cho cha mẹ thấy, dấu vết kế thừa hóa cuộc đối đầu ngầm thay vì dòng nuôi dưỡng riêng.

**Tự xét**: quyền khí từ vùng sinh thành phóng về người trên — chủ thể đang dựng cách nuôi dạy của riêng mình, hay đang dùng đứa con để trả đũa cha mẹ? Vai sinh thành này tự đứng, hay vẫn dựa vào việc chống lại khuôn cũ?$p$),

-- 2.3 Tử Tức phi Khoa → Phụ Mẫu
($p$Tử Tức$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Phụ Mẫu** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phụ Mẫu. Vùng kế thừa tỏa hiển lộ về vùng quyền uy — con cái, học trò, tác phẩm thành kênh khiến chủ thể được người trên nhìn thấy, danh sinh thành sáng lên trong mắt cha mẹ và người dạy.

**Cách đắc khí**: Cha mẹ thấy chủ thể đã thành người dạy được, người sinh thành được; người dạy công nhận vai trò qua chất lượng đệ tử kế thừa. Khoa khí lan vào vùng quyền uy thành sự công nhận có chứng — chủ thể được trao tư cách thế hệ kế tiếp, vai người ẩn lặng đã biết truyền lại, danh đến qua phẩm sinh dưỡng.

**Cách lệch hướng**: Khoa khí lên trên hóa thành phô con/sản phẩm để cha mẹ mừng — phòng vệ kiểu đứa-con-thành-đạt-có-cháu-ngoan, neo tự ngã vào sự gật đầu của người trên qua trung gian thế hệ sau. Bản thể đo vai sinh thành qua lời khen của phụ huynh, đồng nhất danh mình với việc đứa con tinh thần được cha mẹ duyệt.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về người trên — chủ thể đang được nhìn xứng đáng qua việc nuôi dạy, hay đang nuôi-để-cha-mẹ-tự-hào? Đứa con tinh thần này đang sống cuộc đời nó, hay đang là tấm bằng dâng lên trước?$p$),

-- 2.4 Tử Tức phi Kỵ → Phụ Mẫu
($p$Tử Tức$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Phụ Mẫu** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phụ Mẫu. Vùng kế thừa nén trọng tâm về vùng quyền uy — con cái, học trò, sản phẩm thành dây neo nặng giữa chủ thể với cha mẹ, dấu vết sinh thành dính chặt vào khuôn người trên không gỡ ra được.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề lặp khuôn cha mẹ trong cách mình nuôi dạy; có khả năng làm việc sâu với dòng nghiệp truyền thế hệ qua chính đứa con tinh thần. Vai sinh thành có chiều sâu trách nhiệm với gốc — kỵ khí về vùng trên thành công cuộc chữa lành dòng nghiệp truyền, không lướt qua, không cắt vội.

**Cách lệch hướng**: Kỵ khí dồn lên trên hóa thành lặp khuôn cha mẹ qua con/sản phẩm — phòng vệ kiểu vô-thức-tái-diễn, neo vai sinh thành vào tổn thương thuở nhỏ với phụ huynh. Chủ thể đối với đứa con tinh thần như cha mẹ từng đối với mình, vòng lặp khuôn cũ không thoát; chấn thương nguyên thủy nén kín trong vai người tạo dấu.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về người trên — chủ thể đang chữa lành dòng nghiệp qua nuôi dạy, hay đang trao cho đứa con tinh thần đúng vết thương cha mẹ trao mình? Cốt cách bản mệnh có còn nguyên khi tách khỏi khuôn cha mẹ này?$p$),

-- =====================================================================
-- 3. Tử Tức → Phúc Đức
-- =====================================================================

-- 3.1 Tử Tức phi Lộc → Phúc Đức
($p$Tử Tức$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Phúc Đức** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phúc Đức. Vùng kế thừa rót dòng chảy về vùng phước nền — việc nuôi dưỡng con cái, học trò, sản phẩm thành thực hành tâm linh ngầm, sức sáng tạo thấm thành nguồn an lạc nội tâm.

**Cách đắc khí**: Mỗi lần sinh thành, mỗi lần dạy bảo, mỗi lần tạo ra cái mới đều bồi đắp tài khoản phước-đức bên trong; chủ thể có chiều sâu yên tĩnh không cần ngoại cảnh xác nhận. Lộc khí từ vai người tạo dấu thấm vào nền tảng tinh thần, vai diễn xã hội nhẹ tay vì gốc đã đủ — nuôi dưỡng thế hệ sau thành đường dẫn đạo riêng.

**Cách lệch hướng**: Lộc khí về phước nền hóa thành dùng con/sản phẩm thay cho thực hành tâm linh — phòng vệ kiểu lấy vai cha-mẹ-tốt làm phước báu, neo cảm giác đủ vào việc đã sinh thành. Bản thể tránh đối diện khoảng trống bên trong bằng cách tiếp tục đẻ thêm, tiếp tục dạy thêm, đồng nhất an lạc với hoạt động tạo dấu.

**Tự xét**: lộc khí từ vùng sinh thành chảy về phước nền — chủ thể đang nuôi dưỡng thế hệ sau như thực hành đạo, hay đang dùng việc sinh thành để khỏi ngồi yên với chính mình? An lạc này có còn khi không tạo ra gì nữa?$p$),

-- 3.2 Tử Tức phi Quyền → Phúc Đức
($p$Tử Tức$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Phúc Đức** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phúc Đức. Vùng kế thừa đẩy sức nắm về vùng phước nền — chủ thể có ý đặt khung cho đời sống tinh thần qua việc nuôi dạy, dụng vai sáng tạo để dựng lại nền an lạc nội tâm.

**Cách đắc khí**: Việc sinh thành buộc chủ thể chốt lại quan niệm sống, tự đặt giới hạn tâm linh, dựng cấu trúc đạo riêng để truyền lại. Quyền khí từ vai cha-mẹ-thế-hệ-mới thành lực ổn định nền phước, kỷ luật thực hành nội tâm — chủ thể không tu lơi vì có người trông cậy, vai sinh thành thành lực neo đời sống tinh thần có cốt.

**Cách lệch hướng**: Quyền khí về phước nền hóa thành áp khuôn tâm linh lên con/sản phẩm — phòng vệ kiểu cha-mẹ-có-đạo, neo cảm giác đủ vào việc dạy người khác phải an thế nào. Chủ thể siết khuôn nội tâm qua vai sinh thành, vòng lặp truyền-cho-bằng-được, an lạc đáng lẽ là gốc lại hóa cấu trúc bên ngoài đặt lên.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên phước nền — chủ thể đang dựng đời sống tinh thần có cốt, hay đang siết đứa con tinh thần phải an theo khuôn mình? Phước báu này tự nuôi mình, hay phải có người để dạy mới thành?$p$),

-- 3.3 Tử Tức phi Khoa → Phúc Đức
($p$Tử Tức$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Phúc Đức** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phúc Đức. Vùng kế thừa tỏa hiển lộ về vùng phước nền — dấu vết sinh thành làm cho phước báu của chủ thể được nhận diện, vai cha-mẹ-tinh-thần thành ánh sáng trên nền an lạc.

**Cách đắc khí**: Người ngoài thấy chiều sâu nội tâm của chủ thể qua chất lượng đứa con tinh thần; phước báu được nhận diện qua dấu nuôi dưỡng. Khoa khí từ vai sáng tạo lan vào nền phước thành thanh danh sạch — vai người ẩn lặng có gu, được tin cậy thầm lặng vì truyền lại tử tế, danh đạo tới qua phẩm chứ không qua sức.

**Cách lệch hướng**: Khoa khí về phước nền hóa thành dùng vai sinh thành để khoe đời sống tinh thần — phòng vệ kiểu cha-mẹ-có-đạo-được-thán-phục, neo cảm giác đủ vào sự công nhận về cách mình nuôi dạy. Bản thể đo phước báu qua tiếng tăm vai sinh thành, đồng nhất an lạc với hình ảnh người tử tế trong mắt cộng đồng.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về phước nền — chủ thể đang có chiều sâu thật được tự nhiên nhìn thấy, hay đang giữ ánh nhìn về vai sinh thành để cảm thấy đủ? An lạc này có còn khi không ai biết mình nuôi tốt thế nào?$p$),

-- 3.4 Tử Tức phi Kỵ → Phúc Đức
($p$Tử Tức$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Phúc Đức** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phúc Đức. Vùng kế thừa nén trọng tâm về vùng phước nền — con cái, học trò, sản phẩm thành dây neo nặng đè lên nền an lạc, sức sáng tạo bám dính vào cảm giác đủ-bên-trong.

**Cách đắc khí**: Chủ thể ở lại lâu với câu hỏi sâu về ý nghĩa của việc sinh thành; vai cha-mẹ-tinh-thần buộc làm việc với phần tối nội tâm thay vì tránh né. Kỵ khí về phước nền thành chiều sâu đạo riêng có khối, có trọng lượng — bài học buông sâu trong vai người tạo dấu, kiên trì với chủ đề nền tảng tinh thần qua khúc khó.

**Cách lệch hướng**: Kỵ khí về phước nền hóa thành lo âu mãn tính về đứa con tinh thần — phòng vệ kiểu cha-mẹ-không-bao-giờ-đủ-yên, neo cảm giác bất an vào việc nuôi dạy. Vòng lặp kiểm tra-không-yên với con/sản phẩm, an lạc nội tâm bị giam trong việc chúng có ổn không; phước nền hóa nỗi lo không gọi tên.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về phước nền — chủ thể đang đào sâu đạo riêng qua nuôi dạy, hay đang dùng nỗi lo về đứa con tinh thần để khỏi ngồi yên? Cảm giác đủ bên trong có còn khi tách khỏi vai người trông coi?$p$),

-- =====================================================================
-- 4. Tử Tức → Điền Trạch
-- =====================================================================

-- 4.1 Tử Tức phi Lộc → Điền Trạch
($p$Tử Tức$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Điền Trạch** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Điền Trạch. Vùng kế thừa rót dòng chảy về vùng nhà cửa và tài sản dài hạn — con cái, sản phẩm, sáng tạo trở thành nguồn bồi đắp nơi ở, không gian gia đình, dấu tích vật chất truyền lại.

**Cách đắc khí**: Việc nuôi dạy và sản phẩm dài hạn gắn vào không gian sống — chủ thể tạo ra một mái ấm có hơi thở của thế hệ kế tiếp, lộc khí thấm vào tổ ấm qua dấu sinh thành. Vai người dựng tổ có gu, tài sản dài hạn dày dần qua từng đứa con tinh thần — không gian nhà thành nơi nuôi và cũng được nuôi lại.

**Cách lệch hướng**: Lộc khí về nhà cửa hóa thành lấy con/sản phẩm làm cớ tích sản — phòng vệ kiểu mua-cho-con-một-mái-ấm, neo dấu sinh thành vào bất động sản. Bản thể tan vào vai người dựng tổ, đồng nhất tự ngã với không gian sở hữu vì con; lộc đáng lẽ là dòng nuôi dưỡng lại hóa kho vật chất ngầm sợ mất.

**Tự xét**: lộc khí từ vùng sinh thành chảy về nhà cửa — chủ thể đang dựng tổ có sinh khí, hay đang dùng đứa con tinh thần để biện minh việc tích kho? Mái nhà này còn là nơi sống, hay đã thành sản nghiệp vì danh nghĩa thế hệ sau?$p$),

-- 4.2 Tử Tức phi Quyền → Điền Trạch
($p$Tử Tức$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Điền Trạch** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Điền Trạch. Vùng kế thừa đẩy sức nắm về vùng nhà cửa và sản nghiệp dài — chủ thể qua việc nuôi dạy có ý dựng cấu trúc cho không gian sống, đặt khung cho tài sản gia đình, định hình lại nơi chốn.

**Cách đắc khí**: Vai sinh thành buộc chủ thể dựng nền vật chất ổn định, đặt cấu trúc cho gia đình — quyền khí từ con/sản phẩm thành lực ổn định Điền Trạch. Chủ thể có cốt khi thiết kế không gian, kỷ luật giữ tổ qua khúc khó, vai người gánh dấu — sản nghiệp dài hạn được dựng có chủ đích vì có người trông cậy.

**Cách lệch hướng**: Quyền khí về nhà cửa hóa thành áp khung lên không gian gia đình — phòng vệ kiểu cha-mẹ-quản-cả-chiếc-tô, neo vai sinh thành vào việc kiểm soát nề nếp nhà. Vòng lặp đặt luật cho mọi góc, không gian sống hóa nơi siết khuôn, đứa con tinh thần và người nhà đều phải chen vào cấu trúc chủ thể tự dựng.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên nhà cửa — chủ thể đang dựng tổ có cốt, hay đang biến không gian sống thành khung kỷ luật nhân danh nuôi dạy? Mái nhà này còn thở, hay đã thành cấu trúc cứng?$p$),

-- 4.3 Tử Tức phi Khoa → Điền Trạch
($p$Tử Tức$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Điền Trạch** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Điền Trạch. Vùng kế thừa tỏa hiển lộ về vùng nhà cửa — dấu vết sinh thành làm cho không gian gia đình được nhận diện, vai cha-mẹ-tinh-thần thành ánh sáng trên tài sản dài hạn.

**Cách đắc khí**: Mái ấm chủ thể dựng được người ngoài nhìn thấy qua dấu nuôi dưỡng — không gian có gu vì có hơi thở thế hệ kế tiếp. Khoa khí từ vai sinh thành tô sáng tài sản dài hạn thành dấu phẩm có chứng, vai người ẩn lặng có gu trong việc tạo nơi chốn — danh tới qua phẩm tổ ấm chứ không qua sức khoe nhà.

**Cách lệch hướng**: Khoa khí về nhà cửa hóa thành phô không gian sống vì con/sản phẩm — phòng vệ kiểu nhà-đẹp-cho-con-tự-hào, neo vai sinh thành vào hình ảnh mái ấm gương mẫu. Bản thể đo dấu sinh thành qua việc nhà mình được khen, đồng nhất tự ngã với cảnh nhà có thế hệ sau quây quần — danh hóa lớp vỏ thay cho hơi thở.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về nhà cửa — chủ thể đang dựng tổ có thanh tự nhiên, hay đang giữ hình ảnh mái ấm để vai sinh thành có chỗ tỏa? Không gian này còn là nơi sống thật, hay đã thành sân khấu thế hệ?$p$),

-- 4.4 Tử Tức phi Kỵ → Điền Trạch
($p$Tử Tức$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Điền Trạch** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Điền Trạch. Vùng kế thừa nén trọng tâm về vùng nhà cửa — con cái, sản phẩm, sáng tạo thành dây neo nặng đè lên không gian sống, dấu sinh thành bám dính vào bất động sản và tài sản dài hạn.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề tổ ấm cho thế hệ sau, kiên trì gìn giữ không gian gia đình qua khúc khó; vai sinh thành có chiều sâu trách nhiệm với nền vật chất. Kỵ khí về nhà cửa thành công cuộc dựng dấu tích lâu dài có khối — bài học buông sâu trong việc vừa nuôi vừa giữ, vừa truyền vừa neo.

**Cách lệch hướng**: Kỵ khí về nhà cửa hóa thành ám ảnh giữ tổ vì con/sản phẩm — phòng vệ kiểu cha-mẹ-không-buông-mái-nhà, neo vai sinh thành vào tài sản không gian. Vòng lặp kiểm tra-không-yên với mỗi góc nhà, đứa con tinh thần biến thành lý do giữ thay vì lý do sống; tổ ấm hóa khối nặng đeo bám tự ngã.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về nhà cửa — chủ thể đang dựng dấu tích đáng giá cho thế hệ sau, hay đang dùng con/sản phẩm để biện minh việc không buông được tài sản? Không gian này nuôi mình, hay mình đang nuôi nó?$p$),

-- =====================================================================
-- 5. Tử Tức → Quan Lộc
-- =====================================================================

-- 5.1 Tử Tức phi Lộc → Quan Lộc
($p$Tử Tức$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Quan Lộc** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Quan Lộc. Vùng kế thừa rót dòng chảy về vùng sự nghiệp — sản phẩm, đứa con tinh thần, học trò trở thành dấu ấn nghề nghiệp; sức sáng tạo thấm thành phẩm chất công việc, dấu sinh thành lan vào con đường nghề.

**Cách đắc khí**: Sự nghiệp được nuôi bởi cái chủ thể tạo ra — mỗi tác phẩm, mỗi đệ tử thành cột mốc nghề. Lộc khí từ vai sinh thành thấm vào Quan Lộc thành thanh danh nghề có gốc, vai người ẩn lặng có gu trong việc làm — danh chuyên môn tới qua chất lượng đứa con tinh thần, không qua tự khoe.

**Cách lệch hướng**: Lộc khí về sự nghiệp hóa thành chỉ làm việc qua dạng đẻ ra cái mới — phòng vệ kiểu phải-tạo-mới-mới-đáng-được-trả-công, neo vai sáng tạo vào nhịp sản xuất. Bản thể tan vào vai người liên tục cho ra sản phẩm, đồng nhất giá trị nghề với khả năng đẻ; ngừng sinh thành là ngừng có chỗ, lộc nghề biến thành nỗi sợ cạn.

**Tự xét**: lộc khí từ vùng sinh thành chảy về nghề — chủ thể đang có dấu ấn nghề tự nhiên qua thứ mình tạo ra, hay đang đẻ liên tục để sự nghiệp khỏi hụt? Nghề này có còn khi không có sản phẩm mới?$p$),

-- 5.2 Tử Tức phi Quyền → Quan Lộc
($p$Tử Tức$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Quan Lộc** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Quan Lộc. Vùng kế thừa đẩy sức nắm về vùng sự nghiệp — chủ thể qua việc tạo sản phẩm, dạy học trò có ý đặt khung cho con đường nghề, dụng vai sinh thành để dựng cấu trúc chuyên môn.

**Cách đắc khí**: Sản phẩm và đệ tử buộc chủ thể nâng cấp tay nghề, đặt chuẩn cho công việc — quyền khí từ vai sáng tạo thành lực dựng phương pháp luận, dấu chuyên gia. Chủ thể có cốt khi điều phối dự án, kỷ luật nghề qua khúc khó, vai người gánh dấu — sự nghiệp được dựng có chủ đích nhờ trách nhiệm với đứa con tinh thần.

**Cách lệch hướng**: Quyền khí về sự nghiệp hóa thành áp khung lên cộng sự qua danh nghĩa người tạo — phòng vệ kiểu người sáng lập-không-buông-tay, neo vai sinh thành vào việc kiểm soát mọi quyết định nghề. Vòng lặp tự ôm hết, không tin người khác làm với đứa con tinh thần, sự nghiệp hóa lãnh địa cá nhân siết chặt thay vì cấu trúc mở.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên nghề — chủ thể đang dựng cấu trúc chuyên môn có cốt, hay đang siết để sản phẩm phải đi đúng khuôn mình muốn? Sự nghiệp này có thở khi mình không nắm hết?$p$),

-- 5.3 Tử Tức phi Khoa → Quan Lộc
($p$Tử Tức$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Quan Lộc** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Quan Lộc. Vùng kế thừa tỏa hiển lộ về vùng sự nghiệp — dấu ấn qua sản phẩm, học trò, đứa con tinh thần trở thành thanh danh nghề; vai sinh thành hóa ánh sáng trên con đường chuyên môn.

**Cách đắc khí**: Tác phẩm chủ thể tạo ra thay mình lên tiếng trong nghề; đệ tử kế cận thành chứng cho phẩm chuyên môn. Khoa khí từ vai sinh thành lan vào Quan Lộc thành thanh danh sạch — vai người ẩn lặng có gu, danh nghề tới qua chất lượng đứa con tinh thần chứ không qua quảng bá, được tin cậy thầm lặng trong cộng đồng chuyên môn.

**Cách lệch hướng**: Khoa khí về nghề hóa thành sống vì uy tín đứa con tinh thần — phòng vệ kiểu danh-nhờ-tác-phẩm, neo tự ngã chuyên môn vào việc sản phẩm đẹp lên truyền thông. Bản thể đo phẩm nghề qua giải thưởng cho dự án, đồng nhất danh chuyên gia với cái nhìn người ngoài về đứa con tinh thần — sản phẩm tan thì danh nghề cũng tan.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về nghề — chủ thể đang có thanh chuyên môn thật qua phẩm tự nhiên, hay đang sống bằng ánh sáng tác phẩm vay? Cốt cách nghề có còn khi đứa con tinh thần không còn sáng?$p$),

-- 5.4 Tử Tức phi Kỵ → Quan Lộc
($p$Tử Tức$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Quan Lộc** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Quan Lộc. Vùng kế thừa nén trọng tâm về vùng sự nghiệp — sản phẩm, đệ tử, đứa con tinh thần thành dây neo nặng đè lên con đường nghề, dấu sinh thành bám dính vào sự nghiệp không buông được.

**Cách đắc khí**: Chủ thể ở lại lâu với một dòng tác phẩm, không lướt qua thể loại; có khả năng làm việc sâu với một đứa con tinh thần qua nhiều năm. Vai sáng tạo có chiều sâu trách nhiệm với chuyên môn — kỵ khí về nghề thành chiều sâu cốt cách thợ, bài học buông sâu trong sự nghiệp, kiên trì với một dự án qua khúc khó nhất.

**Cách lệch hướng**: Kỵ khí về nghề hóa thành ám ảnh phải hoàn thiện đứa con tinh thần — phòng vệ kiểu không-bao-giờ-đủ-tốt, neo vai sinh thành vào sản phẩm chưa xong. Vòng lặp kiểm tra-sửa-mãi với một dự án, sự nghiệp hóa nhà tù vì chính cái mình đẻ ra; chấn thương về xứng đáng nén trong vai người tạo, không cho phép chuyển hướng nghề.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về nghề — chủ thể đang có chiều sâu chuyên môn thật, hay đang ở lại với dự án này để khỏi đối diện cốt cách nghề trống? Cái ai bên trong vẫn quan sát có thấy đường rời đứa con tinh thần đã trưởng thành?$p$),

-- =====================================================================
-- 6. Tử Tức → Nô Bộc
-- =====================================================================

-- 6.1 Tử Tức phi Lộc → Nô Bộc
($p$Tử Tức$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Nô Bộc** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Nô Bộc. Vùng kế thừa rót dòng chảy về vùng bạn bè và đồng đội — sản phẩm, học trò, đứa con tinh thần thành cầu nối với vòng quan hệ ngang, dấu sinh thành lan thành mạng lưới đồng hành.

**Cách đắc khí**: Đứa con tinh thần kéo về những người cùng tần số; sản phẩm thành lý do gặp gỡ tự nhiên, đệ tử thành mạng lưới đồng đội theo thời gian. Lộc khí từ vai sinh thành thấm vào Nô Bộc thành tin cậy thầm lặng — vốn quan hệ bồi đắp dài, vai người ẩn lặng có gu trong cộng đồng, bạn bè đến qua chất lượng việc mình tạo ra.

**Cách lệch hướng**: Lộc khí về Nô Bộc hóa thành chỉ kết bạn qua dạng cộng tác — phòng vệ kiểu chỉ-thân-được-khi-cùng-làm-cùng-tạo, neo quan hệ ngang vào vai sản xuất. Bản thể tan vào vai người-tạo-cho-tập-thể, đồng nhất tự ngã trong vòng bạn với vai sinh thành; không có dự án thì không biết kết bạn kiểu gì khác.

**Tự xét**: lộc khí từ vùng sinh thành chảy về bạn bè — chủ thể đang có quan hệ ngang sâu qua việc cùng tạo, hay đang dùng đứa con tinh thần làm cớ giữ chân người khác? Tình bạn này có còn khi không cùng dự án nữa?$p$),

-- 6.2 Tử Tức phi Quyền → Nô Bộc
($p$Tử Tức$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Nô Bộc** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Nô Bộc. Vùng kế thừa đẩy sức nắm về vùng bạn bè và cộng đồng — chủ thể qua sản phẩm, vai dạy bảo có ý dựng cấu trúc cho vòng đồng đội, dụng vai sinh thành để định hình lại tương quan ngang.

**Cách đắc khí**: Đứa con tinh thần buộc chủ thể tổ chức lại đội ngũ, đặt vai trò cho người cộng tác — quyền khí từ vai sáng tạo thành lực dựng cộng đồng có cốt. Chủ thể có lực mời gọi, phân vai trong nhóm dự án, kỷ luật quan hệ ngang qua khúc khó — vai trưởng nhóm có chiều, dụng quyền lên tập thể qua trung gian sản phẩm chung.

**Cách lệch hướng**: Quyền khí về Nô Bộc hóa thành áp khung lên bạn bè qua danh nghĩa người tạo — phòng vệ kiểu người sáng lập-quản-cộng-đồng, neo cái tôi vào vai dẫn dắt nhóm. Vòng lặp đặt luật cho mọi cộng tác, đứa con tinh thần thành cớ kiểm soát người ngang, quan hệ bạn bè hóa cấu trúc trên-dưới ngầm vì mình là người sinh ra dự án.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên bạn bè — chủ thể đang dựng cộng đồng có cấu trúc, hay đang dùng vai người tạo để siết người ngang? Cộng đồng này có thở khi mình không là người duy nhất nắm sản phẩm?$p$),

-- 6.3 Tử Tức phi Khoa → Nô Bộc
($p$Tử Tức$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Nô Bộc** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Nô Bộc. Vùng kế thừa tỏa hiển lộ về vùng bạn bè — sản phẩm, đệ tử, đứa con tinh thần làm cho chủ thể được cộng đồng nhận diện, vai sinh thành thành thanh danh trong vòng đồng đội.

**Cách đắc khí**: Bạn bè và cộng đồng nghề thấy chủ thể qua chất lượng đứa con tinh thần; đệ tử kế cận thành chứng cho vai người dạy trong nhóm. Khoa khí từ vai sinh thành lan vào Nô Bộc thành tin cậy thầm lặng — vai người ẩn lặng có gu, được mời vào vòng đồng đẳng vì phẩm việc mình truyền lại, danh ngang tới qua dấu nuôi dưỡng.

**Cách lệch hướng**: Khoa khí về Nô Bộc hóa thành phô đứa con tinh thần để lấy vị thế trong bạn bè — phòng vệ kiểu khoe-tác-phẩm-trong-nhóm, neo vai ngang vào sự công nhận từ đồng đội. Bản thể đo vị trí xã hội qua việc nhóm có nhắc tên sản phẩm mình không, đồng nhất tự ngã ngang với hình ảnh người tạo dấu trong cộng đồng.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về bạn bè — chủ thể đang có thanh tự nhiên trong vòng ngang, hay đang giữ hình ảnh người sáng tạo để có chỗ ngồi? Tình bạn có còn khi không ai trong nhóm biết tới đứa con tinh thần này?$p$),

-- 6.4 Tử Tức phi Kỵ → Nô Bộc
($p$Tử Tức$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Nô Bộc** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Nô Bộc. Vùng kế thừa nén trọng tâm về vùng bạn bè — sản phẩm, đệ tử, đứa con tinh thần thành dây neo nặng đè lên quan hệ ngang, dấu sinh thành bám dính vào vòng cộng tác không gỡ ra được.

**Cách đắc khí**: Chủ thể ở lại lâu với một nhóm cộng tác qua đứa con tinh thần chung; có khả năng làm việc sâu với chủ đề tin-được-ai-không trong vai sáng tạo. Kỵ khí về bạn bè thành chiều sâu trung thành có khối — bài học buông sâu trong vai người tạo, kiên trì với cộng sự qua khúc khó nhất của dự án dài.

**Cách lệch hướng**: Kỵ khí về Nô Bộc hóa thành ám ảnh ai-thật-lòng-với-đứa-con-tinh-thần — phòng vệ kiểu cha-mẹ-không-tin-ai-yêu-con-mình-bằng-mình, neo vai sinh thành vào nỗi sợ phản bội. Vòng lặp kiểm tra-không-yên với cộng sự, dấu sinh thành thành lý do tách dần khỏi nhóm; chấn thương về phụ bạc nén kín trong vai người tạo.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về bạn bè — chủ thể đang có chiều sâu cộng tác thật, hay đang dùng đứa con tinh thần để dò lòng người ngang? Cộng đồng này có còn nguyên khi mình thôi nghi ngờ?$p$),

-- =====================================================================
-- 7. Tử Tức → Thiên Di
-- =====================================================================

-- 7.1 Tử Tức phi Lộc → Thiên Di
($p$Tử Tức$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Thiên Di** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Thiên Di. Vùng kế thừa rót dòng chảy về vùng giao thoa với thế giới ngoài — con cái, sản phẩm, đệ tử thành kênh đưa chủ thể bước ra, dấu sinh thành lan thành cánh cửa môi trường rộng.

**Cách đắc khí**: Đứa con tinh thần đẩy chủ thể đi xa hơn vùng quen thuộc; sản phẩm thành lý do dịch chuyển, đệ tử thành cầu sang môi trường mới. Lộc khí từ vai sinh thành thấm vào Thiên Di thành duyên đi-đến tự nhiên — vai người ẩn lặng có gu khi ra ngoài, vốn xã hội bồi đắp dài qua dấu việc mình tạo lan tới các vùng đời sống khác.

**Cách lệch hướng**: Lộc khí về Thiên Di hóa thành chỉ ra ngoài được khi mang đứa con tinh thần — phòng vệ kiểu chỉ-đi-khi-có-sản-phẩm-bảo-chứng, neo vai ngoại giao vào tác phẩm trên tay. Bản thể tan vào vai người-mang-dấu-đi-trình, đồng nhất tự ngã ngoài đời với việc đẻ ra cái gì để giới thiệu, không có thì ngại ra.

**Tự xét**: lộc khí từ vùng sinh thành chảy về môi trường ngoài — chủ thể đang được đứa con tinh thần đưa đi xa hơn cốt cách, hay đang vay dấu sinh thành làm hộ chiếu? Mình có dám ra ngoài khi không có sản phẩm bên?$p$),

-- 7.2 Tử Tức phi Quyền → Thiên Di
($p$Tử Tức$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Thiên Di** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Thiên Di. Vùng kế thừa đẩy sức nắm về vùng môi trường ngoài — chủ thể qua sản phẩm, đệ tử có ý đặt khung cho cách mình hiện diện ngoài đời, dụng vai sinh thành để định hình lại không gian xã hội.

**Cách đắc khí**: Đứa con tinh thần buộc chủ thể tự đặt vị trí ngoài đời, có lực dẫn cuộc nói chuyện, có cốt khi nhập vào không gian lạ. Quyền khí từ vai sáng tạo thành lực dựng vị thế Thiên Di — chủ thể không khúm núm khi gặp môi trường mới vì có sản phẩm/học trò làm cấu trúc nâng đỡ, vai diễn xã hội có cốt.

**Cách lệch hướng**: Quyền khí về Thiên Di hóa thành chỉ mạnh khi đứng trước người lạ với danh nghĩa người tạo — phòng vệ kiểu không-có-tác-phẩm-thì-không-biết-mình-là-ai, neo vai ngoài vào dấu sinh thành. Vòng lặp phải đẻ thêm để có chỗ đứng ngoài, môi trường rộng hóa sân khấu tiếp diễn vai người sáng tạo, không ra được khỏi vai để chỉ là mình.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên môi trường ngoài — chủ thể đang dựng vị thế ngoài đời có cốt, hay đang dùng đứa con tinh thần để khỏi thành trống ngoài đó? Cốt cách bản mệnh có còn lực khi không cầm sản phẩm bước ra?$p$),

-- 7.3 Tử Tức phi Khoa → Thiên Di
($p$Tử Tức$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Thiên Di** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Thiên Di. Vùng kế thừa tỏa hiển lộ về vùng môi trường ngoài — sản phẩm, đệ tử, đứa con tinh thần thành kênh khiến chủ thể được người lạ nhận diện, vai sinh thành mang ánh sáng đi xa.

**Cách đắc khí**: Chủ thể được cộng đồng rộng biết tới qua chất lượng đứa con tinh thần; danh đi xa qua đệ tử, qua tác phẩm, qua truyền miệng dấu việc mình truyền lại. Khoa khí từ vai sinh thành lan vào Thiên Di thành thanh danh sạch ngoài đời — vai người ẩn lặng có gu, danh tới qua phẩm chứ không qua phô, được nhắc tên ở những vùng mình chưa bước chân tới.

**Cách lệch hướng**: Khoa khí về Thiên Di hóa thành phô tác phẩm để có vị thế chốn lạ — phòng vệ kiểu trình-danh-thiếp-bằng-đứa-con-tinh-thần, neo tự ngã ngoài đời vào dấu sản phẩm. Bản thể đo vị trí xã hội qua việc người ngoài có biết đệ tử mình không, đồng nhất danh ngoại giao với hình ảnh người tạo dấu — danh treo lên đứa con tinh thần thay vì lên cốt cách.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về môi trường ngoài — chủ thể đang có thanh tự nhiên qua phẩm, hay đang sống bằng cái nhìn người lạ về sản phẩm? Bản thể có còn được nhận diện khi danh thiếp này không có?$p$),

-- 7.4 Tử Tức phi Kỵ → Thiên Di
($p$Tử Tức$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Thiên Di** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Thiên Di. Vùng kế thừa nén trọng tâm về vùng môi trường ngoài — con cái, sản phẩm, đệ tử thành dây neo nặng đè lên cách chủ thể bước ra đời, dấu sinh thành bám dính vào không gian xã hội.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề mang đứa con tinh thần đi giới thiệu, kiên trì với một thị trường, một cộng đồng rộng qua khúc khó. Vai sinh thành có chiều sâu trách nhiệm với việc tác phẩm gặp người ngoài — kỵ khí về Thiên Di thành công cuộc chăm chút dấu mình ra môi trường, bài học buông sâu trong việc giới thiệu chậm có cốt.

**Cách lệch hướng**: Kỵ khí về Thiên Di hóa thành sợ ra ngoài vì sản phẩm chưa hoàn — phòng vệ kiểu cha-mẹ-bảo-vệ-con-khỏi-thế-giới, neo vai sinh thành vào nỗi lo môi trường lạ. Vòng lặp giấu đi sửa lại không dám trình, đứa con tinh thần thành cớ ở lại trong vùng quen; chấn thương về bị đánh giá nén kín trong vai người tạo, không cho ra ngoài đủ.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về môi trường ngoài — chủ thể đang có chiều sâu chăm chút việc trình diện, hay đang dùng việc bảo vệ đứa con tinh thần để khỏi đối diện người lạ? Cốt cách có còn nguyên khi mình bước ra mà chưa cầm gì cả?$p$),

-- =====================================================================
-- 8. Tử Tức → Tật Ách
-- =====================================================================

-- 8.1 Tử Tức phi Lộc → Tật Ách
($p$Tử Tức$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Tật Ách** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tật Ách. Vùng kế thừa rót dòng chảy về vùng thân thể và phần ngầm — việc nuôi dạy, sáng tạo, sinh lực thấm vào sức khỏe và tầng vô thức, dấu sinh thành lan thành mạch dưỡng cơ thể.

**Cách đắc khí**: Việc tạo ra cái mới và việc nuôi dưỡng thành liều thuốc cho thân — chủ thể khỏe lên qua các đợt sáng tác, qua vai chăm sóc đứa con tinh thần. Lộc khí từ vùng sinh thành thấm vào thân thể thành sinh khí có dòng, sinh lực và sáng tạo cộng hưởng — cơ thể được nuôi qua chính dấu mình tạo ra, mạch ngầm lan dần từ trong.

**Cách lệch hướng**: Lộc khí về thân hóa thành chỉ thấy mình sống khi đang đẻ — phòng vệ kiểu không-tạo-thì-tắt-mất, neo sinh khí vào nhịp sản xuất. Bản thể tan vào vòng lặp đẻ-rồi-nghỉ-rồi-đẻ-tiếp, đồng nhất sức khỏe với việc liên tục có đứa con tinh thần mới; ngừng sinh thành thì cơ thể uể oải không gọi tên được.

**Tự xét**: lộc khí từ vùng sinh thành chảy về thân — chủ thể đang được nuôi qua việc sáng tạo, hay đang dùng việc đẻ liên tục để khỏi đối diện thân thể trống? Cơ thể này có còn sức khi không có dự án mới?$p$),

-- 8.2 Tử Tức phi Quyền → Tật Ách
($p$Tử Tức$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Tật Ách** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tật Ách. Vùng kế thừa đẩy sức nắm về vùng thân và phần ngầm — chủ thể qua việc nuôi dạy, sáng tạo có ý đặt khung cho cơ thể và đời sống bản năng, dụng vai sinh thành để dựng kỷ luật thân.

**Cách đắc khí**: Trách nhiệm với đứa con tinh thần buộc chủ thể chăm thân có cấu trúc — quyền khí từ vai sáng tạo thành lực kỷ luật ngủ-ăn-tập, đầu tư bản năng vào kênh dài. Chủ thể có cốt khi quản nhịp sinh học vì có người trông cậy, vai người gánh dấu — thân thể được rèn có chủ đích nhờ vai sinh thành.

**Cách lệch hướng**: Quyền khí về thân hóa thành siết cơ thể vì danh nghĩa nuôi dạy — phòng vệ kiểu cha-mẹ-không-được-ốm, neo vai sinh thành vào việc đè ép thân thể. Vòng lặp ép thân chạy đua theo nhu cầu đứa con tinh thần, sinh lực bị quản như tài nguyên sản xuất, cơ thể hóa khung kỷ luật cứng đè lên bản năng.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên thân — chủ thể đang dựng kỷ luật thân có cốt, hay đang ép cơ thể chạy theo đứa con tinh thần? Thân thể này có thở khi mình thôi gánh dấu một chốc?$p$),

-- 8.3 Tử Tức phi Khoa → Tật Ách
($p$Tử Tức$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Tật Ách** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tật Ách. Vùng kế thừa tỏa hiển lộ về vùng thân và phần ngầm — sản phẩm, đệ tử, đứa con tinh thần làm cho cách chủ thể chăm sóc thân được nhận diện, vai sinh thành thành dấu phẩm trên đời sống bản năng.

**Cách đắc khí**: Chủ thể có thần thái sạch khi đang nuôi dạy hoặc sáng tạo — đứa con tinh thần làm thân thể tỏa khí, vai sinh thành tô sáng diện mạo. Khoa khí lan vào Tật Ách thành sự chăm sóc thân có gu, vai người ẩn lặng có gu trong cách chăm cơ thể, sinh lực hiển lộ qua phẩm chứ không qua sức.

**Cách lệch hướng**: Khoa khí về thân hóa thành dùng vai sinh thành để khoe sức bền — phòng vệ kiểu cha-mẹ-không-bao-giờ-mệt, neo hình ảnh thân thể vào dấu sáng tạo. Bản thể đo sức khỏe qua việc người ngoài thấy mình trông khỏe khi đang đẻ ra, đồng nhất diện mạo với vai người tạo dấu — thân thể trở thành sân khấu phẩm sinh thành.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về thân — chủ thể đang có thần thái thật từ phẩm sống, hay đang giữ hình ảnh khỏe vì người-tạo-không-được-mỏi? Cơ thể này có được nghỉ khi không ai nhìn?$p$),

-- 8.4 Tử Tức phi Kỵ → Tật Ách
($p$Tử Tức$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Tật Ách** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tật Ách. Vùng kế thừa nén trọng tâm về vùng thân và phần ngầm — con cái, sản phẩm, đệ tử thành dây neo nặng đè lên cơ thể và tầng vô thức, dấu sinh thành bám dính vào sinh lực không buông được.

**Cách đắc khí**: Chủ thể ở lại lâu với câu hỏi sâu về thân thể trong vai sáng tạo, kiên trì với việc chăm sóc cơ thể qua các đợt sinh thành. Kỵ khí về Tật Ách thành chiều sâu hiểu cơ chế thân — bài học buông sâu trong cách dụng sinh lực, vai người tạo không lướt qua tín hiệu cơ thể, lắng nghe phần ngầm qua công việc nuôi dưỡng.

**Cách lệch hướng**: Kỵ khí về thân hóa thành ám ảnh đứa con tinh thần làm hỏng thân mình — phòng vệ kiểu cha-mẹ-kiệt-mà-không-dám-dừng, neo vai sinh thành vào nỗi mệt không gọi tên. Vòng lặp dồn sinh lực cho dự án rồi than mệt, đứa con tinh thần thành lý do thân thể không được ngủ; chấn thương về tự bỏ rơi nén kín trong vai người tạo dấu.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về thân — chủ thể đang đào sâu hiểu cơ thể qua vai nuôi dưỡng, hay đang dùng đứa con tinh thần để biện minh việc không chăm thân? Sinh lực này còn là của mình, hay đã thành nhiên liệu cho việc đẻ?$p$),

-- =====================================================================
-- 9. Tử Tức → Tài Bạch
-- =====================================================================

-- 9.1 Tử Tức phi Lộc → Tài Bạch
($p$Tử Tức$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Tài Bạch** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Tài Bạch. Vùng kế thừa rót dòng chảy về vùng tiền tài — sản phẩm, đứa con tinh thần, đệ tử trở thành nguồn thu, dấu sinh thành thấm thành dòng tiền không gồng để có.

**Cách đắc khí**: Tác phẩm tự đẻ ra tiền theo thời gian; đệ tử và sản phẩm thành kênh tài chính có dòng riêng. Lộc khí từ vai sáng tạo thấm vào Tài Bạch thành tiền tới qua phẩm — vai người ẩn lặng có gu, vốn dày dần qua từng đứa con tinh thần. Đây là cách dụng tài qua dấu, qua sinh thành — tiền đến mà không cầu, lộc về qua kênh nuôi dưỡng.

**Cách lệch hướng**: Lộc khí về Tài Bạch hóa thành chỉ kiếm được khi đẻ liên tục — phòng vệ kiểu thu-nhập-phụ-thuộc-nhịp-sản-xuất, neo dòng tiền vào tốc độ đứa con tinh thần ra. Bản thể tan vào vai người-bán-thứ-mình-tạo, đồng nhất giá trị tài chính với khả năng đẻ; chậm sinh thành là cảm giác nghèo, lộc nuôi hóa nỗi sợ cạn dòng.

**Tự xét**: lộc khí từ vùng sinh thành chảy về tiền tài — chủ thể đang được nuôi tài chính qua việc tạo ra, hay đang đẻ vì sợ hết tiền? Dòng thu này có còn khi mình nghỉ tay một mùa?$p$),

-- 9.2 Tử Tức phi Quyền → Tài Bạch
($p$Tử Tức$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Tài Bạch** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Tài Bạch. Vùng kế thừa đẩy sức nắm về vùng tiền tài — chủ thể qua sản phẩm, đệ tử có ý đặt khung cho dòng tiền, dụng vai sinh thành để dựng cấu trúc tài chính.

**Cách đắc khí**: Sản phẩm và đệ tử buộc chủ thể đặt giá có cấu trúc, dựng mô hình thu — quyền khí từ vai sáng tạo thành lực điều phối dòng tiền có cốt. Chủ thể có lực thương lượng cho tác phẩm, kỷ luật tài chính qua khúc khó, đầu tư bản năng vào kênh dài — vốn được dựng có chủ đích nhờ trách nhiệm với đứa con tinh thần.

**Cách lệch hướng**: Quyền khí về Tài Bạch hóa thành áp khung định giá lên đứa con tinh thần — phòng vệ kiểu phải-quy-mọi-thứ-ra-tiền, neo vai sinh thành vào việc kiểm soát giá trị bằng số. Vòng lặp tự đặt mức không buông, dòng tiền hóa khung siết, sản phẩm bị bóp méo theo mô hình thu thay vì giữ phẩm — quyền dụng tài qua vai người tạo thành cứng.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên tiền tài — chủ thể đang dựng cấu trúc tài chính có cốt, hay đang siết đứa con tinh thần phải sinh đủ số? Tiền này có còn là dòng nuôi, hay đã thành thước đo duy nhất cho phẩm sinh ra?$p$),

-- 9.3 Tử Tức phi Khoa → Tài Bạch
($p$Tử Tức$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Tài Bạch** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Tài Bạch. Vùng kế thừa tỏa hiển lộ về vùng tiền tài — sản phẩm, đệ tử, đứa con tinh thần làm cho cách dụng tiền của chủ thể được nhận diện, dấu sinh thành tô sáng dòng tài chính.

**Cách đắc khí**: Chất lượng đứa con tinh thần khiến tài tinh được công nhận — chủ thể có giá sạch, được trả xứng đáng vì phẩm sản phẩm. Khoa khí từ vai sáng tạo lan vào Tài Bạch thành thanh danh tài chính có gốc, vai người ẩn lặng có gu trong việc định giá phẩm mình tạo, vốn quan hệ tài chính bồi đắp dài qua dấu sinh thành.

**Cách lệch hướng**: Khoa khí về Tài Bạch hóa thành sống vì giá thị trường của đứa con tinh thần — phòng vệ kiểu phải-được-trả-cao-mới-xứng, neo tự ngã tài chính vào con số định giá sản phẩm. Bản thể đo phẩm sinh thành qua việc người ngoài trả bao nhiêu, đồng nhất danh tài với mức giá đứa con tinh thần — danh hóa lớp vỏ trên vai sáng tạo.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về tiền tài — chủ thể đang có danh tài tự nhiên qua phẩm, hay đang sống bằng giá thị trường gán cho đứa con tinh thần? Phẩm sinh thành có còn nguyên khi không ai trả gì?$p$),

-- 9.4 Tử Tức phi Kỵ → Tài Bạch
($p$Tử Tức$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Tài Bạch** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Tài Bạch. Vùng kế thừa nén trọng tâm về vùng tiền tài — con cái, sản phẩm, đệ tử thành dây neo nặng đè lên dòng thu, dấu sinh thành bám dính vào tài chính không buông được.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề kinh tế của đứa con tinh thần, kiên trì xây mô hình thu chậm có gốc; vai sinh thành có chiều sâu trách nhiệm với nền tài chính dài. Kỵ khí về Tài Bạch thành chiều sâu cốt cách thợ trong định giá — bài học buông sâu trong cách dụng tiền cho dấu sinh thành, không lướt qua, không cắt vội.

**Cách lệch hướng**: Kỵ khí về tiền tài hóa thành ám ảnh chu cấp đứa con tinh thần — phòng vệ kiểu cha-mẹ-không-cho-phép-mình-thiếu-vì-con, neo dòng tiền vào nỗi sợ không nuôi nổi. Vòng lặp tích để dành cho sản phẩm chưa xong, tài chính cá nhân hóa nhiên liệu cho đứa con tinh thần; chấn thương về thiếu thốn nén kín trong vai người tạo dấu, không cho phép đủ.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về tiền tài — chủ thể đang có chiều sâu nuôi đúng dấu, hay đang dùng nỗi lo cho đứa con tinh thần để khỏi cho mình đủ? Dòng tiền này còn là dòng nuôi, hay đã thành dây neo?$p$),

-- =====================================================================
-- 10. Tử Tức → Tử Tức (TỰ HÓA)
-- =====================================================================

-- 10.1 Tử Tức tự hóa Lộc
($p$Tử Tức$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Tử Tức tự hóa Lộc** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính vùng kế thừa. Dòng phước không lan ra cung khác, mà tự sinh tự dưỡng trong chính dấu sinh thành — sức sáng tạo nuôi sức sáng tạo, đứa con tinh thần này thành mảnh đất cho đứa con tinh thần kế tiếp.

**Cách đắc khí**: Vùng kế thừa tự đầy, không gồng để tạo; mỗi tác phẩm xong thành chất liệu cho cái mới, mỗi học trò nên người mở đường cho thế hệ tiếp. Lộc khí thấm vào chính vai sinh thành — chủ thể an với tốc độ mình đẻ, không so với ai, dòng sáng tạo có nhịp riêng tự đầy tự cạn không phô.

**Cách lệch hướng**: Lộc khí trầm trong vùng kế thừa, hóa thành chỉ-đẻ-cho-mình-xem — phòng vệ kiểu khép kín có duyên trong xưởng, đủ với việc tạo mà không cần ai nhận. Bản thể nuôi đứa con tinh thần quá kỹ, ngại đưa ra ngoài, vòng lặp tự sinh tự thưởng không kết được khí với đời, dấu sinh thành ở mãi trong phòng riêng.

**Tự xét**: lộc khí về tới vùng sinh thành rồi ở lại — chủ thể đang có dòng sáng tạo có nhịp riêng, hay đang khép xưởng để khỏi đối diện ai nhận? Đứa con tinh thần này có cần được sống ngoài, hay mình đang giữ nó lại làm gì?$p$),

-- 10.2 Tử Tức tự hóa Quyền
($p$Tử Tức$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Tử Tức tự hóa Quyền** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính vùng kế thừa. Sức nắm không tỏa ra cung khác, mà tự dồn vào trong vai sinh thành — chủ thể tự đặt khung cho tác phẩm, tự dựng cấu trúc cho cách nuôi dạy, không đợi mô hình ngoài.

**Cách đắc khí**: Vùng kế thừa tự định hình, có cốt có khung — chủ thể tự đặt phương pháp luận cho việc tạo, kỷ luật sản xuất không cần ai duyệt. Tự ngã trong vai người sinh thành có lực tự dẫn, vai diễn xã hội rõ phẩm — quyền khí dụng lên chính cách mình đẻ thành bản lĩnh thợ không phô.

**Cách lệch hướng**: Quyền khí dội ngược trong vùng kế thừa, hóa thành tự đòi hỏi quá tay với đứa con tinh thần — phòng vệ kiểu siết tác phẩm-không-bao-giờ-đủ, neo vai sinh thành vào tiêu chuẩn cá nhân khắc nghiệt. Vòng lặp tự kiểm tra-không-yên với mỗi nét, vai người tạo hóa giáp cứng, dễ lệch thành tự cô lập trong xưởng mình tự dựng.

**Tự xét**: quyền khí về tới vùng sinh thành rồi đè vào — chủ thể đang dựng phương pháp luận sáng tạo có cốt, hay đang tự siết để tác phẩm khỏi mềm? Khung mình tự đặt cho việc đẻ còn là chỗ đứng, hay đã hóa ngục trong vai người tạo?$p$),

-- 10.3 Tử Tức tự hóa Khoa
($p$Tử Tức$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Tử Tức tự hóa Khoa** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính vùng kế thừa. Sự hiển lộ không phóng ra cung khác, mà tự chiêm ngưỡng nội tại trong vai sinh thành — chủ thể tự thấy đứa con tinh thần mình có phẩm, tự nuôi hình ảnh tác phẩm từ trong ra.

**Cách đắc khí**: Vùng kế thừa tự có thanh, dấu sinh thành lộ phẩm mà không phô; chủ thể đứng trong xưởng mà thần thái sạch, không cần ai khen tác phẩm trước. Vai người ẩn lặng có gu, đứa con tinh thần được chính người tạo công nhận trước — danh sản phẩm tới qua phẩm chứ không qua sức quảng bá.

**Cách lệch hướng**: Khoa khí quẩn trong vùng kế thừa, hóa thành tự chiêm ngưỡng đứa con tinh thần kẹt lại — phòng vệ kiểu giữ hình ảnh tác phẩm hoàn hảo trong đầu, neo vai sinh thành vào phiên bản lý tưởng chưa làm ra. Bản thể tự đẹp với tác phẩm trong tâm trí mà không kiểm chứng được ngoài, vai người tạo hóa tấm gương soi ngược.

**Tự xét**: khoa khí về tới vùng sinh thành rồi tỏa lên trong — chủ thể đang có phẩm sáng tạo thật, hay đang giữ ảnh đẹp về đứa con tinh thần với chính mình? Cái ai bên trong đang nhìn còn nguyên cốt thợ, hay đã thành khán giả của vai người tạo?$p$),

-- 10.4 Tử Tức tự hóa Kỵ
($p$Tử Tức$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Tử Tức tự hóa Kỵ** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính vùng kế thừa. Sức nén không trút sang cung khác, mà neo lại trong dấu sinh thành — chủ thể tự dằn vặt với cách mình đẻ, trọng tâm cảm xúc đặt ngay vào vai người tạo, không buông cho tác phẩm được.

**Cách đắc khí**: Vùng kế thừa có chiều sâu không bỏ rơi đứa con tinh thần, kiên trì với một dòng tác phẩm qua khúc khó. Chủ thể ở lại lâu với câu hỏi "cái này đã đủ chưa", không lướt qua, không cắt vội — vai sáng tạo có khối, có trọng lượng. Đây là bài học buông sâu trong chính việc tạo ra, dụng tâm chứ không dụng sức.

**Cách lệch hướng**: Kỵ khí quẩn trong vùng kế thừa, hóa thành vòng lặp tự đào trong xưởng — phòng vệ kiểu tự phán xét tác phẩm, neo vai sinh thành vào tổn thương chưa-hoàn-hảo. Bản thể bám chặt vào hình ảnh đứa con tinh thần đang là, sợ buông thì sẽ vỡ; chấn thương về xứng đáng nén lại trong vai người tạo, không cho phép kết thúc.

**Tự xét**: kỵ khí về tới vùng sinh thành rồi đeo lại — chủ thể đang đào sâu phẩm tác phẩm, hay đang ở lại với đứa con tinh thần để khỏi phải bắt đầu cái mới? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi xưởng?$p$),

-- =====================================================================
-- 11. Tử Tức → Phu Thê
-- =====================================================================

-- 11.1 Tử Tức phi Lộc → Phu Thê
($p$Tử Tức$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Phu Thê** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Phu Thê. Vùng kế thừa rót dòng chảy về vùng thân mật — con cái, sản phẩm chung, dự án đôi thành cầu nối nuôi quan hệ vợ chồng, dấu sinh thành thấm thành dòng dưỡng đối tác.

**Cách đắc khí**: Việc cùng tạo ra cái gì đó (con, dự án, tổ ấm) thành nhịp dưỡng quan hệ đôi; lộc khí từ vai đồng sáng tạo thấm vào Phu Thê. Chủ thể và bạn đời mềm với nhau qua chiều sinh thành chung — vai diễn xã hội của cặp có gu, vốn cộng hưởng dày dần qua từng đứa con tinh thần. Tình thân tới qua phẩm cùng nuôi.

**Cách lệch hướng**: Lộc khí về Phu Thê hóa thành chỉ thân được khi cùng có dự án — phòng vệ kiểu cặp-vợ-chồng-có-con-thì-mới-yên, neo quan hệ đôi vào dấu sinh thành chung. Bản thể tan vào vai đồng cha-mẹ, đồng nhất tình yêu với việc cùng nuôi; không có đứa con tinh thần nào giữa hai người là không biết yêu nhau kiểu gì khác.

**Tự xét**: lộc khí từ vùng sinh thành chảy về bạn đời — chủ thể đang có thân mật sâu qua việc cùng tạo, hay đang dùng đứa con tinh thần làm chất keo cho cặp? Tình thân này có còn khi không có dự án chung?$p$),

-- 11.2 Tử Tức phi Quyền → Phu Thê
($p$Tử Tức$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Phu Thê** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Phu Thê. Vùng kế thừa đẩy sức nắm về vùng thân mật — chủ thể qua việc nuôi dạy, sáng tạo có ý đặt khung cho quan hệ đôi, dụng vai sinh thành để định hình lại tương quan vợ chồng.

**Cách đắc khí**: Đứa con tinh thần buộc cặp đôi đặt vai trò rõ, dựng cấu trúc phối hợp; quyền khí từ vai đồng sáng tạo thành lực ổn định Phu Thê. Chủ thể có cốt khi thương lượng với bạn đời về cách nuôi, kỷ luật phối hợp qua khúc khó — quan hệ đôi được dựng có chủ đích nhờ trách nhiệm chung với dấu sinh thành.

**Cách lệch hướng**: Quyền khí về Phu Thê hóa thành áp khung lên bạn đời nhân danh đứa con tinh thần — phòng vệ kiểu vì-con-anh/em-phải, neo quan hệ đôi vào việc kiểm soát qua dấu sinh thành. Vòng lặp đặt luật cho bạn đời theo nhu cầu nuôi dạy, tình thân hóa cấu trúc trên-dưới ngầm; quyền dụng lên đối tác qua trung gian con/sản phẩm thành cứng.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên bạn đời — chủ thể đang dựng phối hợp đôi có cốt, hay đang dùng vai cha-mẹ để siết người yêu? Quan hệ này có thở khi không có đứa con tinh thần làm cớ?$p$),

-- 11.3 Tử Tức phi Khoa → Phu Thê
($p$Tử Tức$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Phu Thê** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Phu Thê. Vùng kế thừa tỏa hiển lộ về vùng thân mật — sản phẩm chung, con cái, đứa con tinh thần đôi làm cho quan hệ vợ chồng được nhận diện, dấu sinh thành tô sáng cặp.

**Cách đắc khí**: Cặp đôi được người ngoài thấy qua chất lượng đứa con tinh thần chung; tình thân có thanh qua dấu cùng nuôi. Khoa khí từ vai đồng sáng tạo lan vào Phu Thê thành thanh danh cặp đôi sạch — vai người ẩn lặng có gu khi đứng cạnh nhau, được tin cậy thầm lặng trong cộng đồng vì phẩm cùng tạo. Tình thân tới qua dấu nuôi dưỡng chứ không qua phô.

**Cách lệch hướng**: Khoa khí về Phu Thê hóa thành phô đứa con tinh thần để làm đẹp hình ảnh cặp đôi — phòng vệ kiểu vợ-chồng-có-con-ngoan-được-khen, neo quan hệ đôi vào việc bên ngoài duyệt. Bản thể đo tình thân qua việc người ngoài thấy cặp đôi có-thành-quả, đồng nhất Phu Thê với hình ảnh đôi đồng sáng tạo — danh hóa lớp vỏ trên quan hệ thật.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về bạn đời — chủ thể đang có thanh đôi tự nhiên qua phẩm cùng nuôi, hay đang giữ hình ảnh cặp-có-thành-quả? Tình thân này có còn khi không ai nhìn vào đứa con tinh thần chung?$p$),

-- 11.4 Tử Tức phi Kỵ → Phu Thê
($p$Tử Tức$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Phu Thê** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Phu Thê. Vùng kế thừa nén trọng tâm về vùng thân mật — con cái, sản phẩm chung, đứa con tinh thần đôi thành dây neo nặng đè lên quan hệ vợ chồng, dấu sinh thành bám dính vào tình thân không buông được.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề cùng nuôi, kiên trì với bạn đời qua khúc khó của vai đồng cha-mẹ. Kỵ khí về Phu Thê thành chiều sâu cam kết qua đứa con tinh thần — vai đồng sáng tạo có khối, có trọng lượng, không lướt qua bạn đời khi việc nuôi dạy mệt; bài học buông sâu trong việc vừa giữ vừa truyền.

**Cách lệch hướng**: Kỵ khí về Phu Thê hóa thành đứa con tinh thần làm trục cảm xúc cặp đôi — phòng vệ kiểu chỉ-vì-con-mới-ở-lại, neo quan hệ vợ chồng vào dấu sinh thành chung. Vòng lặp dồn nỗi mệt vào nhau qua trung gian nuôi dạy, tình thân hóa hợp đồng vận hành; chấn thương về bị bỏ rơi nén kín trong vai đồng cha-mẹ, không thấy nhau ngoài vai đó.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về bạn đời — chủ thể đang có chiều sâu cam kết đôi thật, hay đang dùng đứa con tinh thần để khỏi phải nhìn quan hệ trống? Cặp đôi này có còn thân khi tách khỏi vai đồng nuôi?$p$),

-- =====================================================================
-- 12. Tử Tức → Huynh Đệ
-- =====================================================================

-- 12.1 Tử Tức phi Lộc → Huynh Đệ
($p$Tử Tức$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Tử Tức phi Lộc → Huynh Đệ** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí nhập cung Huynh Đệ. Vùng kế thừa rót dòng chảy về vùng anh chị em và đồng đẳng gần — con cái, sản phẩm, đệ tử thành cầu nối làm dịu quan hệ với người ngang huyết thống, dấu sinh thành thấm vào trục huynh đệ.

**Cách đắc khí**: Việc làm cha-mẹ-tinh-thần khiến chủ thể đồng cảm với anh chị em mình hơn — lộc khí từ vai sinh thành thấm vào quan hệ ngang huyết. Chủ thể chia sẻ kinh nghiệm nuôi với anh chị, đệ tử gần gũi như em — vai diễn xã hội với người ngang gần có gu, vốn quan hệ huyết thống dày dần qua từng đứa con tinh thần.

**Cách lệch hướng**: Lộc khí về Huynh Đệ hóa thành dùng đứa con tinh thần làm cớ thân anh chị — phòng vệ kiểu chỉ-thân-được-khi-có-chuyện-con-cái, neo quan hệ ngang huyết vào dấu sinh thành. Bản thể tan vào vai cha-mẹ chung khi gặp anh chị, đồng nhất tình ngang với việc cùng bàn nuôi dạy; không có đứa con tinh thần nào để bàn là không biết nói gì.

**Tự xét**: lộc khí từ vùng sinh thành chảy về anh chị em — chủ thể đang có chiều sâu ngang huyết qua việc cùng nuôi thế hệ sau, hay đang dùng đứa con tinh thần làm chủ đề an toàn? Tình anh chị này có còn khi không nói chuyện con?$p$),

-- 12.2 Tử Tức phi Quyền → Huynh Đệ
($p$Tử Tức$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Tử Tức phi Quyền → Huynh Đệ** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí nhập cung Huynh Đệ. Vùng kế thừa đẩy sức nắm về vùng anh chị em — chủ thể qua việc nuôi dạy, sáng tạo có ý đặt khung cho tương quan với người ngang huyết, dụng vai sinh thành để dựng vị thế trong dòng họ.

**Cách đắc khí**: Vai sinh thành cho chủ thể tư cách điều phối việc nhà với anh chị em, đặt lại vai trò giữa người ngang trong gia tộc. Quyền khí từ vai cha-mẹ-tinh-thần thành lực dựng cấu trúc trục ngang huyết — chủ thể có cốt khi đề xuất cách phối hợp với anh chị, vai diễn gia tộc có chiều, dụng quyền lên trục huynh đệ qua dấu thế hệ sau.

**Cách lệch hướng**: Quyền khí về Huynh Đệ hóa thành áp khung lên anh chị nhân danh nuôi dạy — phòng vệ kiểu mình-nuôi-con-tốt-hơn-anh-chị, neo cái tôi vào việc làm cha-mẹ giỏi hơn người ngang. Vòng lặp so sánh-dạy đời, đứa con tinh thần thành công cụ phán xét anh chị, quan hệ ngang huyết hóa cuộc thi sinh thành ngầm thay vì đồng đẳng.

**Tự xét**: quyền khí từ vùng sinh thành đặt lên anh chị em — chủ thể đang dựng phối hợp ngang huyết có cốt, hay đang dùng vai cha-mẹ-tinh-thần để vượt mặt anh chị? Tình ngang này có còn ngang khi mình thôi so?$p$),

-- 12.3 Tử Tức phi Khoa → Huynh Đệ
($p$Tử Tức$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Tử Tức phi Khoa → Huynh Đệ** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí nhập cung Huynh Đệ. Vùng kế thừa tỏa hiển lộ về vùng anh chị em — sản phẩm, đệ tử, đứa con tinh thần làm cho chủ thể được người ngang huyết nhận diện, vai sinh thành thành dấu phẩm trong gia tộc.

**Cách đắc khí**: Anh chị em thấy chủ thể qua chất lượng đứa con tinh thần, qua dấu nuôi dạy; vai cha-mẹ-tinh-thần được công nhận trong vòng huyết thống. Khoa khí từ vai sinh thành lan vào Huynh Đệ thành thanh danh trong dòng — vai người ẩn lặng có gu giữa anh chị, danh tới qua phẩm chứ không qua tự khoe, được tin cậy thầm lặng trong gia tộc.

**Cách lệch hướng**: Khoa khí về Huynh Đệ hóa thành phô đứa con tinh thần để có vị thế giữa anh chị — phòng vệ kiểu khoe-thành-quả-trong-họ, neo vai ngang huyết vào sự duyệt từ anh chị. Bản thể đo vị trí trong gia tộc qua việc người ngang có nhắc tới sản phẩm mình không, đồng nhất danh huynh đệ với hình ảnh người tạo dấu.

**Tự xét**: khoa khí từ vùng sinh thành tỏa về anh chị em — chủ thể đang có thanh tự nhiên trong dòng huyết, hay đang giữ hình ảnh người-có-thành-tựu để có chỗ giữa anh chị? Tình ngang có còn nguyên khi không khoe gì cả?$p$),

-- 12.4 Tử Tức phi Kỵ → Huynh Đệ
($p$Tử Tức$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Tử Tức phi Kỵ → Huynh Đệ** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí nhập cung Huynh Đệ. Vùng kế thừa nén trọng tâm về vùng anh chị em — con cái, sản phẩm, đệ tử thành dây neo nặng đè lên quan hệ ngang huyết, dấu sinh thành bám dính vào trục huynh đệ không gỡ ra được.

**Cách đắc khí**: Chủ thể ở lại lâu với chủ đề lặp khuôn nuôi dạy trong dòng họ, kiên trì với anh chị qua khúc khó liên quan tới thế hệ kế cận. Kỵ khí về Huynh Đệ thành chiều sâu trách nhiệm với dòng nghiệp truyền — vai sinh thành có khối trong tương quan ngang huyết, bài học buông sâu trong việc vừa nuôi đứa con mình vừa không bỏ anh chị.

**Cách lệch hướng**: Kỵ khí về Huynh Đệ hóa thành dùng đứa con tinh thần làm thước đo phán xét anh chị — phòng vệ kiểu mình-mới-thật-sự-nuôi-được, neo vai sinh thành vào nỗi sợ mất vị trí trong dòng. Vòng lặp so sánh ngầm dấu sinh thành giữa anh chị em, tình ngang huyết hóa cuộc đua nuôi dạy; chấn thương nguyên thủy với anh chị nén kín trong vai người tạo.

**Tự xét**: kỵ khí từ vùng sinh thành đeo về anh chị em — chủ thể đang có chiều sâu ngang huyết qua việc cùng kế thừa, hay đang dùng đứa con tinh thần làm vũ khí trong dòng họ? Cốt cách bản mệnh có còn nguyên khi thôi so dấu sinh thành?$p$)

on conflict (source_palace, target_palace, mutagen_key) do update set meaning = excluded.meaning, updated_at = now();
