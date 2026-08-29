export interface Env {
  ASSETS: Fetcher;
  PHOTOS_BUCKET: R2Bucket;
  DB: D1Database;
  UPLOAD_RATE_LIMITER?: { limit(opts: { key: string }): Promise<{ success: boolean }> };

  MAX_UPLOAD_BYTES: string;
  MAX_CONTRIBUTOR_NAME_LENGTH: string;
  ALLOWED_ORIGIN: string;

  // Secrets — set via `wrangler secret put`, never committed.
  ADMIN_PASSWORD: string;
  ADMIN_SESSION_SECRET: string;
  IP_HASH_SALT?: string;
}

export interface PhotoRow {
  id: string;
  contributor_name: string | null;
  full_key: string;
  thumb_key: string;
  content_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  created_at: number;
  ip_hash: string | null;
}
