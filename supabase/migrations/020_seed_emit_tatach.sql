-- Seed: tuvi_phi_hoa_emit — source = Tật Ách
-- 48 rows = 4 Hóa (Lộc / Quyền / Khoa / Kỵ) × 12 target palaces.
-- Frame: phản chiếu, không phải bói. Tật Ách = lưu vực dưới — vô thức + cơ thể + shadow +
--   chấn thương ngầm + cơ chế phòng vệ tự động + nghiệp truyền qua thân.
--   Tật Ách phi Hóa X → target Y = mặt khuất / cơ thể / khuôn phòng vệ phóng dòng kiểu X về vùng Y.
--   Tật Ách tự hóa X = vòng năng lượng nội tại trong chính lưu vực dưới, shadow tự nuôi shadow.
-- Voice: 80% Tử Vi cổ điển (Hán-Việt + đối ngẫu), 20% blended modern (tâm lý chiều sâu, hành vi thân-tâm, xã hội, tâm linh thức tỉnh).
-- Re-runnable: ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_phi_hoa_emit (source_palace, target_palace, mutagen_key, meaning) values

-- =====================================================================
-- 1. Tật Ách → Mệnh
-- =====================================================================

-- 1.1 Tật Ách phi Lộc → Mệnh
($p$Tật Ách$p$, $p$Mệnh$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Mệnh** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Mệnh. Vùng vô thức và cơ thể ngầm rót dòng nuôi vào bản thể — phần khuất tô màu cốt cách, sinh khí từ thân và mặt khuất thấm ngược lên tự ngã, không qua ý chí.

**Cách đắc khí**: Cơ thể trở thành người cố vấn của bản mệnh, tín hiệu thân lan vào cốt cách thành trực giác mềm; chủ thể đứng vai người sống được với phần ẩn của mình, dòng phước thâm sâu thấm dần ra cốt. Vai diễn xã hội mang chất êm có gốc — bản thể được lưu vực dưới nuôi, không gồng giữ mặt trên, sinh lực chảy ra qua kênh thân-tâm hợp nhất.

**Cách lệch hướng**: Lộc khí từ mặt khuất rót lên hóa thành tự thương dễ chịu — phòng vệ kiểu nuông cơ thể có triết lý, neo bản thể vào trạng thái "đã hiểu mình". Cốt cách bị khuôn phản ứng cũ tô đẹp, chủ thể đồng nhất tự ngã với câu chuyện chữa lành đang chạy, vùng vô thức thành chỗ tự ru thay vì cửa ra.

**Tự xét**: lộc khí từ lưu vực dưới về tới bản thể — chủ thể đang được phần ẩn nuôi cốt cách, hay đang dùng mặt khuất làm dòng tự ru? Cái dìu dịu này còn dẫn vào chiều sâu, hay đã hóa chỗ trú êm cho khuôn cũ?$p$),

-- 1.2 Tật Ách phi Quyền → Mệnh
($p$Tật Ách$p$, $p$Mệnh$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Mệnh** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Mệnh. Vùng vô thức và cơ thể đẩy sức nắm vào bản thể — khuôn phòng vệ ngầm dựng cốt cách, mặt khuất đặt khung cho tự ngã, lực sống phát từ thân lên định hình ai mình đang là.

**Cách đắc khí**: Bản mệnh có cốt từ chiều sâu, cơ thể có sức kéo dài, ý chí gốc lên từ thân thay vì từ tâm trí gồng; quyền khí lan vào cốt cách thành bản lĩnh có rễ. Chủ thể đứng vai người có khối, có lực sống dày — tự ngã được lưu vực dưới đỡ, vai diễn xã hội mang sức bền của người đã đi qua phần khuất.

**Cách lệch hướng**: Quyền khí từ mặt khuất đẩy lên hóa thành cốt cách bị khuôn phòng vệ chiếm — phòng vệ kiểu cứng tay với mình, neo cái tôi vào lớp giáp dày dựng từ chấn thương cũ. Bản thể lẫn với cơ chế tự bảo vệ, đồng nhất tự ngã với áo giáp; sức mạnh tỏa ra mang vị căng, người ngoài cảm được rào trước khi cảm được người.

**Tự xét**: quyền khí từ lưu vực dưới về tới bản thể — chủ thể đang có rễ thật, hay đang để áo giáp cũ làm cốt cách? Cái lực này còn từ thân nuôi, hay đã thành tường ngăn?$p$),

-- 1.3 Tật Ách phi Khoa → Mệnh
($p$Tật Ách$p$, $p$Mệnh$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Mệnh** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Mệnh. Vùng vô thức và cơ thể tỏa ánh hiển lộ vào bản thể — phần khuất mang phẩm lên cốt cách, vết của trải nghiệm sâu thành thanh trong tự ngã, danh nhẹ tới qua chiều đã đi qua.

**Cách đắc khí**: Bản mệnh có ánh từ trong, cốt cách mang sự sâu của người đã ngồi với chính mình; chủ thể đứng vai người có thanh đến từ chiều thân-tâm hợp một, không cầu mà có ánh. Vai diễn xã hội mang vẻ tinh tế của một cấu trúc đã qua nhiệt — phẩm tỏa ra qua kênh phần ẩn được nhìn nhẹ, người khác cảm được chiều sâu mà không cần lời.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi lên hóa thành thẩm mỹ vết thương — phòng vệ kiểu mang phong cách "người đã trải qua", neo tự ngã vào hình ảnh bản mệnh có chiều buồn đẹp. Cốt cách bị câu chuyện chấn thương trang trí, chủ thể đồng nhất với phiên bản nhuốm trầm; phẩm thật chìm sau lớp vai diễn người sâu sắc.

**Tự xét**: khoa khí từ lưu vực dưới về tới bản thể — chủ thể đang có ánh thật từ chiều đã đi qua, hay đang treo tổn thương lên làm trang sức cốt cách? Cái sâu này còn nguyên, hay đã thành dáng đứng?$p$),

-- 1.4 Tật Ách phi Kỵ → Mệnh
($p$Tật Ách$p$, $p$Mệnh$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Mệnh** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Mệnh. Vùng vô thức và cơ thể nén trọng tâm vào bản thể — chấn thương ngầm và khuôn phòng vệ đè vào cốt cách, tự ngã hình thành quanh một vết đau gốc, bản mệnh mang theo dây neo của thân và mặt khuất.

**Cách đắc khí**: Bản mệnh có chiều sâu hiếm, cốt cách được rèn bởi việc ở lại với chính tổn thương; chủ thể không trốn vào bận rộn, có khả năng đào sâu một câu hỏi gốc về mình. Kỵ khí từ mặt khuất về Mệnh thành lực bền — vai diễn người đã làm việc với phần đáy, mang sự nặng có phẩm; bài học buông sâu nằm chính trong cấu trúc tự ngã, không cần đi tìm đâu xa.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đè lên cốt cách hóa thành bản thể đồng nhất với vết thương — phòng vệ kiểu xem chấn thương là căn tính, neo cái tôi vào "tôi là người bị tổn thương". Vòng lặp tự đào không lành, chủ thể không cho phần ẩn buông; thân và tâm cùng nén, dấu hiệu kéo dài là tiếng kêu của bản mệnh đang giữ chặt vai nạn nhân.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về bản thể — chủ thể đang đi vào chiều sâu cốt cách, hay đang giữ vết thương vì nó đã thành cách nhận diện mình? Cái ai bên trong vẫn quan sát có còn thấy mình ngoài câu chuyện đau?$p$),

-- =====================================================================
-- 2. Tật Ách → Phụ Mẫu
-- =====================================================================

-- 2.1 Tật Ách phi Lộc → Phụ Mẫu
($p$Tật Ách$p$, $p$Phụ Mẫu$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Phụ Mẫu** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Phụ Mẫu. Vùng vô thức và cơ thể tỏa dòng chảy về phía cha mẹ và quyền uy — phần khuất mang sinh khí tới mối quan hệ với người trên, mặt khuất rót xuống thành dòng nuôi ngược lên thế hệ trước.

**Cách đắc khí**: Tín hiệu thân hướng dẫn cách đứng với cha mẹ một cách mềm có gốc, chủ thể cảm được điều chưa nói trong gia đình, lộc khí lan vào quan hệ với người dạy và người dạy thành sự thấu cảm chiều sâu. Vai diễn người con/người học có phẩm dưỡng — phần ẩn của bản thân thành cầu nối với phần ẩn của cha mẹ, dòng phước truyền qua kênh hiểu nhau không cần lời.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ về người trên hóa thành chữa lành cha mẹ thay phần mình — phòng vệ kiểu chăm sóc cảm xúc thế hệ trước có triết lý, neo bản thể vào vai con dưỡng cha mẹ ngầm. Chủ thể chảy hết phần khuất vào mối quan hệ trên, đồng nhất với việc bù đắp cho người dạy bảo; sinh lực gốc bị rút về làm thuốc cho người khác.

**Tự xét**: lộc khí từ lưu vực dưới về tới người trên — chủ thể đang chữa lành đường dây nghiệp gia đình, hay đang đổ phần khuất của mình để giữ ấm cho cha mẹ? Cái dòng này còn nguyên cho mình, hay đã thành kênh cho người trên?$p$),

-- 2.2 Tật Ách phi Quyền → Phụ Mẫu
($p$Tật Ách$p$, $p$Phụ Mẫu$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Phụ Mẫu** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Phụ Mẫu. Vùng vô thức và cơ thể đẩy sức nắm về vùng quyền uy — khuôn phòng vệ ngầm muốn định hình lại tương quan với cha mẹ, mặt khuất phóng vào mối quan hệ với người trên thành lực ép cấu trúc cũ phải đổi.

**Cách đắc khí**: Bản nhân có lực bứt khuôn cha mẹ áp đặt từ thuở sớm, có khả năng tái dựng thẩm quyền trong nhà từ bên trong; quyền khí từ mặt khuất lan vào Phụ Mẫu thành sức ngắt vòng nghiệp truyền không lặp lại. Chủ thể đứng vai người con tỉnh, đối thoại được với người trên qua chiều sâu — vai diễn này có cốt vì sức bứt phá đến từ phần ẩn đã được nhìn.

**Cách lệch hướng**: Quyền khí từ mặt khuất phóng lên hóa thành phản kháng ngầm có hệ thống — phòng vệ kiểu chống mọi quyền uy bằng phản ứng cơ thể, neo cái tôi vào việc không-giống-cha-mẹ trong vô thức. Bản nhân lặp lại cùng cuộc chiến với mọi hình thức người trên, vòng lặp đối đầu-không-buông; cấu trúc thẩm quyền thành sàn cho khuôn phản ứng cũ tiếp tục chạy.

**Tự xét**: quyền khí từ lưu vực dưới phóng về người trên — chủ thể đang ngắt vòng nghiệp thật, hay đang để khuôn phản kháng cũ đóng vai người tỉnh? Cái lực bứt này từ chọn lựa, hay vẫn từ phản xạ của thân mang theo từ sớm?$p$),

-- 2.3 Tật Ách phi Khoa → Phụ Mẫu
($p$Tật Ách$p$, $p$Phụ Mẫu$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Phụ Mẫu** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Phụ Mẫu. Vùng vô thức và cơ thể tỏa hiển lộ về vùng quyền uy — phần khuất mang phẩm vào quan hệ với cha mẹ, mặt khuất được người dạy nhìn thấy có thanh, chiều sâu của bản nhân thành kênh nối với người dạy.

**Cách đắc khí**: Bản nhân có khả năng kể về phần ẩn của mình một cách tinh tế trước cha mẹ và người dạy, được người trên tin cậy thầm lặng vì chiều sâu đã đi qua; khoa khí lan vào Phụ Mẫu thành phẩm tỏa nhẹ qua kênh thẩm quyền. Chủ thể đứng vai người con/người học có chiều, danh đến qua sự chân thật về chính mình giữa cấu trúc trên — không phô, không giấu.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi lên trên hóa thành kể chuyện vết thương cho cha mẹ ngắm — phòng vệ kiểu trình bày chấn thương để được người trên công nhận, neo tự ngã vào vai đứa con đặc biệt vì đã chịu nhiều. Bản nhân đo phẩm qua mức được cha mẹ/người dạy thừa nhận đã đau đủ; danh thật bị che bởi nhu cầu được nhìn ở chiều khổ.

**Tự xét**: khoa khí từ lưu vực dưới về tới người trên — chủ thể đang để chiều sâu hiển ra một cách sạch, hay đang dùng câu chuyện thân-tâm để đổi lấy ánh nhìn từ thẩm quyền? Phẩm này từ trong, hay từ kỳ vọng được người trên duyệt?$p$),

-- 2.4 Tật Ách phi Kỵ → Phụ Mẫu
($p$Tật Ách$p$, $p$Phụ Mẫu$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Phụ Mẫu** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Phụ Mẫu. Vùng vô thức và cơ thể nén trọng tâm về vùng quyền uy — chấn thương ngầm về cha mẹ neo lại trong thân, dây nghiệp truyền từ thế hệ trước siết vào quan hệ với mọi người có thẩm quyền.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với cách cục nguyên thủy về cha mẹ, ở lại được với câu hỏi về dòng nghiệp gia đình; kỵ khí từ mặt khuất về Phụ Mẫu thành lực làm việc dài với khuôn thẩm quyền nội tại. Chủ thể có khả năng đào tới đáy của tổn thương đầu đời mà không bỏ chạy — vai người chữa lành dòng truyền có gốc, bài học buông sâu đặt ngay trong cấu trúc thân-tâm với người trên.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo về cha mẹ hóa thành thân mang nỗi ám ảnh nguyên thủy — phòng vệ kiểu cơ thể nhớ lâu hơn ý thức, neo bản thể vào vết khắc của thuở sớm. Bản nhân lặp vòng phục tùng-phản kháng với mọi quyền uy, dấu hiệu cơ thể bùng lên mỗi khi gặp sếp/người dạy; chấn thương đầu đời chưa được nói thành tiếng vẫn chạy qua thân.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về người trên — chủ thể đang chữa lành dòng nghiệp truyền, hay đang để khuôn cha mẹ cũ điều khiển phản ứng thân với mọi thẩm quyền? Cái ai bên trong còn thấy mình ngoài vai đứa con của cấu trúc đó?$p$),

-- =====================================================================
-- 3. Tật Ách → Phúc Đức
-- =====================================================================

-- 3.1 Tật Ách phi Lộc → Phúc Đức
($p$Tật Ách$p$, $p$Phúc Đức$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Phúc Đức** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Phúc Đức. Vùng vô thức và cơ thể tỏa dòng chảy về phước nền — phần khuất rót sinh khí vào đời sống tâm linh, mặt khuất thành đất nuôi cho thực hành nội tâm, chấn thương được ánh sáng phước báu thấm vào.

**Cách đắc khí**: Bản nhân có duyên với thiền, với chữa lành sâu, với việc ngồi yên trong chính phần ẩn của mình; lộc khí lan vào Phúc Đức thành an lạc đến từ chiều thân-tâm hợp một. Chủ thể đứng vai người tu dưỡng có gốc thật — không học đạo từ sách, mà từ việc đi qua phần khuất; cửa thiền nội tại được mở nhẹ, dòng phước thấm qua kênh đã làm việc với chính mình.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào phước hóa thành tâm linh thoát ly — phòng vệ kiểu dùng thiền để né cảm xúc thân, neo bản thể vào trạng thái "đã vượt qua". Chủ thể an lạc giả từ việc tách khỏi phần đau, đồng nhất tự ngã với vai người chữa lành xong; thực hành tâm linh thành chỗ trú êm cho khuôn phòng vệ chuyển sang lớp mới tinh tế hơn.

**Tự xét**: lộc khí từ lưu vực dưới về tới phước nền — chủ thể đang để mặt khuất nuôi đạo, hay đang dùng đạo để khỏi phải về với mặt khuất? Cái an này còn nối với thân, hay đã hóa cõi riêng nhẹ như mây?$p$),

-- 3.2 Tật Ách phi Quyền → Phúc Đức
($p$Tật Ách$p$, $p$Phúc Đức$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Phúc Đức** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Phúc Đức. Vùng vô thức và cơ thể đẩy sức nắm về phước nền — khuôn phòng vệ ngầm muốn định hình lại đời sống tâm linh, mặt khuất phóng vào thực hành nội tâm thành lực dựng đạo riêng từ chính tổn thương.

**Cách đắc khí**: Bản nhân có khả năng dựng lộ trình tu dưỡng từ trải nghiệm sâu của mình, không vay đạo của người khác; quyền khí từ mặt khuất vào Phúc Đức thành sức tự định nghĩa cái đủ qua kênh đã đi qua phần khuất. Chủ thể đứng vai người tu có cấu trúc đến từ thân-tâm thật — vai diễn người chủ động bồi phước, kỷ luật trong nội tâm có gốc, không sao chép.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết phước nền hóa thành ép tu để đè mặt khuất — phòng vệ kiểu kỷ luật tâm linh dùng làm đập chặn cảm xúc, neo cái tôi vào hình ảnh người tỉnh thức kiểm soát được mình. Bản nhân biến thiền thành sàn diễn cho ý chí, vòng lặp ép-bùng vẫn tiếp diễn ở tầng tinh tế hơn; phước thật ngạt dưới khung tự áp.

**Tự xét**: quyền khí từ lưu vực dưới phóng về phước nền — chủ thể đang dựng đạo có gốc, hay đang dùng tâm linh làm thêm một sàn để siết phần khuất? Khung này còn cho thân thở, hay đã thành ngục tinh vi?$p$),

-- 3.3 Tật Ách phi Khoa → Phúc Đức
($p$Tật Ách$p$, $p$Phúc Đức$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Phúc Đức** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Phúc Đức. Vùng vô thức và cơ thể tỏa hiển lộ về phước nền — phần khuất mang phẩm vào đời sống tâm linh, chiều sâu chấn thương được tinh luyện thành ngôn ngữ tinh tế cho nội an.

**Cách đắc khí**: Bản nhân có khả năng nói về thiền và chữa lành mà không sáo, vì đã đi qua phần khuất bằng thân; khoa khí từ mặt khuất lan vào Phúc Đức thành phẩm tỏa nhẹ trong cách an. Chủ thể đứng vai người tu dưỡng có thẩm mỹ đến từ trải nghiệm thật, danh đến qua sự an có gốc mặt khuất đã được nhìn — tin cậy thầm lặng giữa giới chiêm nghiệm, không phô không trình diễn.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào phước hóa thành tâm linh được kể đẹp — phòng vệ kiểu chia sẻ chữa lành cho người ngắm, neo tự ngã vào vai thiền sư đời thường mang dấu vết quá khứ. Bản nhân đo độ sâu nội tâm bằng phản hồi của khán giả, đồng nhất với câu chuyện đẹp về việc buông; phẩm thật chìm sau lớp ngôn từ trau chuốt.

**Tự xét**: khoa khí từ lưu vực dưới về tới phước nền — chủ thể đang để chiều sâu hiển nhẹ, hay đang dùng câu chuyện vết thương làm trang trí cho đạo? Cốt cách bản mệnh có còn an khi không ai nghe câu chuyện chữa lành?$p$),

-- 3.4 Tật Ách phi Kỵ → Phúc Đức
($p$Tật Ách$p$, $p$Phúc Đức$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Phúc Đức** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Phúc Đức. Vùng vô thức và cơ thể nén trọng tâm về phước nền — chấn thương ngầm đẩy bản nhân vào tu dưỡng sâu, mặt khuất neo lại trong câu hỏi về ý nghĩa, lưu vực dưới mở thẳng vào cửa thiền nội tại.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với một con đường nội tâm, ở lại lâu với câu hỏi gốc về sự đủ; kỵ khí từ mặt khuất về Phúc Đức thành lực đào — chủ thể có khả năng tu dưỡng dài hạn từ chính tổn thương, không nhảy hệ tìm pháp dễ. Vai người làm việc với phần khuất qua thực hành thiền-thân hợp một, bài học buông sâu nằm chính trong việc thấy chấn thương như cánh cửa đạo, không phải vật cản.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo phước nền hóa thành hoài nghi tâm linh triền miên — phòng vệ kiểu dùng câu hỏi siêu hình che câu hỏi cảm xúc, neo bản thể vào nỗi bất an cội rễ. Bản nhân đào mãi cùng một lỗ trống nội tâm, đồng nhất tự ngã với cảm giác thiếu nghĩa; thực hành tâm linh thành kênh cho khuôn nén mang vẻ thiêng liêng.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về phước nền — chủ thể đang đi qua cửa thiền của chính mình, hay đang ở lại với câu hỏi không đáy để khỏi phải tin mình đã đủ? Cái ai bên trong còn thấy đáy của lo này?$p$),

-- =====================================================================
-- 4. Tật Ách → Điền Trạch
-- =====================================================================

-- 4.1 Tật Ách phi Lộc → Điền Trạch
($p$Tật Ách$p$, $p$Điền Trạch$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Điền Trạch** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Điền Trạch. Vùng vô thức và cơ thể tỏa dòng chảy về kho và không gian — phần khuất rót sinh khí vào nơi ở, mặt khuất tìm về tổ ấm thành chỗ chữa lành, nơi chốn mang tần số nuôi dưỡng cho phần ẩn.

**Cách đắc khí**: Bản nhân có duyên dựng nơi ở thành môi trường chữa lành cho chính mình, cảm được không gian nào hợp với thân; lộc khí lan vào Điền Trạch thành sự thuộc về cụ thể, kho ấm đến từ kênh thân biết tự dưỡng. Chủ thể đứng vai người làm tổ có gu, vốn cố định bồi đắp dần qua khả năng đọc tín hiệu của cơ thể trong từng góc — nơi chốn thành nơi mặt khuất được ngồi yên.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào kho hóa thành tổ ấm-vỏ kén — phòng vệ kiểu rút vào nhà như rút vào bụng mẹ, neo bản thể vào không gian khép kín. Bản nhân chảy hết phần ẩn vào nơi chốn, đồng nhất tự ngã với bốn bức tường an toàn; lãnh địa biến thành chỗ trú cho khuôn né, sinh lực gốc tù trong cùng một không khí.

**Tự xét**: lộc khí từ lưu vực dưới về tới kho và đất — chủ thể đang dựng nơi nuôi phần khuất, hay đang dùng nơi chốn làm vỏ kén cho mặt khuất ở yên? Tần số nhà này còn nuôi, hay đã thành chỗ tránh đời?$p$),

-- 4.2 Tật Ách phi Quyền → Điền Trạch
($p$Tật Ách$p$, $p$Điền Trạch$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Điền Trạch** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Điền Trạch. Vùng vô thức và cơ thể đẩy sức nắm về lãnh địa — khuôn phòng vệ ngầm muốn kiểm soát không gian sống, mặt khuất phóng vào nhà cửa thành lực dựng môi trường cho thân yên.

**Cách đắc khí**: Bản nhân có khả năng sắp xếp nơi ở theo nhu cầu thực của thân, không trang trí cho người ngoài mà cho chính cảm giác an của cơ thể; quyền khí từ mặt khuất vào Điền Trạch thành kỷ luật trong việc giữ tần số nhà sạch. Chủ thể đứng vai chủ nhân có chiều sâu, định hình gia đạo từ hiểu phần ẩn của mình — lãnh địa thành môi trường có cấu trúc nuôi dưỡng thân-tâm.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết lãnh địa hóa thành kiểm soát mọi góc nhà cho thân khỏi cuộn — phòng vệ kiểu phải-mọi-thứ-đúng-chỗ-mới-yên, neo cái tôi vào việc dựng pháo đài chống ngoại cảnh. Bản nhân không cho người sống cùng được khác nhịp, gia đạo thành phần kéo dài của hệ thống tự bảo vệ; cơ thể chỉ yên trong khuôn không-thay-đổi.

**Tự xét**: quyền khí từ lưu vực dưới phóng về lãnh địa — chủ thể đang dựng môi trường nuôi thân, hay đang xây pháo đài cho khuôn phòng vệ ngự trị? Cái khung không gian này còn cho người sống cùng thở theo nhịp họ?$p$),

-- 4.3 Tật Ách phi Khoa → Điền Trạch
($p$Tật Ách$p$, $p$Điền Trạch$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Điền Trạch** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Điền Trạch. Vùng vô thức và cơ thể tỏa hiển lộ về kho và không gian — phần khuất mang phẩm vào nơi ở, chiều sâu nội tâm hiển ra qua tần số nhà, lãnh địa thành chân dung lặng của bản nhân.

**Cách đắc khí**: Bản nhân có thẩm mỹ trong nơi chốn đến từ hiểu thân mình, không gian sống mang vết của một cấu trúc đã đi qua chiều sâu; khoa khí từ mặt khuất lan vào Điền Trạch thành phẩm sạch trong tần số nhà. Chủ thể đứng vai người ở đâu cũng tạo được chỗ chiêm nghiệm, vốn không gian được nhắc đến vì độ êm có gốc — danh nhẹ qua lãnh địa mang ánh chiều sâu.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào lãnh địa hóa thành nhà-trình-diễn-vẻ-sâu — phòng vệ kiểu dùng nội thất tối giản như bằng chứng đã chữa lành, neo tự ngã vào hình ảnh không gian trầm. Bản nhân đo phẩm qua cách người ngoài đọc nhà mình, đồng nhất tự ngã với tần số được chụp ảnh; nơi ở thật cho thân hụt dần dưới lớp dáng đứng của không gian.

**Tự xét**: khoa khí từ lưu vực dưới về tới lãnh địa — chủ thể đang để nhà phản chiếu chiều sâu thật, hay đang dựng trang trí cho vai người trầm? Tần số này còn cho thân vào, hay đã thành sân khấu nội tâm?$p$),

-- 4.4 Tật Ách phi Kỵ → Điền Trạch
($p$Tật Ách$p$, $p$Điền Trạch$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Điền Trạch** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Điền Trạch. Vùng vô thức và cơ thể nén trọng tâm về lãnh địa — chấn thương ngầm về nơi-thuộc-về neo lại trong cảm giác về nhà, mặt khuất đeo theo từng góc tổ ấm, dây ràng vô thức với một mảnh đất hoặc nỗi không-có-chốn.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với một nơi ở, ở lại với không gian khi người khác đã rời; kỵ khí từ mặt khuất về Điền Trạch thành lực giữ tần số nhà qua khúc khó. Chủ thể có khả năng làm việc dài với cách cục không gian gắn liền tổn thương sớm — vai người giữ rễ nơi chốn, bài học buông sâu nằm trong cách thân nhận diện đâu là nhà thật, đâu là khuôn cũ áp lại.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo lãnh địa hóa thành sợ rời nhà có hệ thống — phòng vệ kiểu cơ thể bám không gian quen, neo bản thể vào tường vách như màng bảo vệ. Vòng lặp lo mất chỗ-không-yên-ngoài-nhà, kiểm tra cửa nẻo như nghi thức; lãnh địa thành nơi nén dồn của chấn thương về-không-có-chỗ, đối tượng tan thì cốt cách cũng tan.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về lãnh địa — chủ thể đang gắn rễ với nơi thật, hay đang để thân ôm chặt không gian để khỏi cảm nỗi không-thuộc-về gốc? Cái ai bên trong còn thấy mình ngoài bốn bức tường này?$p$),

-- =====================================================================
-- 5. Tật Ách → Quan Lộc
-- =====================================================================

-- 5.1 Tật Ách phi Lộc → Quan Lộc
($p$Tật Ách$p$, $p$Quan Lộc$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Quan Lộc** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Quan Lộc. Vùng vô thức và cơ thể tỏa dòng chảy về vai trò công cộng — phần khuất rót sinh khí vào sự nghiệp, mặt khuất trở thành nguyên liệu chính cho nghề, chấn thương đã đi qua thành chiều sâu của việc làm.

**Cách đắc khí**: Bản nhân có duyên với nghề liên quan đến chữa lành, chiều sâu, làm việc với phần khuất của người khác; lộc khí lan vào Quan Lộc thành chất lượng đóng góp đến từ trải nghiệm thân-tâm thật. Chủ thể đứng vai người làm việc có gốc, được giao những việc cần độ sâu — vai diễn xã hội mang vị của một cấu trúc đã qua nhiệt, sự nghiệp tới qua kênh mặt khuất đã thành thầy.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào vai diễn hóa thành nghề-chữa-cho-mình-qua-người — phòng vệ kiểu lặp lại tổn thương trong vai chuyên môn, neo bản thể vào việc xử lý vết của người khác để khỏi đối diện vết của mình. Bản nhân chảy hết phần ẩn vào công việc, đồng nhất tự ngã với vai người giúp đỡ; sự nghiệp thành kênh để khuôn phòng vệ tiếp tục chạy ở mức "có ích".

**Tự xét**: lộc khí từ lưu vực dưới về tới vai trò — chủ thể đang để chiều sâu nuôi nghề, hay đang dùng nghề làm chỗ chuyển vết của mình sang người khác? Cái có ích này còn từ phẩm, hay từ chấn thương chưa lành?$p$),

-- 5.2 Tật Ách phi Quyền → Quan Lộc
($p$Tật Ách$p$, $p$Quan Lộc$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Quan Lộc** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Quan Lộc. Vùng vô thức và cơ thể đẩy sức nắm về vai trò công cộng — khuôn phòng vệ ngầm phóng vào sự nghiệp, mặt khuất biến thành lực ép trong công việc, năng lượng thân hóa kỷ luật nghề không buông.

**Cách đắc khí**: Bản nhân có sức làm việc dày, lực kéo dài đến từ thân; quyền khí từ mặt khuất vào Quan Lộc thành kỷ luật nghề có gốc, khả năng đi đường dài qua khúc khó vì đã quen ngồi với phần khó của chính mình. Chủ thể đứng vai người dẫn dắt có khối, vai diễn xã hội mang sức bền của người đã rèn từ phần đáy — sự nghiệp vận hành bằng năng lượng đã được chuyển hóa.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết vai diễn hóa thành nghiện việc có cơ chế ngầm — phòng vệ kiểu cày để thân khỏi cuộn, neo cái tôi vào việc làm như cách giữ mặt khuất yên. Bản nhân không cho phép nghỉ, vòng lặp ép-cơ-thể-vào-vai-trò; cơ thể biểu hiện qua đau đầu, mất ngủ, tiêu hóa khi vai diễn bị động — sự nghiệp thành sàn cho khuôn nén vận hành.

**Tự xét**: quyền khí từ lưu vực dưới phóng về vai trò — chủ thể đang đóng góp có gốc, hay đang cày để khỏi phải về với thân? Cái sức bền này từ chuyển hóa, hay từ trốn chạy có cấu trúc?$p$),

-- 5.3 Tật Ách phi Khoa → Quan Lộc
($p$Tật Ách$p$, $p$Quan Lộc$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Quan Lộc** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Quan Lộc. Vùng vô thức và cơ thể tỏa hiển lộ về vai trò công cộng — phần khuất mang phẩm vào sự nghiệp, chiều sâu chấn thương được tinh luyện thành thanh trong nghề, danh đến qua kênh việc làm có gốc thân-tâm.

**Cách đắc khí**: Bản nhân có thẩm mỹ trong nghề đến từ trải nghiệm thật, được công nhận trong các lĩnh vực cần độ sâu; khoa khí từ mặt khuất lan vào Quan Lộc thành phẩm tỏa nhẹ qua công việc. Chủ thể đứng vai người được biết đến vì chiều sâu cảm nhận, danh không cầu mà có ánh — sự nghiệp mang vẻ tinh tế của người đã làm việc với chính mình, tin cậy thầm lặng trong giới chuyên môn.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào vai diễn hóa thành thương hiệu cá nhân dựng từ vết — phòng vệ kiểu kể câu chuyện chấn thương để xây danh nghề, neo tự ngã vào "người đã trải qua nên hiểu". Bản nhân đo phẩm qua phản hồi của khán giả với câu chuyện cá nhân, đồng nhất tự ngã với vai chuyên gia có quá khứ; danh thật chìm sau lớp vai diễn người sâu sắc nghề nghiệp.

**Tự xét**: khoa khí từ lưu vực dưới về tới vai trò — chủ thể đang để chiều sâu hiển trong việc, hay đang đóng gói tổn thương thành sản phẩm nghề? Phẩm này còn từ đóng góp thật, hay đã thành chiến lược danh?$p$),

-- 5.4 Tật Ách phi Kỵ → Quan Lộc
($p$Tật Ách$p$, $p$Quan Lộc$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Quan Lộc** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Quan Lộc. Vùng vô thức và cơ thể nén trọng tâm về vai trò công cộng — chấn thương ngầm và khuôn phòng vệ đè vào sự nghiệp, thân biểu hiện qua kênh việc làm, vùng nghề thành nơi neo nặng nhất của lưu vực dưới.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với một con đường nghề, ở lại với việc qua khúc khó nhờ năng lượng đã quen ngồi với phần khó của thân; kỵ khí từ mặt khuất về Quan Lộc thành lực bền sâu sắc. Chủ thể có khả năng đào tới đáy của một lĩnh vực, vai người làm việc dài hạn với chủ đề khó — bài học buông sâu nằm trong việc thấy được khi nào nghề là sứ mệnh, khi nào là nơi nén chấn thương.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo vai diễn hóa thành nghiện việc ám ảnh — phòng vệ kiểu dùng công việc làm thuốc giảm đau cho phần khuất, neo cái tôi vào năng suất để khỏi cảm thân. Vòng lặp kiểm tra-không-đủ-tốt, dấu hiệu cơ thể bùng lên qua kiệt sức, đau dài; chấn thương về xứng đáng nén vào áp lực phải đạt, đối tượng tan thì cốt cách cũng tan theo vai.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về vai trò — chủ thể đang đào sâu sứ mệnh, hay đang dùng nghề làm cách thân không phải kêu? Cái ai bên trong còn thấy mình ngoài bộ đồ công sở và dấu hiệu cơ thể đang gửi?$p$),

-- =====================================================================
-- 6. Tật Ách → Nô Bộc
-- =====================================================================

-- 6.1 Tật Ách phi Lộc → Nô Bộc
($p$Tật Ách$p$, $p$Nô Bộc$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Nô Bộc** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Nô Bộc. Vùng vô thức và cơ thể tỏa dòng chảy về mạng lưới vận hành — phần khuất rót sinh khí vào quan hệ với bạn bè, đối tác, cấp dưới-cấp trên; mặt khuất tìm được người cùng tần số chiều sâu để tương tác.

**Cách đắc khí**: Bản nhân có duyên với mạng lưới những người đã làm việc với chính mình, đối tác đến qua kênh nhận ra nhau qua chiều sâu; lộc khí lan vào Nô Bộc thành cộng đồng cùng tần số chữa lành, vốn quan hệ bồi đắp dần qua sự thật về phần khuất. Chủ thể đứng vai người được nhớ đến vì sự thấu cảm có gốc — dòng phước trong vận hành đến qua khả năng cảm phần ẩn của người khác.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào mạng lưới hóa thành cộng đồng "người cùng vết thương" — phòng vệ kiểu chỉ kết nối được qua kể câu chuyện đau, neo bản thể vào nhóm cùng tổn thương. Bản nhân chảy hết phần khuất vào tình bạn, đồng nhất tự ngã với vai người chia sẻ mặt khuất; "tình" và "dụng" lẫn ngầm, mạng lưới nuôi nhau ở chiều bám lẫn nhau hơn chiều cùng đi tiếp.

**Tự xét**: lộc khí từ lưu vực dưới về tới mạng lưới — chủ thể đang kết nối qua chiều sâu thật, hay đang dùng vết thương làm chất kết dính nhóm? Cái cộng đồng này còn cho mỗi người tự đứng, hay đã thành phòng đợi chung?$p$),

-- 6.2 Tật Ách phi Quyền → Nô Bộc
($p$Tật Ách$p$, $p$Nô Bộc$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Nô Bộc** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Nô Bộc. Vùng vô thức và cơ thể đẩy sức nắm về mạng lưới vận hành — khuôn phòng vệ ngầm phóng vào quan hệ với bạn bè, đối tác; mặt khuất biến thành lực điều phối nhóm theo nhịp thân của chính mình.

**Cách đắc khí**: Bản nhân có khả năng dựng cộng đồng có chiều sâu thật, chọn được đồng đẳng đúng tần số mặt khuất đã được nhìn; quyền khí từ mặt khuất vào Nô Bộc thành sức xây nhóm có cấu trúc đến từ hiểu phần khuất. Chủ thể đứng vai người dẫn dắt mạng lưới có gốc, vai diễn người tổ chức cộng đồng có cốt — vận hành nhóm bằng năng lượng đã chuyển hóa, không bằng quyền hạn bề mặt.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết mạng lưới hóa thành kiểm soát ngầm trong nhóm — phòng vệ kiểu phải-biết-mọi-chuyện-trong-vòng, neo cái tôi vào việc nắm thông tin cảm xúc của đồng đẳng. Bản nhân thao túng nhẹ qua đọc vị, vòng lặp giữ-quyền-bằng-hiểu-người; mạng lưới mệt vì cảm có ai đó luôn quan sát từ tầng dưới, "lực" thành sức đè tinh vi qua chiều sâu.

**Tự xét**: quyền khí từ lưu vực dưới phóng về mạng lưới — chủ thể đang điều phối có lực, hay đang dùng khả năng đọc người để nắm nhóm? Cái sức nắm này còn cho đối tác có vai riêng, hay đã thành thao túng tinh tế?$p$),

-- 6.3 Tật Ách phi Khoa → Nô Bộc
($p$Tật Ách$p$, $p$Nô Bộc$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Nô Bộc** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Nô Bộc. Vùng vô thức và cơ thể tỏa hiển lộ về mạng lưới — phần khuất mang phẩm vào quan hệ vận hành, chiều sâu được người ngang hàng nhận ra; danh nhẹ qua kênh đối tác cảm được phần ẩn đã làm việc.

**Cách đắc khí**: Bản nhân có thanh trong vòng đối tác có gu chiều sâu, được mạng lưới chuyên môn nhắc tên qua khả năng cảm sâu; khoa khí từ mặt khuất lan vào Nô Bộc thành tin cậy thầm lặng giữa người ngang. Chủ thể đứng vai người được giới thiệu sạch trong giới làm việc với độ sâu — danh đến qua tiếng tăm phẩm có gốc mặt khuất đã được tỏ, vốn quan hệ tinh tế lan rộng tự nhiên.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào mạng lưới hóa thành dựng vị thế qua kể vết — phòng vệ kiểu chia sẻ chấn thương trong nhóm để được nhìn là "người sâu sắc", neo tự ngã vào vị trí có-câu-chuyện-đặc-biệt. Bản nhân đo cốt qua việc được nhắc đến trong vòng đối tác, đồng nhất với vai người dạy đầy trải nghiệm; tin cậy thật mỏng dần dưới lớp danh xưng.

**Tự xét**: khoa khí từ lưu vực dưới về tới mạng lưới — chủ thể đang được nhớ vì phẩm thật, hay đang giữ vai "người đã trải qua" để có chỗ trong nhóm? Cốt cách còn nguyên khi không có câu chuyện nào để kể trong vòng tròn?$p$),

-- 6.4 Tật Ách phi Kỵ → Nô Bộc
($p$Tật Ách$p$, $p$Nô Bộc$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Nô Bộc** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Nô Bộc. Vùng vô thức và cơ thể nén trọng tâm về mạng lưới vận hành — chấn thương ngầm về thuộc-về siết vào quan hệ bạn bè đối tác, mặt khuất đeo theo từng tương tác xã hội rộng, dây ràng vô thức với một số người không buông được.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với đồng đẳng đã chọn, không bỏ rơi đối tác qua khúc khó vì hiểu phần khuất của họ; kỵ khí từ mặt khuất về Nô Bộc thành lòng trung thành có gốc thân-tâm. Chủ thể có khả năng làm việc dài hạn với một nhóm cốt, ở lại với cộng đồng đúng nghĩa — bài học buông sâu nằm trong việc phân biệt khi nào gắn bó từ chọn lựa, khi nào từ khuôn sợ-bị-bỏ-rơi.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo mạng lưới hóa thành lệ thuộc cảm xúc vào nhóm — phòng vệ kiểu thân nhớ nỗi cô đơn nguyên thủy nên bám đối tác, neo bản thể vào sự được chấp nhận. Bản nhân cả nể, không cắt được người làm tổn thương, lặp vòng bị thao túng-bị chiếm; cơ thể biểu hiện qua mệt mãn tính sau mỗi cuộc gặp nhóm rộng.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về mạng lưới — chủ thể đang gắn bó có chọn, hay đang để thân ôm đối tác để khỏi cảm nỗi không-thuộc-về? Cái ai bên trong còn nguyên cốt cách ngoài vai bạn cũ trong vòng tròn?$p$),

-- =====================================================================
-- 7. Tật Ách → Thiên Di
-- =====================================================================

-- 7.1 Tật Ách phi Lộc → Thiên Di
($p$Tật Ách$p$, $p$Thiên Di$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Thiên Di** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Thiên Di. Vùng vô thức và cơ thể tỏa dòng chảy về vùng dịch chuyển — phần khuất rót sinh khí vào việc rời vùng quen, mặt khuất tìm được dưỡng chất ở môi trường xa, thân chữa lành qua việc đổi không khí.

**Cách đắc khí**: Bản nhân có duyên với việc đi xa làm thân nhẹ, môi trường lạ giúp mặt khuất được nhìn ở ánh khác; lộc khí lan vào Thiên Di thành kênh chuyển hóa qua dịch chuyển. Chủ thể đứng vai người mở ra khi rời nhà — phiên bản khi không ai biết tên thật hơn vì khuôn cũ rơi xuống ở vùng lạ, dòng phước đến qua chính khả năng để thân được lay bởi bối cảnh khác.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ ra ngoài hóa thành chạy trốn có duyên — phòng vệ kiểu cứ-đi-là-thân-yên, neo bản thể vào hành trình. Bản nhân không ở lại đủ lâu để chỗ nào hóa cốt, đồng nhất tự ngã với phiên bản đang trên đường; vùng quen tự nó không sai, nhưng mỗi lần định lại thì khuôn phòng vệ đẩy chân ra cửa, dòng chảy thành lan man không tích.

**Tự xét**: lộc khí từ lưu vực dưới về tới vùng ngoài — chủ thể đang để dịch chuyển nuôi mặt khuất, hay đang dùng đường đi làm nơi không phải đối diện thân? Cái phiên bản đi xa có thật hơn, hay chỉ tự do hơn vì khuôn cũ bị tạm tắt?$p$),

-- 7.2 Tật Ách phi Quyền → Thiên Di
($p$Tật Ách$p$, $p$Thiên Di$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Thiên Di** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Thiên Di. Vùng vô thức và cơ thể đẩy sức nắm về vùng dịch chuyển — khuôn phòng vệ ngầm muốn chủ động trong việc đi, mặt khuất phóng vào môi trường ngoài thành lực dựng cấu trúc cho thân ở vùng lạ.

**Cách đắc khí**: Bản nhân có lực ở vùng lạ đến từ việc đã quen ngồi với phần khó của chính mình; quyền khí từ mặt khuất vào Thiên Di thành sức tự đặt mình giữa bối cảnh khác mà thân không hoảng. Chủ thể đứng vai người đi đâu cũng dựng được sàn nuôi mình — vai diễn xã hội ngoài có cấu trúc đến từ hiểu nhịp thân, không bị môi trường ngoài cuốn vào khuôn phản ứng cũ.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết vùng ngoài hóa thành mang nguyên hệ phòng vệ ra mọi nơi — phòng vệ kiểu phải-có-kiểm-soát-môi-trường, neo cái tôi vào việc đặt khung của mình lên không gian lạ. Bản nhân không cho không gian mới dạy lại thân, vòng lặp áp đặt-cùng-cách-phản-ứng; di chuyển thành nơi diễn lại cùng vở, mặt khuất đi cùng không thay đổi.

**Tự xét**: quyền khí từ lưu vực dưới phóng về vùng ngoài — chủ thể đang có cốt giữa môi trường lạ, hay đang dựng cùng cái khung ở mọi nơi để khuôn cũ khỏi bị lay? Đi xa này có cho phép thân được đổi nhịp, hay vẫn giữ nguyên cách phòng vệ?$p$),

-- 7.3 Tật Ách phi Khoa → Thiên Di
($p$Tật Ách$p$, $p$Thiên Di$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Thiên Di** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Thiên Di. Vùng vô thức và cơ thể tỏa hiển lộ về vùng dịch chuyển — phần khuất mang phẩm vào cách hiện diện ở môi trường ngoài, chiều sâu chấn thương được nhìn nhẹ ở bối cảnh xa, danh nhẹ qua kênh người-không-quen.

**Cách đắc khí**: Bản nhân có thanh ở môi trường lạ đến từ chiều sâu thân-tâm, người ngoài cảm được vẻ tinh tế của một cấu trúc đã đi qua; khoa khí từ mặt khuất lan vào Thiên Di thành phẩm trong cách xuất hiện công cộng. Chủ thể đứng vai người đi đâu cũng để lại tần số sạch — danh đến qua sự hiện diện đúng phẩm ở vùng ngoài, vốn ấn tượng tinh tế lan rộng vì phần ẩn đã được tinh luyện.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào vùng ngoài hóa thành sống vì ấn tượng người lạ với chiều sâu của mình — phòng vệ kiểu phải-có-vai-người-trầm-ở-mọi-bối-cảnh, neo tự ngã vào ánh nhìn của khán giả không quen. Bản nhân đo phẩm qua phản hồi của người mới gặp, đồng nhất tự ngã với phiên bản trình diễn vẻ sâu sắc; rời sân khấu công cộng thì cốt mỏng.

**Tự xét**: khoa khí từ lưu vực dưới về tới vùng ngoài — chủ thể đang xuất hiện thật, hay đang dựng vai trầm cho người lạ ngắm? Cái phần được nhìn ở môi trường ngoài có khớp với thân đang sống trong nhà không?$p$),

-- 7.4 Tật Ách phi Kỵ → Thiên Di
($p$Tật Ách$p$, $p$Thiên Di$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Thiên Di** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Thiên Di. Vùng vô thức và cơ thể nén trọng tâm về vùng dịch chuyển — chấn thương ngầm về không-thuộc-về đeo theo từng đường đi, mặt khuất đi cùng mọi bối cảnh, thân mang nỗi xa lạ ngay cả trong vùng đáng lẽ là quen.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với một vùng đất xa, không lướt qua bối cảnh lạ; kỵ khí từ mặt khuất về Thiên Di thành lực gắn bó với một nơi không phải gốc qua sự thừa nhận thân vẫn mang mặt khuất đi cùng. Chủ thể bền với di cư, ở lại với khúc khó của môi trường mới — bài học buông sâu nằm trong việc nhận ra điểm bất biến đằng sau mọi bối cảnh chính là chính tâm trí và thân của mình.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo vùng ngoài hóa thành sợ thế giới có hệ thống — phòng vệ kiểu thân cảnh giác mỗi khi rời nhà, neo bản thể vào cảm giác đời ngoài kia toàn rủi. Vòng lặp muốn-đi-mà-cơ-thể-từ-chối, kiểm tra-không-yên về môi trường rộng; chấn thương ngầm về không-có-chỗ nén lại trong cảm giác lạc giữa các bối cảnh, đi đâu cũng mang nỗi không-thuộc-về.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về vùng ngoài — chủ thể đang đi qua nỗi xa lạ thật, hay đang để khuôn không-có-chỗ điều khiển từng chuyến đi? Cái ai bên trong còn nhận ra điểm không đổi qua tất cả bối cảnh?$p$),

-- =====================================================================
-- 8. Tật Ách → Tật Ách (TỰ HÓA)
-- =====================================================================

-- 8.1 Tật Ách tự hóa Lộc
($p$Tật Ách$p$, $p$Tật Ách$p$, $p$loc$p$,
$p$**Tật Ách tự hóa Lộc** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất rồi quay lại chính lưu vực dưới. Dòng phước không lan ra cung khác, mà tự sinh tự dưỡng trong vùng vô thức — mặt khuất nuôi mặt khuất, cơ thể tự xoa dịu cơ thể, vòng năng lượng nội tại trong chính phần khuất, không tỏa ra mặt trên.

**Cách đắc khí**: Bản nhân có khả năng tự chữa lành ở tầng sâu mà không cần ngoại cảnh chứng kiến, cơ thể tự điều tiết nhịp, mặt khuất tự được nhìn bằng sự tử tế nội tại; lộc khí về tới chính lưu vực dưới thành dòng dưỡng âm thầm. Chủ thể đứng vai người làm việc với chính mình ở chiều không ai thấy — đây là cửa thiền nội tại tự mở, sinh khí ngầm bồi đắp qua kênh thân-tâm tự hợp một.

**Cách lệch hướng**: Lộc khí quẩn trong mặt khuất hóa thành tự ru phần khuất — phòng vệ kiểu nuông chiều cơ chế cũ với sự tử tế, neo bản thể vào trạng thái "đã tự xử lý". Vòng lặp mặt khuất tự thương mặt khuất không có người ngoài làm gương, khuôn phản ứng cũ được tô êm thay vì đổi; lưu vực dưới hóa hồ tù với nước dịu, không có dòng chảy vào ánh.

**Tự xét**: lộc khí về tới chính lưu vực dưới — chủ thể đang để phần khuất tự chữa lành, hay đang để mặt khuất tự ru mặt khuất trong vòng kín? Cái êm này còn dẫn ra ánh, hay đã thành chỗ trú ấm cho khuôn cũ?$p$),

-- 8.2 Tật Ách tự hóa Quyền
($p$Tật Ách$p$, $p$Tật Ách$p$, $p$quyen$p$,
$p$**Tật Ách tự hóa Quyền** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất rồi quay lại nén vào chính lưu vực dưới. Sức nắm không tỏa ra cung khác, mà tự dồn vào trong vùng vô thức — khuôn phòng vệ tự dựng khung cho chính nó, mặt khuất tự đặt kỷ luật cho mặt khuất, vòng kiểm soát chạy khép kín dưới mặt ý thức.

**Cách đắc khí**: Bản nhân có khả năng tự ngắt vòng phản ứng trước khi nó trồi lên hành vi, có nội kỷ luật làm việc với phần khuất; quyền khí về chính lưu vực dưới thành lực tự điều phối thân-tâm. Chủ thể đứng vai người chủ động với cơ chế phòng vệ của chính mình, có khả năng nhận ra khuôn đang chạy mà không cần ngoại cảnh chỉ ra — tự ngã có sức can thiệp tầng dưới.

**Cách lệch hướng**: Quyền khí quẩn trong mặt khuất hóa thành đè nén kép — phòng vệ kiểu khuôn cũ tự siết khuôn cũ, neo cái tôi vào việc kiểm soát chính cơ chế kiểm soát. Vòng lặp ép-cảm-xúc-rồi-ép-luôn-cảm-giác-bị-ép, thân thành chiến trường nội bộ không có người ngoài; dấu hiệu cơ thể bùng lên qua kênh không kiểm soát được vì áp lực nội tại không có lối ra.

**Tự xét**: quyền khí về tới chính lưu vực dưới — chủ thể đang chủ động với cơ chế của mình, hay đang dùng ý chí siết chính cái đang siết? Cái sức nắm này còn cho thân thở, hay đã thành vòng nén kép khép kín?$p$),

-- 8.3 Tật Ách tự hóa Khoa
($p$Tật Ách$p$, $p$Tật Ách$p$, $p$khoa$p$,
$p$**Tật Ách tự hóa Khoa** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất rồi quay lại tỏa lên chính lưu vực dưới. Sự hiển lộ không phóng ra cung khác, mà tự chiêm ngưỡng nội tại — mặt khuất tự thấy mặt khuất đẹp, phần khuất tự nhìn nhận phần khuất có phẩm, vòng tự tỏ trong cùng vùng không có người ngoài chứng.

**Cách đắc khí**: Bản nhân có khả năng đối thoại nội tâm với phần khuất một cách tinh tế, tự nhận ra phẩm trong chiều sâu chính mình mà không cần ai duyệt; khoa khí về chính lưu vực dưới thành ngôn ngữ nội tại sạch cho mặt khuất. Chủ thể đứng vai người tự chứng kiến thân-tâm với sự tôn trọng — đây là dạng tự thấu hiếm có, phẩm ở phần ẩn được chính bản nhân nhận diện trước khi cần ngoài chấp thuận.

**Cách lệch hướng**: Khoa khí quẩn trong mặt khuất hóa thành tự ngắm vết thương đẹp — phòng vệ kiểu nội tâm tự dệt câu chuyện trầm cho chính mình, neo tự ngã vào hình ảnh "phần ẩn của tôi đặc biệt". Bản nhân đồng nhất với phiên bản chiêm nghiệm sâu sắc của chính mình, vòng lặp tự tỏ-không-thoát; chiều sâu thật bị che bởi lớp tự thẩm mỹ hóa, khuôn cũ được khoác áo phẩm.

**Tự xét**: khoa khí về tới chính lưu vực dưới — chủ thể đang tự thấu thật, hay đang tự dựng chân dung nội tâm để giữ mặt khuất đẹp? Cái phẩm này có còn nguyên khi không có ai bên trong làm khán giả?$p$),

-- 8.4 Tật Ách tự hóa Kỵ
($p$Tật Ách$p$, $p$Tật Ách$p$, $p$ki$p$,
$p$**Tật Ách tự hóa Kỵ** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất rồi quay lại đè vào chính lưu vực dưới. Sức nén không trút sang cung khác, mà neo lại trong chính vùng vô thức — chấn thương tự nén chấn thương, mặt khuất tự ôm mặt khuất, vòng tự đào không có lối thoát ra ngoài, lưu vực dưới hóa giếng sâu khép kín.

**Cách đắc khí**: Bản nhân có chiều sâu hiếm để ở lại với chính phần khuất qua khúc khó nhất, không trốn vào ngoại cảnh; kỵ khí tự hóa trong Tật Ách thành lực đào tới đáy của một vết thương gốc. Chủ thể có khả năng làm việc dài hạn với chính mình ở chiều không ai theo được — bài học buông sâu nằm chính trong cấu trúc thân-tâm, cửa thiền nội tại được mời đi vào tận đáy.

**Cách lệch hướng**: Kỵ khí quẩn trong mặt khuất hóa thành vòng lặp tự đào không lành — phòng vệ kiểu xem chấn thương là lãnh thổ thân thuộc, neo bản thể vào tổn thương như căn tính. Bản nhân tra hỏi cùng một vết thương qua nhiều lớp, đồng nhất tự ngã với cái bị tổn; thân biểu hiện qua dấu hiệu kéo dài, đau mãn tính, mất ngủ — tiếng kêu của bài học bị đào mãi không cho lành.

**Tự xét**: kỵ khí về tới chính lưu vực dưới — chủ thể đang đi vào đáy để chuyển hóa, hay đang đào để giữ vết thương vì nó đã quá thân với cốt cách? Cái ai bên trong vẫn quan sát có còn thấy đường ra khỏi giếng?$p$),

-- =====================================================================
-- 9. Tật Ách → Tài Bạch
-- =====================================================================

-- 9.1 Tật Ách phi Lộc → Tài Bạch
($p$Tật Ách$p$, $p$Tài Bạch$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Tài Bạch** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Tài Bạch. Vùng vô thức và cơ thể tỏa dòng chảy về vùng dòng tài — phần khuất rót sinh khí vào tiền, niềm tin sâu về vật chất tô màu cho tâm thức tài, mặt khuất trở thành chất xúc tác âm thầm cho dòng tài.

**Cách đắc khí**: Bản nhân có duyên kiếm tiền từ kênh đã làm việc với chính mình — nghề chữa lành, tư vấn chiều sâu, sản phẩm có gốc trải nghiệm thật; lộc khí lan vào Tài Bạch thành dòng thu nhập đến qua sự thừa nhận phần khuất. Chủ thể đứng vai người dụng tài qua phẩm có gốc thân-tâm, câu chuyện tài chuyển dần từ khan hiếm sang dư đủ vì mặt khuất gốc đã được nhìn — tiền tới qua chiều sâu thật, không qua đua.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào tài hóa thành tiền nuôi cơ chế cũ — phòng vệ kiểu kiếm tiền để bù đắp cảm giác thiếu nguyên thủy, neo bản thể vào thu nhập như thuốc giảm đau. Bản nhân chảy phần khuất vào việc kiếm, đồng nhất tự ngã với khả năng tạo tài; lộc tới mà cảm giác đủ không tới, dòng phước thành kênh khuôn nén tự nuôi.

**Tự xét**: lộc khí từ lưu vực dưới về tới vùng tài — chủ thể đang để chiều sâu nuôi tiền sạch, hay đang dùng tiền vá vết thương về xứng đáng? Dòng này còn từ phẩm, hay từ chấn thương đang tự dựng kênh hồi máu?$p$),

-- 9.2 Tật Ách phi Quyền → Tài Bạch
($p$Tật Ách$p$, $p$Tài Bạch$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Tài Bạch** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Tài Bạch. Vùng vô thức và cơ thể đẩy sức nắm về vùng dòng tài — khuôn phòng vệ ngầm phóng vào quan hệ với tiền, mặt khuất biến thành lực kiểm soát tài chính, năng lượng thân hóa kỷ luật chi thu.

**Cách đắc khí**: Bản nhân có cốt với tiền đến từ việc đã nhìn phần khuất quanh chủ đề xứng đáng, kỷ luật tài chính có gốc thân-tâm; quyền khí từ mặt khuất vào Tài Bạch thành sức tự định nghĩa cái đủ qua kênh đã chuyển hóa khan hiếm. Chủ thể đứng vai người dụng tài có khung đến từ trong, không bị thị hiếu cuốn — tâm thức tài chủ động, vai diễn tài chính có cốt vì gốc mặt khuất đã được tỏ.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết vùng tài hóa thành kiểm soát chi li mọi đồng — phòng vệ kiểu khan hiếm có hệ thống, neo cái tôi vào việc không bị phụ thuộc. Bản nhân không tin dòng tự chảy vì thân nhớ thiếu, vòng lặp gồng-không-buông-tiền; tiền thành sàn diễn cho khuôn lo nguyên thủy, dụng tài hóa cuộc đối đầu thay vì kênh tự nhiên.

**Tự xét**: quyền khí từ lưu vực dưới phóng về vùng tài — chủ thể đang chủ động dụng tài có gốc, hay đang dùng tiền làm khung giữ mặt khuất khan hiếm yên? Sức nắm này còn cho dòng được chảy, hay đã thành đập chặn từ khuôn cũ?$p$),

-- 9.3 Tật Ách phi Khoa → Tài Bạch
($p$Tật Ách$p$, $p$Tài Bạch$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Tài Bạch** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Tài Bạch. Vùng vô thức và cơ thể tỏa hiển lộ về vùng dòng tài — phần khuất mang phẩm vào cách dùng tiền, chiều sâu đã đi qua thành thẩm mỹ trong chi tiêu, danh nhẹ qua kênh tài chính có gốc nội tâm.

**Cách đắc khí**: Bản nhân có thẩm mỹ trong dụng tài đến từ hiểu mình thật, tiền chảy qua kênh có thanh đến từ nhận thức về cái đủ thực sự; khoa khí từ mặt khuất lan vào Tài Bạch thành phẩm sạch trong cách tiêu xài và đầu tư. Chủ thể đứng vai người có gu vật chất có gốc thân-tâm — tin cậy thầm lặng trong việc cầm tài, danh không cầu mà có ánh trong vùng tiền vì gu đến từ chiều sâu, không từ thị hiếu.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào tài hóa thành tối giản trình diễn — phòng vệ kiểu tiêu ít để dựng vai người đã chữa lành tài chính, neo tự ngã vào hình ảnh tâm thức tài đẹp. Bản nhân đo cốt qua việc người ngoài nhìn nhận phong cách tài của mình, đồng nhất tự ngã với câu chuyện đã thoát khỏi khan hiếm; tiền thật bị che bởi lớp vai diễn trầm.

**Tự xét**: khoa khí từ lưu vực dưới về tới vùng tài — chủ thể đang dụng tài có gu thật, hay đang dùng cách tiêu tiền để dựng vai đã trưởng thành về tài chính? Cái có gu này còn từ trong, hay đã thành buổi chụp ảnh không tắt?$p$),

-- 9.4 Tật Ách phi Kỵ → Tài Bạch
($p$Tật Ách$p$, $p$Tài Bạch$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Tài Bạch** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Tài Bạch. Vùng vô thức và cơ thể nén trọng tâm về vùng dòng tài — chấn thương ngầm về thiếu thốn neo lại trong cảm giác về tiền, mặt khuất đeo theo từng quyết định chi thu, niềm tin sâu về xứng đáng siết vào tâm thức tài.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với việc chữa lành câu chuyện tài, ở lại với câu hỏi gốc về cái đủ qua khúc khó; kỵ khí từ mặt khuất về Tài Bạch thành lực bền trong dụng tài có gốc nhận diện khuôn. Chủ thể có khả năng làm việc dài hạn với cách cục khan hiếm di truyền, đào sâu tâm thức tài gốc — bài học buông sâu nằm trong việc thấy được khi nào niềm tin về tiền là thân nhớ, khi nào là thực tại bây giờ.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo vùng tài hóa thành lo tiền không nguôi — phòng vệ kiểu thân không tin có đủ dù số dư đang đủ, neo bản thể vào tài khoản như đo xứng đáng. Bản nhân đồng nhất tự ngã với mức thu nhập, vòng lặp kiểm tra-không-đủ ở tầng thân-tâm; chấn thương về xứng đáng nén vào con số, đối tượng tan thì cốt cách cũng tan theo cảm giác hết sạch.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về vùng tài — chủ thể đang chữa lành niềm tin gốc về tiền, hay đang để thân nhớ thiếu điều khiển tâm thức tài hôm nay? Cái ai bên trong còn nguyên khi tài khoản về không?$p$),

-- =====================================================================
-- 10. Tật Ách → Tử Tức
-- =====================================================================

-- 10.1 Tật Ách phi Lộc → Tử Tức
($p$Tật Ách$p$, $p$Tử Tức$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Tử Tức** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Tử Tức. Vùng vô thức và cơ thể tỏa dòng chảy về vùng kế thừa — phần khuất rót sinh khí vào con cái, học trò, sản phẩm; mặt khuất trở thành đất nuôi cho cái mình tạo ra, sinh lực tạo sinh đến từ chiều đã làm việc với chính mình.

**Cách đắc khí**: Bản nhân có duyên với việc nuôi dưỡng từ chiều sâu, hiểu nhu cầu cảm xúc của con/học trò/dự án vì đã đi qua phần khuất; lộc khí lan vào Tử Tức thành chất lượng nuôi có gốc, sáng tạo dày từ kênh thân-tâm tự thông. Chủ thể đứng vai người truyền tần số mềm cho thế hệ sau — đứa con tinh thần ra đời mang vẻ êm có gốc, sinh khí chảy ra qua phẩm chứ không qua khuôn cũ.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào kế thừa hóa thành nuôi con/dự án để chữa cho mình — phòng vệ kiểu cho cái sinh ra điều mình từng thiếu một cách quá tay, neo bản thể vào việc bù đắp qua đứa con. Bản nhân chảy hết phần khuất vào sản phẩm/con, đồng nhất tự ngã với việc nuôi dưỡng; cái sinh ra thành kênh chữa lành cho người tạo, không được tự là chính nó.

**Tự xét**: lộc khí từ lưu vực dưới về tới kế thừa — chủ thể đang truyền tần số sạch, hay đang dùng đứa con/sản phẩm làm thuốc cho phần thiếu trong mình? Cái sinh ra còn được tự đi đường nó, hay đã hóa chỗ chứa chấn thương cũ?$p$),

-- 10.2 Tật Ách phi Quyền → Tử Tức
($p$Tật Ách$p$, $p$Tử Tức$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Tử Tức** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Tử Tức. Vùng vô thức và cơ thể đẩy sức nắm về vùng kế thừa — khuôn phòng vệ ngầm muốn định hình cái sinh ra theo nhịp thân của mình, mặt khuất phóng vào việc nuôi thành lực kiểm soát quá trình tạo sinh.

**Cách đắc khí**: Bản nhân có khả năng dựng được sản phẩm, dạy được học trò, đặt khung cho dự án dài hạn từ kỷ luật thân-tâm đã rèn; quyền khí từ mặt khuất vào Tử Tức thành sức điều phối quá trình tạo sinh có gốc. Chủ thể đứng vai người dẫn dắt thế hệ sau với cấu trúc đến từ hiểu phần khó của mình — vai cha mẹ/người tạo có cốt vì biết khi nào nắm khi nào nhả từ kinh nghiệm thân.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết vùng kế thừa hóa thành lặp lại cách cục cha mẹ qua đứa con — phòng vệ kiểu phải-định-hình-mọi-bước-cho-cái-sinh-ra, neo cái tôi vào việc đứa con/sản phẩm phải đi đúng hướng tránh khuôn mình từng bị. Bản nhân không tin chúng tự lớn vì thân không tin được tự mình lớn, vòng lặp gánh-rồi-trách; cái sinh ra mệt vì luôn phải vừa khuôn người tạo dựng từ vết.

**Tự xét**: quyền khí từ lưu vực dưới phóng về kế thừa — chủ thể đang dẫn dắt có lực, hay đang truyền nguyên khuôn phòng vệ qua thế hệ sau dưới hình kỷ luật? Cái khung này còn cho cái sinh ra được thở khác mình, hay đã hóa khuôn lặp?$p$),

-- 10.3 Tật Ách phi Khoa → Tử Tức
($p$Tật Ách$p$, $p$Tử Tức$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Tử Tức** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Tử Tức. Vùng vô thức và cơ thể tỏa hiển lộ về vùng kế thừa — phần khuất mang phẩm vào những gì sinh ra, chiều sâu chấn thương được tinh luyện thành chất liệu cho sản phẩm/con cái có thanh, danh đến qua kênh tạo sinh.

**Cách đắc khí**: Bản nhân có thẩm mỹ trong cách tạo đến từ trải nghiệm thân-tâm thật, đứa con tinh thần ra đời với phẩm có gốc; khoa khí từ mặt khuất lan vào Tử Tức thành sức ảnh hưởng nhẹ qua chính sản phẩm. Chủ thể đứng vai người để lại tần số sạch trong những gì sinh ra — danh không cầu mà có ánh, học trò/đứa con/tác phẩm mang phẩm của người tạo đã đi qua phần khuất ra ngoài thế giới.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào kế thừa hóa thành dùng cái sinh ra để kể câu chuyện chữa lành — phòng vệ kiểu sản phẩm/đứa con mang vai trình diễn phần ẩn của người tạo, neo tự ngã vào thành tựu của chúng như bằng chứng đã thoát khỏi vết. Bản nhân đo cốt qua sự công nhận của khán giả với câu chuyện sáng tạo từ tổn thương; cái sinh ra phải đẹp vì cha mẹ cần.

**Tự xét**: khoa khí từ lưu vực dưới về tới kế thừa — chủ thể đang truyền phẩm thật, hay đang dùng cái sinh ra làm tấm gương kể câu chuyện chữa lành của mình? Cốt cách bản mệnh có còn nguyên khi đứa con/sản phẩm không thành?$p$),

-- 10.4 Tật Ách phi Kỵ → Tử Tức
($p$Tật Ách$p$, $p$Tử Tức$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Tử Tức** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Tử Tức. Vùng vô thức và cơ thể nén trọng tâm về vùng kế thừa — chấn thương ngầm về việc được/không-được nuôi neo lại trong cách bản nhân nuôi cái sinh ra, mặt khuất đeo theo quá trình làm cha mẹ/người tạo.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với việc nuôi dưỡng, ở lại với đứa con/dự án qua khúc khó vì hiểu phần khó của mình; kỵ khí từ mặt khuất về Tử Tức thành lòng bền có gốc trong vai nuôi. Chủ thể có khả năng làm việc dài hạn với cách cục truyền qua thế hệ — bài học buông sâu nằm trong việc nhận ra khi nào nuôi từ chọn lựa, khi nào nuôi để khỏi lặp lại tổn thương cha mẹ truyền cho mình.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo kế thừa hóa thành lặp lại tổn thương sớm khi nuôi — phòng vệ kiểu thân nhớ cách mình bị nuôi nên áp lên đứa con/sản phẩm, neo bản thể vào nhu cầu sửa quá khứ qua cái sinh ra. Vòng lặp kiểm tra-không-yên về tương lai chúng, đồng nhất tự ngã với vai người chữa cho thế hệ sau; đối tượng tan thì cái tôi cũng tan vì gốc nuôi dưỡng đã trộn với chấn thương.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về kế thừa — chủ thể đang nuôi dưỡng có gốc, hay đang dùng cái sinh ra để sửa cách mình từng bị nuôi? Cái ai bên trong còn thấy đứa con/sản phẩm như chính nó, ngoài câu chuyện thân-tâm của mình?$p$),

-- =====================================================================
-- 11. Tật Ách → Phu Thê
-- =====================================================================

-- 11.1 Tật Ách phi Lộc → Phu Thê
($p$Tật Ách$p$, $p$Phu Thê$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Phu Thê** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Phu Thê. Vùng vô thức và cơ thể tỏa dòng chảy về vùng thân mật — phần khuất rót sinh khí vào quan hệ với bạn đời, mặt khuất tìm được người cùng tần số chiều sâu để cộng hưởng, kết nối 1:1 thành kênh chữa lành nhau.

**Cách đắc khí**: Bản nhân có duyên với bạn đời đã làm việc với chính mình, người yêu đến qua kênh hai mặt khuất nhận ra nhau; lộc khí lan vào Phu Thê thành chất lượng kết nối thân mật mềm có gốc. Chủ thể đứng vai người yêu được, được yêu lại không sợ vì đã quen ngồi với phần khuất của chính mình — quan hệ thành nơi cả hai mang được phần ẩn ra ánh nhau, vốn thân mật bồi đắp dài qua tin cậy thầm lặng.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào thân mật hóa thành tan vào bạn đời qua chiều sâu — phòng vệ kiểu chỉ kết nối được khi cả hai đang đau cùng nhau, neo bản thể vào bạn đời cùng tổn thương. Bản nhân chảy hết phần khuất vào quan hệ, đồng nhất tự ngã với vai người được hiểu sâu; bạn đời tan thì mặt khuất không còn chỗ nương, kết nối thành nơi mặt khuất-tự-nuôi-mặt khuất hai lớp.

**Tự xét**: lộc khí từ lưu vực dưới về tới thân mật — chủ thể đang cộng hưởng từ chiều sâu thật, hay đang dùng bạn đời làm dòng để phần khuất của mình có chỗ ở? Cốt cách còn nguyên khi đứng riêng ngoài quan hệ?$p$),

-- 11.2 Tật Ách phi Quyền → Phu Thê
($p$Tật Ách$p$, $p$Phu Thê$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Phu Thê** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Phu Thê. Vùng vô thức và cơ thể đẩy sức nắm về vùng thân mật — khuôn phòng vệ ngầm phóng vào quan hệ với bạn đời, mặt khuất biến thành lực ép cấu trúc cho cam kết, năng lượng thân hóa kỷ luật trong tình.

**Cách đắc khí**: Bản nhân có lực đối thoại với bạn đời qua chiều sâu, đặt được ranh giới trong quan hệ từ hiểu khuôn của mình; quyền khí từ mặt khuất vào Phu Thê thành sức dựng cộng tác có gốc thân-tâm. Chủ thể đứng ngang với người yêu mà không nuốt nhau cũng không né — vai diễn vợ/chồng có cốt vì biết phần nào là khuôn phản ứng cũ, phần nào là người yêu thực sự đang ở trước mặt.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết thân mật hóa thành kiểm soát bạn đời qua chiều sâu — phòng vệ kiểu đọc vị người yêu để giữ thế, neo cái tôi vào việc nắm tay lái cảm xúc của họ. Bản nhân áp khuôn mình lên bạn đời dưới hình "tôi hiểu bạn", vòng lặp đòi-hỏi-không-thỏa qua đường thân mật; "người-khác" bị buộc vào hệ phòng vệ của chủ thể, không được khác.

**Tự xét**: quyền khí từ lưu vực dưới phóng về thân mật — chủ thể đang dựng quan hệ trưởng thành, hay đang dùng người yêu làm sàn cho khuôn phòng vệ ngự trị qua hình hiểu sâu? Cái khung này còn cho hai tần số riêng tồn tại?$p$),

-- 11.3 Tật Ách phi Khoa → Phu Thê
($p$Tật Ách$p$, $p$Phu Thê$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Phu Thê** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Phu Thê. Vùng vô thức và cơ thể tỏa hiển lộ về vùng thân mật — phần khuất mang phẩm vào quan hệ với bạn đời, chiều sâu được người yêu nhận ra có thanh, danh nhẹ qua kênh đối tác cam kết sâu cảm được phần ẩn.

**Cách đắc khí**: Bản nhân có thẩm mỹ trong cách yêu đến từ chiều sâu thân-tâm, bạn đời đến với phẩm tinh tế và nhận ra phẩm trong phần khuất của bản nhân; khoa khí từ mặt khuất lan vào Phu Thê thành chất lượng kết nối có thanh. Chủ thể đứng vai người yêu có gu, quan hệ thân mật mang dấu ấn của hai cấu trúc đã đi qua chiều sâu — tin cậy thầm lặng giữa hai người, phẩm cộng hưởng không phô.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào thân mật hóa thành dựng cặp đôi đẹp qua câu chuyện chữa lành chung — phòng vệ kiểu phải-có-cuộc-tình-có-chiều-sâu, neo tự ngã vào ấn tượng quan hệ "đã đi qua nhiều" trong mắt người ngoài. Bản nhân đo cốt qua phong cách yêu được trình diễn, đồng nhất với hình ảnh cặp đôi sâu sắc; bạn đời phải mang vai phụ cho danh chủ thể.

**Tự xét**: khoa khí từ lưu vực dưới về tới thân mật — chủ thể đang yêu thật có phẩm, hay đang dựng cặp đôi sâu sắc cho khán giả ngắm? Cái có gu này còn từ cốt cách, hay đã thành tập ảnh hai người?$p$),

-- 11.4 Tật Ách phi Kỵ → Phu Thê
($p$Tật Ách$p$, $p$Phu Thê$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Phu Thê** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Phu Thê. Vùng vô thức và cơ thể nén trọng tâm về vùng thân mật — chấn thương ngầm về thuộc-về siết vào quan hệ với bạn đời, mặt khuất phóng chiếu lên người yêu thành gương sắc nhất, dây ràng vô thức trong tình trường khó buông.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với một bạn đời, ở lại qua khúc khó nhất của quan hệ; kỵ khí từ mặt khuất về Phu Thê thành lực chữa lành qua kết nối thân mật. Chủ thể có khả năng làm việc dài hạn với phóng chiếu của mình lên người yêu — bài học buông sâu nằm chính trong việc thấy bạn đời như chính họ thay vì tấm gương phần khuất, học cách phân biệt đâu là người trước mặt, đâu là khuôn cũ đang chiếu lên.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo thân mật hóa thành ám ảnh bạn đời — phòng vệ kiểu mặt khuất phóng chiếu toàn diện, neo bản thể vào sự được giữ bởi người yêu. Vòng lặp kiểm tra-không-yên về tình cảm đến từ thân nhớ tổn thương sớm về bị bỏ rơi; bản nhân đồng nhất tự ngã với vai trong quan hệ, đối tượng tan thì cốt cách cũng tan vì mặt khuất đã gửi hết qua người kia.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về thân mật — chủ thể đang ở sâu trong cộng hưởng thật, hay đang giữ bạn đời để phần khuất có chỗ chiếu? Cái ai bên trong vẫn quan sát có còn thấy bạn đời ngoài tấm gương mặt khuất của mình?$p$),

-- =====================================================================
-- 12. Tật Ách → Huynh Đệ
-- =====================================================================

-- 12.1 Tật Ách phi Lộc → Huynh Đệ
($p$Tật Ách$p$, $p$Huynh Đệ$p$, $p$loc$p$,
$p$**Tật Ách phi Lộc → Huynh Đệ** — Tật Ách thiên can hóa tinh diệu chủ Lộc, lộc khí phi xuất từ lưu vực dưới về cung Huynh Đệ. Vùng vô thức và cơ thể tỏa dòng chảy về vùng đồng đẳng gốc — phần khuất rót sinh khí vào quan hệ với anh chị em, bạn cốt cán; mặt khuất tìm được vòng tròn cùng tần số chiều sâu từ thuở sớm để được ngồi yên.

**Cách đắc khí**: Bản nhân có duyên với vài người ngang hàng đã đi qua những khúc khó tương tự, vòng cốt cán đến qua kênh nhận ra nhau ở phần khuất; lộc khí lan vào Huynh Đệ thành chất lượng tình bạn có gốc thân-tâm. Chủ thể đứng vai người được nhớ trong vòng tròn nhỏ vì sự thấu cảm có chiều sâu — vốn quan hệ ngang hàng bồi đắp dài qua việc cùng nhau đi qua phần ẩn, không qua chuyện bề mặt.

**Cách lệch hướng**: Lộc khí từ mặt khuất đổ vào vòng cốt hóa thành tình anh em-bạn-cùng-vết — phòng vệ kiểu chỉ thân được với người đã trải qua giống mình, neo bản thể vào nhóm cùng tổn thương đầu đời. Bản nhân chảy hết phần khuất vào tình bạn cốt, đồng nhất tự ngã với vai người chia sẻ mặt khuất; vòng tròn nuôi nhau ở chiều bám lẫn nhau, không cùng đi tiếp.

**Tự xét**: lộc khí từ lưu vực dưới về tới đồng đẳng gốc — chủ thể đang gắn bó từ chiều sâu thật, hay đang dùng tình anh em làm chỗ mặt khuất có người cùng ở? Cái vòng cốt này còn cho mỗi người tự đứng, hay đã thành phòng đợi chung của những vết cũ?$p$),

-- 12.2 Tật Ách phi Quyền → Huynh Đệ
($p$Tật Ách$p$, $p$Huynh Đệ$p$, $p$quyen$p$,
$p$**Tật Ách phi Quyền → Huynh Đệ** — Tật Ách thiên can hóa tinh diệu chủ Quyền, quyền khí phi xuất từ lưu vực dưới về cung Huynh Đệ. Vùng vô thức và cơ thể đẩy sức nắm về vùng đồng đẳng gốc — khuôn phòng vệ ngầm phóng vào quan hệ với anh chị em, mặt khuất biến thành lực dựng cấu trúc cho vòng cốt cán theo nhịp thân của mình.

**Cách đắc khí**: Bản nhân có lực giữ vai trong vòng cốt từ kỷ luật thân-tâm đã rèn, không phục tùng cũng không phá; quyền khí từ mặt khuất vào Huynh Đệ thành sức xây nhóm cốt có khung đến từ hiểu phần khó của mình. Chủ thể đứng vai người ngang hàng có cốt — người đồng sáng lập, bạn cốt cán có khả năng đặt ranh giới đến từ trong, vai diễn anh/em có khối vì gốc mặt khuất đã được tỏ.

**Cách lệch hướng**: Quyền khí từ mặt khuất siết vòng cốt hóa thành cạnh tranh ngầm với anh em qua chiều sâu — phòng vệ kiểu phải-là-người-tỉnh-nhất-trong-nhóm, neo cái tôi vào vị trí "đã chữa lành nhất" trong vòng đồng đẳng. Bản nhân đo vai trong nhà qua mức trưởng thành tâm lý so với anh em, vòng lặp đua-không-buông ở tầng "ai sâu hơn"; cách cục thuở nhỏ về so bì hóa khuôn áp lên mọi quan hệ ngang hàng sau.

**Tự xét**: quyền khí từ lưu vực dưới phóng về đồng đẳng gốc — chủ thể đang dựng hợp tác ngang hàng có gốc, hay đang cạnh tranh chiều sâu với vòng cốt để khẳng định cốt cách? Cái sức nắm này còn cho người ngang được khác, hay tất cả phải vừa khuôn mặt khuất đã chuyển hóa của mình?$p$),

-- 12.3 Tật Ách phi Khoa → Huynh Đệ
($p$Tật Ách$p$, $p$Huynh Đệ$p$, $p$khoa$p$,
$p$**Tật Ách phi Khoa → Huynh Đệ** — Tật Ách thiên can hóa tinh diệu chủ Khoa, khoa khí phi xuất từ lưu vực dưới về cung Huynh Đệ. Vùng vô thức và cơ thể tỏa hiển lộ về vùng đồng đẳng gốc — phần khuất mang phẩm vào quan hệ với anh chị em, chiều sâu chấn thương được vòng cốt nhận ra có thanh, danh nhẹ qua kênh ngang hàng đầu đời.

**Cách đắc khí**: Bản nhân có phẩm trong vai anh/chị/em đến từ chiều thân-tâm thật, được vòng cốt nhắc đến với thiện cảm vì đã đi qua phần khuất chung của gia đình; khoa khí từ mặt khuất lan vào Huynh Đệ thành tin cậy thầm lặng giữa người ngang. Chủ thể đứng vai người mang ánh nhẹ giữa đồng đẳng — người đồng sáng lập/bạn cốt cán có gu đến từ chiều sâu, danh đến qua sự đứng đúng vai trong vòng tình nghĩa.

**Cách lệch hướng**: Khoa khí từ mặt khuất rọi vào vòng cốt hóa thành "đứa con đã lớn lên trưởng thành nhất" — phòng vệ kiểu dựng vị thế trong nhà qua câu chuyện đã chữa lành dòng nghiệp gia đình, neo tự ngã vào vai người tỉnh trong vòng cốt. Bản nhân đo cốt qua mắt nhìn của anh chị em, đồng nhất tự ngã với vị trí danh dự "người sâu sắc của vòng tròn"; phẩm thật chìm sau lớp so sánh ngầm.

**Tự xét**: khoa khí từ lưu vực dưới về tới đồng đẳng gốc — chủ thể đang có phẩm thật giữa vòng cốt, hay đang sống cho vai "người đã trưởng thành nhất" trong nhà? Cốt cách có còn nguyên khi vòng cốt không nói gì về chiều sâu của mình?$p$),

-- 12.4 Tật Ách phi Kỵ → Huynh Đệ
($p$Tật Ách$p$, $p$Huynh Đệ$p$, $p$ki$p$,
$p$**Tật Ách phi Kỵ → Huynh Đệ** — Tật Ách thiên can hóa tinh diệu chủ Kỵ, kỵ khí phi xuất từ lưu vực dưới về cung Huynh Đệ. Vùng vô thức và cơ thể nén trọng tâm về vùng đồng đẳng gốc — chấn thương ngầm về vai trong nhà thuở sớm siết vào quan hệ với anh chị em, mặt khuất đeo theo từng tương tác với bạn cốt cán, dây ràng vô thức từ tuổi thơ còn nguyên.

**Cách đắc khí**: Bản nhân có chiều sâu kiên trì với người ngang hàng từ gốc, không bỏ rơi anh em qua khúc khó; kỵ khí từ mặt khuất về Huynh Đệ thành lòng trung thành có gốc trong vùng "tình" thuở sớm. Chủ thể bền với bạn cốt cán, ở lại với cách cục đầu đời để chữa lành qua chính các quan hệ đó — bài học buông sâu nằm trong việc thấy được khuôn cộng tác/cạnh tranh thuở nhỏ thay vì tiếp tục lặp lại trong mọi vòng tròn ngang hàng sau.

**Cách lệch hướng**: Kỵ khí từ mặt khuất đeo vòng cốt hóa thành dây ràng cảm xúc đầu đời — phòng vệ kiểu thân nhớ vai cũ trong nhà nên giữ luôn vai đó với mọi người ngang hàng, neo bản thể vào cách cục so bì-bù-đắp thuở nhỏ. Bản nhân lặp khuôn vòng cốt áp lên đồng nghiệp/bạn mới, dấu hiệu cơ thể bùng lên qua mệt sau gặp anh em; chấn thương nguyên thủy về chỗ dựa kín nén lại trong cảm giác cô đơn ngay giữa nhóm rộng.

**Tự xét**: kỵ khí từ lưu vực dưới đeo về đồng đẳng gốc — chủ thể đang chữa lành cách cục thuở nhỏ qua các quan hệ này, hay đang để thân ôm vai cũ trong nhà ra mọi vòng tròn ngang hàng sau? Cái ai bên trong còn thấy mình ngoài vai trong nhà thuở sớm?$p$)

on conflict (source_palace, target_palace, mutagen_key) do update set
  meaning    = excluded.meaning,
  updated_at = now();
