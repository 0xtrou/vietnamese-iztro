-- Cách luận (tầng luận + khung luận) riêng cho từng lá số. Chủ lá số lưu ở đây (đồng bộ mọi thiết bị);
-- người xem lá số công khai lưu localStorage theo id lá số.
create table chart_lens (
  chart_id    text primary key references charts(id) on delete cascade,
  frame       text not null,
  layer       text not null,
  updated_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
