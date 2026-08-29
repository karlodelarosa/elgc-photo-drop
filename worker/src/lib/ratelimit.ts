import type { Env } from "../types";
import { hashIp } from "./auth";

const FALLBACK_WINDOW_MS = 60_000;
const FALLBACK_MAX_UPLOADS = 20;

/**
 * Prefers the native Workers Rate Limiting binding when configured; falls
 * back to counting recent uploads from the same hashed IP in D1 so the
 * limit still works on plans/setups without that binding.
 */
export async function checkUploadRateLimit(env: Env, ip: string): Promise<boolean> {
  if (env.UPLOAD_RATE_LIMITER) {
    const { success } = await env.UPLOAD_RATE_LIMITER.limit({ key: ip });
    return success;
  }

  const ipHash = await hashIp(ip, env.IP_HASH_SALT || "photo-drop-default-salt");
  const windowStart = Date.now() - FALLBACK_WINDOW_MS;
  const row = await env.DB.prepare("SELECT COUNT(*) as count FROM photos WHERE ip_hash = ?1 AND created_at > ?2")
    .bind(ipHash, windowStart)
    .first<{ count: number }>();

  return (row?.count ?? 0) < FALLBACK_MAX_UPLOADS;
}
