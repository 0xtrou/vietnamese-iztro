-- Seed: tuvi_mutagens (4 phi hóa) + tuvi_brightness (7 độ sáng)
-- Frame: phản chiếu, không phải bói. Hóa = chất lượng dòng năng lượng giữa các vùng đời sống,
--   không phải nhãn cát/hung. Độ sáng = cường độ năng lượng theo môi trường, không đảo dấu giá trị.
-- Re-runnable: dùng INSERT ... ON CONFLICT DO UPDATE.
-- Dùng dollar-quoted strings ($p$...$p$) để tránh escape dấu nháy đơn.

-- =====================================================================
-- Part A — tuvi_mutagens (4 phi hóa: Lộc / Quyền / Khoa / Kỵ)
-- =====================================================================

insert into public.tuvi_mutagens (key, vi_label, description, outgoing_meaning, self_meaning, landing_meaning, light_side, shadow_side) values

-- 1. Hóa Lộc — dòng chảy
($p$loc$p$,
 $p$Lộc$p$,
 $p$Hóa Lộc đánh dấu nơi trường có dòng chảy mượt — vùng đời sống ấy cho và nhận diễn ra ít kháng cự, năng lượng vận động được. Đây không phải dấu của giàu sang hay phú quý, mà là chỉ báo về sự lưu thông: cái gì đến cũng tự nhiên, cái gì đi cũng không cố giữ. Người mang Hóa Lộc tại một cung thường thấy vùng đời sống đó bớt nặng, dễ mở lòng, dễ kết nối. Mặt còn lại, dòng chảy mượt cũng dễ thành chảy lan man nếu không có vùng nào giữ lại.$p$,
 $p$Khi cung A bắn Hóa Lộc tới cung B, vùng đời sống A hướng dòng chảy thuận về phía vùng đời sống B — A cho, đầu tư, gửi gắm vào B một cách mượt mà, ít tính toán. Đây là chiều năng lượng tự nhiên đi ra, không phải A "làm lợi" cho B mà là A coi B là nơi đáng để nuôi.$p$,
 $p$Khi cung tự hóa Lộc, vùng đời sống ấy tự sinh tự tiêu — dòng chảy phát ra rồi quay lại chính nó, dễ thành vòng nội tại. Vùng đó nuôi dưỡng được bên trong nhưng không lan ra ngoài, dễ thành tự thỏa mãn nhỏ, không kết nối với phần đời sống khác.$p$,
 $p$Khi Hóa Lộc đáp xuống cung B từ cung A, vùng đời sống B được bồi đắp bằng dòng chảy thuận từ A. B nhận được sự nuôi dưỡng mà không phải gồng — vùng đó trở thành nơi mọi thứ đến dễ hơn so với các vùng khác.$p$,
 $p$Khi đặt đúng môi trường, Hóa Lộc cho cảm giác đầy đặn tự nhiên, người mang nó cho và nhận đều không gồng.$p$,
 $p$Khi chưa học, dòng chảy thành lan man không tích, hoặc cho ra mà quên giữ lại đủ phần cho chính mình.$p$),

-- 2. Hóa Quyền — chủ động và sức nắm
($p$quyen$p$,
 $p$Quyền$p$,
 $p$Hóa Quyền đánh dấu nơi có chủ động và sức nắm — vùng đời sống ấy là nơi người mang muốn điều phối, muốn dẫn, muốn có tiếng nói. Đây không phải dấu của quyền lực hiển hách hay địa vị cao, mà là chỉ báo về xung lực kiểm soát: ở vùng này, người ta khó để mặc, khó buông tay. Năng lượng đi ra mạnh, có lực, có hướng. Mặt còn lại, sức nắm khi không học cách nới ra dễ thành cứng, áp đặt, không cho không gian cho người khác.$p$,
 $p$Khi cung A bắn Hóa Quyền tới cung B, vùng đời sống A hướng năng lượng chủ động và áp lực kiểm soát về phía vùng đời sống B — A muốn nắm, muốn định hình, muốn có tiếng nói trong B. Có lực, nhưng cũng có thể thành căng nếu B không cần được điều phối đến mức ấy.$p$,
 $p$Khi cung tự hóa Quyền, vùng đời sống ấy tự thúc ép chính nó — sức nắm phát ra rồi quay lại nén vào trong. Người mang dễ tự gây áp lực lên chính vùng đó, tự đòi hỏi cao, tự cứng với mình mà không có ai bên ngoài đang đòi hỏi.$p$,
 $p$Khi Hóa Quyền đáp xuống cung B từ cung A, vùng đời sống B nhận lực điều phối và áp lực định hình từ A. B trở thành nơi có sức nắm rõ, có lực kéo, có thể là động lực phát triển, cũng có thể là vùng bị căng nếu A nắm quá tay.$p$,
 $p$Khi đặt đúng môi trường, Hóa Quyền cho lực điều phối có sức, người mang dẫn dắt vùng đó được, có khả năng định hình kết quả.$p$,
 $p$Khi chưa học, sức nắm thành cứng, áp đặt, không buông tay được, biến vùng đời sống ấy thành nơi gồng liên tục.$p$),

-- 3. Hóa Khoa — danh và sự hiển lộ
($p$khoa$p$,
 $p$Khoa$p$,
 $p$Hóa Khoa đánh dấu nơi có danh, có sự hiển lộ, có người nhìn thấy — vùng đời sống ấy là nơi người mang được công nhận, được biết đến, có tên có tuổi. Đây không phải dấu của khoa cử đỗ đạt hay học vị, mà là chỉ báo về tính hiển diện: vùng đó không ẩn được, người khác sẽ nhận ra và phản hồi. Năng lượng ở đây có chất lượng tinh tế, lịch thiệp, có thẩm mỹ. Mặt còn lại, được nhìn thấy lâu ngày dễ thành sống vì ánh nhìn của người khác.$p$,
 $p$Khi cung A bắn Hóa Khoa tới cung B, vùng đời sống A hướng năng lượng danh và sự hiển lộ về phía vùng đời sống B — A làm B trở nên dễ nhìn thấy, đẹp ra, có tiếng. A cho B sự bảo chứng và lớp vỏ tinh tế, đôi khi cũng đặt B vào vị trí phải giữ thể diện.$p$,
 $p$Khi cung tự hóa Khoa, vùng đời sống ấy tự tỏa danh — sự hiển lộ phát ra rồi quay lại chính nó. Người mang dễ tự chiêm ngưỡng vùng đó, tự đẹp với chính mình, cũng dễ kẹt trong việc tự bảo vệ hình ảnh nội tại.$p$,
 $p$Khi Hóa Khoa đáp xuống cung B từ cung A, vùng đời sống B được bồi đắp bằng danh và sự hiển diện từ A. B trở thành vùng được nhìn thấy rõ, được công nhận, có lớp ngôn ngữ tinh tế hơn so với các vùng còn lại.$p$,
 $p$Khi đặt đúng môi trường, Hóa Khoa cho sự công nhận xứng đáng, vùng đời sống ấy có tên có tuổi, có sức ảnh hưởng nhẹ mà bền.$p$,
 $p$Khi chưa học, người mang phụ thuộc vào mắt nhìn của người khác, sống vì thể diện, sợ mất hình ảnh ở vùng đó.$p$),

-- 4. Hóa Kỵ — bám dính và trọng lượng cảm xúc
($p$ki$p$,
 $p$Kỵ$p$,
 $p$Hóa Kỵ đánh dấu nơi có bám dính, có nén, có trọng lượng cảm xúc — vùng đời sống ấy là nơi người mang chưa buông được, có dây neo sâu. Đây không phải dấu của tai họa, xui rủi hay điều cần tránh, mà là chỉ báo về độ sâu cảm xúc: ở vùng này, mọi thứ đọng lại, không trôi đi dễ. Năng lượng có sức kéo về tâm, làm người mang quay đi quay lại với cùng chủ đề. Đây là vùng học buông trong cấu trúc — bài học có sẵn từ ngày sinh.$p$,
 $p$Khi cung A bắn Hóa Kỵ tới cung B, vùng đời sống A hướng trọng lượng cảm xúc và sự bám dính về phía vùng đời sống B — A nén vào B, đặt sức nặng lên B, không buông B được. Đây là chiều năng lượng có cường độ mạnh, đôi khi thành ám ảnh, đôi khi thành sự gắn bó kiên trì không bỏ rơi.$p$,
 $p$Khi cung tự hóa Kỵ, vùng đời sống ấy tự nén chính nó — bám dính phát ra rồi quay lại đè vào trong. Người mang dễ kẹt trong vòng lặp nội tại với chủ đề đó, tự dằn vặt, tự không buông cho mình.$p$,
 $p$Khi Hóa Kỵ đáp xuống cung B từ cung A, vùng đời sống B nhận sức nặng cảm xúc và sự bám dính từ A. B trở thành vùng nhiều trọng lượng, khó nhẹ, là nơi người mang dễ kẹt nhất nhưng cũng là nơi học buông sâu nhất.$p$,
 $p$Khi đặt đúng môi trường, Hóa Kỵ cho chiều sâu không bỏ rơi, sự gắn bó kiên trì, năng lực ở lại lâu với cái khó.$p$,
 $p$Khi chưa học, sự bám dính thành kẹt, ám ảnh, sợ mất, vòng lặp đau không thoát.$p$)

on conflict (key) do update set
  vi_label         = excluded.vi_label,
  description      = excluded.description,
  outgoing_meaning = excluded.outgoing_meaning,
  self_meaning     = excluded.self_meaning,
  landing_meaning  = excluded.landing_meaning,
  light_side       = excluded.light_side,
  shadow_side      = excluded.shadow_side;


-- =====================================================================
-- Part B — tuvi_brightness (7 độ sáng: Miếu / Vượng / Đắc / Lợi / Bình / Hãm / Hạn)
-- Brightness = cường độ năng lượng theo môi trường. Không đảo dấu giá trị.
-- Sao "Hãm" không phải "xấu" — chỉ là sao đặt lệch môi trường tự nhiên.
-- =====================================================================

insert into public.tuvi_brightness (key, vi_label, energy_level, description, meaning) values

-- 1. Miếu — đỉnh, sao đặt đúng môi trường tự nhiên
($p$mieu$p$,
 $p$Miếu$p$,
 7,
 $p$Độ sáng cao nhất, sao đặt đúng đỉnh môi trường tự nhiên của nó. Năng lượng phát huy đầy đủ, không bị bóp lại cũng không bị méo.$p$,
 $p$Khi sao đặt ở Miếu, năng lượng nó mang biểu hiện ở dạng tròn đầy nhất — toàn bộ chất liệu của sao có chỗ để mở ra. Người mang sao này tại Miếu thường thấy chủ đề của sao chạy thuận, không phải gồng để có. Mặt còn lại, năng lượng quá đầy cũng có thể thành quá tay, tự tin thành tự phụ, đầy đặn thành thừa thãi nếu không có cấu trúc khác cân lại.$p$),

-- 2. Vượng — mạnh, gần đỉnh
($p$vuong$p$,
 $p$Vượng$p$,
 6,
 $p$Độ sáng mạnh, gần đỉnh nhưng chưa phải Miếu. Năng lượng phát huy gần đầy đủ, có lực rõ.$p$,
 $p$Khi sao đặt ở Vượng, chất liệu của sao chạy có sức, có hướng. Người mang sao này tại Vượng thấy chủ đề của sao là vùng có lực, có thể dựa vào, có thể phát triển. Mặt còn lại, năng lượng mạnh dễ thành áp đảo các phần khác trong cấu trúc, lấn các vùng yếu hơn nếu không học cách điều phối.$p$),

-- 3. Đắc — đắc địa, hợp môi trường
($p$dac$p$,
 $p$Đắc$p$,
 5,
 $p$Độ sáng hợp môi trường, sao đặt ở vị trí phát huy được nhưng không phải đỉnh. Năng lượng vận hành ổn, có chỗ thở.$p$,
 $p$Khi sao đặt ở Đắc, chất liệu của sao biểu hiện được rõ nhưng không tới mức tràn. Người mang sao này tại Đắc thấy chủ đề của sao chạy được, có không gian để dùng. Mặt còn lại, vì không phải đỉnh nên năng lượng dễ bị các yếu tố môi trường khác làm lệch nếu chủ đề không được chú ý nuôi dưỡng.$p$),

-- 4. Lợi — có lợi, nhẹ tay
($p$loi$p$,
 $p$Lợi$p$,
 4,
 $p$Độ sáng có lợi, sao đặt ở môi trường thuận nhẹ. Năng lượng phát huy ở mức vừa, không đầy không thiếu.$p$,
 $p$Khi sao đặt ở Lợi, chất liệu của sao có chỗ để biểu hiện nhưng nhẹ tay, không phô. Người mang sao này tại Lợi thấy chủ đề của sao âm thầm vận hành, không phải điểm nổi bật cũng không phải điểm yếu. Mặt còn lại, vì cường độ vừa nên dễ bị bỏ qua, người mang có thể không nhận ra mình đang có nguồn lực ở vùng đó.$p$),

-- 5. Bình — trung tính, không đặc biệt
($p$binh$p$,
 $p$Bình$p$,
 3,
 $p$Độ sáng trung tính. Sao đặt ở môi trường không thuận không nghịch, năng lượng vận hành ở mức nền.$p$,
 $p$Khi sao đặt ở Bình, chất liệu của sao biểu hiện ở mức trung bình — có mặt nhưng không nổi bật, không bị nén cũng không được khuếch đại. Người mang sao này tại Bình thấy chủ đề của sao là một phần nền của đời sống, không kéo lên cũng không kéo xuống. Mặt còn lại, sự trung tính dễ thành nhạt, người mang có thể không tìm thấy chủ đề rõ ràng ở vùng này nếu không có tương tác với các sao khác.$p$),

-- 6. Hãm — lệch môi trường, năng lượng nén lại / méo
($p$ham$p$,
 $p$Hãm$p$,
 2,
 $p$Độ sáng yếu, sao đặt lệch môi trường tự nhiên. Năng lượng bị nén lại hoặc biểu hiện méo so với chất liệu gốc của sao.$p$,
 $p$Khi sao đặt ở Hãm, chất liệu của sao không có chỗ thở đúng cách — năng lượng vẫn còn nguyên nhưng phải đi qua kênh không phù hợp, dễ thành biểu hiện lệch hoặc bị nén vào trong. Người mang sao này tại Hãm thường thấy chủ đề của sao là vùng dễ trầy, dễ rối, là nơi học cách dùng năng lượng đó theo cách khác. Mặt còn lại, đây không phải nhãn xấu — chính sự lệch môi trường tạo ra bài học sâu, vùng được Hãm thường là vùng người mang trưởng thành mạnh nhất khi học được cách nắn lại dòng.$p$),

-- 7. Hạn — yếu nhất, sao gần như không phát huy
($p$han$p$,
 $p$Hạn$p$,
 1,
 $p$Độ sáng yếu nhất. Sao gần như không có không gian để phát huy chất liệu gốc, năng lượng co lại sâu.$p$,
 $p$Khi sao đặt ở Hạn, chất liệu của sao bị thu hẹp gần hết, biểu hiện ra ngoài rất mờ. Người mang sao này tại Hạn thấy chủ đề của sao như một vùng câm — có nhưng khó tìm, khó dùng nếu không cố ý nuôi dưỡng. Mặt còn lại, năng lượng co lại không phải mất đi — nó dồn vào chiều sâu nội tại. Vùng được Hạn thường là vùng mời người mang đi vào trong, làm việc với phần ẩn của chủ đề thay vì biểu hiện ra ngoài.$p$)

on conflict (key) do update set
  vi_label     = excluded.vi_label,
  energy_level = excluded.energy_level,
  description  = excluded.description,
  meaning      = excluded.meaning;
