-- Ẩn lá số (không xoá). hidden_at = thời điểm ẩn; null = đang hiện.
-- Lá số ẩn biến mất khỏi web (danh sách, trang lá số, link công khai) và khỏi các tool đọc / ghi của agent.
-- Mở lại chỉ qua API (/api/chart/hidden, /api/chart/<id>/unhide) hoặc tool MCP unhide_chart.
alter table charts add column hidden_at text;
create index charts_user_hidden_idx on charts(user_id, hidden_at);
