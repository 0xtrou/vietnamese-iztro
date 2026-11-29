-- MCP cấp TÀI KHOẢN (một endpoint /mcp cho mọi lá số của user) + quyền ghi (tạo/sửa, không xoá)
-- + lịch sử phiên bản lá số (versioning / rollback).
--
-- Token/grant cũ ở 0003 gắn từng lá số → không chuyển đổi được sang mô hình tài khoản: bỏ và tạo lại bảng.
-- (Tính năng mới, người dùng chỉ cần kết nối lại.) mcp_settings giữ nguyên: giờ nghĩa là "agent thấy lá số này".

drop table if exists oauth_tokens;
drop table if exists oauth_codes;
drop table if exists oauth_clients;
drop table if exists mcp_tokens;

-- Scope lưu dạng chuỗi cách nhau bởi dấu cách: "charts:read" hoặc "charts:read charts:write".

-- Token thủ công (tv_ro_… chỉ đọc, tv_rw_… đọc + ghi), gắn tài khoản.
create table mcp_tokens (
  id            text primary key,
  user_id       text not null references "user"(id) on delete cascade,
  name          text not null,
  scope         text not null default 'charts:read',
  token_hash    text not null unique,
  created_at    text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at  text,
  revoked_at    text
);
create index mcp_tokens_user_idx on mcp_tokens(user_id);

-- OAuth client: đăng ký động (RFC 7591) hoặc Client ID Metadata Document (client_id là URL https).
create table oauth_clients (
  client_id                   text primary key,
  client_name                 text not null,
  redirect_uris               text not null,              -- JSON array
  token_endpoint_auth_method  text not null default 'none', -- none | client_secret_post | client_secret_basic
  client_secret_hash          text,                         -- chỉ client confidential
  logo_uri                    text,
  client_uri                  text,
  is_metadata_document        integer not null default 0,   -- 1 = client_id là URL, metadata tải về và cache
  created_at                  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  fetched_at                  text
);

create table oauth_codes (
  code_hash       text primary key,
  client_id       text not null references oauth_clients(client_id) on delete cascade,
  user_id         text not null references "user"(id) on delete cascade,
  scope           text not null,
  redirect_uri    text not null,
  code_challenge  text not null,
  resource        text,
  expires_at      text not null,
  used_at         text
);

create table oauth_tokens (
  id                  text primary key,
  access_hash         text not null unique,
  refresh_hash        text not null unique,
  client_id           text not null references oauth_clients(client_id) on delete cascade,
  user_id             text not null references "user"(id) on delete cascade,
  scope               text not null,
  resource            text,
  access_expires_at   text not null,
  refresh_expires_at  text not null,
  created_at          text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at        text,
  revoked_at          text
);
create index oauth_tokens_user_idx on oauth_tokens(user_id, client_id);

-- Lịch sử phiên bản: append-only, mỗi thay đổi (web / token / OAuth) là một dòng chụp lại trạng thái SAU thay đổi.
-- Khôi phục = thêm phiên bản mới với dữ liệu của phiên bản cũ (không xoá lịch sử).
create table chart_versions (
  id              text primary key,
  chart_id        text not null references charts(id) on delete cascade,
  user_id         text not null references "user"(id) on delete cascade,
  version         integer not null,
  action          text not null,           -- create | update | visibility | restore | import
  name            text not null,
  input           text not null,           -- BirthInput JSON
  is_public       integer not null,
  actor_kind      text not null,           -- web | token | oauth
  actor_name      text,                    -- tên token / tên ứng dụng OAuth
  restored_from   integer,                 -- version được khôi phục (action = restore)
  created_at      text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (chart_id, version)
);
create index chart_versions_user_created_idx on chart_versions(user_id, created_at);

-- Lá số đã có: phiên bản 1 = trạng thái hiện tại.
insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind, created_at)
select lower(hex(randomblob(16))), id, user_id, 1, 'create', name, input, is_public, 'web', created_at from charts;
