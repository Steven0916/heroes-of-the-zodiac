CREATE TABLE classes (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  class_code TEXT NOT NULL REFERENCES classes(code),
  nickname TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  share_id TEXT NOT NULL UNIQUE,
  state TEXT,
  rev INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  restored INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  answered_right INTEGER NOT NULL DEFAULT 0,
  answered_total INTEGER NOT NULL DEFAULT 0,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (class_code, nickname)
);

-- 學習歷程：每次通關數或星數改變就記一筆
CREATE TABLE records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  completed INTEGER NOT NULL,
  restored INTEGER NOT NULL,
  stars INTEGER NOT NULL,
  answered_right INTEGER NOT NULL,
  answered_total INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX records_student ON records (student_id, created_at);
