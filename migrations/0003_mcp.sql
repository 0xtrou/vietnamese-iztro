-- MCP chỉ đọc cho từng lá số + OAuth 2.1 (connector MCP).
-- Token thô KHÔNG lưu: chỉ SHA-256 hex. Tất cả cột thời gian là ISO-8601 UTC (so sánh chuỗi được).

-- Bật/tắt MCP theo lá số. Không có dòng = bật (enabled mặc định 1).
create table mcp_settings (
  chart_id    text primary key references charts(id) on delete cascade,
  enabled     integer not null default 1,
  updated_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Token thủ công (tv_ro_<random>), chỉ đọc, gắn một lá số.
create table mcp_tokens (
  id            text primary key,
  chart_id      text not null references charts(id) on delete cascade,
  user_id       text not null references "user"(id) on delete cascade,
  name          text not null,
  token_hash    text not null unique,
  created_at    text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at  text,
  revoked_at    text
);
create index mcp_tokens_chart_idx on mcp_tokens(chart_id);

-- OAuth: client đăng ký động (RFC 7591) — chỉ public client (PKCE), không client secret.
create table oauth_clients (
  client_id      text primary key,
  client_name    text not null,
  redirect_uris  text not null,          -- JSON array
  created_at     text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Authorization code dùng một lần (lưu hash), sống ~10 phút.
create table oauth_codes (
  code_hash       text primary key,
  client_id       text not null references oauth_clients(client_id) on delete cascade,
  user_id         text not null references "user"(id) on delete cascade,
  chart_id        text not null references charts(id) on delete cascade,
  redirect_uri    text not null,
  code_challenge  text not null,          -- PKCE S256
  resource        text,
  expires_at      text not null,
  used_at         text
);

-- Access + refresh token OAuth (lưu hash). Refresh xoay vòng: dùng xong thì thu hồi dòng cũ, cấp dòng mới.
create table oauth_tokens (
  id                  text primary key,
  access_hash         text not null unique,
  refresh_hash        text not null unique,
  client_id           text not null references oauth_clients(client_id) on delete cascade,
  user_id             text not null references "user"(id) on delete cascade,
  chart_id            text not null references charts(id) on delete cascade,
  access_expires_at   text not null,
  refresh_expires_at  text not null,
  created_at          text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at        text,
  revoked_at          text
);
create index oauth_tokens_chart_idx on oauth_tokens(chart_id, client_id);
