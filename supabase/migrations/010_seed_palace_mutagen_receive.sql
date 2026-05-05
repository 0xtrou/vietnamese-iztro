-- Seed: tuvi_palace_mutagen_receive (12 cung × 4 Hóa = 48 rows)
-- Frame: cung X NHẬN Hóa Y — vùng đời sống X được năng lượng kiểu Y phủ xuống.
-- Perspective: đích đến (manifestation), khác file 009 (perspective: nguồn / direction).
-- Re-runnable: dùng INSERT ... ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

insert into public.tuvi_palace_mutagen_receive (palace_name, mutagen_key, meaning) values

-- Mệnh × 4 Hóa nhập
($p$Mệnh$p$, $p$loc$p$,
 $p$Vùng căn tính được phủ dòng chảy — người mang cấu trúc này có nhịp sống mượt, không gồng để là chính mình, người ngoài thường thấy dễ chịu khi ở gần. Khi đặt đúng môi trường, đây là người sống thuận khí chất, công việc - quan hệ - cảm xúc đều có lối ra tự nhiên, ít kẹt. Khi chưa học, dòng chảy này biến thành xuôi theo mọi thứ, thiếu cá tính rõ, ai cũng vừa lòng nhưng không ai nhớ. Bài học: giữ được sự dễ mà vẫn có lằn ranh riêng.$p$),

($p$Mệnh$p$, $p$quyen$p$,
 $p$Vùng căn tính được phủ sức nắm — người mang cấu trúc này có khí chất chủ động, vào phòng thường tự nhiên thành tâm điểm, có lực điều phối tỏa ra. Khi đặt đúng môi trường, đây là người dám đứng vai trò lớn, không sợ trách nhiệm, định hình được không gian xung quanh. Khi chưa học, sức nắm này quay vào trong thành cứng đầu, áp đặt cách nghĩ lên người khác, không chịu nhường. Bài học: phân biệt sức mạnh nội tâm với nhu cầu chứng tỏ.$p$),

($p$Mệnh$p$, $p$khoa$p$,
 $p$Vùng căn tính được phủ ánh hiển lộ — người mang cấu trúc này dễ được nhìn thấy, có nét nổi bật khiến người khác nhớ tên, thường gắn với một danh nào đó dù lớn hay nhỏ. Khi đặt đúng môi trường, đây là người có thanh danh sạch, được tôn trọng vì chất lượng người chứ không vì khoa trương. Khi chưa học, sự được nhìn thấy biến thành cần được nhìn thấy, sống vì cái nhìn của người ngoài, mất kết nối với chính mình. Bài học: giữ danh nhưng không lệ thuộc vào danh.$p$),

($p$Mệnh$p$, $p$ki$p$,
 $p$Vùng căn tính được phủ trọng lượng — người mang cấu trúc này mang theo một sức nặng nội tâm khó nói thành lời, suy nghĩ sâu, ít thả lỏng được. Khi đặt đúng môi trường, đây là người có chiều sâu hiếm, hiểu chuyện đời sớm, làm việc gì cũng đến tận cùng. Khi chưa học, trọng lượng này thành tự dằn vặt, khắt khe với bản thân quá mức, khó tha thứ cho chính mình về những điều nhỏ. Bài học: nhận ra sức nặng đến từ bám chấp căn tính, không phải do định mệnh nặng.$p$),

-- Phụ Mẫu × 4 Hóa nhập
($p$Phụ Mẫu$p$, $p$loc$p$,
 $p$Vùng quyền uy được phủ dòng chảy — quan hệ với cha mẹ, sếp, người dẫn dắt có nhịp dễ, người mang cấu trúc này thường gặp người trên hỗ trợ tự nhiên, giấy tờ - bằng cấp - thủ tục đi mượt. Khi đặt đúng môi trường, đây là người biết cách nhận hỗ trợ mà không phụ thuộc, có duyên với người dẫn dắt đúng lúc. Khi chưa học, dòng dễ này biến thành ỷ lại vào người trên, không tự dựng được uy quyền của chính mình, hoặc nhận hỗ trợ rồi quên ơn. Bài học: nhận dòng nhưng vẫn xây nội lực riêng.$p$),

($p$Phụ Mẫu$p$, $p$quyen$p$,
 $p$Vùng quyền uy được phủ sức nắm — quan hệ với người trên có chất đối đầu, người mang cấu trúc này thường có cha mẹ hoặc sếp mạnh tay, hoặc chính mình muốn nắm vai người dạy bảo. Khi đặt đúng môi trường, đây là người học được cách đứng ngang với quyền uy, sau này tự thành người dẫn dắt có lực. Khi chưa học, sức nắm hai chiều này biến thành đối đầu mệt mỏi với cha mẹ, hoặc lặp lại cách cục áp đặt khi mình ở vai người trên. Bài học: tách quyền lực ra khỏi tổn thương cũ.$p$),

($p$Phụ Mẫu$p$, $p$khoa$p$,
 $p$Vùng quyền uy được phủ ánh hiển lộ — bằng cấp, học vị, công nhận chính thức là điểm sáng trong đời người mang cấu trúc này, cha mẹ thường có danh hoặc bản thân được giáo dục có nề nếp. Khi đặt đúng môi trường, đây là người có nền học hành tử tế, dùng kiến thức làm vốn xã hội bền. Khi chưa học, sự hiển lộ này biến thành dựa vào danh cha mẹ, hoặc đeo bám bằng cấp như chỗ định nghĩa giá trị bản thân. Bài học: dùng nền có sẵn làm bệ, không làm trần.$p$),

($p$Phụ Mẫu$p$, $p$ki$p$,
 $p$Vùng quyền uy được phủ trọng lượng — quan hệ với cha mẹ hoặc người trên có chất nén, người mang cấu trúc này thường mang theo kỳ vọng nặng từ thế hệ trước, hoặc tổn thương sớm với hình mẫu cha mẹ chưa được gỡ. Khi đặt đúng môi trường, đây là người trưởng thành sớm, có ý thức trách nhiệm với gốc gác. Khi chưa học, trọng lượng này thành ám ảnh làm vừa lòng cha mẹ cả đời, hoặc phản kháng âm ỉ với mọi quyền uy gặp sau. Bài học: thấy được khuôn cha mẹ đang chạy ngầm trong mọi quan hệ với người trên.$p$),

-- Phúc Đức × 4 Hóa nhập
($p$Phúc Đức$p$, $p$loc$p$,
 $p$Vùng phước nền được phủ dòng chảy — người mang cấu trúc này có nguồn an nội tâm dễ chạm, thường có khoảnh khắc bình thản tự đến không cần ép, gốc gác gia tộc thường có dòng phước truyền xuống. Khi đặt đúng môi trường, đây là người sống thanh thản, biết đủ, có thực hành tâm linh hoặc thẩm mỹ riêng nuôi tinh thần. Khi chưa học, sự dễ an này biến thành lười nuôi dưỡng, hưởng phước cũ mà không tích phước mới, an quá thành ì. Bài học: dòng phước cần được tiếp tục, không chỉ tiêu.$p$),

($p$Phúc Đức$p$, $p$quyen$p$,
 $p$Vùng phước nền được phủ sức nắm — người mang cấu trúc này chủ động trong đời sống tinh thần, tự chọn niềm tin riêng, không nhận tín ngưỡng theo gia đình một cách thụ động. Khi đặt đúng môi trường, đây là người có thực hành tâm linh có kỷ luật, tự xây hệ giá trị riêng và đứng vững trên đó. Khi chưa học, sức nắm này biến thành cứng nhắc trong quan điểm sống, áp lực tự ép phải an, ép phải thiền, ép phải vui — kết quả là càng căng. Bài học: chủ động trong tâm linh nhưng vẫn để chỗ cho mềm.$p$),

($p$Phúc Đức$p$, $p$khoa$p$,
 $p$Vùng phước nền được phủ ánh hiển lộ — đời sống tinh thần của người mang cấu trúc này có nét được nhìn thấy, thường gắn với một thực hành đẹp, một thẩm mỹ tinh, hoặc gia tộc có tiếng về văn hóa. Khi đặt đúng môi trường, đây là người sống có chất, không gian nội tâm gọn gàng, người ngoài cảm nhận được chiều sâu. Khi chưa học, sự hiển lộ này biến thành tâm linh phô diễn, làm thiện để được khen, thực hành thiền chỉ để đăng lên mạng. Bài học: giữ chất bên trong khi phần ngoài đã sáng.$p$),

($p$Phúc Đức$p$, $p$ki$p$,
 $p$Vùng phước nền được phủ trọng lượng — người mang cấu trúc này mang theo một câu hỏi sâu về ý nghĩa sống, khó an với những thứ bề mặt, đời sống nội tâm có chất nặng và tự vấn nhiều. Khi đặt đúng môi trường, đây là người đào sâu được vào tâm linh, có thực hành nghiêm túc, hiểu khổ nên hiểu người. Khi chưa học, trọng lượng này thành lo âu hiện sinh kinh niên, tìm hoài không an, dùng tâm linh để chạy trốn cảm xúc thực. Bài học: thấy lo âu chính là cánh cửa, không phải bức tường.$p$),

-- Điền Trạch × 4 Hóa nhập
($p$Điền Trạch$p$, $p$loc$p$,
 $p$Vùng lãnh địa được phủ dòng chảy — nhà cửa, không gian sống, kho tích lũy của người mang cấu trúc này có nhịp dễ, thường có nơi ở thoải mái, đất đai về tay không quá vất vả. Khi đặt đúng môi trường, đây là người tạo được không gian sống nuôi dưỡng cả mình lẫn người ở cùng, gia đạo trong nhà êm. Khi chưa học, dòng dễ này biến thành mua sắm liên tục, đổi nhà đổi đồ, tích lũy nhưng không sắp xếp, kho càng đầy càng rối. Bài học: dòng chảy cần điểm dừng để thành lãnh địa thật.$p$),

($p$Điền Trạch$p$, $p$quyen$p$,
 $p$Vùng lãnh địa được phủ sức nắm — người mang cấu trúc này muốn sở hữu không gian, thường ưu tiên mua nhà hơn thuê, có nhu cầu kiểm soát môi trường vật lý xung quanh. Khi đặt đúng môi trường, đây là người xây được kho tài sản vững, biết đầu tư bất động sản, không gian làm việc gọn gàng có hệ thống. Khi chưa học, sức nắm này biến thành ám ảnh sở hữu, gắn giá trị bản thân vào số mét vuông sở hữu, hoặc điều khiển không gian chung quá tay khiến người ở cùng ngột. Bài học: sở hữu để dùng, không sở hữu để chứng minh.$p$),

($p$Điền Trạch$p$, $p$khoa$p$,
 $p$Vùng lãnh địa được phủ ánh hiển lộ — nhà cửa, văn phòng, không gian sống của người mang cấu trúc này có chất được nhìn thấy, thường có nét thẩm mỹ rõ, người đến chơi nhớ. Khi đặt đúng môi trường, đây là người tạo không gian có gu, dùng lãnh địa làm cách thể hiện chất sống, gia đạo có nề nếp đẹp. Khi chưa học, sự hiển lộ này biến thành nhà để khoe, trang trí cho người ngoài thấy, sống như đang quay phim chính mình. Bài học: giữ tần số thật của không gian khi không có khán giả.$p$),

($p$Điền Trạch$p$, $p$ki$p$,
 $p$Vùng lãnh địa được phủ trọng lượng — không gian sống của người mang cấu trúc này có chất nặng, hoặc khó tìm chỗ thuộc về mình, hoặc gắn bó cứng với một nơi đến mức khó dứt. Khi đặt đúng môi trường, đây là người trân trọng tổ ấm, giữ kỹ tài sản cố định, có chiều sâu kết nối với nơi chốn. Khi chưa học, trọng lượng này thành bám nhà như con kén, không dám dọn đi dù môi trường đã hết phù hợp, hoặc tích đồ không buông được. Bài học: không gian là vỏ, người mới là nội dung.$p$),

-- Quan Lộc × 4 Hóa nhập
($p$Quan Lộc$p$, $p$loc$p$,
 $p$Vùng sự nghiệp được phủ dòng chảy — đường công việc của người mang cấu trúc này có nhịp mượt, cơ hội mở dễ, môi trường công sở ít kháng cự, công việc thường tự tìm đến hơn là phải săn đuổi. Khi đặt đúng môi trường, đây là người làm nghề thuận khí chất, vào dòng nhanh, đồng nghiệp dễ hợp tác. Khi chưa học, dòng dễ này biến thành nhảy việc liên tục vì cơ hội nào cũng có vẻ ngon, hoặc làng xàng nhiều thứ, không đào sâu chỗ nào. Bài học: dòng chảy cần một dòng chính để khoét sâu thành nghề.$p$),

($p$Quan Lộc$p$, $p$quyen$p$,
 $p$Vùng sự nghiệp được phủ sức nắm — người mang cấu trúc này muốn nắm vai trò trong công việc, có lực điều phối, đặt mình vào vị trí có quyết định. Khi đặt đúng môi trường, đây là người dẫn dắt được đội, không sợ trách nhiệm, có khả năng định hình lại cấu trúc tổ chức. Khi chưa học, sức nắm này biến thành áp đặt, không tin ai khác làm được, ôm hết, kiệt sức, hoặc tranh quyền với cấp ngang. Bài học: phân biệt điều phối với kiểm soát.$p$),

($p$Quan Lộc$p$, $p$khoa$p$,
 $p$Vùng sự nghiệp được phủ ánh hiển lộ — chức danh, vai trò xã hội của người mang cấu trúc này có nét được nhìn thấy, thường có tên trên một mặt báo, một sản phẩm, một dự án mà người trong ngành biết. Khi đặt đúng môi trường, đây là người có thanh danh nghề sạch, được công nhận đúng đóng góp, làm việc gì cũng để lại dấu ấn. Khi chưa học, sự hiển lộ này biến thành chạy theo chức danh, gắn cái tôi vào chức vụ, mất chức là khủng hoảng căn tính. Bài học: làm vì việc, không làm vì danh.$p$),

($p$Quan Lộc$p$, $p$ki$p$,
 $p$Vùng sự nghiệp được phủ trọng lượng — đường công việc của người mang cấu trúc này có chất nặng, thường ám ảnh phải thành công, mang theo kỳ vọng cao của bản thân hoặc gia đình về sự nghiệp. Khi đặt đúng môi trường, đây là người tận tụy với nghề, đào sâu một lĩnh vực đến tận cùng, không buông giữa chừng. Khi chưa học, trọng lượng này thành nghiện việc, đo giá trị bản thân bằng năng suất, không nghỉ được, hoặc bám chặt một công việc đã hết hợp chỉ vì sợ chuyển. Bài học: nghề là một phần đời, không phải toàn bộ căn tính.$p$),

-- Nô Bộc × 4 Hóa nhập
($p$Nô Bộc$p$, $p$loc$p$,
 $p$Vùng mạng lưới được phủ dòng chảy — bạn bè, đồng nghiệp, đối tác đến với người mang cấu trúc này có nhịp dễ, kết nối mở tự nhiên, quý nhân xuất hiện đúng lúc, vòng tròn xã hội luôn có người mới. Khi đặt đúng môi trường, đây là người có cộng đồng nuôi dưỡng đôi bên, hợp tác mang lại quả ngọt, dễ tìm được người đồng hành cho từng giai đoạn. Khi chưa học, dòng dễ này biến thành cả nể, ai mời cũng nhận, mạng lưới rộng nhưng không có ai thật, hoặc bị lợi dụng vì khó từ chối. Bài học: dòng đến mượt nhưng vẫn cần lằn ranh.$p$),

($p$Nô Bộc$p$, $p$quyen$p$,
 $p$Vùng mạng lưới được phủ sức nắm — người mang cấu trúc này thường ở vai dẫn trong nhóm, có ảnh hưởng lên bạn bè, hoặc thu hút những người có lực mạnh vào vòng tròn. Khi đặt đúng môi trường, đây là người tổ chức được cộng đồng, dùng người được, biết đặt đúng người đúng chỗ trong dự án. Khi chưa học, sức nắm này biến thành thao túng quan hệ, dùng bạn bè như công cụ, hoặc va chạm liên tục với những người cũng muốn dẫn. Bài học: dẫn dắt khác với điều khiển.$p$),

($p$Nô Bộc$p$, $p$khoa$p$,
 $p$Vùng mạng lưới được phủ ánh hiển lộ — vòng tròn xã hội của người mang cấu trúc này thường có người có tên tuổi, hoặc bản thân là người được nhắc đến trong giới, thường được giới thiệu sang chỗ tốt. Khi đặt đúng môi trường, đây là người có thanh danh sạch trong ngành, được đồng nghiệp tin cậy giới thiệu, là cầu nối giữa các nhóm. Khi chưa học, sự hiển lộ này biến thành kết bạn vì lợi danh, kén chọn người theo mác, hoặc lo giữ hình ảnh trong nhóm hơn là quan hệ thật. Bài học: thanh danh đến từ chất quan hệ, không phải mác bạn bè.$p$),

($p$Nô Bộc$p$, $p$ki$p$,
 $p$Vùng mạng lưới được phủ trọng lượng — quan hệ với bạn bè, đồng nghiệp của người mang cấu trúc này có chất nặng, thường mang theo lịch sử bị phản bội, mất bạn quan trọng, hoặc gắn bó sâu với một vài người đến mức khó tách. Khi đặt đúng môi trường, đây là người có vài tri kỷ thật bền qua nhiều năm, đứng cạnh nhau qua biến cố lớn. Khi chưa học, trọng lượng này thành cảnh giác cao với mọi người mới, ám ảnh bị phụ bạc, hoặc giữ quan hệ độc hại chỉ vì đã đầu tư quá nhiều. Bài học: trọng lượng quan hệ đến từ kỳ vọng, không phải từ người kia.$p$),

-- Thiên Di × 4 Hóa nhập
($p$Thiên Di$p$, $p$loc$p$,
 $p$Vùng dịch chuyển được phủ dòng chảy — đi xa của người mang cấu trúc này có nhịp dễ, môi trường ngoài đón nhận tự nhiên, đi nước ngoài hoặc làm việc xa nhà thường thuận, người lạ dễ giúp. Khi đặt đúng môi trường, đây là người mở rộng được khả năng qua di chuyển, học nhanh từ bối cảnh mới, sống ở đâu cũng hợp. Khi chưa học, dòng dễ này biến thành chạy trốn nhà bằng cách đi liên tục, không cắm rễ được chỗ nào, hoặc đi để tránh đối diện chính mình. Bài học: đi để mở chứ không phải đi để né.$p$),

($p$Thiên Di$p$, $p$quyen$p$,
 $p$Vùng dịch chuyển được phủ sức nắm — người mang cấu trúc này chủ động trong việc rời vùng quen, dám đi nước ngoài, dám chuyển môi trường lớn, có lực dựng nghiệp ở xa. Khi đặt đúng môi trường, đây là người xây được sự nghiệp xa quê, làm chủ trong môi trường mới, chinh phục bối cảnh lạ thành quen. Khi chưa học, sức nắm này biến thành cứng nhắc với môi trường, không thích nghi được khi mọi thứ không theo ý, hoặc đè ép người địa phương theo cách của mình. Bài học: chủ động đi nhưng vẫn nghe môi trường mới dạy.$p$),

($p$Thiên Di$p$, $p$khoa$p$,
 $p$Vùng dịch chuyển được phủ ánh hiển lộ — người mang cấu trúc này có nét được nhìn thấy ở môi trường ngoài, thường để lại ấn tượng đẹp với người lạ, được đối xử có nể trong xã hội rộng. Khi đặt đúng môi trường, đây là người đại diện được, làm gương mặt cho dự án ra ngoài, có thanh danh ở môi trường công cộng. Khi chưa học, sự hiển lộ này biến thành sống vì cái nhìn của người ngoài, ở nhà thì xuề xòa nhưng ra đường phải lung linh, mệt vì giữ vai. Bài học: giữ chất khi rời sân khấu công cộng.$p$),

($p$Thiên Di$p$, $p$ki$p$,
 $p$Vùng dịch chuyển được phủ trọng lượng — đi xa của người mang cấu trúc này có chất nặng, hoặc gặp cản trong di chuyển, hoặc đi đâu cũng mang theo gánh nội tâm, môi trường ngoài thường đè áp lực. Khi đặt đúng môi trường, đây là người đào sâu được mỗi lần đi, không du lịch hời hợt, mang được trải nghiệm xa về làm chất sống. Khi chưa học, trọng lượng này thành sợ thay đổi bối cảnh, ngại người lạ, hoặc đi rồi vẫn không thoát được vòng lặp cũ vì gánh chính mình theo. Bài học: vùng đời ngoài chỉ là gương phản chiếu vùng nội tâm.$p$),

-- Tật Ách × 4 Hóa nhập
($p$Tật Ách$p$, $p$loc$p$,
 $p$Vùng cơ thể và vô thức được phủ dòng chảy — sức khỏe của người mang cấu trúc này có nhịp dễ phục hồi, ít bệnh nặng kéo dài, cơ thể tự cân bằng được, đời sống cảm xúc cũng ít kẹt lâu. Khi đặt đúng môi trường, đây là người có cơ thể là người cố vấn thông minh, biết nghe tín hiệu thân, ngủ ngon, tiêu hóa tốt. Khi chưa học, dòng dễ này biến thành chủ quan với sức khỏe, ăn uống bừa bãi vì nghĩ mình ổn, không nghe cơ thể cho đến khi báo động lớn. Bài học: dòng tự lành cần được chăm, không phải lý do để bỏ bê.$p$),

($p$Tật Ách$p$, $p$quyen$p$,
 $p$Vùng cơ thể và vô thức được phủ sức nắm — người mang cấu trúc này có ý thức kỷ luật với thân, thường tập luyện nghiêm túc, kiểm soát ăn uống, chủ động chăm sức khỏe. Khi đặt đúng môi trường, đây là người có cơ thể bền, sức bền dẻo dai, dùng được kỷ luật thân làm bệ đỡ tinh thần. Khi chưa học, sức nắm này biến thành ám ảnh kiểm soát thân, ép cơ thể quá mức, lo âu sức khỏe khi có dấu hiệu nhỏ, hoặc đè nén cảm xúc thay vì xử lý. Bài học: nghe cơ thể trước khi ép cơ thể.$p$),

($p$Tật Ách$p$, $p$khoa$p$,
 $p$Vùng cơ thể và vô thức được phủ ánh hiển lộ — chuyện sức khỏe và trạng thái nội tâm của người mang cấu trúc này có nét được nhìn thấy, thường gặp được người chữa lành đúng lúc, hoặc bệnh nếu có thì phát hiện sớm và rõ. Khi đặt đúng môi trường, đây là người có ý thức về tâm lý mình, biết đi gặp bác sĩ - chuyên gia tâm lý - thầy đúng lúc, không giấu vùng tổn thương. Khi chưa học, sự hiển lộ này biến thành kể chuyện bệnh để được chú ý, dùng vùng tổn thương làm căn tính. Bài học: chữa lành là việc bên trong, sự nhìn thấy chỉ là phụ.$p$),

($p$Tật Ách$p$, $p$ki$p$,
 $p$Vùng cơ thể và vô thức được phủ trọng lượng — đây là cấu trúc nén kép, vùng vốn đã là nơi chứa mặt khuất lại được phủ thêm trọng lượng, người mang cấu trúc này thường có vùng tổn thương sâu chưa được nhìn thấy, cơ thể hay biểu lộ áp lực thành bệnh. Khi đặt đúng môi trường, đây là người đi sâu được vào nội tâm, làm việc với mặt khuất nghiêm túc, biến tổn thương thành chiều sâu. Khi chưa học, trọng lượng này thành đè nén kinh niên, bệnh tâm thân kéo dài, vô thức điều khiển hành động mà không biết. Bài học: nén càng sâu càng cần nhìn càng kỹ.$p$),

-- Tài Bạch × 4 Hóa nhập
($p$Tài Bạch$p$, $p$loc$p$,
 $p$Vùng tiền bạc được phủ dòng chảy — đường tiền vào ra của người mang cấu trúc này có nhịp mượt, ít kháng cự, kênh kiếm tiền tự mở chứ không phải gồng. Khi đặt đúng môi trường, đây là người có quan hệ thoải mái với vật chất, không bám không sợ, dùng tiền như công cụ. Khi chưa học, dòng chảy này biến thành tiền vào dễ ra cũng dễ, không tích được vì không có nề nếp giữ, hoặc xài thoải mái rồi cuối tháng mới giật mình. Bài học: tin vào dòng nhưng cũng học cấu trúc giữ.$p$),

($p$Tài Bạch$p$, $p$quyen$p$,
 $p$Vùng tiền bạc được phủ sức nắm — người mang cấu trúc này chủ động với tài chính, có ý thức quản lý tiền, dám đầu tư, dám đặt cược lớn cho cơ hội. Khi đặt đúng môi trường, đây là người dựng được nguồn thu chính chủ, không phụ thuộc một kênh, biết phân bổ rủi ro. Khi chưa học, sức nắm này biến thành ám ảnh kiểm soát tiền, đếm chi li đến mệt, hoặc đầu tư liều vì tin mình điều khiển được thị trường. Bài học: chủ động khác với khống chế.$p$),

($p$Tài Bạch$p$, $p$khoa$p$,
 $p$Vùng tiền bạc được phủ ánh hiển lộ — chuyện tiền của người mang cấu trúc này có nét được nhìn thấy, thường có thu nhập gắn với tên tuổi cá nhân, hoặc tài chính được người ngoài đánh giá là sạch và có thanh danh. Khi đặt đúng môi trường, đây là người kiếm tiền minh bạch, dùng tiền có nguyên tắc, được ngưỡng mộ vì cách đối xử với tiền. Khi chưa học, sự hiển lộ này biến thành khoe của, mua đồ để được nhìn thấy, hoặc giả vờ giàu để giữ mặt. Bài học: tiền là phản hồi nội bộ, không phải sân khấu.$p$),

($p$Tài Bạch$p$, $p$ki$p$,
 $p$Vùng tiền bạc được phủ trọng lượng — đường tiền của người mang cấu trúc này có chất nặng, thường ám ảnh không đủ, lo lắng tài chính kinh niên dù số dư có thể không tệ, gắn giá trị bản thân với con số. Khi đặt đúng môi trường, đây là người có ý thức về tiền sâu, không tiêu vô tội vạ, biết dồn cho mục tiêu dài hạn. Khi chưa học, trọng lượng này thành keo kiệt với chính mình, hoặc bóp nghẹt người thân vì sợ thiếu, hoặc làm việc kiệt sức để chứng minh mình đáng có tiền. Bài học: nỗi sợ thiếu đến từ niềm tin sâu, không phải từ con số.$p$),

-- Tử Tức × 4 Hóa nhập
($p$Tử Tức$p$, $p$loc$p$,
 $p$Vùng kế thừa được phủ dòng chảy — quan hệ với con cái, học trò, dự án sinh ra từ mình của người mang cấu trúc này có nhịp dễ, sáng tạo tuôn ra tự nhiên, không gồng để có ý tưởng. Khi đặt đúng môi trường, đây là người nuôi dưỡng có biên giới lành, con cái hoặc đứa con tinh thần lớn lên thuận, kết nối thân mật ở chiều thân thể cũng êm. Khi chưa học, dòng dễ này biến thành sinh quá nhiều dự án không hoàn tất, nuông chiều con quá tay, hoặc dùng năng lượng tạo sinh không có chỗ chứa. Bài học: dòng cần lòng máng để thành dấu vết.$p$),

($p$Tử Tức$p$, $p$quyen$p$,
 $p$Vùng kế thừa được phủ sức nắm — người mang cấu trúc này chủ động trong việc nuôi dạy con hoặc dẫn dắt học trò, có lực truyền đạt mạnh, định hình được hướng đi cho thế hệ dưới. Khi đặt đúng môi trường, đây là người dẫn dắt có lực, học trò trưởng thành rõ, dự án sinh ra được dắt đi đến đích. Khi chưa học, sức nắm này biến thành kiểm soát con cái quá tay, áp đặt con đường lên học trò, hoặc bám chặt dự án không cho ai khác chạm. Bài học: nuôi dưỡng là buông dần, không phải nắm chặt thêm.$p$),

($p$Tử Tức$p$, $p$khoa$p$,
 $p$Vùng kế thừa được phủ ánh hiển lộ — con cái, dự án, sản phẩm sinh ra từ người mang cấu trúc này có nét được nhìn thấy, thường có một đứa con hoặc một tác phẩm mà người ngoài biết tới và nhớ. Khi đặt đúng môi trường, đây là người để lại di sản tinh thần rõ, học trò thành đạt và nhắc tên thầy, dự án có dấu ấn riêng. Khi chưa học, sự hiển lộ này biến thành ép con phải sáng để mình có mặt, hoặc dùng dự án làm phương tiện đánh bóng tên tuổi cá nhân. Bài học: hiển lộ là quả, không phải mục tiêu nuôi dưỡng.$p$),

($p$Tử Tức$p$, $p$ki$p$,
 $p$Vùng kế thừa được phủ trọng lượng — quan hệ với con cái hoặc đứa con tinh thần của người mang cấu trúc này có chất nặng, hoặc khó có con, hoặc gắn bó với con đến mức không tách được, hoặc mang theo tổn thương về sinh nở - sáng tạo. Khi đặt đúng môi trường, đây là người tận tụy với việc nuôi dưỡng, đầu tư sâu vào một đứa con hay một dự án, đi cùng đến cuối. Khi chưa học, trọng lượng này thành ám ảnh phải có con để hoàn chỉnh, hoặc lặp lại tổn thương cha mẹ lên con mình mà không biết. Bài học: tách được mong cầu cá nhân khỏi sinh mệnh được nuôi dưỡng.$p$),

-- Phu Thê × 4 Hóa nhập
($p$Phu Thê$p$, $p$loc$p$,
 $p$Vùng quan hệ thân mật được phủ dòng chảy — đường tình duyên của người mang cấu trúc này có nhịp dễ, gặp được người hợp tần số tự nhiên, không phải vật vã đi tìm, hôn nhân hoặc cộng sự có cam kết sâu có nền êm. Khi đặt đúng môi trường, đây là người có liên kết bình đẳng với bạn đời, hai bên cho - nhận tự nhiên, không ai phải gồng. Khi chưa học, dòng dễ này biến thành nhiều mối tình nhưng không sâu, đổi người yêu liên tục vì hợp đâu yêu đó, hoặc cả nể nên duy trì quan hệ hết hợp. Bài học: dòng đến mượt vẫn cần chọn để thành duyên thật.$p$),

($p$Phu Thê$p$, $p$quyen$p$,
 $p$Vùng quan hệ thân mật được phủ sức nắm — người mang cấu trúc này thường ở vai chủ động trong tình cảm, dẫn dắt nhịp quan hệ, hoặc hấp dẫn bạn đời có lực mạnh để đối ứng. Khi đặt đúng môi trường, đây là người dựng được hôn nhân hoặc quan hệ cộng sự có cấu trúc rõ, hai bên cùng góp lực xây cái gì đó. Khi chưa học, sức nắm này biến thành điều khiển bạn đời, ghen tuông kiểm soát, hoặc va chạm liên tục với người yêu cũng muốn nắm. Bài học: thân mật không phải đấu tranh quyền lực.$p$),

($p$Phu Thê$p$, $p$khoa$p$,
 $p$Vùng quan hệ thân mật được phủ ánh hiển lộ — bạn đời của người mang cấu trúc này thường có nét được nhìn thấy, hoặc bản thân được biết tới qua quan hệ, đám cưới và đời sống cặp đôi có chất ra ngoài. Khi đặt đúng môi trường, đây là người có quan hệ đẹp được công nhận, bạn đời sạch và có thanh danh, đời sống tình cảm là điểm sáng trong đời. Khi chưa học, sự hiển lộ này biến thành chọn bạn đời vì mác, sống cặp đôi cho người ngoài xem, lo giữ hình ảnh hơn là thật với nhau. Bài học: quan hệ thật xảy ra khi máy quay tắt.$p$),

($p$Phu Thê$p$, $p$ki$p$,
 $p$Vùng quan hệ thân mật được phủ trọng lượng — người yêu hoặc bạn đời trở thành nơi người đó dồn trọng lượng cảm xúc lớn nhất, khó tách. Khi đặt đúng môi trường, đây là quan hệ có chiều sâu hiếm, kiên trì qua nhiều giai đoạn khó. Khi chưa học, vùng này thành nơi ám — kiểm tra, sợ mất, ghen, hoặc duy trì quan hệ đã hết chỉ vì không buông được. Bài học là nhận ra trọng lượng đến từ chính mặt khuất của mình, không phải do bạn đời.$p$),

-- Huynh Đệ × 4 Hóa nhập
($p$Huynh Đệ$p$, $p$loc$p$,
 $p$Vùng đồng đẳng gốc được phủ dòng chảy — quan hệ với anh chị em ruột và bạn cốt cán của người mang cấu trúc này có nhịp dễ, anh em hỗ trợ nhau tự nhiên, bạn thân không cần giữ cũng bền. Khi đặt đúng môi trường, đây là người có chỗ dựa cảm xúc nguyên thủy vững, có vài người ngang hàng đi cùng cả đời mà không phải gồng giữ. Khi chưa học, dòng dễ này biến thành ỷ lại vào anh em hoặc bạn thân, không tự đứng được, hoặc nhận hỗ trợ nhiều mà không đối ứng. Bài học: dòng dễ vẫn cần đối ứng để bền.$p$),

($p$Huynh Đệ$p$, $p$quyen$p$,
 $p$Vùng đồng đẳng gốc được phủ sức nắm — người mang cấu trúc này thường ở vai dẫn trong nhóm anh chị em hoặc bạn cốt, có lực điều phối nhóm gốc, hoặc đối đầu với người ngang hàng vì cả hai cùng muốn dẫn. Khi đặt đúng môi trường, đây là người tổ chức được nhóm thân, là điểm tựa lực cho anh em, làm người đồng sáng lập mạnh trong dự án ngang vai. Khi chưa học, sức nắm này biến thành cạnh tranh ngầm với anh chị em từ nhỏ, va chạm với bạn thân về quyền nói, hoặc áp đặt cách sống lên người gần. Bài học: ngang hàng nghĩa là không ai cao thấp, kể cả mình.$p$),

($p$Huynh Đệ$p$, $p$khoa$p$,
 $p$Vùng đồng đẳng gốc được phủ ánh hiển lộ — anh chị em ruột hoặc bạn cốt của người mang cấu trúc này thường có nét được nhìn thấy, hoặc bản thân là người được anh em nhắc tới với niềm tự hào, nhóm bạn có thanh danh chung. Khi đặt đúng môi trường, đây là người có nhóm cốt cán đẹp, anh em hỗ trợ thanh danh nhau, bạn thân là tấm gương soi rõ. Khi chưa học, sự hiển lộ này biến thành so bì thành tựu với anh chị em, kén bạn thân theo mác, hoặc giữ nhóm bạn để khoe ra ngoài. Bài học: tình ngang hàng không cần khán giả.$p$),

($p$Huynh Đệ$p$, $p$ki$p$,
 $p$Vùng đồng đẳng gốc được phủ trọng lượng — quan hệ với anh chị em hoặc bạn cốt của người mang cấu trúc này có chất nặng, thường mang theo tổn thương đầu đời về cạnh tranh trong nhà, bị bỏ rơi cảm xúc, hoặc gắn bó sâu với một người ngang hàng đến mức khó tách. Khi đặt đúng môi trường, đây là người có vài tri kỷ thật bền, đi qua biến cố lớn cùng nhau, có chỗ dựa cảm xúc kín đáo nhưng vững. Khi chưa học, trọng lượng này thành cô đơn ngầm dù mạng lưới rộng, ghen tị âm ỉ với người gần, hoặc duy trì quan hệ ngang hàng đã hết vì sợ mất gốc. Bài học: chỗ dựa thật bắt đầu từ bên trong, không từ người ngang hàng.$p$)

on conflict (palace_name, mutagen_key) do update set
  meaning = excluded.meaning;
