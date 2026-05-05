-- Seed: tuvi_stars (~80 sao)
-- Source: src/lib/star-descriptions.ts (port mechanical, không sáng tạo).
-- Frame: mỗi sao là một TRƯỜNG NĂNG LƯỢNG / xu hướng — không cát/hung tuyệt đối.
-- Re-runnable: dùng INSERT ... ON CONFLICT DO UPDATE.
-- light_side/shadow_side để NULL (đã embed trong description) — sub-agent có thể tách sau nếu cần.

insert into public.tuvi_stars (name, category, archetype, description, brightness_notes) values

-- ============================================================
-- 14 SAO CHÍNH (major)
-- ============================================================

($p$Tử Vi$p$, 'major',
 $p$Trường tự chủ + định vị — phẩm chất 'làm chủ vị trí' của bản thể.$p$,
 $p$Khi trường này hoạt động, biểu hiện là khả năng giữ trục, đứng vững giữa biến động, tự đặt quy tắc cho mình. Mặt sáng: tự chủ điềm đạm, có khả năng dung chứa người khác mà không bị cuốn theo. Mặt khuất: cô lập trên đỉnh, khó tiếp nhận giúp đỡ vì 'tự đủ', dễ sinh cảm giác 'hơn người' không nói ra.$p$,
 $j${"note":"Miếu/Vượng: trục vững tự nhiên, không cần phải cố. Hãm: bị động ngồi vào vai trò không hợp, cảm giác mệt khi phải 'làm vua' miễn cưỡng."}$j$::jsonb),

($p$Thiên Cơ$p$, 'major',
 $p$Trường tư duy + chuyển động — tâm trí phân tích và thay đổi liên tục.$p$,
 $p$Trường này tăng xác suất quan sát các quan hệ tinh vi, kết nối các điểm mà người khác bỏ qua. Mặt sáng: trí tuệ linh hoạt, hệ thống hóa nhanh, đọc người tinh. Mặt khuất: tâm trí không yên, suy nghĩ vòng vo, dễ kẹt trong phân tích mà không hành động.$p$,
 $j${"note":"Miếu: trí tuệ sắc, đi tới chiều sâu. Hãm: tư duy rối, khó tập trung, dễ rơi vào lo lắng vô hình."}$j$::jsonb),

($p$Thái Dương$p$, 'major',
 $p$Trường biểu đạt + soi sáng — năng lượng chiếu ra ngoài, làm rõ.$p$,
 $p$Trường này tăng xác suất biểu hiện rõ ràng, công khai, nhiệt thành. Mặt sáng: cởi mở, ấm, dễ cho người khác thấy mình. Mặt khuất: cháy nhanh, cần được công nhận, dễ kiệt sức khi chiếu sáng cho quá nhiều người.$p$,
 $j${"note":"Miếu (Mão-Tỵ-Ngọ): rạng rỡ, năng lượng dương ổn định. Hãm (Tuất-Hợi-Tý): ánh sáng yếu, dễ cảm thấy bản thân 'không nổi', cần học cách chiếu sáng nội tâm trước khi chiếu ra ngoài."}$j$::jsonb),

($p$Vũ Khúc$p$, 'major',
 $p$Trường thực thi + nguyên tắc — hành động quyết đoán dứt khoát.$p$,
 $p$Trường này gia tăng năng lượng cắt-đứt, đi-thẳng, không quanh co. Mặt sáng: hiệu quả, kỷ luật, đáng tin trong việc cụ thể (kể cả tài chính). Mặt khuất: cứng, khô, ít linh hoạt cảm xúc, dễ cô đơn vì 'thẳng quá'.$p$,
 $j${"note":"Miếu: thực thi sạch, không thừa. Hãm: nguyên tắc trở thành rào cản, va đụng lễ nghĩa và tình cảm."}$j$::jsonb),

($p$Thiên Đồng$p$, 'major',
 $p$Trường an định + hài hòa — phẩm chất 'như trẻ con' không bị tổn thương sâu.$p$,
 $p$Trường này có khả năng phục hồi cao, ít sa lầy trong hận thù. Mặt sáng: hiền hòa, dễ tha thứ, niềm vui đơn giản. Mặt khuất: thụ động, ngại va chạm, có thể trốn tránh trưởng thành.$p$,
 $j${"note":"Miếu: an nhiên thật. Hãm: bề ngoài vui mà nội tâm trống, khó quyết."}$j$::jsonb),

($p$Liêm Trinh$p$, 'major',
 $p$Trường nguyên tắc cứng + nhiệt độ cảm xúc cao — 'lửa kỷ luật'.$p$,
 $p$Trường này tăng cường độ — cả trong cam kết, đam mê, lẫn xung đột. Mặt sáng: liêm chính, không thỏa hiệp, dám đứng cho điều mình tin. Mặt khuất: cố chấp, tự thiêu vì lý tưởng, đôi khi thiếu uyển chuyển trong quan hệ.$p$,
 $j${"note":"Miếu: nguyên tắc + biết uyển chuyển. Hãm: lửa hóa thành tự dằn vặt, hay bùng vào người không liên quan."}$j$::jsonb),

($p$Thiên Phủ$p$, 'major',
 $p$Trường dung chứa + ổn định — kho lưu trữ tài nguyên (vật chất + cảm xúc).$p$,
 $p$Trường này gia tăng khả năng giữ — của cải, bí mật, tổn thương. Mặt sáng: bao dung, đáng tin, không bay bổng. Mặt khuất: kho đóng kín, không cho ai chạm vào yếu mềm thật, dễ tích tụ ngầm.$p$,
 $j${"note":"Miếu/Vượng: kho rộng, dòng vào ổn. Bình: kho đủ chứ không dư, cần kỷ luật chi tiêu cảm xúc."}$j$::jsonb),

($p$Thái Âm$p$, 'major',
 $p$Trường nội tâm + tinh tế — chiều sâu thầm lặng, ánh trăng không chiếu thẳng.$p$,
 $p$Trường này tăng xác suất cảm nhận tinh, đọc người qua không-lời. Mặt sáng: trực giác sắc, lòng từ ngầm, sáng tạo nội tại. Mặt khuất: dễ đắm trong tâm trạng, ngại bộc lộ, có thể tự cô lập về cảm xúc.$p$,
 $j${"note":"Miếu (Hợi-Tý-Sửu): trăng tròn, năng lượng âm sâu mà sáng. Hãm (Mão-Tỵ-Ngọ): trăng yếu, dễ rơi vào u uẩn không tên."}$j$::jsonb),

($p$Tham Lang$p$, 'major',
 $p$Trường khao khát + giao cảm — động cơ muốn (vật chất, người, trải nghiệm).$p$,
 $p$Trường này tăng cường nhu cầu kết nối, khám phá, sở hữu. Mặt sáng: duyên xã hội cao, sống động, đa năng. Mặt khuất: thèm muốn không nguôi, dễ phân tâm, có thể đánh đổi chiều sâu lấy chiều rộng.$p$,
 $j${"note":"Miếu: khao khát hướng vào sáng tạo + tu tập. Hãm: khao khát rời rạc, đuổi theo nhiều thứ cùng lúc."}$j$::jsonb),

($p$Cự Môn$p$, 'major',
 $p$Trường phản biện + chiều sâu ngầm — tiếng nói + cánh cửa đóng-mở.$p$,
 $p$Trường này tăng xác suất nhìn thấy điểm yếu của lập luận, đặt câu hỏi sắc. Mặt sáng: phản biện chính xác, chuyên gia trong lĩnh vực ngách. Mặt khuất: thị phi xung quanh, lời nói gây hiểu lầm, nội tâm có 'cánh cửa' người khác khó vào.$p$,
 $j${"note":"Miếu: tiếng nói có sức nặng, được lắng nghe. Hãm: lời ra rắc rối, hay bị người diễn giải sai."}$j$::jsonb),

($p$Thiên Tướng$p$, 'major',
 $p$Trường khuôn phép + trợ tá — vai 'tể tướng', gián tiếp nhưng cốt lõi.$p$,
 $p$Trường này biểu hiện qua sự sắp xếp, lễ nghi, công bằng. Mặt sáng: trung tín, có hệ thống, được tin giao việc trọng. Mặt khuất: phụ thuộc vào quy tắc, thiếu tự chủ khi không có cấu trúc, đôi khi thiếu tính 'liều' khi cần.$p$,
 $j${"note":"Miếu: cân bằng giữa quy tắc và uyển chuyển. Hãm: bị quy tắc trói, không dám phá vỡ."}$j$::jsonb),

($p$Thiên Lương$p$, 'major',
 $p$Trường che chở + minh triết — phẩm chất 'người lớn tuổi' bên trong.$p$,
 $p$Trường này có sẵn sự khôn ngoan để hóa giải, hòa giải, kéo dài. Mặt sáng: từ tâm, có khả năng giải nạn cho mình + người, ánh nhìn xa. Mặt khuất: cô độc của người 'biết quá nhiều', đôi khi quá xa cách thực tại đời thường.$p$,
 $j${"note":"Theo phái Việt: Vượng tại Thân (cách Lương Mã giao trì), Hãm tại Dậu (mất phù tá Thái Dương). Phái Trung đọc khác — xem ghi chú truyền thống."}$j$::jsonb),

($p$Thất Sát$p$, 'major',
 $p$Trường đứt gãy + độc lập — thanh kiếm cắt giữa cũ và mới.$p$,
 $p$Trường này tăng xác suất lột xác, tự đứng một mình, dứt khoát với người+việc cũ. Mặt sáng: gan, tự lập sớm, đi đường riêng có chiều sâu. Mặt khuất: cô độc, khó tin người, có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại.$p$,
 $j${"note":"Miếu: đứt gãy có chủ đích. Hãm: đứt gãy đột ngột không kiểm soát, tổn thương lặp lại."}$j$::jsonb),

($p$Phá Quân$p$, 'major',
 $p$Trường tái tạo + lột xác — vòng tử-sinh-lại, không giữ nguyên trạng.$p$,
 $p$Trường này muốn phá vỡ cấu trúc cũ để xây mới. Mặt sáng: khai phá, không sợ bắt đầu từ số không, sáng tạo qua hủy diệt. Mặt khuất: phá hoại quan hệ ổn định để tránh 'tù túng' (cảm giác bên trong, không phải lỗi của hoàn cảnh), tiêu hao nhiều mà giữ ít.$p$,
 $j${"note":"Miếu: phá có nghệ thuật, kết quả là cái mới đẹp. Hãm: phá xong không tái tạo, để lại đổ nát."}$j$::jsonb),

-- ============================================================
-- 14 SAO PHỤ (minor) — Lục Cát + Lục Sát + Lộc Tồn + Thiên Mã
-- ============================================================

($p$Tả Phù$p$, 'minor',
 $p$Trợ tá đồng hành — người sát cánh, luôn xuất hiện đúng lúc.$p$,
 $p$Trường này tăng xác suất có người 'đứng cạnh' khi cần. Mặt sáng: được nâng đỡ, làm việc nhóm hiệu quả. Mặt khuất: phụ thuộc, mất tự tin khi đơn độc.$p$,
 '{}'::jsonb),

($p$Hữu Bật$p$, 'minor',
 $p$Trợ tá ngầm — sự giúp âm thầm, không phô trương.$p$,
 $p$Trường này biểu hiện qua những trợ giúp đến lặng lẽ, không tuyên bố. Mặt sáng: được hỗ trợ ngầm bền lâu. Mặt khuất: dễ bỏ qua, không cảm thấy được 'thừa nhận'.$p$,
 '{}'::jsonb),

($p$Văn Xương$p$, 'minor',
 $p$Trường tri thức cấu trúc — chữ viết, hệ thống, lý luận.$p$,
 $p$Trường này gia tăng khả năng sắp xếp ý thành chữ, học có hệ thống. Mặt sáng: học giỏi, viết được, có khung tư duy rõ. Mặt khuất: lý thuyết suông, mất kết nối với cảm xúc thực.$p$,
 $j${"note":"Đắc/Vượng: chữ nghĩa có sức nặng. Hãm: viết nhiều mà ít đọng."}$j$::jsonb),

($p$Văn Khúc$p$, 'minor',
 $p$Trường nghệ thuật + biểu cảm — chiều sâu cảm xúc qua hình thức đẹp.$p$,
 $p$Trường này tăng tinh tế trong nghệ thuật, lời nói có duyên. Mặt sáng: tài nghệ, thẩm mỹ, kể chuyện hay. Mặt khuất: dễ ủy mị, nghiêng cảm xúc hơn lý.$p$,
 $j${"note":"Đắc/Vượng: nghệ thuật chạm sâu. Hãm: cảm xúc tràn không có hình."}$j$::jsonb),

($p$Thiên Khôi$p$, 'minor',
 $p$Quý nhân hiển — người giúp xuất hiện công khai, có vai vế.$p$,
 $p$Trường này tăng xác suất gặp người dạy có tên tuổi. Mặt sáng: cơ hội mở từ người có ảnh hưởng. Mặt khuất: dễ dựa, mất cảm giác 'tự làm được'.$p$,
 '{}'::jsonb),

($p$Thiên Việt$p$, 'minor',
 $p$Quý nhân ẩn — duyên đến không báo trước, không cần xin.$p$,
 $p$Trường này biểu hiện qua những cơ hội rơi xuống đúng lúc. Mặt sáng: vận may âm thầm. Mặt khuất: kỳ vọng 'duyên sẽ đến', không chủ động.$p$,
 '{}'::jsonb),

($p$Hỏa Tinh$p$, 'minor',
 $p$Trường nhiệt độ cao + bùng phát — lửa rực không kiểm soát hết.$p$,
 $p$Trường này tăng xác suất sự kiện đến nhanh và mạnh. Mặt sáng: động lực bùng, hành động nhanh. Mặt khuất: nóng nảy, cháy nhanh, đốt người xung quanh.$p$,
 $j${"note":"Miếu: lửa có hướng. Hãm: bùng vào sai chỗ."}$j$::jsonb),

($p$Linh Tinh$p$, 'minor',
 $p$Trường âm ỉ + uất tích — lửa cháy ngầm dai dẳng.$p$,
 $p$Trường này tăng xác suất cảm xúc tích tụ, không bùng ra. Mặt sáng: bền bỉ, khó dập tắt. Mặt khuất: ức chế ngầm, có thể bùng đột ngột sau dồn nén.$p$,
 $j${"note":"Miếu: nhiệt nội bền vững. Hãm: chuyển thành nỗi buồn dai."}$j$::jsonb),

($p$Kình Dương$p$, 'minor',
 $p$Trường sắc bén + đối đầu trực diện — thanh đao ra mặt.$p$,
 $p$Trường này tăng xác suất xung đột mở, không né. Mặt sáng: dứt khoát, không bị bắt nạt. Mặt khuất: dễ va chạm, làm người ta đề phòng.$p$,
 $j${"note":"Miếu: sắc đúng việc. Hãm: tự cắt mình."}$j$::jsonb),

($p$Đà La$p$, 'minor',
 $p$Trường vướng mắc + vòng vo — đường đi không thẳng.$p$,
 $p$Trường này tăng xác suất phải đi đường vòng. Mặt sáng: học được nhiều qua từng đoạn quanh. Mặt khuất: mất thời gian, dễ rơi vào vòng lặp tổn thương.$p$,
 $j${"note":"Miếu: vòng có ý nghĩa. Hạn: vòng vô ích, mệt."}$j$::jsonb),

($p$Địa Không$p$, 'minor',
 $p$Trường đứt gãy đột ngột — kế hoạch bị 'rỗng' bất ngờ.$p$,
 $p$Trường này tăng xác suất sự kiện đảo lộn không báo trước. Mặt sáng: dạy không bám chấp vào kết quả cụ thể. Mặt khuất: tổn thất vật chất hoặc niềm tin nền.$p$,
 '{}'::jsonb),

($p$Địa Kiếp$p$, 'minor',
 $p$Trường tổn hao đột ngột — cướp mất thứ tưởng đã có.$p$,
 $p$Trường này tăng xác suất mất đi điều mình tin sẽ giữ được. Mặt sáng: ép buông, học vô thường. Mặt khuất: tổn thương lặp lại, mất niềm tin vào ổn định.$p$,
 '{}'::jsonb),

($p$Lộc Tồn$p$, 'minor',
 $p$Trường tích lũy bền — của cải, phước, kỹ năng cộng dồn theo thời gian.$p$,
 $p$Trường này tăng xác suất tích trữ ổn định không phô trương. Mặt sáng: bền, không dễ mất, an tâm tài chính. Mặt khuất: bảo thủ, khó liều, đôi khi ki bo.$p$,
 '{}'::jsonb),

($p$Thiên Mã$p$, 'minor',
 $p$Trường di động + năng động — chân không yên, chuyển động vật lý hoặc tinh thần.$p$,
 $p$Trường này tăng xác suất di chuyển, du học, chuyển nghề, đổi môi trường. Mặt sáng: linh hoạt, mở rộng. Mặt khuất: không bám rễ, tốn năng lượng cho chuyển dời không cần thiết.$p$,
 '{}'::jsonb),

-- ============================================================
-- SAO THẦN SÁT / TẠP DIỆU (adjective) — ~50 sao
-- ============================================================

($p$Long Trì$p$, 'adjective', $p$Trường nguồn nước thanh — phẩm chất tinh tế từ chiều sâu.$p$, $p$Tăng xác suất biểu hiện cao quý ngầm, gu thẩm mỹ riêng. Mặt sáng: phẩm hạnh, đài các. Mặt khuất: kiêu ngầm, khó hòa nhập với đám đông.$p$, '{}'::jsonb),

($p$Phượng Các$p$, 'adjective', $p$Trường vương miện — nghi lễ, hình thức cao đẹp.$p$, $p$Tăng xác suất sống trong môi trường có chuẩn mực. Mặt sáng: thanh nhã, trật tự. Mặt khuất: hình thức quá nặng, không thực.$p$, '{}'::jsonb),

($p$Hoa Cái$p$, 'adjective', $p$Trường tán thiêng — cô độc của người có gu khác biệt.$p$, $p$Tăng xu hướng nghiêng về tâm linh, nghệ thuật, độc đáo. Mặt sáng: chiều sâu tâm linh. Mặt khuất: cô độc, không tìm được người cùng tần số.$p$, '{}'::jsonb),

($p$Bạch Hổ$p$, 'adjective', $p$Trường sát khí + uy lực — không phô nhưng có sức răn.$p$, $p$Tăng xác suất gặp việc cần đối đầu hoặc xung đột pháp lý. Mặt sáng: uy nghiêm, được nể. Mặt khuất: dễ liên quan kiện tụng, tranh chấp.$p$, '{}'::jsonb),

($p$Thái Tuế$p$, 'adjective', $p$Trường trục thời gian + sự thật — sao chủ năm.$p$, $p$Tăng xác suất gặp tranh luận, soi xét thật-giả. Mặt sáng: bộ lọc sự giả, chân thật. Mặt khuất: thị phi, va chạm danh phận.$p$, '{}'::jsonb),

($p$Tang Môn$p$, 'adjective', $p$Trường mất mát — cánh cửa của chia ly.$p$, $p$Tăng xác suất cảm nhận sự kết thúc, mất người-vật quen. Mặt sáng: dạy buông + biết ơn lúc còn. Mặt khuất: nỗi buồn dai, khó vượt qua.$p$, '{}'::jsonb),

($p$Điếu Khách$p$, 'adjective', $p$Trường viếng-thăm — đến gặp lúc người khác đang khó.$p$, $p$Tăng xác suất ở vai 'người an ủi'. Mặt sáng: lòng từ. Mặt khuất: dễ hấp thu năng lượng nặng từ người khác.$p$, '{}'::jsonb),

($p$Quan Phù$p$, 'adjective', $p$Trường pháp-quan + lễ luật — cấu trúc xã hội ràng buộc.$p$, $p$Tăng xác suất liên quan giấy tờ, luật lệ, quyền uy. Mặt sáng: được công nhận chính thức. Mặt khuất: vướng kiện cáo, thị phi pháp lý.$p$, '{}'::jsonb),

($p$Đại Hao$p$, 'adjective', $p$Trường tổn hao lớn — dòng chảy ra mạnh.$p$, $p$Tăng xác suất chi tiêu lớn (vật chất hoặc cảm xúc). Mặt sáng: học không tích trữ vô nghĩa. Mặt khuất: tổn thất khó kiểm soát.$p$, '{}'::jsonb),

($p$Tiểu Hao$p$, 'adjective', $p$Trường tổn hao nhỏ — rò rỉ chậm.$p$, $p$Tăng xác suất mất nhỏ tích lũy. Mặt sáng: nhắc kiểm tra ngân sách. Mặt khuất: lượng nhỏ × thời gian dài = lớn.$p$, '{}'::jsonb),

($p$Long Đức$p$, 'adjective', $p$Trường ân điển — phước ngầm tự đến.$p$, $p$Tăng xác suất gặp giúp đỡ không cần xin. Mặt sáng: an, được che. Mặt khuất: ỷ lại 'phước sẽ tới'.$p$, '{}'::jsonb),

($p$Thiên Đức$p$, 'adjective', $p$Trường đức trời — ân điển chính trực.$p$, $p$Tăng xác suất hành động đúng lương tâm được đền đáp. Mặt sáng: an tâm. Mặt khuất: đôi khi quá tự tin vào 'đúng' của mình.$p$, '{}'::jsonb),

($p$Phúc Đức$p$, 'adjective', $p$Trường phước nền — gia sản tinh thần truyền đời.$p$, $p$Tăng nền tảng vô hình. Mặt sáng: không thiếu căn bản. Mặt khuất: dễ quên đóng góp tiếp.$p$, '{}'::jsonb),

($p$Thiên Khốc$p$, 'adjective', $p$Trường tiếng khóc — cảm thức về vô thường.$p$, $p$Tăng xác suất cảm nhận chiều buồn của đời. Mặt sáng: tinh tế, sâu sắc. Mặt khuất: u uẩn nền, khó vui thuần.$p$, '{}'::jsonb),

($p$Thiên Hư$p$, 'adjective', $p$Trường trống rỗng — cảm thức về tính ảo.$p$, $p$Tăng nhận thức về cái tạm. Mặt sáng: không bám hình tướng. Mặt khuất: cảm giác 'mọi thứ đều vô nghĩa' nếu không cân bằng.$p$, '{}'::jsonb),

($p$Thiên Hỷ$p$, 'adjective', $p$Trường niềm vui thuần — vui không vì lý do cụ thể.$p$, $p$Tăng xác suất gặp tin vui, sự kiện hân hoan. Mặt sáng: hoan hỉ tự nhiên. Mặt khuất: dễ phấn khích nông.$p$, '{}'::jsonb),

($p$Hồng Loan$p$, 'adjective', $p$Trường duyên lứa đôi — cộng hưởng tình cảm.$p$, $p$Tăng xác suất gặp người tạo cảm xúc lứa đôi. Mặt sáng: duyên đến đúng. Mặt khuất: yêu nhanh quên cũng nhanh.$p$, '{}'::jsonb),

($p$Hàm Trì$p$, 'adjective', $p$Trường nước đào hoa — sức hút lãng mạn.$p$, $p$Tăng sức hút giới tính + nghệ thuật. Mặt sáng: duyên, vẻ đẹp. Mặt khuất: lụy tình, dễ bị lôi.$p$, '{}'::jsonb),

($p$Thiên Hình$p$, 'adjective', $p$Trường giới luật + tự khắc — vị quan tòa nội tâm.$p$, $p$Tăng kỷ luật tự thân. Mặt sáng: nguyên tắc rõ. Mặt khuất: tự ngược đãi, phán xét bản thân quá nghiêm.$p$, '{}'::jsonb),

($p$Thiên Riêu$p$, 'adjective', $p$Trường mê đắm — sức hấp dẫn nguy hiểm.$p$, $p$Tăng xác suất chìm vào điều ham. Mặt sáng: đam mê sâu. Mặt khuất: lụy, mất tự chủ.$p$, '{}'::jsonb),

($p$Thiên Diêu$p$, 'adjective', $p$Trường mê đắm (biến thể của Thiên Riêu).$p$, $p$Tương tự Thiên Riêu — sức hút nguy hiểm + đam mê sâu.$p$, '{}'::jsonb),

($p$Tam Thai$p$, 'adjective', $p$Trường địa vị nâng đỡ — bậc thang xã hội.$p$, $p$Tăng xác suất được công nhận chính thức. Mặt sáng: vị trí xã hội ổn. Mặt khuất: phụ thuộc vào danh phận.$p$, '{}'::jsonb),

($p$Bát Tọa$p$, 'adjective', $p$Trường ghế ngồi — chỗ đứng được giữ.$p$, $p$Tăng ổn định trong vai trò. Mặt sáng: kiên định. Mặt khuất: an toàn quá, khó đột phá.$p$, '{}'::jsonb),

($p$Ân Quang$p$, 'adjective', $p$Trường ân điển ngầm — phước báu từ Văn Xương lan tỏa.$p$, $p$Tăng xác suất nhận được điều tốt mà không xin. Mặt sáng: ân ngầm bền. Mặt khuất: dễ coi nhẹ ân nhân.$p$, '{}'::jsonb),

($p$Thiên Quý$p$, 'adjective', $p$Trường quý nhân + tự thân quý — phẩm cách tự nó là quý.$p$, $p$Tăng xác suất được người trên giúp + bản thân được nhìn là quý. Mặt sáng: phẩm + duyên đẹp. Mặt khuất: sống dựa vào 'được nhìn'.$p$, '{}'::jsonb),

($p$Thiên Tài$p$, 'adjective', $p$Trường năng khiếu — tài tự nhiên không cần học hết.$p$, $p$Tăng tài năng bẩm sinh. Mặt sáng: làm dễ thứ người khác phải vật lộn. Mặt khuất: lười luyện, đứng yên một chỗ.$p$, '{}'::jsonb),

($p$Thiên Thọ$p$, 'adjective', $p$Trường tuổi thọ + bền sức — phước về thân.$p$, $p$Tăng nền tảng sinh học bền. Mặt sáng: ít ốm nặng. Mặt khuất: lười chăm sóc cơ thể vì thấy nó tự ổn.$p$, '{}'::jsonb),

($p$Cô Thần$p$, 'adjective', $p$Trường cô đơn nam — đứng riêng, không hòa.$p$, $p$Tăng xác suất cảm thấy 'không thuộc về'. Mặt sáng: tự lập nội tâm. Mặt khuất: cô đơn dai, khó chia sẻ.$p$, '{}'::jsonb),

($p$Quả Tú$p$, 'adjective', $p$Trường cô đơn nữ — phẩm chất 'một mình' đặc trưng.$p$, $p$Tăng xác suất chọn ở một mình. Mặt sáng: tự tại. Mặt khuất: ngại thân mật.$p$, '{}'::jsonb),

($p$Phá Toái$p$, 'adjective', $p$Trường vỡ vụn — cấu trúc tan thành mảnh.$p$, $p$Tăng xác suất sự kiện tan rã. Mặt sáng: dạy chấp nhận đổ nát như chu kỳ. Mặt khuất: tổn thất nhỏ tích thành lớn.$p$, '{}'::jsonb),

($p$Hỉ Thần$p$, 'adjective', $p$Trường hân hoan — vị thần của tin vui.$p$, $p$Tăng xác suất sự kiện vui đến. Mặt sáng: niềm vui hồn nhiên. Mặt khuất: phụ thuộc vào tin vui ngoài để giữ tâm trạng.$p$, '{}'::jsonb),

($p$Tướng Quân$p$, 'adjective', $p$Trường chỉ huy — vai dẫn đầu trận.$p$, $p$Tăng xác suất đứng vị trí ra quyết định. Mặt sáng: dứt khoát. Mặt khuất: áp đặt.$p$, '{}'::jsonb),

($p$Phục Binh$p$, 'adjective', $p$Trường mai phục — sức ngầm đợi thời.$p$, $p$Tăng xác suất kế hoạch âm thầm + đối thủ ngầm. Mặt sáng: kiên nhẫn chờ. Mặt khuất: hoài nghi, đề phòng quá.$p$, '{}'::jsonb),

($p$Thanh Long$p$, 'adjective', $p$Trường rồng xanh — sinh khí mới.$p$, $p$Tăng xác suất khởi đầu hứa hẹn. Mặt sáng: năng lượng tươi. Mặt khuất: mạnh đầu, yếu cuối.$p$, '{}'::jsonb),

($p$Tấu Thư$p$, 'adjective', $p$Trường văn thư — giấy tờ + giao tiếp chính thức.$p$, $p$Tăng xác suất thư từ, thông báo, tin tức. Mặt sáng: kết nối hành chính suôn. Mặt khuất: rườm rà, vướng giấy tờ.$p$, '{}'::jsonb),

($p$Phi Liêm$p$, 'adjective', $p$Trường truyền tin nhanh — gió đưa tin xa.$p$, $p$Tăng xác suất tin lan tỏa nhanh (đúng hoặc sai). Mặt sáng: tiếng vang. Mặt khuất: tin đồn không kiểm chứng.$p$, '{}'::jsonb),

($p$Lưu Hà$p$, 'adjective', $p$Trường dòng chảy ngầm — chảy qua mà không hiện rõ.$p$, $p$Tăng xác suất ảnh hưởng từ xa, không nhìn thấy nguồn. Mặt sáng: được trợ ngầm. Mặt khuất: bị tác động mà không biết.$p$, '{}'::jsonb),

($p$Giải Thần$p$, 'adjective', $p$Trường hóa giải — gỡ rối từ bên trên.$p$, $p$Tăng xác suất tình huống xấu được hóa nhẹ. Mặt sáng: nguy chuyển thành an. Mặt khuất: dựa vào 'sẽ qua' không học bài.$p$, '{}'::jsonb),

($p$Đài Phụ$p$, 'adjective', $p$Trường danh hiệu — bằng cấp, chức vị chính thức.$p$, $p$Tăng xác suất đạt được danh phận. Mặt sáng: được công nhận. Mặt khuất: gắn giá trị bản thân vào danh xưng.$p$, '{}'::jsonb),

($p$Phong Cáo$p$, 'adjective', $p$Trường sắc phong — danh chính ngôn thuận.$p$, $p$Tăng xác suất được trao quyền chính thức. Mặt sáng: vai trò rõ. Mặt khuất: cứng nhắc trong khuôn.$p$, '{}'::jsonb),

($p$Thiên Quan$p$, 'adjective', $p$Trường quan trên — quyền uy cao.$p$, $p$Tăng xác suất gặp người có quyền giúp. Mặt sáng: quan hệ cấp cao. Mặt khuất: phụ thuộc cấp trên.$p$, '{}'::jsonb),

($p$Thiên Phúc$p$, 'adjective', $p$Trường phước thần — ân điển từ cao.$p$, $p$Tăng xác suất được che chở tinh thần. Mặt sáng: an tâm sâu. Mặt khuất: ỷ lại 'phước có sẵn'.$p$, '{}'::jsonb),

($p$Thiên Trù$p$, 'adjective', $p$Trường bếp trời — nguồn nuôi dưỡng vật chất + tinh thần.$p$, $p$Tăng xác suất không thiếu căn bản. Mặt sáng: được nuôi đủ. Mặt khuất: ăn no quên đói.$p$, '{}'::jsonb),

($p$Thiên Thương$p$, 'adjective', $p$Trường tổn thương — vết xước âm thầm.$p$, $p$Tăng xác suất cảm xúc bị chạm. Mặt sáng: nhạy cảm tinh tế. Mặt khuất: dễ tổn thương dài.$p$, '{}'::jsonb),

($p$Thiên Sứ$p$, 'adjective', $p$Trường sứ giả của tổn — tin xấu đến.$p$, $p$Tăng xác suất nghe tin không vui. Mặt sáng: chuẩn bị tâm. Mặt khuất: mang nỗi buồn của người khác.$p$, '{}'::jsonb),

($p$Triệt Lộ$p$, 'adjective', $p$Trường phanh đột ngột — cắt dòng năng lượng.$p$, $p$Tăng xác suất chuyện đang đi bị 'ngắt' tạm. Mặt sáng: cơ hội rẽ hướng, lùi quan sát. Mặt khuất: chậm phát, đứt mạch.$p$, $j${"note":"Theo phái Việt, 2 cung Triệt được coi là cặp — xem dấu hiệu 'Triệt ↔ X' trên ô cung."}$j$::jsonb),

($p$Không Vong$p$, 'adjective', $p$Trường rỗng-không — chi không ăn khớp với can.$p$, $p$iztro chia thành 2 sao kế Triệt Lộ — đây là cung thứ 2 của Triệt theo phái Trung. Theo phái Việt = 'Triệt' chung.$p$, '{}'::jsonb),

($p$Tuần Không$p$, 'adjective', $p$Trường không-tuần — chi không nằm trong Hoa Giáp tuần.$p$, $p$Tăng xác suất giai đoạn 'lửng' — chưa có gì rõ. Mặt sáng: thời gian chiêm nghiệm. Mặt khuất: phát triển bị chậm.$p$, $j${"note":"Theo phái Việt: Tuần ngăn 2 cung kề (1 cung iztro đặt + 1 cung kề được suy luận)."}$j$::jsonb),

($p$Thiên Vu$p$, 'adjective', $p$Trường thầy thuốc — chữa lành.$p$, $p$Tăng xác suất tự chữa được thân-tâm. Mặt sáng: bản năng chữa lành. Mặt khuất: mang gánh chữa cho người.$p$, '{}'::jsonb),

($p$Thiên Nguyệt$p$, 'adjective', $p$Trường mặt trăng nhỏ — bóng ảnh hưởng nữ tính + ngầm.$p$, $p$Tăng cảm thức nội tâm. Mặt sáng: nhạy cảm. Mặt khuất: ảnh hưởng âm tính dai.$p$, '{}'::jsonb),

($p$Niên Giải$p$, 'adjective', $p$Trường giải nạn theo năm — hóa giải tạm.$p$, $p$Tăng xác suất qua được hạn từng năm. Mặt sáng: phước nhỏ tích. Mặt khuất: hóa tạm, không gốc.$p$, '{}'::jsonb),

($p$Âm Sát$p$, 'adjective', $p$Trường âm khí — sát khí ngầm.$p$, $p$Tăng xác suất cảm thức không an. Mặt sáng: cảnh giác hữu ích. Mặt khuất: hoài nghi quá mức.$p$, '{}'::jsonb),

-- Vòng Thái Tuế (suiqian12)
($p$Quán Tác$p$, 'adjective', $p$Trường ràng buộc — vòng dây trói tinh tế.$p$, $p$Tăng xác suất cảm thấy bị 'cột' — kỳ vọng, hợp đồng, vai trò không tự chọn. Mặt sáng: học giữ cam kết. Mặt khuất: tự trói mình bằng những lý do không còn hợp.$p$, '{}'::jsonb),
($p$Bệnh Phù$p$, 'adjective', $p$Trường suy yếu nhẹ — bùa của bệnh nhỏ.$p$, $p$Tăng xác suất mệt mỏi nhẹ, suy giảm khí lực không nguy hiểm. Mặt sáng: dấu hiệu cần nghỉ. Mặt khuất: kéo dài, ăn mòn dần năng lượng.$p$, '{}'::jsonb),
($p$Tuế Kiện$p$, 'adjective', $p$Trường thiết lập năm — cấu trúc trục thời gian.$p$, $p$Đánh dấu giai đoạn 'đứng được' — vai trò, danh phận trong năm. Mặt sáng: định vị rõ. Mặt khuất: bị danh phận trói.$p$, '{}'::jsonb),
($p$Hối Khí$p$, 'adjective', $p$Trường u ám — khí âm không thông.$p$, $p$Tăng xác suất cảm thức ngột, tâm trạng trầm không lý do. Mặt sáng: lắng nghe nội tâm cần gì. Mặt khuất: trầm dai, khó kéo lên.$p$, '{}'::jsonb),

-- Vòng Tướng Tiền (jiangqian12)
($p$Tuế Dịch$p$, 'adjective', $p$Trường di chuyển theo năm — trạm dịch của Thái Tuế.$p$, $p$Tăng xác suất chuyển dời (vật lý hoặc vai trò). Mặt sáng: cơ hội đổi mới. Mặt khuất: bất ổn liên tục, không bám rễ.$p$, '{}'::jsonb),
($p$Tức Thần$p$, 'adjective', $p$Trường nghỉ ngơi — thần khí dừng, không tiến.$p$, $p$Cung này pha 'nghỉ' — không phải bệnh, là tạm dừng. Mặt sáng: thời gian ngắn nghỉ-có-chủ-ý. Mặt khuất: trì trệ kéo dài.$p$, '{}'::jsonb),
($p$Kiếp Sát$p$, 'adjective', $p$Trường cướp đoạt — mất đột ngột không báo.$p$, $p$Tăng xác suất mất đi (vật chất, người, niềm tin). Mặt sáng: dạy không bám chấp. Mặt khuất: tổn thương nặng nếu không phòng bị.$p$, '{}'::jsonb),
($p$Tai Sát$p$, 'adjective', $p$Trường tai họa — chuyện đến từ ngoài.$p$, $p$Tăng xác suất sự kiện không kiểm soát được. Mặt sáng: rèn khả năng phục hồi. Mặt khuất: lo âu phòng bị quá mức.$p$, '{}'::jsonb),
($p$Thiên Sát$p$, 'adjective', $p$Trường sát-thiên — khắc nghiệt từ trên.$p$, $p$Tăng xác suất gặp tình huống cứng, không thương lượng. Mặt sáng: rèn cứng cỏi. Mặt khuất: cảm thức 'đời không công bằng'.$p$, '{}'::jsonb),
($p$Chỉ Bối$p$, 'adjective', $p$Trường lưng-chỉ — bị nói sau lưng.$p$, $p$Tăng xác suất là chủ đề bàn tán không có mặt. Mặt sáng: học không quan tâm dư luận. Mặt khuất: tổn thương danh dự, mất ngủ.$p$, '{}'::jsonb),
($p$Nguyệt Sát$p$, 'adjective', $p$Trường sát-nguyệt — ảnh trăng không lành.$p$, $p$Tăng xác suất biến động cảm xúc theo tháng. Mặt sáng: nhận biết chu kỳ. Mặt khuất: cảm xúc nặng định kỳ.$p$, '{}'::jsonb),
($p$Vong Thần$p$, 'adjective', $p$Trường thần-vong — phách lìa, mất tập trung.$p$, $p$Tăng xác suất 'không còn ở đó', đãng trí, mất hồn. Mặt sáng: cánh cửa để chiêm nghiệm sâu. Mặt khuất: tan rã chú ý, làm rớt việc.$p$, '{}'::jsonb),
($p$Tướng Tinh$p$, 'adjective', $p$Trường ngôi-tướng — vai chỉ huy.$p$, $p$Tăng xác suất đứng đầu một nhóm hoặc đề tài. Mặt sáng: lãnh đạo có khí. Mặt khuất: áp đặt, độc tài tinh thần.$p$, '{}'::jsonb),
($p$Phan Án$p$, 'adjective', $p$Trường leo-yên — vươn lên vị trí.$p$, $p$Tăng xác suất thăng tiến. Mặt sáng: bậc thang lên rõ. Mặt khuất: bám danh, mất bản chất khi lên cao.$p$, '{}'::jsonb),

-- Vòng Bác Sĩ (boshi12)
($p$Quan Phủ$p$, 'adjective', $p$Trường công đường — pháp luật, kiện tụng.$p$, $p$Tăng xác suất liên quan giấy tờ pháp lý, kỷ luật chính thức. Mặt sáng: được công nhận chính danh. Mặt khuất: kiện cáo, vướng pháp lý.$p$, '{}'::jsonb),

-- Vòng Trường Sinh (12 stages)
($p$Trường Sinh$p$, 'adjective', $p$Khởi đầu — sinh khí non.$p$, $p$Cung mang giai đoạn 'mới chào đời' — nguyên sơ, đầy tiềm năng nhưng chưa định hình.$p$, '{}'::jsonb),
($p$Mộc Dục$p$, 'adjective', $p$Tắm gội — thanh lọc đầu đời.$p$, $p$Cung có pha 'rửa sạch' — dễ bị cám dỗ + cũng dễ thay đổi tích cực.$p$, '{}'::jsonb),
($p$Quan Đới$p$, 'adjective', $p$Đeo mũ áo — bước vào vai trò.$p$, $p$Cung mang pha 'trưởng thành xã hội' — sẵn sàng nhận trách nhiệm.$p$, '{}'::jsonb),
($p$Lâm Quan$p$, 'adjective', $p$Lên ngôi — đỉnh phát triển.$p$, $p$Cung mang pha 'giữa đỉnh sự nghiệp' — năng động cao.$p$, '{}'::jsonb),
($p$Đế Vượng$p$, 'adjective', $p$Đỉnh vương — cực thịnh.$p$, $p$Cung mang pha mạnh nhất — lực dồi dào, cần biết tiết chế.$p$, '{}'::jsonb),
($p$Suy$p$, 'adjective', $p$Suy giảm — qua đỉnh.$p$, $p$Cung pha xuống — học buông bớt.$p$, '{}'::jsonb),
($p$Bệnh$p$, 'adjective', $p$Bệnh tật — cấu trúc yếu.$p$, $p$Cung pha có yếu điểm cần chú ý.$p$, '{}'::jsonb),
($p$Tử$p$, 'adjective', $p$Chết — kết thúc chu kỳ.$p$, $p$Cung pha 'kết thúc' — không phải hung, mà là đóng để mở mới.$p$, '{}'::jsonb),
($p$Mộ$p$, 'adjective', $p$Mộ phần — cất giữ.$p$, $p$Cung pha 'tích trữ ngầm' — chứa kho.$p$, '{}'::jsonb),
($p$Tuyệt$p$, 'adjective', $p$Tuyệt tự — đứt mạch.$p$, $p$Cung pha 'sạch trơn' — tờ giấy trắng.$p$, '{}'::jsonb),
($p$Thai$p$, 'adjective', $p$Thai nghén — ấp ủ.$p$, $p$Cung pha 'ươm mầm' — chứa tiềm năng chưa hiện.$p$, '{}'::jsonb),
($p$Dưỡng$p$, 'adjective', $p$Nuôi dưỡng — chăm sóc trước sinh.$p$, $p$Cung pha 'chăm chút' — chuẩn bị cho ra đời.$p$, '{}'::jsonb)

on conflict (name) do update set
  category         = excluded.category,
  archetype        = excluded.archetype,
  description      = excluded.description,
  brightness_notes = excluded.brightness_notes;
