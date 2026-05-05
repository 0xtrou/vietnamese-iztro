-- Tuvi-app — Knowledge base schema (static curated content for Phase 1 render).
--
-- Why: replace per-component LLM calls with template-render from DB.
-- Phase 1 = assemble static rows + chart-specific overlay (instant).
-- Phase 2 = single LLM synthesis call using Phase 1 as input (focused).
--
-- All tables: RLS public SELECT (kiến thức Tử Vi, không sensitive).
-- Service role does INSERT/UPDATE via seed migrations + dashboard.

-- ────────────────────────────────────────────────────────────────────────────
-- 1. tuvi_stars — chính tinh + phụ tinh + thần sát (~80 rows)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_stars (
  name              text primary key,
  category          text not null check (category in ('major', 'minor', 'adjective')),
  ngu_hanh          text,                    -- 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'
  archetype         text not null,           -- 1-2 câu bản chất
  description       text not null,           -- mô tả đầy đủ (3-5 câu)
  light_side        text,                    -- 'khi đặt đúng môi trường / khi học được'
  shadow_side       text,                    -- 'khi đặt lệch / khi chưa học'
  brightness_notes  jsonb default '{}'::jsonb, -- {mieu: "...", vuong: "...", ham: "..."}
  partners          text[] default '{}'::text[], -- sao thường đi cùng
  updated_at        timestamptz not null default now()
);

create index if not exists tuvi_stars_category_idx on public.tuvi_stars(category);

-- ────────────────────────────────────────────────────────────────────────────
-- 2. tuvi_palaces — 12 cung
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_palaces (
  name              text primary key,        -- 'Mệnh', 'Phụ Mẫu', ...
  essence           text not null,           -- "Lớp học chính của linh hồn"
  domain            text not null,           -- bài học đời thường
  psychological     text not null,           -- bài học tâm lý
  spiritual         text not null,           -- bài học linh hồn
  dimensions        jsonb not null default '[]'::jsonb, -- [{name, note}]
  updated_at        timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 3. tuvi_mutagens — 4 Hóa (Lộc/Quyền/Khoa/Kỵ)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_mutagens (
  key               text primary key check (key in ('loc', 'quyen', 'khoa', 'ki')),
  vi_label          text not null,           -- 'Lộc', 'Quyền', 'Khoa', 'Kỵ'
  description       text not null,           -- bản chất Hóa này (3-5 câu)
  outgoing_meaning  text not null,           -- 'cung A bắn Hóa X tới B' nghĩa chung
  self_meaning      text not null,           -- 'tự hóa' nghĩa chung
  landing_meaning   text not null,           -- 'phi hóa nhập kỳ vận' nghĩa chung
  light_side        text,
  shadow_side       text,
  updated_at        timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 4. tuvi_brightness — 7 độ sáng
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_brightness (
  key               text primary key check (key in ('mieu', 'vuong', 'dac', 'loi', 'binh', 'ham', 'han')),
  vi_label          text not null,           -- 'Miếu', 'Vượng', ...
  energy_level      integer not null,        -- 1-7 (Miếu=7, Hạn=1)
  description       text not null,
  meaning           text not null,           -- ý nghĩa cường độ + 'khi đặt đúng / lệch'
  updated_at        timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 5. tuvi_branch_relations — 12 chi (archetype, ngũ hành, nhị hợp, lục xung, lục hại)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_branch_relations (
  branch                text primary key,    -- 'Tý', 'Sửu', ...
  archetype             text not null,
  tendencies            text not null,
  ngu_hanh              text,                -- 'kim' | 'moc' | ...
  yang_yin              text,                -- 'duong' | 'am'
  season                text,                -- 'xuân' | 'hạ' | ...
  nhi_hop_partner       text,                -- chi đối tác nhị hợp
  nhi_hop_meaning       text,
  luc_xung_partner      text,
  luc_xung_meaning      text,
  luc_hai_partner       text,
  luc_hai_meaning       text,
  updated_at            timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 6. tuvi_palace_mutagen_emit — 12 cung × 4 Hóa = 48 rows
--    Ý nghĩa: cung X bắn Hóa Y ra (xuất phát) → vùng đời sống X hướng năng lượng Y ra
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_palace_mutagen_emit (
  palace_name       text not null references public.tuvi_palaces(name) on delete cascade,
  mutagen_key       text not null references public.tuvi_mutagens(key) on delete cascade,
  meaning           text not null,           -- 80-120 từ
  updated_at        timestamptz not null default now(),
  primary key (palace_name, mutagen_key)
);

-- ────────────────────────────────────────────────────────────────────────────
-- 7. tuvi_palace_mutagen_receive — 12 cung × 4 Hóa = 48 rows
--    Ý nghĩa: cung X nhận Hóa Y đáp xuống → vùng đời sống X được năng lượng Y bồi đắp/áp lực
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_palace_mutagen_receive (
  palace_name       text not null references public.tuvi_palaces(name) on delete cascade,
  mutagen_key       text not null references public.tuvi_mutagens(key) on delete cascade,
  meaning           text not null,           -- 80-120 từ
  updated_at        timestamptz not null default now(),
  primary key (palace_name, mutagen_key)
);

-- ────────────────────────────────────────────────────────────────────────────
-- RLS: public SELECT for all 7 tables; service role bypasses for INSERT/UPDATE
-- ────────────────────────────────────────────────────────────────────────────
alter table public.tuvi_stars                enable row level security;
alter table public.tuvi_palaces              enable row level security;
alter table public.tuvi_mutagens             enable row level security;
alter table public.tuvi_brightness           enable row level security;
alter table public.tuvi_branch_relations     enable row level security;
alter table public.tuvi_palace_mutagen_emit  enable row level security;
alter table public.tuvi_palace_mutagen_receive enable row level security;

drop policy if exists "tuvi_stars_select" on public.tuvi_stars;
create policy "tuvi_stars_select" on public.tuvi_stars for select using (true);

drop policy if exists "tuvi_palaces_select" on public.tuvi_palaces;
create policy "tuvi_palaces_select" on public.tuvi_palaces for select using (true);

drop policy if exists "tuvi_mutagens_select" on public.tuvi_mutagens;
create policy "tuvi_mutagens_select" on public.tuvi_mutagens for select using (true);

drop policy if exists "tuvi_brightness_select" on public.tuvi_brightness;
create policy "tuvi_brightness_select" on public.tuvi_brightness for select using (true);

drop policy if exists "tuvi_branch_relations_select" on public.tuvi_branch_relations;
create policy "tuvi_branch_relations_select" on public.tuvi_branch_relations for select using (true);

drop policy if exists "tuvi_palace_mutagen_emit_select" on public.tuvi_palace_mutagen_emit;
create policy "tuvi_palace_mutagen_emit_select" on public.tuvi_palace_mutagen_emit for select using (true);

drop policy if exists "tuvi_palace_mutagen_receive_select" on public.tuvi_palace_mutagen_receive;
create policy "tuvi_palace_mutagen_receive_select" on public.tuvi_palace_mutagen_receive for select using (true);

-- Trigger: keep updated_at fresh
create or replace function public.tg_touch_updated_at_kb()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tuvi_stars_touch on public.tuvi_stars;
create trigger tuvi_stars_touch before update on public.tuvi_stars for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_palaces_touch on public.tuvi_palaces;
create trigger tuvi_palaces_touch before update on public.tuvi_palaces for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_mutagens_touch on public.tuvi_mutagens;
create trigger tuvi_mutagens_touch before update on public.tuvi_mutagens for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_brightness_touch on public.tuvi_brightness;
create trigger tuvi_brightness_touch before update on public.tuvi_brightness for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_branch_relations_touch on public.tuvi_branch_relations;
create trigger tuvi_branch_relations_touch before update on public.tuvi_branch_relations for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_palace_mutagen_emit_touch on public.tuvi_palace_mutagen_emit;
create trigger tuvi_palace_mutagen_emit_touch before update on public.tuvi_palace_mutagen_emit for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_palace_mutagen_receive_touch on public.tuvi_palace_mutagen_receive;
create trigger tuvi_palace_mutagen_receive_touch before update on public.tuvi_palace_mutagen_receive for each row execute function public.tg_touch_updated_at_kb();
