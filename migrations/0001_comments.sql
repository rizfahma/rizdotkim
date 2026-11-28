CREATE TABLE IF NOT EXISTS comments (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  post TEXT NOT NULL,
  parent_id TEXT REFERENCES comments(id),
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 80),
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
  created_at INTEGER NOT NULL,
  moderated_at INTEGER
);
CREATE INDEX IF NOT EXISTS comments_public_post ON comments(post, status, seq);
CREATE INDEX IF NOT EXISTS comments_moderation ON comments(status, created_at);
CREATE TABLE IF NOT EXISTS comment_rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comment_rate_expiry ON comment_rate_limits(expires_at);
CREATE TABLE IF NOT EXISTS comment_used_tokens (
  hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comment_token_expiry ON comment_used_tokens(expires_at);
