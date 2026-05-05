-- Tuvi-app — Rename palace "Tử Tức" → "Tử Nữ" để khớp iztro vi-VN locale.
--
-- Background:
--   iztro library export childrenPalace = "Tử Nữ" (vi-VN), nhưng seed migrations
--   ban đầu (006, 009, 010, 022, 034, ...) đều dùng "Tử Tức". Hệ quả: lookup
--   từ UI iztro luôn miss vì tên không khớp — ví dụ "Kỵ Thái Dương ← từ cung
--   Tử Nữ" không có meaning hiện ra.
--
--   Audit script `scripts/audit-phi-hoa.ts` xác nhận 92 missing emit + 92 missing
--   receive entries do mismatch này (toàn bộ rows liên quan cung con).
--
-- FK constraint hiện tại là ON DELETE CASCADE (không có ON UPDATE CASCADE), nên
-- không thể UPDATE trực tiếp tuvi_palaces.name. Strategy:
--   1. INSERT 'Tử Nữ' (copy fields từ 'Tử Tức')
--   2. UPDATE tất cả phi_hoa rows: 'Tử Tức' → 'Tử Nữ' (cả source + target)
--   3. UPDATE legacy palace_mutagen tables (vẫn còn vì 037 cleanup chưa làm)
--   4. DELETE 'Tử Tức' khỏi tuvi_palaces (CASCADE không còn ảnh hưởng vì rows
--      đã được rebind sang 'Tử Nữ')

begin;

-- ── 1. Insert palace mới ─────────────────────────────────────────────────
insert into public.tuvi_palaces (name, essence, domain, psychological, spiritual, dimensions)
select 'Tử Nữ', essence, domain, psychological, spiritual, dimensions
from public.tuvi_palaces
where name = 'Tử Tức'
on conflict (name) do nothing;

-- ── 2. Rebind FK rows: directed phi hóa ─────────────────────────────────
update public.tuvi_phi_hoa_emit set source_palace = 'Tử Nữ' where source_palace = 'Tử Tức';
update public.tuvi_phi_hoa_emit set target_palace = 'Tử Nữ' where target_palace = 'Tử Tức';
update public.tuvi_phi_hoa_receive set source_palace = 'Tử Nữ' where source_palace = 'Tử Tức';
update public.tuvi_phi_hoa_receive set target_palace = 'Tử Nữ' where target_palace = 'Tử Tức';

-- ── 3. Rebind legacy generic phi hóa (sẽ DROP ở migration tương lai) ────
update public.tuvi_palace_mutagen_emit    set palace_name = 'Tử Nữ' where palace_name = 'Tử Tức';
update public.tuvi_palace_mutagen_receive set palace_name = 'Tử Nữ' where palace_name = 'Tử Tức';

-- ── 4. Xóa palace cũ ────────────────────────────────────────────────────
delete from public.tuvi_palaces where name = 'Tử Tức';

commit;
