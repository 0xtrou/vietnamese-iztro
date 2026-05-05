-- Seed: tuvi_phi_hoa_receive — target = Tài Bạch
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 source palaces.
-- Frame: phản chiếu, không phải bói. Tài Bạch = vùng dòng tài, thu chi, tài sản di động,
--   cách kiếm tiền, niềm tin về tiền, quan hệ với vật chất.
--   Phi Hóa X nhập Tài Bạch ← source Y = dòng năng lượng kiểu X từ vùng đời sống Y đáp xuống
--   vùng tiền tài, tô màu câu chuyện tài + cách dòng tài vận hành.
--   Tài Bạch tự hóa = vòng nội tại của vùng tiền (dòng phát ra rồi quay lại chính tài cung).
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý, hành vi, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_receive (target_palace, source_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Tài Bạch ← Mệnh
-- =====================================================================

-- 1.1 Phi Lộc nhập Tài Bạch ← Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng bản thể đáp xuống tài cung. Bản mệnh tỏa khí thuận về phía dòng tài, lộc tới qua chính cốt cách của chủ thể — tiền không gọi mà đến, dòng tài nhuộm màu khí gốc, mượt theo phẩm của người đứng sau nó.

**Cách đắc khí**: Tài Bạch nhận lộc khí từ chính bản thể, dòng tài chảy đều theo phẩm của chủ thể — tiền tới qua việc là chính mình, không phải qua gắng. Tâm thức tài có chất ung dung: chủ thể tin rằng đủ là trạng thái sẵn có, tiền là phần thưởng đi cùng cốt cách, vai diễn người làm tự nhiên có thu, tin cậy thầm lặng vào dòng phước cá nhân.

**Cách lệch hướng**: Lộc khí từ Mệnh thấm quá đầy vào tài, hóa thành dòng tài lan man theo cảm hứng — phòng vệ kiểu duyên ngầm với tiền, neo bản thể vào việc tiền tự đến không phải lo. Chủ thể chảy mãi không tích, có bao nhiêu tiêu bấy nhiêu vì tin lộc còn đến tiếp; vùng tài bồi đắp lỏng, đầu tư bản năng vào dòng mà không vào kho.

**Tự xét**: lộc khí từ bản thể nhuộm dòng tài — chủ thể đang dụng tài qua phẩm, hay đang để cốt cách rong chơi với tiền? Cái đủ này còn có gốc, hay đã thành cái cớ không bồi vốn?$p$),

-- 1.2 Phi Quyền nhập Tài Bạch ← Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng bản thể đáp xuống tài cung. Bản mệnh đẩy sức nắm về phía dòng tài, chủ thể ngầm muốn chủ động trong tiền — định khung cho thu chi, đặt luật cho cách kiếm và cách tiêu, tài cung mang khí điều phối từ chính cốt cách.

**Cách đắc khí**: Tài Bạch nhận lực định hình từ bản thể, dòng tài có cấu trúc — chủ thể dựng được hệ thu chi rõ ràng, có khả năng cầm tiền, không trôi theo cảm xúc. Tâm thức tài có lực: tiền là công cụ chủ thể chủ trì, vai người làm chủ tài chính không né, đo cân bằng qua trục nội tại chứ không qua mắt người ngoài, dụng tài thành đòn cân cốt cách.

**Cách lệch hướng**: Quyền khí từ Mệnh siết tài cung quá tay, hóa thành kiểm soát từng đồng — phòng vệ kiểu phải-nắm-tiền-mới-yên, neo cái tôi vào khả năng quản tài. Chủ thể vòng lặp kiểm tra số dư-không-yên, cứng với mọi khoản chi của chính mình, ngại buông cho người khác chạm tiền; chấn thương về xứng đáng nén dưới lớp kỷ luật tài chính tự đặt.

**Tự xét**: quyền khí từ bản thể đặt khung tài — chủ thể đang dụng tiền có cốt, hay đang siết tiền để khỏi mất kiểm soát đời? Cái khung tài này còn cho thở, hay đã thành ngục bằng số?$p$),

-- 1.3 Phi Khoa nhập Tài Bạch ← Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng bản thể đáp xuống tài cung. Bản mệnh tỏa sự hiển lộ về phía dòng tài, chủ thể ngầm muốn cách kiếm tiền có phẩm — tài tới qua kênh có thẩm mỹ, dòng thu chi mang lớp ngôn ngữ tinh tế thừa hưởng từ chính cốt cách.

**Cách đắc khí**: Tài Bạch nhận khoa khí từ bản thể, dòng tài có thanh — tiền đến qua việc làm có gu, chủ thể được trả công vì phẩm chứ không vì khối lượng. Tâm thức tài có chất: thu nhập gắn với danh sạch, vai người kiếm tiền có thẩm mỹ, tin cậy thầm lặng vì cách dụng tiền lịch thiệp; dòng tài hiển lộ nhẹ mà bền, không phô không động.

**Cách lệch hướng**: Khoa khí từ Mệnh tô tài cung quá kỹ, hóa thành tiêu cho hình ảnh — phòng vệ kiểu phải-có-vẻ-có-tiền, neo tự ngã vào những thứ người khác nhìn thấy được. Chủ thể đo phẩm qua nhãn hàng mặc, qua quán đến, đồng nhất tự ngã với mức chi tiêu trông được; chấn thương về xứng đáng nén dưới lớp tiêu tinh tế, dòng tài chảy ra theo nhịp giữ ánh nhìn.

**Tự xét**: khoa khí từ bản thể tô danh tài — chủ thể đang có phẩm thật trong cách dụng tiền, hay đang dùng tiền dựng phẩm cho người nhìn? Cốt cách có còn nguyên khi không ai thấy mức chi?$p$),

-- 1.4 Phi Kỵ nhập Tài Bạch ← Mệnh
($p$Tài Bạch$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Mệnh** — Mệnh thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng bản thể đáp xuống tài cung. Bản mệnh nén trọng tâm cảm xúc về phía dòng tài, chủ thể không buông được câu chuyện tiền — tài cung thành nơi neo nặng nhất với cốt cách, câu chuyện tài đào sâu trong khí gốc.

**Cách đắc khí**: Tài Bạch nhận kỵ khí từ bản thể, dòng tài có chiều sâu kiên trì — chủ thể không lướt qua chủ đề tiền, ở lại lâu với câu hỏi "tôi quan hệ thế nào với vật chất". Vai người làm việc với câu chuyện tài có gốc, dụng tài qua bài học buông sâu trong cấu trúc; bền với một con đường kiếm tiền, không nhảy theo xu hướng, có khả năng làm việc tài chính dài hạn vì khí gốc đã neo.

**Cách lệch hướng**: Kỵ khí từ Mệnh đeo tài cung hóa thành ám về tiền — phòng vệ kiểu lo thiếu kéo dài, neo bản thể vào khuôn khan hiếm. Chủ thể vòng lặp kiểm tra số dư-không-yên, đồng nhất tự ngã với mức tài có-không-có; tiền là gương đo giá trị bản thân, mất tiền là mất một phần cốt cách, chấn thương về xứng đáng nén kín trong dòng tài.

**Tự xét**: kỵ khí từ bản thể đeo dòng tài — chủ thể đang đào sâu câu chuyện tài, hay đang để khuôn khan hiếm định nghĩa cốt cách? Cái ai bên trong còn thấy mình ngoài con số trong tài khoản?$p$),

-- =====================================================================
-- 2. Tài Bạch ← Phụ Mẫu
-- =====================================================================

-- 2.1 Phi Lộc nhập Tài Bạch ← Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng quyền uy đáp xuống tài cung. Dòng chảy từ cha mẹ, người dạy, tổ chức rót vào vùng tiền tài — tiền tới qua kênh người trên, dòng tài thấm khí ấm của dòng nghiệp truyền và bằng cấp chính danh.

**Cách đắc khí**: Tài Bạch nhận lộc từ Phụ Mẫu, dòng tài có nền sớm — tiền đến qua hỗ trợ cha mẹ, qua người dạy giới thiệu việc, qua kênh chính danh có giấy. Tâm thức tài có chất an: chủ thể tin tiền đi cùng việc đúng phép, vai người làm có hệ thống đỡ lưng, vốn quan hệ trục trên bồi đắp tài dài; dụng tài qua phẩm, không qua liều, lộc về qua dòng truyền.

**Cách lệch hướng**: Lộc khí từ Phụ Mẫu thấm quá sâu vào tài, hóa thành dòng tài phụ thuộc người trên — phòng vệ kiểu chờ người trên rót vốn, neo bản thể vào kênh hỗ trợ bên ngoài. Chủ thể không tự dựng được dòng riêng, mỗi khúc khó tài là quay về xin cha mẹ; đầu tư bản năng vào việc giữ lòng người trên thay vì xây kênh tự lực, dòng tài chảy theo ý họ.

**Tự xét**: lộc khí từ người trên rót vào dòng tài — chủ thể đang dụng phước truyền có ý thức, hay đang chưa cắt rốn tài chính? Tài này còn của mình, hay vẫn là phần của họ?$p$),

-- 2.2 Phi Quyền nhập Tài Bạch ← Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng quyền uy đáp xuống tài cung. Sức nắm từ cha mẹ, người dạy, cơ quan thẩm quyền nén vào dòng tài — tài cung được dựng khung sớm bởi luật của người trên, tâm thức tài thấm cấu trúc thừa hưởng.

**Cách đắc khí**: Tài Bạch nhận quyền từ Phụ Mẫu, dòng tài có cấu trúc thừa hưởng — chủ thể được dạy kỷ luật tài chính từ sớm, biết hạch toán, có khung quản lý vững. Vai người làm tiền có hệ thống, dụng được quy chuẩn truyền lại của dòng nghiệp; tâm thức tài có cốt: tài là trật tự, không tùy hứng, có khả năng vận hành tiền trong khuôn khổ chính danh, đo cân bằng qua nguyên tắc đã thấm.

**Cách lệch hướng**: Quyền khí từ Phụ Mẫu đè tài cung quá tay, hóa thành dòng tài bị áp khuôn người trên — phòng vệ kiểu tiêu thế nào cha mẹ duyệt, neo cái tôi vào việc tài chính phải đúng ý họ. Chủ thể vòng lặp kiểm tra-báo cáo nội tâm với mọi khoản chi, không tự cho mình tiêu theo phẩm riêng; chấn thương về tự chủ tiền nén kín, dòng tài thành bản sao kỷ luật cũ.

**Tự xét**: quyền khí từ người trên định khung tài — chủ thể đang dụng kỷ luật được truyền, hay đang sống tiếp luật tiền của họ? Khung này còn là chỗ tựa, hay đã thành luật ngầm không lời?$p$),

-- 2.3 Phi Khoa nhập Tài Bạch ← Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng quyền uy đáp xuống tài cung. Sự hiển lộ từ học vị, người dạy, tổ chức tỏa lên dòng tài — tiền tới qua kênh có giấy, có bằng, có bảo chứng từ trên; tài cung mang lớp danh sạch thừa hưởng.

**Cách đắc khí**: Tài Bạch nhận khoa từ Phụ Mẫu, dòng tài có thanh chính danh — chủ thể kiếm tiền qua kênh có công nhận, được người dạy giới thiệu vào vai có phẩm. Tâm thức tài có chất tinh tế: tài đến qua bằng cấp, qua tên tổ chức đứng sau, vai người làm được người trên bảo chứng; dụng tiền lịch thiệp, tin cậy thầm lặng vì cách kiếm sạch và có dấu duyệt từ dòng dạy bảo.

**Cách lệch hướng**: Khoa khí từ Phụ Mẫu rọi tài cung quá kỹ, hóa thành kiếm tiền vì danh người trên — phòng vệ kiểu đứa con xuất sắc kinh tế, neo tự ngã vào việc cha mẹ-sếp khen mức thu. Chủ thể đo dòng tài qua việc người trên có nhắc đến không, đồng nhất tự ngã với "con có thu nhập đáng kể"; chấn thương về xứng đáng nén dưới lớp lương đẹp ghi sổ gia đình.

**Tự xét**: khoa khí từ người trên tô danh tài — chủ thể đang có phẩm thật trong việc kiếm, hay đang kiếm để người trên duyệt? Cốt cách dụng tiền có còn nguyên khi không ai trên xác nhận?$p$),

-- 2.4 Phi Kỵ nhập Tài Bạch ← Phụ Mẫu
($p$Tài Bạch$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Phụ Mẫu** — Phụ Mẫu thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng quyền uy đáp xuống tài cung. Trọng lượng cảm xúc từ cha mẹ, người dạy, dòng nghiệp truyền neo vào dòng tài — tài cung mang dây nặng từ trên, câu chuyện tài hằn dấu của khuôn cũ chưa giải.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Phụ Mẫu, dòng tài có chiều sâu xuyên thế hệ — chủ thể không lướt qua câu chuyện tiền của cha mẹ, có khả năng làm việc bền với khuôn câu chuyện tài di truyền. Vai người chữa nghiệp tài qua chính dòng tài đời mình, dụng tiền thành lực hóa giải khuôn thiếu của dòng họ; bền với một con đường kiếm dài, không nhảy hệ, vì gốc đã neo vào bài học buông sâu.

**Cách lệch hướng**: Kỵ khí từ Phụ Mẫu đè tài cung hóa thành lặp khuôn thiếu của cha mẹ — phòng vệ kiểu sống tiếp lo tiền của họ, neo bản thể vào câu "nhà mình không bao giờ đủ". Chủ thể đi đâu cũng mang khuôn khan hiếm áp lên dòng tài, vòng lặp lo thiếu-kiểm tra-không-yên, đồng nhất với nỗi sợ tiền của thế hệ trước; chấn thương nguyên thủy nén kín trong tâm thức tài.

**Tự xét**: kỵ khí từ người trên đeo dòng tài — chủ thể đang chữa nghiệp tài dòng họ, hay đang sống tiếp khuôn thiếu của họ? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài câu chuyện tài di truyền?$p$),

-- =====================================================================
-- 3. Tài Bạch ← Phúc Đức
-- =====================================================================

-- 3.1 Phi Lộc nhập Tài Bạch ← Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng phước nền đáp xuống tài cung. Dòng chảy từ cội nguồn tâm linh, an lạc nội tại, phước báu tổ tiên rót vào dòng tài — tiền tới qua kênh phước, tài cung thấm chiều sâu của cảm giác đủ và hoạt động bồi đắp thiện.

**Cách đắc khí**: Tài Bạch nhận lộc từ Phúc Đức, dòng tài có gốc phước — tiền đến qua việc làm thiện, qua tần số an thật mà chủ thể tỏa ra. Tâm thức tài có chất ung dung: chủ thể tin dòng phước nuôi dòng tài, không gồng để có; vai người dụng tiền có thiện, tin cậy thầm lặng vào nhân quả tài chính, lộc về qua chiều sâu chứ không qua đua tranh, tài có thanh nhờ làm phước.

**Cách lệch hướng**: Lộc khí từ Phúc Đức thấm quá sâu vào tài, hóa thành dòng tài hài lòng dễ — phòng vệ kiểu an phận có triết lý, neo bản thể vào "đủ rồi không cần thêm". Chủ thể chảy mãi không tích, lấy tâm linh làm cớ không động vào vùng khó của tiền; đồng nhất tự ngã với cảm giác bình yên, vùng tài bồi đắp lỏng vì sợ chạm vào thì mất an.

**Tự xét**: lộc khí từ phước nền nuôi dòng tài — chủ thể đang dụng tài qua phước thật, hay đang dùng đủ làm rào không bồi vốn? Cái thanh thản này còn vào chiều sâu, hay đã thành nhàn?$p$),

-- 3.2 Phi Quyền nhập Tài Bạch ← Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng phước nền đáp xuống tài cung. Sức nắm từ niềm tin sâu, kỷ luật nội tâm, hệ giá trị gốc nén vào dòng tài — tâm thức tài được dựng khung bởi đạo gốc, tài cung vận hành theo trục tâm linh nội tại.

**Cách đắc khí**: Tài Bạch nhận quyền từ Phúc Đức, dòng tài có cấu trúc đạo — chủ thể đặt được nguyên tắc tiêu xài theo giá trị nội tâm, không bị cuốn theo trào lưu. Vai người dụng tiền có đạo, không tham không tủn mủn; tâm thức tài có cốt: tài là phương tiện thực hành giá trị, đo cân bằng qua trục trong, dụng tiền thành đòn cân giữa vật chất và phẩm hạnh.

**Cách lệch hướng**: Quyền khí từ Phúc Đức siết tài cung quá tay, hóa thành tự ép sạch trong tiền — phòng vệ kiểu kỷ luật đạo đức tài chính, neo cái tôi vào hình ảnh người tỉnh thức không tham. Chủ thể đo phẩm bằng việc tiêu ít, vòng lặp tự kiểm tra-không-yên với mọi khoản chi cho mình; chấn thương về xứng đáng nén dưới lớp khắc khổ tự đặt, sợ tiêu vì sợ mất đạo.

**Tự xét**: quyền khí từ phước nền dựng khung tài — chủ thể đang dụng tiền theo giá trị thật, hay đang mượn đạo làm áo giáp tránh chạm tiền? Cái khung này còn cho thở, hay đã thành nghĩa vụ?$p$),

-- 3.3 Phi Khoa nhập Tài Bạch ← Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng phước nền đáp xuống tài cung. Sự hiển lộ từ cội nguồn tâm linh, gia tộc, đạo hạnh tỏa lên dòng tài — tiền tới qua tần số phước mình mang, tài cung có thanh nhờ làm thiện và sống có chiều.

**Cách đắc khí**: Tài Bạch nhận khoa từ Phúc Đức, dòng tài có thanh đạo — chủ thể được trả công vì sự sâu sắc, vì cách sống có gốc tâm linh. Tâm thức tài có chất tinh tế: tài đến qua việc làm có thiện, vai người dụng tiền lịch thiệp vì khí gốc không lệch; tin cậy thầm lặng vì cách kiếm sạch, danh tài không cầu mà có ánh, lộc đến qua phẩm phước chứ không qua phô.

**Cách lệch hướng**: Khoa khí từ Phúc Đức tô tài cung quá kỹ, hóa thành tiêu cho hình ảnh người tỉnh thức — phòng vệ kiểu đạo hạnh có phong cách, neo tự ngã vào việc tiêu tiền sao cho có vẻ ý thức. Chủ thể đo phẩm qua nhãn hàng bền vững, qua mức cúng dường được ghi nhận, đồng nhất với "tôi tiêu khác người thường"; chấn thương về xứng đáng nén dưới lớp sang trọng tâm linh.

**Tự xét**: khoa khí từ phước nền tô danh tài — chủ thể đang có thanh thật trong cách dụng tiền, hay đang dùng đạo trang trí cho mức chi? Cốt cách có còn nguyên khi không ai biết mình hiến tặng?$p$),

-- 3.4 Phi Kỵ nhập Tài Bạch ← Phúc Đức
($p$Tài Bạch$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Phúc Đức** — Phúc Đức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng phước nền đáp xuống tài cung. Trọng lượng cảm xúc từ cội nguồn, hệ niềm tin, câu hỏi đạo gốc neo vào dòng tài — tài cung mang dây nặng từ chiều sâu, câu chuyện tài hằn dấu của vết thương tổ tiên về vật chất.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Phúc Đức, dòng tài có chiều sâu của câu hỏi gốc — chủ thể không lướt qua chủ đề "tiền có ý nghĩa gì với linh hồn này". Vai người làm việc với câu chuyện tài xuyên kiếp, dụng tài thành lực chữa nghiệp gốc của dòng họ; bền với một con đường kiếm có ý nghĩa, không nhảy hệ vì lợi trước mắt, vì khí gốc đã neo vào bài học buông sâu.

**Cách lệch hướng**: Kỵ khí từ Phúc Đức đè tài cung hóa thành tội lỗi với tiền — phòng vệ kiểu nghĩ tiền là dơ, neo bản thể vào niềm tin "có tiền là mất phước". Chủ thể đào mãi cảm giác không xứng đáng có vật chất, đồng nhất tự ngã với khuôn khan hiếm tâm linh hóa; chấn thương về sự dồi dào nén kín trong tâm thức tài, càng đào càng sâu, tiền đến cũng không nhận đủ.

**Tự xét**: kỵ khí từ phước nền đeo dòng tài — chủ thể đang chữa nghiệp tiền-phước, hay đang ở lại với cảm giác không xứng đáng để khỏi nhận? Đường ra khỏi vòng tội-lỗi-với-tiền còn thấy được không?$p$),

-- =====================================================================
-- 4. Tài Bạch ← Điền Trạch
-- =====================================================================

-- 4.1 Phi Lộc nhập Tài Bạch ← Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kiến tạo lãnh địa đáp xuống tài cung. Dòng chảy từ nhà cửa, đất đai, kho tích lũy rót vào dòng tài — tiền tới qua kênh tài sản cố định, tài cung và lãnh địa cùng tương khí, kho biến thành dòng.

**Cách đắc khí**: Tài Bạch nhận lộc từ Điền Trạch, dòng tài có nền vật chất — tiền đến qua kho đã tích, qua đất đai sinh thu, qua không gian tạo dòng. Tâm thức tài có chất an: chủ thể tin tài lưu chuyển từ vốn cố định, vai người dụng tài có gốc trên đất; lộc về qua việc giữ và làm sinh kho, đầu tư bản năng vào kênh dài, vốn dài bồi đắp dòng tài đều.

**Cách lệch hướng**: Lộc khí từ Điền Trạch thấm quá đầy vào tài, hóa thành dòng tài lệ thuộc kho — phòng vệ kiểu "phải có tài sản mới sinh tiền", neo bản thể vào việc kho luôn phải đầy. Chủ thể không tự dựng được dòng nếu không có vốn cố định; mỗi khúc khó là quay về bán đất bán nhà, đồng nhất khả năng kiếm với mức kho đang giữ, dòng tài chao theo giá bất động sản.

**Tự xét**: lộc khí từ lãnh địa nhuộm dòng tài — chủ thể đang dụng kho thành dòng có ý thức, hay đang chỉ biết sinh tiền từ tài sản? Tài này còn của kỹ năng, hay đã hoàn toàn của kho?$p$),

-- 4.2 Phi Quyền nhập Tài Bạch ← Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kiến tạo lãnh địa đáp xuống tài cung. Sức nắm từ nhà cửa, đất đai, kho tài sản nén vào dòng tài — tâm thức tài được dựng khung bởi luật của lãnh địa, tài cung vận hành theo lý lẽ kho.

**Cách đắc khí**: Tài Bạch nhận quyền từ Điền Trạch, dòng tài có cấu trúc kho — chủ thể đặt khung phân bổ rõ giữa dòng và tích, biết bao nhiêu để chảy bao nhiêu để giữ. Vai người làm chủ tài chính có lãnh địa, dụng kho thành đòn cân dòng; tâm thức tài có cốt: tài là kết quả của kỷ luật tích lũy, đo cân bằng qua tỷ lệ thu-chi-tiết kiệm, có lực vận hành tiền theo trật tự dài hạn.

**Cách lệch hướng**: Quyền khí từ Điền Trạch siết tài cung quá tay, hóa thành kiểm soát dòng theo mức kho — phòng vệ kiểu "kho phải đầy mới được tiêu", neo cái tôi vào tỷ lệ tiết kiệm. Chủ thể vòng lặp đếm kho-không-yên, cứng với mọi khoản chi không vào tài sản; chấn thương về an toàn nén dưới lớp kỷ luật tài chính, không tiêu cho dòng được vì sợ kho hụt.

**Tự xét**: quyền khí từ lãnh địa định khung tài — chủ thể đang dụng kỷ luật kho có ý thức, hay đang siết dòng để khỏi mất cảm giác giàu? Khung tài này còn cho sống, hay đã thành nhà tù bằng số dư?$p$),

-- 4.3 Phi Khoa nhập Tài Bạch ← Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kiến tạo lãnh địa đáp xuống tài cung. Sự hiển lộ từ nhà cửa, không gian sống, tài sản cố định tỏa lên dòng tài — tiền tới qua kênh có lãnh địa làm chứng, tài cung mang lớp danh từ tần số nơi chốn.

**Cách đắc khí**: Tài Bạch nhận khoa từ Điền Trạch, dòng tài có thanh nền tảng — chủ thể được trả công vì có cơ sở vật chất uy tín, vì lãnh địa nói thay năng lực. Tâm thức tài có chất bền: tài đến qua tài sản có thẩm mỹ, vai người dụng tiền có gốc đất, tin cậy thầm lặng vì người khác cảm được nền sau mỗi giao dịch; danh tài hiển nhẹ nhờ phẩm của không gian.

**Cách lệch hướng**: Khoa khí từ Điền Trạch tô tài cung quá kỹ, hóa thành tiêu cho ấn tượng lãnh địa — phòng vệ kiểu "phải có nhà đẹp mới được tin", neo tự ngã vào địa chỉ và trang trí. Chủ thể đo dòng tài qua mức người khen lãnh địa, đồng nhất tự ngã với hình ảnh chủ nhà có gu; chấn thương về xứng đáng nén dưới lớp tài sản trưng, dòng chảy theo nhịp giữ vẻ ngoài kho.

**Tự xét**: khoa khí từ lãnh địa tô danh tài — chủ thể đang có phẩm thật trong cách kiếm-tiêu, hay đang dùng nhà cửa tô danh dòng tài? Cốt cách có còn nguyên khi không ai thấy lãnh địa?$p$),

-- 4.4 Phi Kỵ nhập Tài Bạch ← Điền Trạch
($p$Tài Bạch$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Điền Trạch** — Điền Trạch thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kiến tạo lãnh địa đáp xuống tài cung. Trọng lượng cảm xúc từ nhà cửa, đất đai, kho tích lũy neo vào dòng tài — tài cung mang dây nặng từ vùng nơi chốn, câu chuyện tài bám chặt vào nhu cầu tài sản cố định.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Điền Trạch, dòng tài có chiều sâu vốn dài — chủ thể không lướt qua chủ đề tích lũy, ở lại lâu với việc dựng kho bền. Vai người làm việc với tài sản đời, dụng tiền thành lực gây dựng lãnh địa qua khúc khó; bền với mục tiêu tài chính dài hạn, kiên trì với một kênh tích, vì khí gốc đã neo vào bài học buông sâu trong vùng vốn cố định.

**Cách lệch hướng**: Kỵ khí từ Điền Trạch đè tài cung hóa thành ám về sở hữu — phòng vệ kiểu "không có kho là không có giá trị", neo bản thể vào tỷ lệ tài sản trên đầu người. Chủ thể vòng lặp đếm kho-không-yên, đồng nhất tự ngã với mức tích đang giữ; tiền là gương đo an toàn, mất kho là mất chính mình, chấn thương về gốc rễ nén kín trong tâm thức tài.

**Tự xét**: kỵ khí từ lãnh địa đeo dòng tài — chủ thể đang gây dựng nền sâu, hay đang dùng kho làm vỏ giữ bản thể? Cái ai bên trong còn thấy mình ngoài bảng kê tài sản?$p$),

-- =====================================================================
-- 5. Tài Bạch ← Quan Lộc
-- =====================================================================

-- 5.1 Phi Lộc nhập Tài Bạch ← Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vai trò công cộng đáp xuống tài cung. Dòng chảy từ sự nghiệp, chức vụ, vai diễn xã hội rót vào dòng tài — tiền tới qua nghề, tài cung và sân khấu xã hội cùng tương khí, vai diễn thuận thì lộc về.

**Cách đắc khí**: Tài Bạch nhận lộc từ Quan Lộc, dòng tài có nền nghề — tiền đến qua việc làm thuận khí, qua vai trò chủ thể đứng đúng phẩm. Tâm thức tài có chất ung dung: chủ thể tin nghề nuôi tài, không phải tài tách rời nghề; vai người làm có thu, lộc về qua đóng góp tự nhiên không gồng, tin cậy thầm lặng vào tay nghề, dòng tài bồi đắp dày qua từng vai đảm nhận đúng chỗ.

**Cách lệch hướng**: Lộc khí từ Quan Lộc thấm quá đầy vào tài, hóa thành dòng tài lệ thuộc danh xưng — phòng vệ kiểu "có vai mới có tiền", neo bản thể vào việc giữ chức. Chủ thể không tách được tài chính khỏi sự nghiệp, mất vai là hụt dòng; đồng nhất khả năng kiếm với một loại công việc duy nhất, đầu tư bản năng vào việc bám danh xưng thay vì xây kỹ năng độc lập.

**Tự xét**: lộc khí từ vai trò nhuộm dòng tài — chủ thể đang dụng nghề có ý thức, hay đang để danh xưng định nghĩa thu nhập? Tài này còn nguyên khi vai mất, hay sẽ tan theo?$p$),

-- 5.2 Phi Quyền nhập Tài Bạch ← Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vai trò công cộng đáp xuống tài cung. Sức nắm từ sự nghiệp, chức vụ, vai diễn xã hội nén vào dòng tài — nghề biến thành đòn cân tài, tâm thức tài được dựng khung bởi lý lẽ của sân khấu xã hội.

**Cách đắc khí**: Tài Bạch nhận quyền từ Quan Lộc, dòng tài có cấu trúc nghề — chủ thể đặt được khung thu chi gắn chặt với chức năng đảm nhận, biết kiếm bao nhiêu vì làm việc gì. Vai người làm chủ tài chính qua sự nghiệp, dụng nghề thành đòn bẩy tài; tâm thức tài có cốt: tài là phần thưởng định lượng được của vai trò, có lực thương lượng mức công, đo cân bằng qua tỷ giá nghề-tiền nội tại.

**Cách lệch hướng**: Quyền khí từ Quan Lộc siết tài cung quá tay, hóa thành kiếm tiền theo lý lẽ chức vụ — phòng vệ kiểu "phải lên bậc mới đáng có thêm", neo cái tôi vào nấc thang sự nghiệp. Chủ thể vòng lặp so chức-so lương, cứng với mọi cơ hội không có danh xưng đẹp; chấn thương về xứng đáng nén dưới lớp đếm bậc, dòng tài chao theo việc thăng giáng trong tổ chức.

**Tự xét**: quyền khí từ vai trò định khung tài — chủ thể đang dụng nghề có lực, hay đang siết tiền theo nấc thang? Khung tài này còn cho cốt cách thở, hay đã thành thước đo bằng chức?$p$),

-- 5.3 Phi Khoa nhập Tài Bạch ← Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vai trò công cộng đáp xuống tài cung. Sự hiển lộ từ sự nghiệp, thanh danh, vai diễn xã hội tỏa lên dòng tài — tiền tới qua tên tuổi, tài cung mang lớp danh sạch từ phẩm của vai đang đứng.

**Cách đắc khí**: Tài Bạch nhận khoa từ Quan Lộc, dòng tài có thanh sự nghiệp — chủ thể được trả công vì danh đã có, vì cách làm có thẩm mỹ trong vai. Tâm thức tài có chất tinh tế: tài đến qua thanh danh nghề, vai người làm có tiếng đi cùng có giá; tin cậy thầm lặng vì khách-đối tác cảm được phẩm trước cả khi bàn tiền, dòng tài hiển nhẹ qua dấu của tên đã sạch.

**Cách lệch hướng**: Khoa khí từ Quan Lộc tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ thanh danh — phòng vệ kiểu "phải nhận giá xứng tên", neo tự ngã vào việc tài phải tương xứng với hình ảnh nghề. Chủ thể từ chối những công việc tốt vì sợ giảm danh, đồng nhất với mức công đã được vùng nghề định; chấn thương về xứng đáng nén dưới lớp giá-bằng-danh, dòng chảy theo nhịp giữ tên.

**Tự xét**: khoa khí từ vai trò tô danh tài — chủ thể đang có phẩm nghề thật, hay đang để danh giữ giá tiền? Cốt cách dụng tiền có còn nguyên khi danh chưa có?$p$),

-- 5.4 Phi Kỵ nhập Tài Bạch ← Quan Lộc
($p$Tài Bạch$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Quan Lộc** — Quan Lộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vai trò công cộng đáp xuống tài cung. Trọng lượng cảm xúc từ sự nghiệp, vai diễn xã hội, kỳ vọng nghề neo vào dòng tài — tài cung mang dây nặng từ sân khấu, câu chuyện tài bám chặt vào hệ quả của việc đứng vai.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Quan Lộc, dòng tài có chiều sâu nghề — chủ thể không lướt qua chủ đề tiền-vai, ở lại lâu với câu hỏi "việc mình làm có nuôi được mình không". Vai người dụng tài qua nghề bền, không nhảy việc theo xu hướng; có khả năng làm sâu một loại công việc lâu năm, dòng tài có gốc nhờ kiên trì với một sân khấu, bài học buông sâu nằm trong cách kiếm.

**Cách lệch hướng**: Kỵ khí từ Quan Lộc đè tài cung hóa thành ám về thu nhập từ nghề — phòng vệ kiểu lo mất việc kéo dài, neo bản thể vào khuôn "vai tan thì tài tan". Chủ thể vòng lặp kiểm tra hợp đồng-không-yên, đồng nhất tự ngã với cảm giác bấp bênh trong sự nghiệp; chấn thương về an toàn tài chính nén dưới câu chuyện nghề, đối tượng vai tan thì cái tôi cũng tan.

**Tự xét**: kỵ khí từ vai trò đeo dòng tài — chủ thể đang đào sâu một nghề có ý thức, hay đang ở lại với nỗi sợ mất việc? Tài này còn của kỹ năng, hay đã hoàn toàn của một vai cụ thể?$p$),

-- =====================================================================
-- 6. Tài Bạch ← Nô Bộc
-- =====================================================================

-- 6.1 Phi Lộc nhập Tài Bạch ← Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng mạng dụng-lợi đáp xuống tài cung. Dòng chảy từ bạn bè, đồng nghiệp, đối tác, khách hàng, quý nhân rót vào dòng tài — tiền tới qua mạng lưới, tài cung thấm khí từ vòng ngoài huyết thống mang tính dụng-lợi.

**Cách đắc khí**: Tài Bạch nhận lộc từ Nô Bộc, dòng tài có nền mạng — tiền đến qua người giới thiệu, qua khách quay lại, qua quý nhân mở cửa đúng lúc. Tâm thức tài có chất kết nối: chủ thể tin tài chảy theo dòng người, vai người dụng tài qua mạng dày, tin cậy thầm lặng vì mạng lưới nói thay năng lực; lộc về qua chiều thâu nhận xã hội, vốn quan hệ bồi đắp dài thành dòng tài đều.

**Cách lệch hướng**: Lộc khí từ Nô Bộc thấm quá đầy vào tài, hóa thành dòng tài phụ thuộc người ngoài — phòng vệ kiểu "phải có quý nhân mới có thu", neo bản thể vào kênh giới thiệu. Chủ thể không dựng được dòng nếu thiếu mạng, đồng nhất khả năng kiếm với độ rộng mạng lưới; mạng biến động thì tài chao, đầu tư bản năng vào nuôi quan hệ thay vì kỹ năng độc lập.

**Tự xét**: lộc khí từ mạng dụng-lợi nhuộm dòng tài — chủ thể đang dụng vốn quan hệ có ý thức, hay đang để mạng định nghĩa dòng? Tài này còn của mình khi mạng tan?$p$),

-- 6.2 Phi Quyền nhập Tài Bạch ← Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng mạng dụng-lợi đáp xuống tài cung. Sức nắm từ đối tác, khách hàng, cấp dưới, cộng đồng nén vào dòng tài — tâm thức tài được dựng khung bởi lý lẽ vận hành mạng, tài cung biến thành kết quả của lực điều phối người.

**Cách đắc khí**: Tài Bạch nhận quyền từ Nô Bộc, dòng tài có cấu trúc đội — chủ thể đặt được khung phân chia thu chi với đối tác, biết dụng người để sinh tài. Vai người làm chủ tài chính qua mạng lưới, dụng cộng sự thành đòn bẩy dòng; tâm thức tài có cốt: tài là kết quả của hệ thống vận hành con người, có lực đàm phán-thương lượng, đo cân bằng qua tỷ giá đóng góp giữa các bên.

**Cách lệch hướng**: Quyền khí từ Nô Bộc siết tài cung quá tay, hóa thành kiểm soát dòng qua người — phòng vệ kiểu "phải nắm thì mới giữ được tài", neo cái tôi vào việc chi phối mạng. Chủ thể vòng lặp kiểm tra cộng sự-không-yên, cứng với mọi khoản chia, ngại buông cho đối tác chạm tiền; chấn thương về bị chiếm công nén dưới lớp luật lệ tự đặt, dòng tài thành sàn diễn quyền.

**Tự xét**: quyền khí từ mạng dụng-lợi định khung tài — chủ thể đang dụng người có lực, hay đang siết người để khỏi mất tiền? Khung tài này còn cho mạng thở, hay đã thành sòng kiểm soát?$p$),

-- 6.3 Phi Khoa nhập Tài Bạch ← Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng mạng dụng-lợi đáp xuống tài cung. Sự hiển lộ từ bạn bè, khách hàng, cộng đồng tỏa lên dòng tài — tiền tới qua tên được nhắc trong mạng, tài cung mang lớp danh sạch nhờ mạng lưới làm chứng.

**Cách đắc khí**: Tài Bạch nhận khoa từ Nô Bộc, dòng tài có thanh mạng — chủ thể được trả công vì người trong vòng nhắc tên, vì khách cũ giới thiệu khách mới. Tâm thức tài có chất tinh tế: tài đến qua lời giới thiệu sạch, vai người dụng tiền có tiếng tốt trong cộng đồng; tin cậy thầm lặng vì mạng lưới đứng sau mỗi giao dịch, dòng tài hiển nhẹ qua phẩm của những người chọn ở bên.

**Cách lệch hướng**: Khoa khí từ Nô Bộc tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ tiếng trong vòng — phòng vệ kiểu "phải có khách sang mới đáng nhận giá", neo tự ngã vào hình ảnh được người trong nghề công nhận. Chủ thể đo dòng tài qua chất lượng danh sách khách, đồng nhất với tập người đã hợp tác; chấn thương về xứng đáng nén dưới lớp danh trong cộng đồng.

**Tự xét**: khoa khí từ mạng dụng-lợi tô danh tài — chủ thể đang có phẩm thật trong cách đối khách, hay đang để vòng định danh dòng? Cốt cách có còn nguyên khi không ai trong mạng nhắc?$p$),

-- 6.4 Phi Kỵ nhập Tài Bạch ← Nô Bộc
($p$Tài Bạch$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Nô Bộc** — Nô Bộc thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng mạng dụng-lợi đáp xuống tài cung. Trọng lượng cảm xúc từ bạn bè, đối tác, khách hàng, cấp dưới neo vào dòng tài — tài cung mang dây nặng từ vòng ngoài, câu chuyện tài bám chặt vào câu chuyện được-mất với người không huyết thống.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Nô Bộc, dòng tài có chiều sâu mạng — chủ thể không lướt qua chủ đề tiền-quan hệ, ở lại lâu với câu hỏi "ai trong vòng đáng tin về tài". Vai người dụng tài qua kết nối bền, có khả năng làm việc lâu với cùng nhóm đối tác; bài học buông sâu nằm trong việc phân biệt tình-dụng, dòng tài có gốc nhờ chọn được người đồng đẳng đúng tần số.

**Cách lệch hướng**: Kỵ khí từ Nô Bộc đè tài cung hóa thành ám về bị chiếm công — phòng vệ kiểu lo bị quỵt, neo bản thể vào khuôn "người ngoài luôn lấy mất phần". Chủ thể vòng lặp kiểm tra cộng sự-không-yên, đồng nhất tự ngã với câu chuyện bị thiệt thòi trong mạng; chấn thương về tin cậy nén dưới lớp đề phòng, cả nể trong vùng dụng kéo dòng tài chao theo.

**Tự xét**: kỵ khí từ mạng dụng-lợi đeo dòng tài — chủ thể đang đào sâu việc chọn người, hay đang ở lại với nỗi sợ bị quỵt? Cái ai bên trong còn phân được tình và dụng?$p$),

-- =====================================================================
-- 7. Tài Bạch ← Thiên Di
-- =====================================================================

-- 7.1 Phi Lộc nhập Tài Bạch ← Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng dịch chuyển đáp xuống tài cung. Dòng chảy từ di chuyển, du lịch, môi trường ngoài, người lạ rót vào dòng tài — tiền tới qua kênh ra ngoài vùng quen, tài cung thấm khí của những bối cảnh không cố định.

**Cách đắc khí**: Tài Bạch nhận lộc từ Thiên Di, dòng tài có nền mở — tiền đến qua đi xa, qua vùng giao dịch ngoài, qua người không thuộc vòng quen. Tâm thức tài có chất linh hoạt: chủ thể tin tài đến qua khả năng dịch chuyển, vai người dụng tài qua bối cảnh đa dạng, tin cậy thầm lặng vào việc đặt mình ở những nơi mới; lộc về qua chiều mở rộng, vốn dày dần qua từng lần ra khỏi vùng quen.

**Cách lệch hướng**: Lộc khí từ Thiên Di thấm quá đầy vào tài, hóa thành dòng tài chỉ chảy khi đi — phòng vệ kiểu "ở yên thì hết tiền", neo bản thể vào việc liên tục dịch chuyển. Chủ thể không tích được vì luôn phải đi để có dòng, đồng nhất khả năng kiếm với khả năng thay đổi địa điểm; tài chao theo lịch trình, đầu tư bản năng vào di chuyển thay vì xây kênh ổn định.

**Tự xét**: lộc khí từ vùng dịch chuyển nhuộm dòng tài — chủ thể đang dụng sự mở có ý thức, hay đang chạy trốn vào dịch chuyển để có thu? Tài này còn nguyên khi đứng yên?$p$),

-- 7.2 Phi Quyền nhập Tài Bạch ← Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng dịch chuyển đáp xuống tài cung. Sức nắm từ môi trường ngoài, người lạ, các bối cảnh xa quen nén vào dòng tài — tâm thức tài được dựng khung bởi lý lẽ của vùng giao dịch mở, tài cung vận hành theo lực chiếm lĩnh không gian.

**Cách đắc khí**: Tài Bạch nhận quyền từ Thiên Di, dòng tài có cấu trúc mở rộng — chủ thể đặt được khung kiếm tiền qua nhiều bối cảnh, biết dụng môi trường ngoài làm đòn bẩy. Vai người làm chủ tài qua khả năng dịch chuyển, có lực đàm phán xuyên vùng; tâm thức tài có cốt: tài là kết quả của khả năng đặt mình đúng vùng giao dịch, đo cân bằng qua tỷ giá địa-bối cảnh, dụng sự mở thành lực điều phối tài.

**Cách lệch hướng**: Quyền khí từ Thiên Di siết tài cung quá tay, hóa thành ép mình vào nhịp di chuyển — phòng vệ kiểu "phải đi mới được kiếm", neo cái tôi vào việc liên tục mở rộng. Chủ thể vòng lặp lên kế hoạch chuyến-không-yên, cứng với mọi cơ hội tại chỗ; chấn thương về đứng yên nén dưới lớp lịch trình bay, dòng tài bị quy định bởi tốc độ chiếm lĩnh không gian.

**Tự xét**: quyền khí từ vùng dịch chuyển định khung tài — chủ thể đang dụng khả năng mở có ý thức, hay đang siết mình vào nhịp đi để khỏi mềm? Khung này còn cho dừng, hay đã thành áp lực mở mãi?$p$),

-- 7.3 Phi Khoa nhập Tài Bạch ← Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng dịch chuyển đáp xuống tài cung. Sự hiển lộ từ môi trường ngoài, thanh danh xa, ấn tượng xã hội rộng tỏa lên dòng tài — tiền tới qua tên được biết ngoài vùng quen, tài cung mang lớp danh quốc tế hoặc đa vùng.

**Cách đắc khí**: Tài Bạch nhận khoa từ Thiên Di, dòng tài có thanh xa — chủ thể được trả công vì danh đã đi xa, vì người lạ ở vùng khác cũng cảm được phẩm. Tâm thức tài có chất rộng: tài đến qua những bối cảnh chủ thể chưa từng đến, vai người dụng tiền có tiếng vượt vùng quen; tin cậy thầm lặng vì danh tự lan, dòng tài hiển nhẹ qua dấu của người ngoài chọn.

**Cách lệch hướng**: Khoa khí từ Thiên Di tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ vẻ "có tên ở nước ngoài" — phòng vệ kiểu vẻ ngoài đa quốc, neo tự ngã vào hình ảnh quốc tế. Chủ thể đo dòng tài qua việc khách đến từ đâu, đồng nhất với danh thiếp đa quốc; chấn thương về xứng đáng nén dưới lớp danh xa, dòng chảy theo nhịp duy trì hình ảnh đa vùng.

**Tự xét**: khoa khí từ vùng dịch chuyển tô danh tài — chủ thể đang có phẩm xa thật, hay đang dùng "ngoài vùng" làm vỏ cho dòng? Cốt cách dụng tiền có còn nguyên khi chỉ ở trong nước?$p$),

-- 7.4 Phi Kỵ nhập Tài Bạch ← Thiên Di
($p$Tài Bạch$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Thiên Di** — Thiên Di thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng dịch chuyển đáp xuống tài cung. Trọng lượng cảm xúc từ môi trường ngoài, người lạ, các bối cảnh xa quen neo vào dòng tài — tài cung mang dây nặng từ vùng dịch chuyển, câu chuyện tài bám chặt vào câu chuyện ra ngoài vùng an toàn.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Thiên Di, dòng tài có chiều sâu của việc đặt mình ở nơi xa lạ — chủ thể không lướt qua chủ đề tiền-môi trường, ở lại lâu với câu hỏi "kiếm tiền ở đây có thật là chỗ của mình". Vai người dụng tài qua sự kiên trì với một vùng giao dịch ngoài, bền với một hệ tiền tệ hoặc một cộng đồng xa; bài học buông sâu nằm trong việc gọi tên đúng nơi nuôi mình.

**Cách lệch hướng**: Kỵ khí từ Thiên Di đè tài cung hóa thành ám về biến động ngoại cảnh — phòng vệ kiểu lo bối cảnh thay đổi, neo bản thể vào nỗi sợ "ra ngoài thì mất tiền". Chủ thể vòng lặp đọc tin tức-không-yên, đồng nhất tự ngã với cảm giác bấp bênh khi rời vùng quen; chấn thương về an toàn nén kín trong việc né các bối cảnh mới, dòng tài hẹp dần.

**Tự xét**: kỵ khí từ vùng dịch chuyển đeo dòng tài — chủ thể đang đào sâu một vùng giao dịch có ý thức, hay đang ở lại với nỗi sợ ngoại cảnh? Đường ra khỏi vòng lo biến động còn thấy không?$p$),

-- =====================================================================
-- 8. Tài Bạch ← Tật Ách
-- =====================================================================

-- 8.1 Phi Lộc nhập Tài Bạch ← Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng vô thức và cơ thể đáp xuống tài cung. Dòng chảy từ phần khuất, phản ứng cơ thể, vết thương sớm rót vào dòng tài — tiền tới qua kênh ngầm, tài cung thấm khí từ chiều sâu vô thức.

**Cách đắc khí**: Tài Bạch nhận lộc từ Tật Ách, dòng tài có nền vô thức — tiền đến qua trực giác cơ thể về cơ hội, qua việc lắng nghe tín hiệu phần khuất trước khi quyết. Tâm thức tài có chất tinh tế: chủ thể tin cơ thể là cố vấn tài chính, vai người dụng tiền có chiều sâu trực cảm; lộc về qua kênh ngầm không cầu, dòng tài bồi đắp dày qua việc làm bạn với phần ẩn của chính mình.

**Cách lệch hướng**: Lộc khí từ Tật Ách thấm quá đầy vào tài, hóa thành dòng tài chảy theo điểm chạm ngầm — phòng vệ kiểu "tiêu khi cơ thể bảo cần", neo bản thể vào việc tiêu pha theo cảm xúc. Chủ thể chảy mãi không tích vì phần khuất đẩy tiền ra mỗi lúc căng thẳng, đồng nhất việc tiêu với việc xoa dịu vết thương sớm; vùng tài thành kênh giải tỏa vô thức, không có khung ý thức kiểm.

**Tự xét**: lộc khí từ vô thức nhuộm dòng tài — chủ thể đang dụng trực giác cơ thể có ý thức, hay đang để phần khuất điều khiển ví tiền? Tiêu này còn của lựa chọn, hay đã của tổn thương?$p$),

-- 8.2 Phi Quyền nhập Tài Bạch ← Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng vô thức và cơ thể đáp xuống tài cung. Sức nắm từ phần khuất, cơ chế phòng vệ, niềm tin sâu mặc định nén vào dòng tài — tâm thức tài được dựng khung bởi lý lẽ của vết thương sớm, tài cung vận hành theo lực kiểm soát ngầm.

**Cách đắc khí**: Tài Bạch nhận quyền từ Tật Ách, dòng tài có cấu trúc trầm — chủ thể đặt được khung tài chính từ chính việc đối diện phần khuất, biết dụng nỗi lo thành lực kỷ luật. Vai người làm việc với câu chuyện tài ngầm, dụng phần tối thành đòn bẩy quản tiền; có khả năng vận hành tài qua các giai đoạn căng thẳng nhờ trục nội tại đã được luyện qua vết thương cũ.

**Cách lệch hướng**: Quyền khí từ Tật Ách siết tài cung quá tay, hóa thành kiểm soát tiền vì sợ điểm chạm — phòng vệ kiểu lập luật cứng với mọi khoản chi để khỏi rơi vào hố cũ, neo cái tôi vào việc giữ ví. Chủ thể vòng lặp tự kiểm tra-không-yên, cứng với chính mình về tiêu pha; chấn thương về an toàn nén dưới lớp ngân sách quá khít, dòng tài thành nơi diễn lại khuôn cũ ở dạng kiểm soát.

**Tự xét**: quyền khí từ vô thức định khung tài — chủ thể đang dụng việc đối diện phần khuất có ý thức, hay đang siết tiền để khỏi đối diện? Khung này còn cho thở, hay đã thành cách chạy trốn?$p$),

-- 8.3 Phi Khoa nhập Tài Bạch ← Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng vô thức và cơ thể đáp xuống tài cung. Sự hiển lộ từ phần khuất, từ việc làm việc với tổn thương cũ tỏa lên dòng tài — tiền tới qua câu chuyện chữa lành, tài cung mang lớp danh ngầm của người đã đi qua khúc khó.

**Cách đắc khí**: Tài Bạch nhận khoa từ Tật Ách, dòng tài có thanh chiều sâu — chủ thể được trả công vì câu chuyện đối diện phần khuất đã cảm hóa người khác, vì cách kể chuyện chữa lành có gốc thật. Tâm thức tài có chất tinh tế: tài đến qua việc dụng trải nghiệm khó thành giá trị cho người, vai người dụng tiền có chiều sâu được cảm; tin cậy thầm lặng vì khách hàng cảm được phẩm của người đã làm việc với mình.

**Cách lệch hướng**: Khoa khí từ Tật Ách tô tài cung quá kỹ, hóa thành kiếm tiền qua việc trưng vết thương — phòng vệ kiểu "câu chuyện đau là vốn", neo tự ngã vào hình ảnh người chữa lành. Chủ thể đo dòng tài qua việc người khác cảm động đến đâu, đồng nhất với vai sang chấn có thẩm mỹ; chấn thương về xứng đáng nén dưới lớp tự sự bán được, dòng chảy theo nhịp giữ căn tính nạn nhân lành tính.

**Tự xét**: khoa khí từ vô thức tô danh tài — chủ thể đang chia sẻ thật, hay đang dụng vết thương làm hàng? Cốt cách có còn nguyên khi không kể câu chuyện đau?$p$),

-- 8.4 Phi Kỵ nhập Tài Bạch ← Tật Ách
($p$Tài Bạch$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Tật Ách** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng vô thức và cơ thể đáp xuống tài cung. Trọng lượng cảm xúc từ phần khuất, vết thương sớm, niềm tin sâu mặc định neo vào dòng tài — tài cung mang dây nặng nhất từ vùng tối, câu chuyện tài bám chặt vào khuôn khan hiếm bẩm sinh.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Tật Ách, dòng tài có chiều sâu của việc làm việc với phần khuất về tiền — chủ thể không lướt qua câu hỏi "tiền với mình là gì". Vai người chữa nghiệp tài qua chính dòng đời mình, dụng tiền thành lực hóa giải khuôn thiếu nguyên thủy; bài học buông sâu nằm chính trong vùng tài, kỵ khí thành lực đào — bền với việc chữa lành câu chuyện tài dài hạn.

**Cách lệch hướng**: Kỵ khí từ Tật Ách đè tài cung hóa thành ám tiền nguyên thủy — phòng vệ kiểu lo thiếu kéo dài, neo bản thể vào khuôn khan hiếm gốc. Chủ thể vòng lặp kiểm tra số dư-không-yên, đồng nhất tự ngã với cảm giác không bao giờ đủ; tiền là nơi diễn lại tổn thương sớm, đối tượng tiền tan thì cái tôi cũng tan, chấn thương nén kín trong dòng tài không trôi.

**Tự xét**: kỵ khí từ vô thức đeo dòng tài — chủ thể đang chữa khuôn khan hiếm gốc, hay đang ở lại với nỗi lo để khỏi phải tin mình đủ? Cái ai bên trong còn thấy đáy của nỗi sợ này?$p$),

-- =====================================================================
-- 9. Tài Bạch ← Tài Bạch (TỰ HÓA)
-- =====================================================================

-- 9.1 Tài Bạch tự hóa Lộc
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Tài Bạch tự hóa Lộc** — lộc khí phát từ chính tài cung rồi quay về tô lại dòng tài, dòng phước không xuất sang cung khác mà tự thấm vào thu chi. Vùng tiền tự sinh dòng cho chính nó, tâm thức tài tự nuôi từ bên trong — tài tự đến tự đi mà không cần kích từ vùng đời sống khác.

**Cách đắc khí**: Tài Bạch tự đầy, dòng tài chảy đều theo nhịp riêng của tiền; chủ thể không phải gồng để có thu, vai người dụng tài có sự ung dung nội tại. Tâm thức tài thấm chất an: tiền tự đến qua chính kênh tài đã có, không cần nghề mới hay quan hệ mới mở rộng; tài có thanh nhờ chính cách đã quen, dụng tiền qua phẩm chứ không qua sức, lộc về qua kênh nội tại không cầu.

**Cách lệch hướng**: Lộc khí về tới tài cung rồi đọng, hóa thành tự đủ trong vòng tiền — phòng vệ kiểu duyên ngầm với tiền, neo tài cung vào việc không cần mở rộng. Dòng tài chảy quanh quẩn không lan ra vùng đời sống khác, đồng nhất "đủ" với mức thu hiện tại; có bao nhiêu xài bấy nhiêu vì tin tài tự đến tiếp, vùng tài bồi đắp lỏng vì khí không xuất.

**Tự xét**: lộc khí tự nuôi dòng tài — chủ thể đang an với nhịp tiền của mình, hay đang dùng cái đủ làm rào không mở rộng? Tài này còn vào chiều sâu, hay đã thành vòng quanh quẩn?$p$),

-- 9.2 Tài Bạch tự hóa Quyền
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Tài Bạch tự hóa Quyền** — quyền khí phát từ chính tài cung rồi quay về nén lại trong dòng tài, sức nắm không tỏa sang cung khác mà dồn vào lý lẽ tiền. Vùng tài tự dựng khung cho chính nó, tâm thức tài tự đặt luật từ bên trong — chủ thể tự kỷ luật tài chính mà không có ngoại cảnh đòi hỏi.

**Cách đắc khí**: Tài Bạch có cấu trúc tự dựng, dòng tài có cốt có khung; chủ thể tự đặt nguyên tắc thu chi, tự ra ngân sách, có khả năng làm chủ tiền mà không cần ai dạy. Vai người dụng tài tự lực, đo cân bằng qua trục nội tại của chính dòng tiền; tâm thức tài có cốt riêng, kỷ luật mà không khô, dụng tiền thành đòn cân chính mình mà không phô.

**Cách lệch hướng**: Quyền khí về tới tài cung rồi siết, hóa thành tự ép trong tiền — phòng vệ kiểu giáp cứng tài chính, neo cái tôi vào khả năng quản tiền chặt. Vòng lặp tự kiểm tra-không-yên với mọi khoản chi cá nhân, đồng nhất tự ngã với mức tiết kiệm; chấn thương về xứng đáng nén dưới lớp kỷ luật tự đặt, ngại tiêu cho chính mình vì sợ vỡ khung.

**Tự xét**: quyền khí tự đặt khung tài — chủ thể đang dụng kỷ luật có cốt, hay đang siết tiền để giữ cảm giác làm chủ đời? Khung này còn cho thở, hay đã thành ngục bằng số dư?$p$),

-- 9.3 Tài Bạch tự hóa Khoa
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Tài Bạch tự hóa Khoa** — khoa khí phát từ chính tài cung rồi quay về tỏa lên dòng tài, sự hiển lộ không phóng sang cung khác mà tự chiếu lên thu chi. Vùng tài tự thấy mình có phẩm, tâm thức tài tự nuôi vẻ thanh từ bên trong — danh tài không cầu mà tự có ánh trong chính cách dụng.

**Cách đắc khí**: Tài Bạch tự có thanh, dòng tài có thẩm mỹ riêng — chủ thể tiêu có gu, kiếm có phẩm, không cần ai đứng sau bảo chứng. Vai người dụng tiền có thanh nội tại, tin cậy thầm lặng vào chính cách kiếm-tiêu của mình; tâm thức tài có chất: tài có ánh nhờ phẩm của thu chi, dụng tiền lịch thiệp một cách tự nhiên, danh tài hiển nhẹ mà bền không qua phô.

**Cách lệch hướng**: Khoa khí về tới tài cung rồi quẩn, hóa thành tự chiêm ngưỡng cách tiêu — phòng vệ kiểu giữ ảnh đẹp tài chính nội tâm, neo tự ngã vào phiên bản lý tưởng mình tự dựng về việc dụng tiền. Chủ thể đo phẩm qua chính tiêu chuẩn mình tự đặt, đồng nhất với hình ảnh "người dùng tiền có gu"; sống vì cái nhìn của chính mình về cách kiếm-tiêu, ngại va vào hiện thực vì sợ vỡ ảnh.

**Tự xét**: khoa khí tự tỏa lên dòng tài — chủ thể đang có phẩm thật, hay đang giữ chân dung lý tưởng về cách dụng tiền? Cốt cách có còn nguyên ngoài lớp gương tự dựng?$p$),

-- 9.4 Tài Bạch tự hóa Kỵ
($p$Tài Bạch$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Tài Bạch tự hóa Kỵ** — kỵ khí phát từ chính tài cung rồi quay về đè lên dòng tài, sức nén không trút sang cung khác mà neo lại trong thu chi. Vùng tài tự đeo trọng lượng cảm xúc của chính nó, tâm thức tài tự dằn vặt — chủ thể không buông được câu chuyện tiền của chính mình, vòng lặp khép trong tài cung.

**Cách đắc khí**: Tài Bạch có chiều sâu không bỏ rơi chủ đề tiền của chính mình; chủ thể ở lại lâu với câu hỏi "tài này có thật là chỗ của mình", không lướt, không trốn. Vai người làm việc với câu chuyện tài bền nội tại, dụng tiền qua khúc khó của chính dòng tài mình; bài học buông sâu nằm chính trong vùng tài, có khả năng chữa lành câu chuyện tài qua việc kiên trì với chính cách kiếm-tiêu của mình.

**Cách lệch hướng**: Kỵ khí về tới tài cung rồi đào, hóa thành vòng lặp tự dằn vặt với tiền — phòng vệ kiểu tự phán xét cách tiêu, neo tài cung vào tổn thương cũ về tiền. Chủ thể bám chặt vào khuôn thu chi đang có, sợ thay đổi vì sợ mất khung; chấn thương về xứng đáng nén kín trong dòng tài, không trôi, đối tượng tiền tan thì căn tính tan theo, vòng lặp tự đào không cần ngoại cảnh kích.

**Tự xét**: kỵ khí tự đeo dòng tài — chủ thể đang đào sâu câu chuyện tài có ý thức, hay đang ở lại với vết thương tiền để khỏi đổi? Cái ai bên trong vẫn quan sát có còn thấy đường ra?$p$),

-- =====================================================================
-- 10. Tài Bạch ← Tử Tức
-- =====================================================================

-- 10.1 Phi Lộc nhập Tài Bạch ← Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng kế thừa và sáng tạo đáp xuống tài cung. Dòng chảy từ con cái, học trò, sản phẩm tự sinh, năng lượng tạo sinh rót vào dòng tài — tiền tới qua kênh "đứa con" mình nuôi dưỡng, tài cung thấm khí của thứ mình tạo ra.

**Cách đắc khí**: Tài Bạch nhận lộc từ Tử Tức, dòng tài có nền sáng tạo — tiền đến qua sản phẩm mình sinh ra, qua học trò trưởng thành, qua sinh lực được dùng đúng chỗ. Tâm thức tài có chất nuôi dưỡng: chủ thể tin tài chảy qua việc tạo cái mới, vai người dụng tài qua đứa con tinh thần, tin cậy thầm lặng vào sức sinh của chính mình; lộc về qua chiều tỏa sinh, vốn dày dần qua từng tác phẩm được nhận.

**Cách lệch hướng**: Lộc khí từ Tử Tức thấm quá đầy vào tài, hóa thành dòng tài lệ thuộc sản phẩm mới — phòng vệ kiểu "phải sinh tiếp mới có thu", neo bản thể vào nhịp tạo sinh. Chủ thể không tích được vì luôn phải đẻ thêm để có dòng, đồng nhất khả năng kiếm với khả năng sáng tạo liên tục; nghỉ là cạn, đầu tư bản năng vào việc đẻ tiếp thay vì phát triển kênh đã có.

**Tự xét**: lộc khí từ vùng kế thừa nhuộm dòng tài — chủ thể đang dụng sức sinh có ý thức, hay đang để áp lực sinh điều khiển dòng? Tài này còn nguyên khi không tạo cái mới?$p$),

-- 10.2 Phi Quyền nhập Tài Bạch ← Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng kế thừa đáp xuống tài cung. Sức nắm từ con cái, học trò, sản phẩm sinh ra nén vào dòng tài — tâm thức tài được dựng khung bởi lý lẽ của việc nuôi dưỡng, tài cung vận hành theo lực điều phối thứ mình tạo.

**Cách đắc khí**: Tài Bạch nhận quyền từ Tử Tức, dòng tài có cấu trúc của người chủ trương sáng tạo — chủ thể đặt được khung tài chính cho dự án mình sinh ra, biết dụng tiền vào việc nuôi sản phẩm dài hạn. Vai người làm chủ tài qua chính những thứ mình tạo, dụng năng lượng sinh thành đòn bẩy dòng; có lực định giá đứa con tinh thần, tâm thức tài có cốt qua việc làm chủ vòng đời sản phẩm.

**Cách lệch hướng**: Quyền khí từ Tử Tức siết tài cung quá tay, hóa thành kiểm soát tiền qua đứa con — phòng vệ kiểu "tài chính phải xoay quanh dự án mình", neo cái tôi vào việc dụng tiền nuôi sáng tạo cá nhân. Chủ thể vòng lặp đổ tiền vào sản phẩm-không-yên về hiệu suất sinh, cứng với việc cắt bớt dự án không sinh; chấn thương về xứng đáng nén dưới lớp kỷ luật đầu tư cho con tinh thần, dòng tài chao theo nhịp tạo sinh.

**Tự xét**: quyền khí từ vùng kế thừa định khung tài — chủ thể đang dụng việc nuôi dưỡng có lực, hay đang siết tài để khỏi mất kiểm soát đứa con? Khung này còn cho sản phẩm sống, hay đã thành lực ép?$p$),

-- 10.3 Phi Khoa nhập Tài Bạch ← Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng kế thừa và sáng tạo đáp xuống tài cung. Sự hiển lộ từ con cái, học trò, sản phẩm tự sinh tỏa lên dòng tài — tiền tới qua tên đứa con mình nuôi, tài cung mang lớp danh từ phẩm của thứ mình đẻ ra.

**Cách đắc khí**: Tài Bạch nhận khoa từ Tử Tức, dòng tài có thanh sáng tạo — chủ thể được trả công vì sản phẩm đã có tiếng, vì học trò mình đào tạo đã thành danh. Tâm thức tài có chất tinh tế: tài đến qua tên thanh của thứ mình tạo, vai người dụng tiền có gốc nuôi dưỡng; tin cậy thầm lặng vì người khác cảm được phẩm qua chính đứa con tinh thần, danh tài hiển nhẹ qua dấu của thế hệ mình truyền.

**Cách lệch hướng**: Khoa khí từ Tử Tức tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ vẻ người sáng tạo — phòng vệ kiểu "phải có tác phẩm mới được tin", neo tự ngã vào số lượng đứa con tinh thần. Chủ thể đo dòng tài qua mức người khen sản phẩm, đồng nhất với danh hiệu sáng tạo; chấn thương về xứng đáng nén dưới lớp tập sản phẩm đẹp, dòng chảy theo nhịp duy trì căn tính người tạo ra.

**Tự xét**: khoa khí từ vùng kế thừa tô danh tài — chủ thể đang có phẩm thật trong việc nuôi dưỡng, hay đang dùng đứa con tinh thần làm vốn? Cốt cách có còn nguyên không có dự án mới?$p$),

-- 10.4 Phi Kỵ nhập Tài Bạch ← Tử Tức
($p$Tài Bạch$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Tử Tức** — Tử Tức thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng kế thừa đáp xuống tài cung. Trọng lượng cảm xúc từ con cái, học trò, sản phẩm sinh ra neo vào dòng tài — tài cung mang dây nặng từ vùng nuôi dưỡng, câu chuyện tài bám chặt vào câu chuyện chi cho thứ mình đẻ.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Tử Tức, dòng tài có chiều sâu của người làm cha-mẹ tài chính — chủ thể không lướt qua chủ đề tiền-cho-con (sinh học hoặc tinh thần), ở lại lâu với câu hỏi "đầu tư đứa con này thế nào cho đủ". Vai người dụng tài qua việc nuôi dưỡng dài hạn, bền với một dự án qua nhiều giai đoạn; bài học buông sâu nằm trong việc cho con-không-mất-mình.

**Cách lệch hướng**: Kỵ khí từ Tử Tức đè tài cung hóa thành ám về cho con — phòng vệ kiểu hi sinh tài chính cho đứa con (con người hay dự án), neo bản thể vào việc tiêu vì người mình nuôi. Chủ thể vòng lặp lo con-không-yên về tiền, đồng nhất tự ngã với vai phụ huynh chi trả; chấn thương về xứng đáng nén dưới lớp "phải lo cho con", dòng tài chảy ra theo nhịp giữ căn tính người nuôi.

**Tự xét**: kỵ khí từ vùng kế thừa đeo dòng tài — chủ thể đang đào sâu cách nuôi dưỡng có ý thức, hay đang dùng việc cho con để né bài tài của chính mình? Phần dành cho mình còn nguyên không?$p$),

-- =====================================================================
-- 11. Tài Bạch ← Phu Thê
-- =====================================================================

-- 11.1 Phi Lộc nhập Tài Bạch ← Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng thân mật đáp xuống tài cung. Dòng chảy từ vợ-chồng, người đi cùng, đối tác có cam kết sâu rót vào dòng tài — tiền tới qua kênh thân mật, tài cung và quan hệ 1:1 cùng tương khí, dòng tài thấm phẩm của người đi cùng.

**Cách đắc khí**: Tài Bạch nhận lộc từ Phu Thê, dòng tài có nền cộng hưởng — tiền đến qua việc cùng bạn đời xây kinh tế, qua đối tác cam kết sâu mở dòng. Tâm thức tài có chất chia sẻ: chủ thể tin tài chảy qua quan hệ thân mật, vai người dụng tài qua sự đồng thuận hai bên, tin cậy thầm lặng vào việc cùng nhau dựng nền vật chất; lộc về qua chiều cộng hưởng, vốn dày dần qua từng giai đoạn cùng đi với người đúng.

**Cách lệch hướng**: Lộc khí từ Phu Thê thấm quá đầy vào tài, hóa thành dòng tài lệ thuộc bạn đời — phòng vệ kiểu "có người cùng mới có tiền", neo bản thể vào kinh tế đôi. Chủ thể không tự dựng được dòng riêng, mất bạn đời là hụt khí tài; đồng nhất khả năng kiếm với mức gắn bó cam kết, đầu tư bản năng vào việc giữ quan hệ thay vì xây kênh độc lập.

**Tự xét**: lộc khí từ vùng thân mật nhuộm dòng tài — chủ thể đang dụng cộng hưởng có ý thức, hay đang để bạn đời định nghĩa tài chính? Tài này còn của mình nếu một mình?$p$),

-- 11.2 Phi Quyền nhập Tài Bạch ← Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng thân mật đáp xuống tài cung. Sức nắm từ vợ-chồng, người đi cùng, đối tác cam kết sâu nén vào dòng tài — tâm thức tài được dựng khung bởi luật của quan hệ 1:1, tài cung vận hành theo lực thương lượng giữa hai người gắn bó.

**Cách đắc khí**: Tài Bạch nhận quyền từ Phu Thê, dòng tài có cấu trúc đôi — chủ thể đặt được khung tài chính chung với bạn đời, biết phân vai kinh tế trong cam kết. Vai người làm chủ tài qua sự đồng thuận có lực, dụng người đi cùng thành đòn bẩy dòng; tâm thức tài có cốt: tài là kết quả của thương lượng có nguyên tắc giữa hai người, đo cân bằng qua tỷ lệ đóng góp đôi bên, dụng cam kết thành lực điều phối tài.

**Cách lệch hướng**: Quyền khí từ Phu Thê siết tài cung quá tay, hóa thành chiến tranh tiền với bạn đời — phòng vệ kiểu "phải nắm thì mới không bị thiệt", neo cái tôi vào việc kiểm soát ví đôi. Chủ thể vòng lặp kiểm tra phần đóng góp-không-yên, cứng với mọi khoản chi của bạn đời; chấn thương về bị bóc lột nén dưới lớp luật tài chính đôi tự đặt, dòng tài thành sàn diễn quyền lực thân mật.

**Tự xét**: quyền khí từ vùng thân mật định khung tài — chủ thể đang dụng cam kết có lực, hay đang siết bạn đời để khỏi mất tiền? Khung này còn cho cộng hưởng, hay đã thành sòng kiểm soát đôi?$p$),

-- 11.3 Phi Khoa nhập Tài Bạch ← Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng thân mật đáp xuống tài cung. Sự hiển lộ từ vợ-chồng, người đi cùng, đối tác cam kết sâu tỏa lên dòng tài — tiền tới qua phẩm của người đi cùng, tài cung mang lớp danh từ chính sự gắn bó hai người.

**Cách đắc khí**: Tài Bạch nhận khoa từ Phu Thê, dòng tài có thanh đôi — chủ thể được trả công cao hơn vì có bạn đời làm nền danh, vì hợp tác đôi mang phẩm sạch trong mắt người. Tâm thức tài có chất tinh tế: tài đến qua thanh danh cặp đôi, vai người dụng tiền có gốc cộng hưởng; tin cậy thầm lặng vì người khác cảm được phẩm của hai người cùng đứng, danh tài hiển nhẹ qua dấu của sự đồng hành có thẩm mỹ.

**Cách lệch hướng**: Khoa khí từ Phu Thê tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ vẻ "cặp đôi thành công" — phòng vệ kiểu cặp đôi quyền danh, neo tự ngã vào hình ảnh đôi sang. Chủ thể đo dòng tài qua việc cặp được nhắc đến thế nào, đồng nhất với danh đôi; chấn thương về xứng đáng nén dưới lớp danh hiệu quan hệ, dòng chảy theo nhịp duy trì hình ảnh cặp đôi xứng tầm.

**Tự xét**: khoa khí từ vùng thân mật tô danh tài — chủ thể đang có phẩm thật trong cộng hưởng, hay đang dùng bạn đời làm vốn cho dòng? Cốt cách dụng tiền có còn nguyên khi không có vai cặp?$p$),

-- 11.4 Phi Kỵ nhập Tài Bạch ← Phu Thê
($p$Tài Bạch$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Phu Thê** — Phu Thê thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng thân mật đáp xuống tài cung. Trọng lượng cảm xúc từ vợ-chồng, người đi cùng, đối tác cam kết sâu neo vào dòng tài — tài cung mang dây nặng từ vùng quan hệ 1:1, câu chuyện tài bám chặt vào câu chuyện tiền-tình.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Phu Thê, dòng tài có chiều sâu xuyên kiếp — chủ thể không lướt qua chủ đề tiền-bạn đời, ở lại lâu với câu hỏi "tiền giữa hai chúng ta là gì". Vai người dụng tài qua quan hệ cam kết bền, có khả năng làm việc lâu với cùng một bạn đời qua các giai đoạn tài chính khó; bài học buông sâu nằm trong việc tách căn tính tiền khỏi căn tính quan hệ.

**Cách lệch hướng**: Kỵ khí từ Phu Thê đè tài cung hóa thành ám về tiền-tình — phòng vệ kiểu lo bị bỏ vì tài, hoặc lo bạn đời phụ thuộc tài, neo bản thể vào khuôn tiền là điều kiện của tình. Chủ thể vòng lặp tính-toán nội tại với người mình yêu, đồng nhất giá trị quan hệ với mức tiền chia sẻ; chấn thương về xứng đáng được yêu nén kín trong dòng tài đôi, đối tượng bạn đời tan thì căn tính tài cũng tan.

**Tự xét**: kỵ khí từ vùng thân mật đeo dòng tài — chủ thể đang đào sâu cộng hưởng tiền-tình, hay đang để khuôn cũ điều khiển ví? Cái ai bên trong còn tách được mình khỏi quan hệ?$p$),

-- =====================================================================
-- 12. Tài Bạch ← Huynh Đệ
-- =====================================================================

-- 12.1 Phi Lộc nhập Tài Bạch ← Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Phi Lộc nhập Tài Bạch ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Lộc, lộc khí từ vùng đồng đẳng gốc đáp xuống tài cung. Dòng chảy từ anh chị em ruột, bạn cốt, đồng đẳng cùng tầng rót vào dòng tài — tiền tới qua kênh tình-nghĩa, tài cung thấm khí ấm của vòng trong cốt lõi.

**Cách đắc khí**: Tài Bạch nhận lộc từ Huynh Đệ, dòng tài có nền tình nghĩa — tiền đến qua việc cộng tác với anh em ruột, qua bạn cốt giới thiệu cơ hội, qua người đồng sáng lập ngang vai. Tâm thức tài có chất ấm: chủ thể tin tài chảy qua mạng tình nghĩa, vai người dụng tài có gốc từ vòng trong cùng tầng, tin cậy thầm lặng vào người ngang hàng đã đi cùng từ sớm; lộc về qua chiều bền, vốn dày dần qua tình nghĩa cùng tầng.

**Cách lệch hướng**: Lộc khí từ Huynh Đệ thấm quá đầy vào tài, hóa thành dòng tài chỉ chảy trong vòng quen — phòng vệ kiểu "chỉ làm với người ruột", neo bản thể vào sự ấm của bạn cốt. Chủ thể không mở được dòng ngoài vòng tình, đồng nhất khả năng kiếm với việc giữ quan hệ thân ban đầu; vùng tài bồi đắp hẹp vì cả nể trong vòng tình kéo dòng tài chao.

**Tự xét**: lộc khí từ đồng đẳng gốc nhuộm dòng tài — chủ thể đang dụng tình nghĩa có ý thức, hay đang dùng vòng quen làm rào? Tài này còn của kỹ năng, hay đã hoàn toàn của tình?$p$),

-- 12.2 Phi Quyền nhập Tài Bạch ← Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Phi Quyền nhập Tài Bạch ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Quyền, quyền khí từ vùng đồng đẳng gốc đáp xuống tài cung. Sức nắm từ anh chị em ruột, bạn cốt, đồng đẳng cùng tầng nén vào dòng tài — tâm thức tài được dựng khung bởi lý lẽ của tương quan ngang hàng, tài cung vận hành theo lực thương lượng giữa người đồng tầng.

**Cách đắc khí**: Tài Bạch nhận quyền từ Huynh Đệ, dòng tài có cấu trúc anh em — chủ thể đặt được khung tài chính trong dự án với người ngang vai, biết phân vai kinh tế giữa các người đồng sáng lập. Vai người làm chủ tài qua sự đồng thuận đồng đẳng, dụng anh em làm đòn bẩy dòng; tâm thức tài có cốt: tài là kết quả của thương lượng giữa người cùng tầng, đo cân bằng qua nguyên tắc bình đẳng, dụng tình nghĩa thành lực điều phối tài có hệ thống.

**Cách lệch hướng**: Quyền khí từ Huynh Đệ siết tài cung quá tay, hóa thành tranh giành tiền với anh em — phòng vệ kiểu "phải nắm phần mình mới yên", neo cái tôi vào việc kiểm soát ví chung. Chủ thể vòng lặp đếm phần đóng góp-không-yên, cứng với mọi khoản chia với bạn cốt; chấn thương về cạnh tranh ngầm trong nhà nén dưới lớp luật chia chác, dòng tài thành sàn diễn quyền lực ngang hàng.

**Tự xét**: quyền khí từ đồng đẳng gốc định khung tài — chủ thể đang dụng nguyên tắc bình đẳng có ý thức, hay đang siết anh em để khỏi bị thiệt? Khung này còn cho tình nghĩa thở, hay đã thành sòng tranh giành?$p$),

-- 12.3 Phi Khoa nhập Tài Bạch ← Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Phi Khoa nhập Tài Bạch ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Khoa, khoa khí từ vùng đồng đẳng gốc đáp xuống tài cung. Sự hiển lộ từ anh chị em ruột, bạn cốt, đồng đẳng cùng tầng tỏa lên dòng tài — tiền tới qua tên người ngang vai làm chứng, tài cung mang lớp danh sạch nhờ vòng trong nhắc đến.

**Cách đắc khí**: Tài Bạch nhận khoa từ Huynh Đệ, dòng tài có thanh tình nghĩa — chủ thể được trả công vì có anh em ngang tầm cùng đứng, vì bạn cốt đã làm việc cùng nói thay năng lực. Tâm thức tài có chất tinh tế: tài đến qua lời giới thiệu từ vòng trong sạch, vai người dụng tiền có gốc đồng đẳng đáng tin; tin cậy thầm lặng vì người khác cảm được phẩm qua chính những người ngang vai đã chọn ở cạnh, danh tài hiển nhẹ qua chứng của vòng cốt.

**Cách lệch hướng**: Khoa khí từ Huynh Đệ tô tài cung quá kỹ, hóa thành kiếm tiền vì giữ thanh trong vòng tình — phòng vệ kiểu "phải để anh em không thấy mình kém", neo tự ngã vào việc người ngang tầm công nhận. Chủ thể đo dòng tài qua việc bạn cốt nói gì về mức thu nhập của mình, đồng nhất với danh trong nhóm; chấn thương về so bì với anh em nén dưới lớp giữ thể diện trong vòng cốt.

**Tự xét**: khoa khí từ đồng đẳng gốc tô danh tài — chủ thể đang có phẩm thật trong cộng tác đồng đẳng, hay đang để vòng tình giữ giá tiền? Cốt cách có còn nguyên ngoài cái nhìn của anh em?$p$),

-- 12.4 Phi Kỵ nhập Tài Bạch ← Huynh Đệ
($p$Tài Bạch$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Phi Kỵ nhập Tài Bạch ← Huynh Đệ** — Huynh Đệ thiên can hóa tinh diệu chủ Kỵ, kỵ khí từ vùng đồng đẳng gốc đáp xuống tài cung. Trọng lượng cảm xúc từ anh chị em ruột, bạn cốt, đồng đẳng cùng tầng neo vào dòng tài — tài cung mang dây nặng từ vòng trong, câu chuyện tài bám chặt vào câu chuyện tiền-tình nghĩa với người ngang hàng.

**Cách đắc khí**: Tài Bạch nhận kỵ từ Huynh Đệ, dòng tài có chiều sâu vòng cốt — chủ thể không lướt qua chủ đề tiền-anh em, ở lại lâu với câu hỏi "tiền giữa người ngang vai phải đặt thế nào". Vai người dụng tài qua quan hệ đồng đẳng bền, có khả năng làm việc lâu với cùng nhóm bạn cốt qua các khúc tài chính khó; bài học buông sâu nằm trong việc phân biệt tình-bạc giữa người cùng tầng.

**Cách lệch hướng**: Kỵ khí từ Huynh Đệ đè tài cung hóa thành ám về cho-mượn-mất-bạn — phòng vệ kiểu lo cho vay không đòi được, hoặc lo bạn cốt giàu hơn mình, neo bản thể vào khuôn so bì ngầm trong nhà. Chủ thể vòng lặp tính phần với anh em-không-yên, đồng nhất tự ngã với câu chuyện bị thiệt thòi cảm xúc trong tiền; chấn thương về cạnh tranh ngầm với người ngang vai nén kín trong dòng tài.

**Tự xét**: kỵ khí từ đồng đẳng gốc đeo dòng tài — chủ thể đang đào sâu việc đặt tiền với người ngang hàng, hay đang ở lại với khuôn so bì cũ? Cái ai bên trong còn tách được tình khỏi bạc?$p$)

on conflict (target_palace, source_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
