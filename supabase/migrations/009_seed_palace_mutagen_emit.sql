-- Seed: tuvi_palace_mutagen_emit (12 cung × 4 Hóa = 48 rows)
-- Frame: cung X "bắn" Hóa Y ra — vùng đời sống X HƯỚNG NĂNG LƯỢNG kiểu Y RA NGOÀI
--   khi natal stem của cung X tạo ra Hóa Y, vùng đời sống X có xu hướng dồn năng lượng
--   dạng Y vào vai trò nào, biểu hiện ra sao (light/shadow), bài học cần nhận diện.
-- Anchors:
--   Lộc = dòng chảy, cho-nhận mượt (KHÔNG phú quý)
--   Quyền = chủ động + muốn kiểm soát (KHÔNG quyền lực hiển hách)
--   Khoa = danh + hiển lộ + được nhìn thấy (KHÔNG khoa cử đỗ đạt)
--   Kỵ = bám dính, nén, trọng lượng cảm xúc, chưa buông (KHÔNG tai họa)
-- Re-runnable: ON CONFLICT DO UPDATE.

insert into public.tuvi_palace_mutagen_emit (palace_name, mutagen_key, meaning) values

-- Mệnh × 4 Hóa
($p$Mệnh$p$, $p$loc$p$,
 $p$Bản thể phát ra dòng chảy — người mang cấu trúc này thường để cái tôi lan ra môi trường một cách mượt, năng lượng gốc của họ tự nhiên hấp dẫn người và việc về phía vùng được Lộc nhập. Khi đặt đúng môi trường, đây là người sống đầy đặn, không phải gồng để được biết đến; sự hiện diện của họ tự nó là kênh dẫn cho và nhận. Khi chưa học, dòng chảy này dễ thành cho mà không tích — phát ra liên tục mà không biết giữ lại đủ cho gốc của chính mình, dễ kiệt mà không hiểu vì sao. Bài học là nhận ra vùng đời sống nào đang nhận Lộc từ Mệnh và xem mình đang vô thức đầu tư bản thân vào đó với tỉ lệ ra sao.$p$),

($p$Mệnh$p$, $p$quyen$p$,
 $p$Bản thể phát ra dòng chủ động — người mang cấu trúc này thường để cái tôi tự nhiên đứng vai dẫn ở vùng được Quyền nhập, muốn nắm, muốn định hình, muốn để dấu ấn cá nhân in lên đó. Khi đặt đúng môi trường, đây là người có sức nội tại để chịu trách nhiệm, dám đứng mũi chịu sào ở vùng đó mà không cần ai đẩy. Khi chưa học, lực chủ động này dễ thành cứng — kiểm soát quá tay, không nhường, không tin người khác làm được, biến vùng đó thành sân riêng không ai dám chạm. Bài học là phân biệt đứng vai khác với chiếm vai, và nhận ra cái muốn nắm đôi khi che mất việc cần buông.$p$),

($p$Mệnh$p$, $p$khoa$p$,
 $p$Bản thể phát ra dòng hiển lộ — người mang cấu trúc này thường để cái tôi được nhìn thấy qua vùng được Khoa nhập, danh tiếng và hình ảnh cá nhân tự nhiên gắn vào vùng đó. Khi đặt đúng môi trường, đây là người có khả năng để bản thân hiện ra thanh thoát, được công nhận mà không phải phô trương, vùng đó thành nơi họ giữ thể diện một cách điềm tĩnh. Khi chưa học, dòng hiển lộ này dễ thành lo về hình ảnh — sống vì cái nhìn của người khác ở vùng đó, đánh đổi sự thật bên trong để giữ một bề ngoài đẹp. Bài học là phân biệt được nhìn thấy với cần được khen.$p$),

($p$Mệnh$p$, $p$ki$p$,
 $p$Bản thể phát ra dòng bám dính — người mang cấu trúc này thường để cái tôi nén lại quanh vùng được Kỵ nhập, biến vùng đó thành nơi trọng lượng cảm xúc của bản thân đổ về và đeo bám. Khi đặt đúng môi trường, đây là người có chiều sâu gắn bó, không hời hợt với những gì mình coi là cốt lõi của mình, kiên trì ở vùng đó dù khó. Khi chưa học, dòng nén này dễ thành ám ảnh — vùng nhận Kỵ trở thành nơi không buông được, kiểm tra mãi không yên, mọi giá trị bản thân dồn hết vào đó nên hỏng nó là hỏng mình. Bài học là nhận ra cái tôi đang dính vào đâu và học cách tách mình khỏi vùng đó dần dần.$p$),

-- Phụ Mẫu × 4 Hóa
($p$Phụ Mẫu$p$, $p$loc$p$,
 $p$Vùng quyền uy và dòng truyền dạy phát ra dòng chảy — người mang cấu trúc này thường có quan hệ mượt với cha mẹ, mentor, hoặc thẩm quyền chính thức, và năng lượng đó tự nhiên trôi sang vùng được Lộc nhập. Khi đặt đúng môi trường, đây là người dễ nhận được hỗ trợ từ người trên, dễ xin được giấy tờ, bằng cấp, sự bảo trợ, và trao chính những điều đó tiếp cho vùng đời sống được Lộc. Khi chưa học, dòng chảy này dễ thành ỷ lại — cứ trông vào hậu thuẫn từ trên mà không tự xây gốc, hoặc lặp lại cách cha mẹ cho mình mà không soi xem có hợp người nhận hay không. Bài học là nhận ra mình đang truyền đi cái mượt được nhận hay đang đẩy lại một dòng chưa được tiêu hóa.$p$),

($p$Phụ Mẫu$p$, $p$quyen$p$,
 $p$Vùng quyền uy và dòng truyền dạy phát ra dòng chủ động — người mang cấu trúc này thường để cách cha mẹ và thẩm quyền hằn lên mình thành một lực muốn dẫn dắt, áp đặt nguyên tắc xuống vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người mang theo cái khung kỷ luật học được từ trên để dựng trật tự cho vùng đó, có thể thay phụ huynh hoặc thầy ở vai trò ấy. Khi chưa học, lực này dễ thành lặp lại cách cục cha mẹ — nói giọng cha mẹ, ra lệnh kiểu cấp trên cũ, biến vùng đó thành nơi tái diễn xung đột quyền uy mình từng chịu. Bài học là phân biệt cái đang dẫn xuất phát từ mình hay đang là tiếng của bóng cha mẹ trong đầu.$p$),

($p$Phụ Mẫu$p$, $p$khoa$p$,
 $p$Vùng quyền uy và dòng truyền dạy phát ra dòng hiển lộ — người mang cấu trúc này thường được biết đến qua kênh chính thống, qua bằng cấp, mentor, danh hiệu, và những thứ đó tự nhiên rọi sáng vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có hình ảnh đứng đắn, được tin cậy nhờ giấy tờ rõ ràng và người đỡ đầu uy tín, và mang chính cái uy đó tô điểm cho vùng đời sống kia. Khi chưa học, dòng hiển lộ này dễ thành mượn danh — núp sau bằng cấp, sau tên người thầy, sau cái mác chính thống mà thiếu thực chất bên trong. Bài học là nhận ra danh đang được mượn từ đâu và mình có đủ chỗ đứng riêng chưa.$p$),

($p$Phụ Mẫu$p$, $p$ki$p$,
 $p$Vùng quyền uy và dòng truyền dạy phát ra dòng bám dính — người mang cấu trúc này thường mang theo trọng lượng cảm xúc về cha mẹ, mentor, hoặc thẩm quyền và đổ nó sang vùng được Kỵ nhập, biến vùng đó thành nơi tái diễn câu chuyện chưa giải xong với người trên. Khi đặt đúng môi trường, đây là người có ý thức về di sản tinh thần, gắn bó với truyền thống, kiên trì giữ những gì cha mẹ và thầy đã trao. Khi chưa học, dòng nén này dễ thành mâu thuẫn dai dẳng với quyền uy, lo lắng giấy tờ chậm trễ, hoặc tái diễn tổn thương sớm với cha mẹ qua cấp trên ở vùng đó. Bài học là nhận ra mình đang đeo bám hình bóng người trên hay đang tự đặt cha mẹ lên vai mình suốt đời.$p$),

-- Phúc Đức × 4 Hóa
($p$Phúc Đức$p$, $p$loc$p$,
 $p$Vùng phước nền và an lạc nội tâm phát ra dòng chảy — người mang cấu trúc này thường có một cái yên gốc bên trong và để cái yên đó lan sang vùng được Lộc nhập, làm cho vùng đó dễ thở, dễ vào nhịp tự nhiên. Khi đặt đúng môi trường, đây là người sống không gồng, biết hưởng cái đủ, và truyền cái đủ đó cho vùng đời sống kia mà không cần cố. Khi chưa học, dòng chảy này dễ thành lười — mượn cảm giác đủ để né nỗ lực, để mặc vùng đó tự trôi mà không dụng tâm chăm. Bài học là phân biệt thanh thản tự nhiên với buông xuôi, và nhận ra dòng phước cần được tưới chứ không chỉ được hưởng.$p$),

($p$Phúc Đức$p$, $p$quyen$p$,
 $p$Vùng phước nền và an lạc nội tâm phát ra dòng chủ động — người mang cấu trúc này thường để niềm tin sâu và lối nghĩ cốt lõi của mình định hình vùng được Quyền nhập, muốn vùng đó vận hành theo trật tự tinh thần riêng. Khi đặt đúng môi trường, đây là người có nguyên tắc nội tại làm trục, không bị lay chuyển dễ dàng, và mang cái trục đó vào để xây vùng đời sống kia một cách bền. Khi chưa học, lực này dễ thành cố chấp niềm tin — ép vùng đó theo lối nghĩ riêng của mình, không cho phép thực tế khác phản hồi lại, biến cái đáng lẽ là an thành cái cứng. Bài học là nhận ra niềm tin đang dẫn dắt mình có thật sự còn đúng hay đã thành khuôn cũ.$p$),

($p$Phúc Đức$p$, $p$khoa$p$,
 $p$Vùng phước nền và an lạc nội tâm phát ra dòng hiển lộ — người mang cấu trúc này thường để chiều sâu tinh thần và cảm giác đủ của mình hiện ra qua vùng được Khoa nhập, vùng đó trở thành kênh người khác nhìn thấy phẩm chất bên trong họ. Khi đặt đúng môi trường, đây là người có sự điềm tĩnh được ghi nhận, không cần nói nhiều mà người ta vẫn cảm được cái nền vững phía sau, và vùng kia mang dấu ấn ấy. Khi chưa học, dòng hiển lộ này dễ thành thiêng hóa hình ảnh — diễn vai người an nhiên, người đã vượt thoát, trong khi bên trong vẫn còn vật lộn. Bài học là nhận ra cái yên đang phô ra có khớp với cái yên thật bên trong hay không.$p$),

($p$Phúc Đức$p$, $p$ki$p$,
 $p$Vùng phước nền và an lạc nội tâm phát ra dòng bám dính — người mang cấu trúc này thường để khoảng trống nội tâm, niềm tin sâu chưa giải quyết xong, hoặc cảm giác chưa đủ dồn về vùng được Kỵ nhập, biến vùng đó thành nơi gánh trọng lượng tinh thần. Khi đặt đúng môi trường, đây là người có khả năng đi sâu vào những câu hỏi lớn, không né tránh phần khó của tâm linh và ý nghĩa, mang chính chiều sâu đó vào vùng kia. Khi chưa học, dòng nén này dễ thành lo âu hiện sinh — vùng đó trở thành nơi câu hỏi không lời giải lặp lại, mọi cảm giác thiếu của bản thân đổ về đó. Bài học là nhận ra lỗ trống đang đeo bám đến từ vùng phước chứ không phải từ vùng kia.$p$),

-- Điền Trạch × 4 Hóa
($p$Điền Trạch$p$, $p$loc$p$,
 $p$Vùng kiến tạo không gian và kho tích lũy phát ra dòng chảy — người mang cấu trúc này thường có lãnh địa vật chất hoặc kho dự trữ làm nền và để dòng đó trôi sang vùng được Lộc nhập, vùng đó được hậu phương vật chất bao bọc. Khi đặt đúng môi trường, đây là người có nhà cửa, không gian, hoặc tài sản tích lũy làm điểm tựa và dùng chính cái nền đó nuôi vùng đời sống kia một cách rộng rãi. Khi chưa học, dòng chảy này dễ thành rút kho — lấy của để dành để chăm vùng đó liên tục mà không bù lại, hoặc dùng tài sản như cách thay cho sự hiện diện thật. Bài học là nhận ra mình đang tưới từ kho hay đang phá kho.$p$),

($p$Điền Trạch$p$, $p$quyen$p$,
 $p$Vùng kiến tạo không gian và kho tích lũy phát ra dòng chủ động — người mang cấu trúc này thường muốn dùng nhà cửa, không gian, hoặc tài sản tích lũy như công cụ để định hình vùng được Quyền nhập, dùng vật chất làm đòn bẩy. Khi đặt đúng môi trường, đây là người biết tổ chức không gian thành lực, biến lãnh địa thành nền tảng vận hành cho vùng đó, có khả năng dựng cấu trúc bền. Khi chưa học, lực này dễ thành kiểm soát qua sở hữu — biến tài sản thành ràng buộc, dùng nhà cửa hoặc của cải làm điều kiện để giữ vùng đó theo ý mình. Bài học là phân biệt xây nền với dùng vật chất làm xích.$p$),

($p$Điền Trạch$p$, $p$khoa$p$,
 $p$Vùng kiến tạo không gian và kho tích lũy phát ra dòng hiển lộ — người mang cấu trúc này thường để nhà cửa, không gian sống, hoặc tài sản trở thành mặt người ta nhìn vào, và cái danh đó lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người tạo ra không gian có gu, có tần số riêng, và chính cái tần số ấy trở thành chữ ký tô điểm cho vùng kia. Khi chưa học, dòng hiển lộ này dễ thành phô bày — đầu tư vào hình ảnh nhà cửa, vẻ ngoài tài sản để được công nhận, biến không gian thành sân khấu hơn là chỗ ở. Bài học là nhận ra không gian đang phục vụ cuộc sống bên trong hay đang phục vụ cái nhìn từ ngoài vào.$p$),

($p$Điền Trạch$p$, $p$ki$p$,
 $p$Vùng kiến tạo không gian và kho tích lũy phát ra dòng bám dính — người mang cấu trúc này thường để nỗi sợ mất nhà, mất kho, mất nền vật chất dồn về vùng được Kỵ nhập, biến vùng đó thành nơi neo của mọi lo lắng về an toàn. Khi đặt đúng môi trường, đây là người gắn bó sâu với nơi chốn, kiên trì giữ gìn lãnh địa, không dễ dàng từ bỏ những gì đã dày công xây. Khi chưa học, dòng nén này dễ thành tích trữ vì sợ — không buông được tài sản cũ dù không còn dùng, lo về nhà cửa lặp lại không yên, biến vùng kia thành con tin của nỗi sợ thiếu. Bài học là phân biệt giữ vì cần với giữ vì sợ mất.$p$),

-- Quan Lộc × 4 Hóa
($p$Quan Lộc$p$, $p$loc$p$,
 $p$Vùng vai trò công cộng và sự nghiệp phát ra dòng chảy — người mang cấu trúc này thường có vai diễn xã hội mượt và để chính vai đó mở đường cho vùng được Lộc nhập, công việc trở thành kênh dẫn năng lượng sang vùng kia. Khi đặt đúng môi trường, đây là người làm nghề mà tự nhiên có cơ hội, có người tìm đến, và họ chuyển hóa cái thuận đó thành nguồn nuôi cho vùng đời sống được Lộc. Khi chưa học, dòng chảy này dễ thành đánh đồng giá trị bản thân với công việc — cứ phải làm liên tục mới thấy mình đáng, biến vùng kia thành cái phụ thuộc vào nhịp công việc. Bài học là nhận ra dòng chảy đến từ vai diễn có bền hơn dòng chảy đến từ chính bản thể không.$p$),

($p$Quan Lộc$p$, $p$quyen$p$,
 $p$Vùng vai trò công cộng và sự nghiệp phát ra dòng chủ động — người mang cấu trúc này thường để chức vụ, vị trí, hoặc tham vọng nghề nghiệp trở thành lực dẫn cho vùng được Quyền nhập, vùng đó vận hành theo logic công việc và mục tiêu. Khi đặt đúng môi trường, đây là người có vai để đứng, có quyền hạn để làm, và mang sự rõ ràng của vai trò ấy vào để dựng vùng kia một cách quyết đoán. Khi chưa học, lực này dễ thành công việc hóa mọi thứ — đối xử với vùng đó như một dự án phải quản lý, áp chỉ tiêu lên những vùng đáng lẽ phải mềm, đánh mất tính người của vùng kia. Bài học là nhận ra vai diễn nghề nghiệp đang phù hợp hay đang lấn sang nơi không nên có nó.$p$),

($p$Quan Lộc$p$, $p$khoa$p$,
 $p$Vùng vai trò công cộng và sự nghiệp phát ra dòng hiển lộ — người mang cấu trúc này thường để danh nghề, thanh danh trong công việc, hoặc thành tựu được công nhận trở thành ánh sáng đổ sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có thanh danh đứng đắn trong nghề và mang chính cái uy đó tô điểm cho vùng đời sống kia, vùng đó được bảo chứng bởi vai diễn xã hội. Khi chưa học, dòng hiển lộ này dễ thành sống bằng danh xưng — không có chức danh là không biết mình là ai, và đẩy nỗi lo đó sang vùng kia, ép vùng đó phải xác nhận lại giá trị nghề của mình. Bài học là phân biệt cái mình làm với cái mình là.$p$),

($p$Quan Lộc$p$, $p$ki$p$,
 $p$Vùng vai trò công cộng và sự nghiệp phát ra dòng bám dính — người mang cấu trúc này thường để áp lực nghề nghiệp, lo lắng về vai diễn, hoặc bài học chưa xong với công việc dồn về vùng được Kỵ nhập, biến vùng đó thành nơi nén toàn bộ căng thẳng nghề. Khi đặt đúng môi trường, đây là người gắn bó sâu với nghề, không bỏ giữa chừng, đeo đuổi sứ mệnh dù khó khăn. Khi chưa học, dòng nén này dễ thành ôm việc về làm việc lặp lại trong đầu, đem lo về văn phòng đổ vào vùng đó, biến vùng kia thành nơi mình xả mệt nghề chứ không phải nơi sống. Bài học là nhận ra mình có biết tách mình khỏi vai khi rời sân khấu hay không.$p$),

-- Nô Bộc × 4 Hóa
($p$Nô Bộc$p$, $p$loc$p$,
 $p$Vùng mạng lưới vận hành và quan hệ dụng-lợi phát ra dòng chảy — người mang cấu trúc này thường có quý nhân, đối tác, cộng đồng đến đúng lúc và để dòng đó trôi sang vùng được Lộc nhập, vùng đó nhận lực hỗ trợ từ ngoại vi. Khi đặt đúng môi trường, đây là người biết kết nối, dùng người được, và mạng lưới của họ tự nhiên mở cánh cửa cho vùng đời sống kia mà không phải xin xỏ. Khi chưa học, dòng chảy này dễ thành phụ thuộc vào người ngoài — vùng đó chỉ chạy được khi có người khác đẩy, không có gốc tự lực, hoặc dễ bị chiếm công vì không phân biệt được tình với dụng. Bài học là nhận ra mạng lưới đang bồi đắp hay đang hút mất phần gốc của mình.$p$),

($p$Nô Bộc$p$, $p$quyen$p$,
 $p$Vùng mạng lưới vận hành và quan hệ dụng-lợi phát ra dòng chủ động — người mang cấu trúc này thường để mong muốn dẫn dắt mạng lưới, điều phối đối tác, hoặc làm thủ lĩnh nhóm hướng vào vùng được Quyền nhập, vùng đó vận hành dưới ảnh hưởng của cộng đồng mình tổ chức. Khi đặt đúng môi trường, đây là người biết tập hợp người, biến mạng lưới thành lực, và đặt cái lực đó vào để xây vùng kia. Khi chưa học, lực này dễ thành dùng người làm công cụ — đối xử với mạng lưới theo lối giao dịch, ép quan hệ phục vụ mục đích, dễ tạo ra phản kháng ngầm và mất đi đồng minh thật. Bài học là phân biệt dẫn dắt với điều khiển, và nhận ra ai đang ở cạnh vì hợp tần số chứ không vì bị xếp vai.$p$),

($p$Nô Bộc$p$, $p$khoa$p$,
 $p$Vùng mạng lưới vận hành và quan hệ dụng-lợi phát ra dòng hiển lộ — người mang cấu trúc này thường được biết đến qua mạng lưới của mình, được giới thiệu bởi quý nhân, và cái danh đến từ ngoại giao đó lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có uy tín trong cộng đồng, được tiến cử vì bạn bè và đối tác đứng ra bảo chứng, mang chính cái danh ngoại giao ấy để tô điểm cho vùng kia. Khi chưa học, dòng hiển lộ này dễ thành dựa vào mối quan hệ thay vì nội lực — chuyên đứng cạnh người nổi tiếng để hưởng ánh sáng, hoặc lo giữ hình ảnh trong nhóm hơn là làm thật. Bài học là nhận ra danh đang đến từ thực chất riêng hay đang được mượn từ người khác.$p$),

($p$Nô Bộc$p$, $p$ki$p$,
 $p$Vùng mạng lưới vận hành và quan hệ dụng-lợi phát ra dòng bám dính — người mang cấu trúc này thường để vết cắt từ phản bội, hợp tác sai người, hoặc cảm giác bị chiếm công đổ về vùng được Kỵ nhập, biến vùng đó thành nơi nén nỗi nghi ngờ về người. Khi đặt đúng môi trường, đây là người trung thành sâu với những đối tác đã chọn, không dễ rời bỏ cộng đồng đã gắn bó dù xảy ra trục trặc. Khi chưa học, dòng nén này dễ thành mất ngủ vì chuyện người — câu chuyện cũ với đồng nghiệp, đối tác, bạn bè lặp lại trong đầu, đem theo nỗi sợ phản bội vào vùng kia. Bài học là nhận ra trọng lượng đang đeo đến từ vùng dụng, không cần bắt vùng kia gánh hộ.$p$),

-- Thiên Di × 4 Hóa
($p$Thiên Di$p$, $p$loc$p$,
 $p$Vùng dịch chuyển và môi trường ngoài phát ra dòng chảy — người mang cấu trúc này thường có cơ duyên ngoài vùng quen, gặp người và việc thuận khi rời chỗ cũ, và để dòng đó trôi về vùng được Lộc nhập. Khi đặt đúng môi trường, đây là người càng đi xa càng mở, càng tiếp xúc môi trường mới càng thấy thuận, và mang cái thuận từ ngoại giới đó vào để nuôi vùng đời sống kia. Khi chưa học, dòng chảy này dễ thành chạy trốn — cứ thấy bất ổn là đi, dùng sự dịch chuyển để né cái cần đối diện ở nhà, biến vùng kia thành điểm dừng tạm chứ không phải điểm sống. Bài học là nhận ra mình đang đi để mở rộng hay đang đi để khỏi phải ở lại với chính mình.$p$),

($p$Thiên Di$p$, $p$quyen$p$,
 $p$Vùng dịch chuyển và môi trường ngoài phát ra dòng chủ động — người mang cấu trúc này thường muốn ra ngoài vùng quen để chinh phục, để khẳng định vai mình giữa người lạ, và đặt lực đó vào vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người dám bước khỏi chỗ an toàn, biết dựng vai trò ở môi trường mới và mang cái lực chinh phục ấy về để xây vùng kia một cách quyết đoán. Khi chưa học, lực này dễ thành liên tục đổi sân — cứ thấy quen là chán, lặp lại chu kỳ đi-lại-bỏ, biến vùng đó thành nơi không bao giờ kịp chín vì luôn có ý ra đi. Bài học là phân biệt mở rộng với không ở lại được lâu ở đâu cả.$p$),

($p$Thiên Di$p$, $p$khoa$p$,
 $p$Vùng dịch chuyển và môi trường ngoài phát ra dòng hiển lộ — người mang cấu trúc này thường được biết đến nhờ những gì xảy ra ngoài vùng quen, danh tiếng đến từ chuyến đi, dự án xa, hoặc cách họ xuất hiện ở môi trường mới, và lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có duyên với người lạ, được nhớ đến vì cách xuất hiện thoải mái ngoài chỗ quen, mang cái danh được nhìn thấy ấy về để tô điểm vùng kia. Khi chưa học, dòng hiển lộ này dễ thành sống vì người ngoài — chăm chút hình ảnh với người lạ hơn người gần, để được khen ở chuyến đi mà bỏ qua chính nhà mình. Bài học là nhận ra mình đang được nhìn thấy ở đâu nhiều hơn và lý do là gì.$p$),

($p$Thiên Di$p$, $p$ki$p$,
 $p$Vùng dịch chuyển và môi trường ngoài phát ra dòng bám dính — người mang cấu trúc này thường để nỗi bất an khi rời chỗ quen, các va chạm với người lạ, hoặc câu chuyện chưa giải xong ở môi trường ngoài đổ về vùng được Kỵ nhập. Khi đặt đúng môi trường, đây là người có kỷ niệm sâu với những nơi đã đi qua, gắn bó với một bối cảnh xa lạ đến mức nó định hình mình lâu dài. Khi chưa học, dòng nén này dễ thành lo trước mỗi chuyến đi, sợ người ngoài đánh giá, đem cái không yên của thế giới ngoài vào vùng kia, biến vùng đó thành nơi xả căng thẳng dịch chuyển. Bài học là nhận ra mình đang đeo bám một bối cảnh ngoài hay một phiên bản cũ của mình ở nơi đã rời.$p$),

-- Tật Ách × 4 Hóa
($p$Tật Ách$p$, $p$loc$p$,
 $p$Vùng vô thức, cơ thể, và cách cục tổn thương phát ra dòng chảy — người mang cấu trúc này thường có cơ thể và tâm lý dưới đáy đang tự cân bằng và để dòng đó lan sang vùng được Lộc nhập một cách âm thầm. Khi đặt đúng môi trường, đây là người có sức khỏe nội tại tốt, vô thức làm việc cho mình chứ không chống mình, và chính cái yên đó nuôi vùng đời sống kia mà không cần ý thức tham gia. Khi chưa học, dòng chảy này dễ thành phóng đại cảm giác thoải mái — chiều theo cơ thể quá mức ở vùng đó, dùng dễ chịu thân thể làm tiêu chí, dễ rơi vào quán tính. Bài học là nhận ra cơ thể đang là cố vấn hay đang là cái cớ.$p$),

($p$Tật Ách$p$, $p$quyen$p$,
 $p$Vùng vô thức, cơ thể, và cách cục tổn thương phát ra dòng chủ động — người mang cấu trúc này thường để cơ chế phòng vệ, lối phản ứng tự động, hoặc lực sinh tồn từ tổn thương cũ định hình vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người có sức bền lạ thường, đẩy cái lực sống sót đó thành động cơ để dựng vùng kia một cách kiên cường. Khi chưa học, lực này dễ thành kiểm soát từ chỗ sợ — vùng đó được điều khiển bởi cơ chế phòng vệ chứ không bởi lựa chọn tỉnh, biến cái muốn nắm thành phản xạ tự vệ thành thói quen. Bài học là nhận ra mình đang chủ động hay đang phản ứng theo vết thương cũ.$p$),

($p$Tật Ách$p$, $p$khoa$p$,
 $p$Vùng vô thức, cơ thể, và cách cục tổn thương phát ra dòng hiển lộ — người mang cấu trúc này thường để chiều sâu tâm lý, sự nhạy cảm với phần khuất, hoặc câu chuyện chữa lành của mình hiện ra qua vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người mang cái biết về tổn thương ra ánh sáng theo cách điềm tĩnh, vùng kia trở thành nơi chiều sâu nội tâm được nhìn thấy và công nhận. Khi chưa học, dòng hiển lộ này dễ thành phô bày tổn thương — kể chuyện vết thương để thu hút chú ý, biến cái riêng tư thành nhãn hiệu, dùng câu chuyện chữa lành như cách giữ vai. Bài học là phân biệt chia sẻ chân thật với trưng bày để được nhìn.$p$),

($p$Tật Ách$p$, $p$ki$p$,
 $p$Cấu trúc tổn thương và vô thức phát ra dòng bám dính — phần khuất của người đó âm thầm dồn trọng lượng cảm xúc về vùng được Kỵ nhập, biến vùng đó thành nơi đeo bám không tự buông. Khi đặt đúng môi trường, đây là người có chiều sâu không hời hợt, gắn bó với những gì thật sự quan trọng dù khó khăn, và cái sâu đó cho vùng kia một độ thật ít ai chạm tới. Khi chưa học, vùng nhận Kỵ trở thành điểm ám — lo âu lặp lại, sợ mất, kiểm tra mãi không yên, cơ thể phản ứng bằng đau hoặc mất ngủ vì câu chuyện ở vùng đó. Bài học là nhận ra dòng nén này đến từ vô thức của mình chứ không phải từ ngoại cảnh, và vùng kia chỉ là nơi nó được chiếu lên.$p$),

-- Tài Bạch × 4 Hóa
($p$Tài Bạch$p$, $p$loc$p$,
 $p$Vùng dòng tài và quan hệ với vật chất phát ra dòng chảy — người mang cấu trúc này thường có thu chi mượt và để dòng tiền, dòng giá trị tự nhiên trôi sang vùng được Lộc nhập, vùng đó được bồi đắp bằng nguồn lực vật chất. Khi đặt đúng môi trường, đây là người không gồng kiếm tiền, có nghề tạo dòng đều, và sẵn lòng cho vùng đời sống kia một phần nguồn lực mà không tính toán. Khi chưa học, dòng chảy này dễ thành tiêu để cho hết — đổ tiền vào vùng đó như cách thay cho hiện diện thật, hoặc dùng sự rộng rãi vật chất để mua cảm giác đủ. Bài học là nhận ra tiền đang là công cụ nuôi dưỡng hay đang là vật thay thế cho cái không cho được bằng lòng.$p$),

($p$Tài Bạch$p$, $p$quyen$p$,
 $p$Vùng dòng tài và quan hệ với vật chất phát ra dòng chủ động — người mang cấu trúc này thường muốn dùng tiền và tài sản di động làm đòn bẩy để định hình vùng được Quyền nhập, vùng đó được vận hành bằng nguồn lực có thể đo đếm. Khi đặt đúng môi trường, đây là người có khả năng quản trị tài chính, biết dùng vốn đúng chỗ và đặt nó vào để xây vùng kia một cách có chiến lược. Khi chưa học, lực này dễ thành đo mọi thứ bằng tiền — đối xử với vùng đó qua lăng kính lợi nhuận, biến quan hệ và giá trị mềm thành con số phải tối ưu. Bài học là phân biệt dùng tiền làm công cụ với để tiền trở thành thước đo duy nhất.$p$),

($p$Tài Bạch$p$, $p$khoa$p$,
 $p$Vùng dòng tài và quan hệ với vật chất phát ra dòng hiển lộ — người mang cấu trúc này thường để cách họ kiếm và tiêu tiền hiện ra như một chữ ký cá nhân, và cái chữ ký ấy lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có gu tiêu xài đứng đắn, được biết đến qua sự minh bạch về giá trị, mang cái danh tài chính lành đó vào tô điểm vùng kia. Khi chưa học, dòng hiển lộ này dễ thành phô tiền — khoe mức sống, dùng vật chất làm tín hiệu địa vị, biến vùng đó thành sân khấu trưng bày khả năng chi trả. Bài học là nhận ra mình đang muốn được nhìn thấy vì cái gì khi qua tiền.$p$),

($p$Tài Bạch$p$, $p$ki$p$,
 $p$Vùng dòng tài và quan hệ với vật chất phát ra dòng bám dính — người mang cấu trúc này thường để nỗi sợ thiếu, lo về tiền, hoặc câu chuyện chưa giải về giá trị bản thân đổ về vùng được Kỵ nhập, biến vùng đó thành nơi nén toàn bộ căng thẳng tài chính. Khi đặt đúng môi trường, đây là người cẩn trọng với tiền, không phung phí, kiên trì giữ kỷ luật chi tiêu khi cần. Khi chưa học, dòng nén này dễ thành đếm hoài không yên — kiểm tra số dư lặp lại, sợ mất tiền sang đến mức ám ảnh, hoặc gắn quá chặt giá trị bản thân vào con số ở tài khoản và đổ căng thẳng đó vào vùng kia. Bài học là nhận ra trọng lượng đang đeo đến từ niềm tin sâu về thiếu thốn chứ không từ thực tế tiền.$p$),

-- Tử Tức × 4 Hóa
($p$Tử Tức$p$, $p$loc$p$,
 $p$Vùng kế thừa và nuôi dưỡng phát ra dòng chảy — người mang cấu trúc này thường có quan hệ mượt với con cái, học trò, hoặc dự án sinh ra từ mình, và để dòng nuôi dưỡng đó trôi sang vùng được Lộc nhập. Khi đặt đúng môi trường, đây là người biết cho mà không kiệt, để cái mềm chăm sóc lan ra một cách tự nhiên, mang sự sống đến vùng đời sống kia. Khi chưa học, dòng chảy này dễ thành cho không biên giới — chăm vùng đó như chăm con không ngừng, không phân biệt được nuôi dưỡng với chiều theo, dễ tạo phụ thuộc hai chiều. Bài học là nhận ra mình đang nuôi dưỡng để tự lập hay để được cần.$p$),

($p$Tử Tức$p$, $p$quyen$p$,
 $p$Vùng kế thừa và nuôi dưỡng phát ra dòng chủ động — người mang cấu trúc này thường để mong muốn dẫn dắt thế hệ sau, định hình con cái, học trò, hoặc đứa con tinh thần thành lực đặt vào vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người có khả năng truyền dạy có cấu trúc, dựng khung cho người mình nuôi đi đúng đường, và mang chính cái khung đó áp dụng cho vùng kia. Khi chưa học, lực này dễ thành lặp lại cách cục cha mẹ — kiểm soát con cái, ép học trò, biến vùng đó thành sân để áp khuôn của mình lên người yếu thế hơn. Bài học là phân biệt dẫn dắt với áp đặt, và nhận ra mình có cho người mình nuôi quyền tự đi không.$p$),

($p$Tử Tức$p$, $p$khoa$p$,
 $p$Vùng kế thừa và nuôi dưỡng phát ra dòng hiển lộ — người mang cấu trúc này thường để con cái, học trò, dự án sinh ra từ mình trở thành mặt người ta nhìn vào, và cái danh đó lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có dấu ấn rõ qua những gì mình tạo ra, được công nhận qua tác phẩm và người mình truyền dạy, mang cái uy đó vào tô điểm vùng kia. Khi chưa học, dòng hiển lộ này dễ thành sống qua thành tích con cái — đặt giá trị bản thân vào việc con và học trò có giỏi hay không, dùng đứa con tinh thần để giữ thể diện. Bài học là nhận ra danh đang đến từ chính mình hay đang nhờ người mình nuôi gánh hộ.$p$),

($p$Tử Tức$p$, $p$ki$p$,
 $p$Vùng kế thừa và nuôi dưỡng phát ra dòng bám dính — người mang cấu trúc này thường để lo lắng về con cái, học trò, dự án, hoặc câu chuyện chưa giải về việc nuôi dưỡng đổ về vùng được Kỵ nhập. Khi đặt đúng môi trường, đây là người gắn bó sâu với những gì sinh ra từ mình, không bỏ rơi, dõi theo dài hạn dù khó khăn. Khi chưa học, dòng nén này dễ thành ám về con — lặp lại nỗi lo cho con cái và học trò trong đầu, biến đứa con sinh học hoặc tinh thần thành điểm neo của mọi bất an, đổ trọng lượng đó sang vùng kia. Bài học là nhận ra dòng nén này đến từ chính mình chứ không phải từ người mình nuôi, và buông là một dạng nuôi dưỡng khác.$p$),

-- Phu Thê × 4 Hóa
($p$Phu Thê$p$, $p$loc$p$,
 $p$Vùng thân mật và quan hệ cộng hưởng phát ra dòng chảy — người mang cấu trúc này thường có quan hệ vợ chồng, người yêu, hoặc đối tác cam kết sâu mượt và để dòng cộng hưởng đó trôi sang vùng được Lộc nhập. Khi đặt đúng môi trường, đây là người có partner làm điểm tựa và để chính sự đầy đặn của quan hệ thân mật nuôi vùng đời sống kia, hai người cùng nhau mở ra vùng đó. Khi chưa học, dòng chảy này dễ thành dùng tình thân mật làm bình chứa cảm xúc — đẩy partner vào vai chăm sóc liên tục, để vùng đó bị phụ thuộc vào nhịp tình cảm. Bài học là nhận ra dòng chảy đang đến từ cộng hưởng thật hay đến từ việc dựa lưng quá nhiều.$p$),

($p$Phu Thê$p$, $p$quyen$p$,
 $p$Vùng thân mật và quan hệ cộng hưởng phát ra dòng chủ động — người mang cấu trúc này thường để mong muốn định hình quan hệ thân mật, dẫn dắt partner, hoặc giữ vai chính trong tình cảm thành lực đặt vào vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người có khả năng làm trục trong quan hệ, biết dựng khung cho hai người cùng đi, và mang cái lực đôi đó vào để xây vùng kia. Khi chưa học, lực này dễ thành kiểm soát partner — biến quan hệ thành nơi áp đặt, hoặc kéo cuộc đối thoại thân mật vào vùng kia bằng cách đòi hỏi và phán xét. Bài học là phân biệt cộng hưởng với điều khiển trong tình thân mật.$p$),

($p$Phu Thê$p$, $p$khoa$p$,
 $p$Vùng thân mật và quan hệ cộng hưởng phát ra dòng hiển lộ — người mang cấu trúc này thường để hôn nhân, mối tình, hoặc đối tác trở thành mặt người ta nhìn vào, và cái danh đến từ quan hệ đôi đó lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có quan hệ bền được công nhận, được biết đến qua một mối gắn bó đứng đắn, mang chính cái uy của hai người vào tô điểm vùng kia. Khi chưa học, dòng hiển lộ này dễ thành diễn vai vợ chồng đẹp — đầu tư vào hình ảnh cặp đôi để được nhìn, biến quan hệ thân mật thành sân khấu thay vì nơi sống thật. Bài học là nhận ra cái phô ra có khớp với cái thật bên trong cặp đôi không.$p$),

($p$Phu Thê$p$, $p$ki$p$,
 $p$Vùng thân mật và quan hệ cộng hưởng phát ra dòng bám dính — người mang cấu trúc này thường để câu chuyện chưa giải xong với partner, nỗi sợ mất, hoặc trọng lượng cảm xúc của tình thân mật đổ về vùng được Kỵ nhập. Khi đặt đúng môi trường, đây là người có tình sâu, không hời hợt, gắn bó dài hạn dù khó khăn, và chiều sâu đó cho vùng kia một độ thật. Khi chưa học, dòng nén này dễ thành ghen, kiểm tra, sợ rời đi — câu chuyện với partner lặp lại trong đầu, đem trọng lượng tình cảm chưa tiêu hóa vào vùng kia, biến vùng đó thành nơi xả căng thẳng đôi. Bài học là nhận ra mình đang đeo bám partner thật hay đang đeo bám hình ảnh của họ trong đầu mình.$p$),

-- Huynh Đệ × 4 Hóa
($p$Huynh Đệ$p$, $p$loc$p$,
 $p$Vùng đồng đẳng gốc và chỗ dựa cảm xúc nguyên thủy phát ra dòng chảy — người mang cấu trúc này thường có anh chị em, bạn cốt cán đứng cạnh và để dòng tình nghĩa đó trôi sang vùng được Lộc nhập một cách tự nhiên. Khi đặt đúng môi trường, đây là người có hậu phương cảm xúc vững, không cô độc, và mang cái nền tình nghĩa ấy nuôi vùng đời sống kia, vùng đó được bồi đắp bởi sự đỡ đầu thầm lặng từ những người ngang hàng. Khi chưa học, dòng chảy này dễ thành ỷ vào chỗ dựa thân — cứ trông vào anh em, bạn thân để vùng đó vận hành, không tự xây nội lực, hoặc chia phần cho người gần mà bỏ qua công bằng. Bài học là nhận ra mình đang tận hưởng tình nghĩa hay đang dùng nó làm cái né tự lập.$p$),

($p$Huynh Đệ$p$, $p$quyen$p$,
 $p$Vùng đồng đẳng gốc và chỗ dựa cảm xúc nguyên thủy phát ra dòng chủ động — người mang cấu trúc này thường muốn đứng vai dẫn trong nhóm anh em, bạn cốt cán, hoặc cộng sự ngang hàng, và đặt cái lực đôi đẳng đó vào vùng được Quyền nhập. Khi đặt đúng môi trường, đây là người có thể làm trụ cho người ngang hàng, dựng nguyên tắc cùng nhau và mang cái khung tập thể đó vào để xây vùng kia. Khi chưa học, lực này dễ thành cạnh tranh ngầm — biến quan hệ ngang hàng thành đua, ép anh em hoặc bạn thân theo ý mình, đem cái cứng đó vào vùng kia. Bài học là phân biệt dẫn cùng người ngang hàng với muốn vượt lên trên họ.$p$),

($p$Huynh Đệ$p$, $p$khoa$p$,
 $p$Vùng đồng đẳng gốc và chỗ dựa cảm xúc nguyên thủy phát ra dòng hiển lộ — người mang cấu trúc này thường để anh chị em, bạn cốt cán, hoặc cộng sự ngang hàng trở thành mặt người ta nhìn vào và cái danh đến từ vòng trong đó lan sang vùng được Khoa nhập. Khi đặt đúng môi trường, đây là người có vòng bạn cốt cán đứng đắn, được biết đến qua những người gần gũi nhất với mình, mang cái uy của tình nghĩa lâu năm đó vào tô điểm vùng kia. Khi chưa học, dòng hiển lộ này dễ thành dựa vào danh anh em — núp sau thành tựu của người thân, để được công nhận vì có quen biết bạn thân nổi tiếng. Bài học là nhận ra mình đang được nhìn thấy vì chính mình hay đang đứng dưới ánh sáng của người ngang hàng.$p$),

($p$Huynh Đệ$p$, $p$ki$p$,
 $p$Vùng đồng đẳng gốc và chỗ dựa cảm xúc nguyên thủy phát ra dòng bám dính — người mang cấu trúc này thường để câu chuyện chưa giải với anh chị em, bạn cốt cán, hoặc cảm giác thiếu chỗ dựa kín đổ về vùng được Kỵ nhập. Khi đặt đúng môi trường, đây là người trung thành với người ngang hàng đã chọn, không bỏ rơi anh em dù xa cách, gắn bó lâu dài. Khi chưa học, dòng nén này dễ thành cô đơn ngay giữa nhiều người — câu chuyện so bì thuở nhỏ lặp lại trong đầu, mang cảm giác bị bỏ rơi cảm xúc nguyên thủy vào vùng kia, biến vùng đó thành nơi đòi cái mà người ngang hàng đáng lẽ phải cho. Bài học là nhận ra trọng lượng đang đeo đến từ vùng tình nghĩa, không phải từ vùng kia, và vùng kia không thể trả cái nợ cảm xúc cũ thay được.$p$)

on conflict (palace_name, mutagen_key) do update set
  meaning = excluded.meaning;
