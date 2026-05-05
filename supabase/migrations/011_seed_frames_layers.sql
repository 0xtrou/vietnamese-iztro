-- Tuvi-app — Frames + Layer-Frames tables (knowledge base extension)
--
-- Migration 011: chuyển frame/layer descriptions từ TS constants → Supabase.
-- Source of truth = DB. Client load qua /api/knowledge.
-- RLS public-read như các bảng knowledge khác.
--
-- Notes về wording:
-- - "Karmic curriculum" → "Lộ trình nghiệp"
-- - "Frame" English → "Khung"
-- - "shadow self" → "mặt khuất"
-- - "manifest" → "biểu hiện"
-- - "in flow" → "thuận dòng"
-- - "pattern" → "cách cục"

-- ────────────────────────────────────────────────────────────────────────────
-- 1. tuvi_frames — 2 khung diễn giải (Bản chất / Bài học)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_frames (
  key            text primary key check (key in ('nature', 'lesson')),
  vi_label       text not null,
  description    text not null,
  updated_at     timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 2. tuvi_layer_frames — 3 tầng × 2 khung = 6 rows
--    Mỗi (frame, layer) cặp có vi_label + description riêng (label đổi theo khung).
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_layer_frames (
  frame_key      text not null references public.tuvi_frames(key) on delete cascade,
  layer_key      text not null check (layer_key in ('truyenthong', 'tamly', 'tamlinh')),
  vi_label       text not null,
  description    text not null,
  updated_at     timestamptz not null default now(),
  primary key (frame_key, layer_key)
);

-- ────────────────────────────────────────────────────────────────────────────
-- RLS: public SELECT
-- ────────────────────────────────────────────────────────────────────────────
alter table public.tuvi_frames enable row level security;
alter table public.tuvi_layer_frames enable row level security;

drop policy if exists "tuvi_frames_select" on public.tuvi_frames;
create policy "tuvi_frames_select" on public.tuvi_frames for select using (true);

drop policy if exists "tuvi_layer_frames_select" on public.tuvi_layer_frames;
create policy "tuvi_layer_frames_select" on public.tuvi_layer_frames for select using (true);

drop trigger if exists tuvi_frames_touch on public.tuvi_frames;
create trigger tuvi_frames_touch before update on public.tuvi_frames
  for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_layer_frames_touch on public.tuvi_layer_frames;
create trigger tuvi_layer_frames_touch before update on public.tuvi_layer_frames
  for each row execute function public.tg_touch_updated_at_kb();

-- ────────────────────────────────────────────────────────────────────────────
-- Seed: 2 frames
-- ────────────────────────────────────────────────────────────────────────────
insert into public.tuvi_frames (key, vi_label, description) values
($p$nature$p$,
 $p$Bản chất$p$,
 $p$Thiết kế bản chất sẵn có — bộ năng lượng tự nhiên linh hồn mang theo. Mỗi cụm sao là một cấu hình. Khung: phát triển trong môi trường + hướng phù hợp, thuận dòng đúng đất.$p$),

($p$lesson$p$,
 $p$Bài học$p$,
 $p$Lộ trình nghiệp — linh hồn đến học bài cụ thể trong kiếp này. Mỗi cụm sao là một bài học. Khung: thấy → chấp nhận → chuyển hóa.$p$)

on conflict (key) do update set
  vi_label    = excluded.vi_label,
  description = excluded.description;

-- ────────────────────────────────────────────────────────────────────────────
-- Seed: 6 layer-frame combos
-- ────────────────────────────────────────────────────────────────────────────
insert into public.tuvi_layer_frames (frame_key, layer_key, vi_label, description) values

-- Khung Bài học (lesson)
($p$lesson$p$, $p$truyenthong$p$,
 $p$Bài học đời thường$p$,
 $p$Bài học đương số đang học trong lĩnh vực vật chất cụ thể — quan hệ, sức khỏe, tài, sự nghiệp, gia đình. Biểu hiện thấy được trong đời thường.$p$),

($p$lesson$p$, $p$tamly$p$,
 $p$Bài học tâm lý$p$,
 $p$Bài học tâm lý cần thấy + chữa lành — vô thức, mặt khuất, cơ chế phòng vệ, khuôn mẫu nghiệp truyền. Tổn thương đang chờ được nhìn thấy.$p$),

($p$lesson$p$, $p$tamlinh$p$,
 $p$Bài học linh hồn$p$,
 $p$Bài học nghiệp linh hồn — quy luật nhân quả, lý do linh hồn chọn cấu trúc này, đường thức tỉnh. Khi hoàn thành, linh hồn được tự do hơn ở chiều nào?$p$),

-- Khung Bản chất (nature)
($p$nature$p$, $p$truyenthong$p$,
 $p$Biểu hiện đời thường$p$,
 $p$Bản chất biểu hiện trong đời thường — môi trường + lĩnh vực mà cấu hình này nở tự nhiên. Đất nào thuận dòng, đất nào bị nén?$p$),

($p$nature$p$, $p$tamly$p$,
 $p$Cấu trúc tâm lý$p$,
 $p$Cấu trúc tâm lý sẵn có — cách cục nội tâm bẩm sinh, chiều sâu cảm xúc, cơ chế phản ứng tự nhiên. Không phải tổn thương cần chữa, là kho chất liệu cần được nuôi dưỡng đúng đất.$p$),

($p$nature$p$, $p$tamlinh$p$,
 $p$Thiết kế linh hồn$p$,
 $p$Thiết kế linh hồn — cấu hình gốc tinh thần, lý do linh hồn chọn ngữ pháp này. Cộng hưởng với hướng đi nào sẽ thuận dòng + tỏa sáng?$p$)

on conflict (frame_key, layer_key) do update set
  vi_label    = excluded.vi_label,
  description = excluded.description;
