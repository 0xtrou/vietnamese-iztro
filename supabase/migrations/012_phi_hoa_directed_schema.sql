-- Tuvi-app — Phi hóa directed schema
--
-- Migration 012: thêm 2 bảng directed (source × target × mutagen) song song
-- với 2 bảng generic cũ. Migration 037 (sau khi code refactor + deploy)
-- sẽ DROP 2 bảng cũ.
--
-- Strategy: zero-downtime — old + new tồn tại song song trong transition,
-- code đọc bảng nào tùy version deploy.

-- ────────────────────────────────────────────────────────────────────────────
-- 1. tuvi_phi_hoa_emit — góc nhìn source (cung X phi Hóa Y → cung Z)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_phi_hoa_emit (
  source_palace  text not null references public.tuvi_palaces(name) on delete cascade,
  target_palace  text not null references public.tuvi_palaces(name) on delete cascade,
  mutagen_key    text not null check (mutagen_key in ('loc', 'quyen', 'khoa', 'ki')),
  meaning        text not null,
  updated_at     timestamptz not null default now(),
  primary key (source_palace, target_palace, mutagen_key)
);

create index if not exists tuvi_phi_hoa_emit_source_idx
  on public.tuvi_phi_hoa_emit(source_palace);

-- ────────────────────────────────────────────────────────────────────────────
-- 2. tuvi_phi_hoa_receive — góc nhìn target (cung Z nhận Hóa Y từ cung X)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.tuvi_phi_hoa_receive (
  target_palace  text not null references public.tuvi_palaces(name) on delete cascade,
  source_palace  text not null references public.tuvi_palaces(name) on delete cascade,
  mutagen_key    text not null check (mutagen_key in ('loc', 'quyen', 'khoa', 'ki')),
  meaning        text not null,
  updated_at     timestamptz not null default now(),
  primary key (target_palace, source_palace, mutagen_key)
);

create index if not exists tuvi_phi_hoa_receive_target_idx
  on public.tuvi_phi_hoa_receive(target_palace);

-- ────────────────────────────────────────────────────────────────────────────
-- RLS public-read như các knowledge tables khác
-- ────────────────────────────────────────────────────────────────────────────
alter table public.tuvi_phi_hoa_emit enable row level security;
alter table public.tuvi_phi_hoa_receive enable row level security;

drop policy if exists "tuvi_phi_hoa_emit_select" on public.tuvi_phi_hoa_emit;
create policy "tuvi_phi_hoa_emit_select"
  on public.tuvi_phi_hoa_emit for select using (true);

drop policy if exists "tuvi_phi_hoa_receive_select" on public.tuvi_phi_hoa_receive;
create policy "tuvi_phi_hoa_receive_select"
  on public.tuvi_phi_hoa_receive for select using (true);

drop trigger if exists tuvi_phi_hoa_emit_touch on public.tuvi_phi_hoa_emit;
create trigger tuvi_phi_hoa_emit_touch
  before update on public.tuvi_phi_hoa_emit
  for each row execute function public.tg_touch_updated_at_kb();

drop trigger if exists tuvi_phi_hoa_receive_touch on public.tuvi_phi_hoa_receive;
create trigger tuvi_phi_hoa_receive_touch
  before update on public.tuvi_phi_hoa_receive
  for each row execute function public.tg_touch_updated_at_kb();
