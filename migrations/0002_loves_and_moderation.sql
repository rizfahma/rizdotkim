CREATE TABLE post_love_counts (
 post TEXT PRIMARY KEY,
 count INTEGER NOT NULL DEFAULT 0 CHECK(count >= 0)
);
CREATE TABLE post_love_votes (
 post TEXT NOT NULL,
 visitor TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(post,visitor)
) WITHOUT ROWID;
CREATE INDEX post_love_visitor ON post_love_votes(visitor,post);
CREATE TRIGGER post_love_added AFTER INSERT ON post_love_votes BEGIN
 INSERT INTO post_love_counts(post,count) VALUES(NEW.post,1)
 ON CONFLICT(post) DO UPDATE SET count=count+1;
END;
CREATE TRIGGER post_love_removed AFTER DELETE ON post_love_votes BEGIN
 UPDATE post_love_counts SET count=MAX(0,count-1) WHERE post=OLD.post;
END;
CREATE TABLE comment_admin_events (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 comment_id TEXT NOT NULL,
 actor TEXT NOT NULL,
 action TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX comment_admin_history ON comment_admin_events(comment_id,seq);
ALTER TABLE comments ADD COLUMN is_author INTEGER NOT NULL DEFAULT 0 CHECK(is_author IN (0,1));
