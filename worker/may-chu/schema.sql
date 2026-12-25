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

-- ---------- Bản 2: lớp học (máy chủ tự thêm khi chạy lần đầu, hàm nangCap) ----------
-- users có thêm: boi (id giáo viên tạo tài khoản), mk_tam (đang dùng mật khẩu thầy cô phát), th (đã có bảng tổng hợp), gan (lần dùng gần nhất)

CREATE TABLE IF NOT EXISTS classes (
  id          TEXT PRIMARY KEY,
  ten         TEXT NOT NULL,
  grade       INTEGER NOT NULL DEFAULT 0,
  ma          TEXT NOT NULL UNIQUE,          -- mã vào lớp, đổi được
  goc         TEXT NOT NULL UNIQUE,          -- mã gốc, dùng đặt tên đăng nhập cho tài khoản thầy cô tạo
  owner       TEXT NOT NULL,
  mo          INTEGER NOT NULL DEFAULT 1,    -- 1: đang nhận thêm học sinh bằng mã
  stt         INTEGER NOT NULL DEFAULT 0,    -- số tài khoản đã tạo
  created_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS members (
  class_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  ten         TEXT NOT NULL DEFAULT '',      -- tên trong sổ lớp, mã hóa AES-GCM bằng khóa của lớp
  tt          INTEGER NOT NULL DEFAULT 1,    -- 0: chờ học sinh nhận lời mời, 1: trong lớp
  at          INTEGER NOT NULL,
  PRIMARY KEY (class_id, user_id)
) WITHOUT ROWID;

-- Tổng hợp kết quả theo môn để mở sổ lớp nhanh: số bài làm, số bài có điểm, tổng điểm, số bài học
CREATE TABLE IF NOT EXISTS tong (
  user_id     TEXT NOT NULL,
  mon         TEXT NOT NULL,
  lam         INTEGER NOT NULL DEFAULT 0,
  sd          INTEGER NOT NULL DEFAULT 0,
  td          REAL NOT NULL DEFAULT 0,
  hoc         INTEGER NOT NULL DEFAULT 0,
  gan         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, mon)
) WITHOUT ROWID;
