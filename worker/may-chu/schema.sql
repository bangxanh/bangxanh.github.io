-- Cơ sở dữ liệu tài khoản và thành tích học tập của Bảng Xanh (Cloudflare D1).
-- Máy chủ tự tạo các bảng này khi chạy lần đầu; tệp này để đọc và để tạo tay khi cần.

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  username    TEXT NOT NULL UNIQUE,          -- tên đăng nhập, chữ thường không dấu
  nick        TEXT NOT NULL,                 -- biệt danh hiển thị, không bắt buộc tên thật
  grade       INTEGER NOT NULL DEFAULT 0,
  role        TEXT NOT NULL DEFAULT 'student',
  salt        TEXT NOT NULL,
  pw          TEXT NOT NULL,                 -- băm có khóa bí mật, không khôi phục được mật khẩu
  rec         TEXT NOT NULL,                 -- băm của mã khôi phục
  show_rank   INTEGER NOT NULL DEFAULT 0,    -- 1: đồng ý hiện biệt danh trên bảng xếp hạng
  locked      INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  last_login  INTEGER NOT NULL DEFAULT 0,
  items_n     INTEGER NOT NULL DEFAULT 0,    -- số bản ghi đã lưu (giới hạn dung lượng mỗi tài khoản)
  consent     TEXT NOT NULL                  -- phiên bản chính sách đã đồng ý + thời điểm
);

CREATE TABLE IF NOT EXISTS sessions (
  hash        TEXT PRIMARY KEY,              -- băm của mã phiên; mã gốc chỉ có trên máy người dùng
  user_id     TEXT NOT NULL,
  device      TEXT NOT NULL DEFAULT '',
  created_at  INTEGER NOT NULL,
  seen_at     INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- Bài làm, tiến độ, ghi chú, việc cần làm, huy hiệu, sổ lỗi sai: cột data đã được mã hóa AES-GCM
CREATE TABLE IF NOT EXISTS items (
  user_id     TEXT NOT NULL,
  col         TEXT NOT NULL,
  id          TEXT NOT NULL,
  data        TEXT NOT NULL,
  at          INTEGER NOT NULL,              -- thời điểm sửa trên máy người dùng
  deleted     INTEGER NOT NULL DEFAULT 0,
  seq         INTEGER NOT NULL,              -- thời điểm máy chủ nhận, dùng để đồng bộ
  PRIMARY KEY (user_id, col, id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS items_seq ON items(user_id, seq);

-- Điểm chăm chỉ theo tuần, chỉ dùng cho bảng xếp hạng
CREATE TABLE IF NOT EXISTS weekly (
  user_id     TEXT NOT NULL,
  week        TEXT NOT NULL,                 -- ngày thứ Hai đầu tuần, yyyy-mm-dd
  grade       INTEGER NOT NULL DEFAULT 0,
  xp          INTEGER NOT NULL DEFAULT 0,
  n           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, week)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS weekly_rank ON weekly(week, grade, xp);

-- Chống dò mật khẩu và gửi yêu cầu dồn dập; khóa là băm của địa chỉ mạng, không lưu địa chỉ gốc
CREATE TABLE IF NOT EXISTS limits (
  k           TEXT PRIMARY KEY,
  n           INTEGER NOT NULL,
  reset_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
