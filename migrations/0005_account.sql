-- Tài khoản: passkey (Better Auth plugin), rate limit lưu D1, mã chống lừa đảo, avatar, mã xác minh thao tác nhạy cảm.

-- Better Auth passkey plugin (@better-auth/passkey) — tên bảng/cột theo schema plugin (camelCase).
create table "passkey" (
  "id" text not null primary key,
  "name" text,
  "publicKey" text not null,
  "userId" text not null references "user" ("id") on delete cascade,
  "credentialID" text not null,
  "counter" integer not null,
  "deviceType" text not null,
  "backedUp" integer not null,
  "transports" text,
  "createdAt" date,
  "aaguid" text
);
create index "passkey_userId_idx" on "passkey" ("userId");
create index "passkey_credentialID_idx" on "passkey" ("credentialID");

-- Better Auth rate limit (storage: "database") — bộ nhớ isolate của Worker không dùng chung được.
create table "rateLimit" (
  "id" text not null primary key,
  "key" text not null unique,
  "count" integer not null,
  "lastRequest" integer not null
);

-- Mã chống lừa đảo (như Binance): in vào đầu MỌI thư hệ thống gửi. Tách khỏi bảng user để không lọt vào cookie session.
create table user_security (
  user_id             text primary key references "user"(id) on delete cascade,
  anti_phishing_code  text,
  updated_at          text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Avatar tự tải lên (đã thu nhỏ ở trình duyệt). user.image chỉ giữ URL ngắn /api/avatar/<id>?v=…
create table user_avatar (
  user_id     text primary key references "user"(id) on delete cascade,
  mime        text not null,               -- image/webp | image/png | image/jpeg
  data        blob not null,
  updated_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Mã xác minh qua email cho thao tác nhạy cảm (đổi mã chống lừa đảo…). Lưu hash, dùng một lần, giới hạn số lần thử.
create table security_challenges (
  id          text primary key,
  user_id     text not null references "user"(id) on delete cascade,
  purpose     text not null,
  code_hash   text not null,
  attempts    integer not null default 0,
  expires_at  text not null,
  used_at     text,
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index security_challenges_user_idx on security_challenges(user_id, purpose, created_at);
