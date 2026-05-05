-- Tuvi-app — Thêm tầng đọc Tử Vi Đẩu Số cổ điển
--
-- Thêm tầng thứ 4: tuvi — đọc thuần Tử Vi Đẩu Số phái cổ.
-- Phải drop check constraint cũ (chỉ allow truyenthong/tamly/tamlinh) trước.

-- 1. Drop + tái tạo check constraint với 'tuvi'
alter table public.tuvi_layer_frames
  drop constraint if exists tuvi_layer_frames_layer_key_check;

alter table public.tuvi_layer_frames
  add constraint tuvi_layer_frames_layer_key_check
  check (layer_key in ('truyenthong', 'tamly', 'tamlinh', 'tuvi'));

-- 2. Insert/upsert 2 rows cho tầng tuvi
insert into public.tuvi_layer_frames (frame_key, layer_key, vi_label, description) values
('nature', 'tuvi',
 'Tử Vi cổ điển',
 'Đọc theo Tử Vi Đẩu Số phái cổ — Hán-Việt, đối ngẫu, miếu vượng đắc hãm chuyên sâu, cách cục có tên (Tử Phủ Vũ Tướng, Sát Phá Liêm Tham, Cơ Nguyệt Đồng Lương, ...). Khung Bản chất: cách cục cổ điển = cấu hình khí sẵn có, đất phát huy + đất nén.'),
('lesson', 'tuvi',
 'Tử Vi cổ điển',
 'Đọc theo Tử Vi Đẩu Số phái cổ — Hán-Việt, đối ngẫu, miếu vượng đắc hãm chuyên sâu, cách cục có tên. Khung Bài học: cách cục cổ điển = khảo nghiệm linh hồn cần thấy + chấp nhận + chuyển hóa.')
on conflict (frame_key, layer_key) do update
set vi_label = excluded.vi_label,
    description = excluded.description;
