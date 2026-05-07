-- Tuvi-app — Cân xương interpretation schema
--
-- Static folk-reference content for the Cân xương screen.
-- Runtime reads through server-only admin code. Raw source fields and the
-- projection view are not granted to browser roles by this migration.

begin;

create table if not exists public.tuvi_can_xuong_interpretations (
  total_chi integer primary key check (total_chi between 21 and 71),
  weight_label_vi text not null,
  weight_label_zh text,
  liang_decimal numeric(3,1) not null,

  band text not null check (band in ('very_low', 'low', 'average', 'high', 'very_high')),
  band_label_vi text not null,
  themes text[] not null default '{}'::text[],

  -- Source/reference fields. These are intentionally not exposed by the public view.
  source_summary text not null,
  traditional_note text not null,
  traditional_motif text,
  traditional_keywords text[] not null default '{}'::text[],
  citations jsonb not null default '[]'::jsonb,
  source_confidence text not null default 'medium' check (source_confidence in ('low', 'medium', 'high')),

  -- Product-safe user-facing prose.
  observation_text text not null,
  light_side text not null,
  shadow_side text not null,
  observation_hint text not null,
  safety_note text not null,

  table_version text not null default 'yuan-tiangang-common-cn-v1',
  content_version text not null default 'can-xuong-vi-v1',
  authored_by text,
  approved_by text,
  approved_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tuvi_can_xuong_band_idx
  on public.tuvi_can_xuong_interpretations (band);

create index if not exists tuvi_can_xuong_themes_idx
  on public.tuvi_can_xuong_interpretations using gin (themes);

create index if not exists tuvi_can_xuong_content_version_idx
  on public.tuvi_can_xuong_interpretations (content_version);

create or replace function public.tg_touch_updated_at_can_xuong()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tuvi_can_xuong_touch on public.tuvi_can_xuong_interpretations;
create trigger tuvi_can_xuong_touch
  before update on public.tuvi_can_xuong_interpretations
  for each row execute function public.tg_touch_updated_at_can_xuong();

alter table public.tuvi_can_xuong_interpretations enable row level security;

create or replace view public.tuvi_can_xuong_public as
select
  total_chi,
  weight_label_vi,
  weight_label_zh,
  liang_decimal,
  band,
  band_label_vi,
  themes,
  observation_text,
  light_side,
  shadow_side,
  observation_hint,
  safety_note,
  table_version,
  content_version,
  approved_at,
  updated_at
from public.tuvi_can_xuong_interpretations
where approved_at is not null;

revoke all on public.tuvi_can_xuong_interpretations from anon, authenticated;
revoke all on public.tuvi_can_xuong_public from anon, authenticated;

commit;
