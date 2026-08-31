// Event branding — override via .env(.local) with VITE_ prefixed values so
// this can be re-skinned for a new org/year without touching code.
// See .env.example for the full list.
export const EVENT_CONFIG = {
  eventName: import.meta.env.VITE_EVENT_NAME || "Buwan ng Wika 2026",
  orgName: import.meta.env.VITE_ORG_NAME || "",
} as const;

// Upload constraints — must stay in sync with MAX_UPLOAD_BYTES in
// worker/wrangler.toml, since the server is the source of truth and
// re-validates everything regardless of what the client sends.
export const MAX_PHOTO_MB = Number(import.meta.env.VITE_MAX_UPLOAD_MB || 20);
export const MAX_PHOTO_BYTES = MAX_PHOTO_MB * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = Number(import.meta.env.VITE_MAX_FILES_PER_UPLOAD || 20);
export const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
