-- 老師密碼：只有一筆，存加鹽雜湊，不存原文
CREATE TABLE teacher (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
