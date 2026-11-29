CREATE TABLE comment_notifications (
  comment_id TEXT PRIMARY KEY REFERENCES comments(id),
  created_at INTEGER NOT NULL,
  next_attempt_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  lease_until INTEGER NOT NULL DEFAULT 0,
  delivered_at INTEGER,
  outcome TEXT CHECK (outcome IN ('sent','skipped'))
) WITHOUT ROWID;
CREATE INDEX comment_notifications_due ON comment_notifications(next_attempt_at,lease_until) WHERE delivered_at IS NULL;
