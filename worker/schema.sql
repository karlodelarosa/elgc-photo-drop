CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  contributor_name TEXT,
  full_key TEXT NOT NULL,
  thumb_key TEXT NOT NULL,
  content_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  created_at INTEGER NOT NULL,
  ip_hash TEXT
);

-- Powers the "newest first" cursor pagination used by both the public
-- gallery and the admin dashboard.
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos (created_at DESC, id DESC);

-- Backs the D1-based rate-limit fallback (count of recent uploads per ip_hash).
CREATE INDEX IF NOT EXISTS idx_photos_ip_hash_created_at ON photos (ip_hash, created_at);
