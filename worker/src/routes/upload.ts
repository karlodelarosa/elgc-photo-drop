import type { Context } from "hono";
import type { Env } from "../types";
import { detectImageType, parsePositiveInt, sanitizeContributorName } from "../lib/validation";
import { checkUploadRateLimit } from "../lib/ratelimit";
import { insertPhoto } from "../lib/db";
import { toPublicPhoto } from "../lib/serialize";
import { hashIp } from "../lib/auth";

const MAX_THUMB_BYTES = 3 * 1024 * 1024;
const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function handleUpload(c: Context<{ Bindings: Env }>) {
  const ip = c.req.header("cf-connecting-ip") || "unknown";

  const withinLimit = await checkUploadRateLimit(c.env, ip);
  if (!withinLimit) {
    return c.json({ error: "Sobra na ang upload — subukan ulit mamaya." }, 429);
  }

  let form: FormData;
  try {
    form = await c.req.formData();
  } catch {
    return c.json({ error: "Hindi mabasa ang na-upload na data." }, 400);
  }

  const full = form.get("full");
  const thumb = form.get("thumb");
  if (!(full instanceof File) || !(thumb instanceof File)) {
    return c.json({ error: "Kulang ang larawan sa upload." }, 400);
  }

  const maxUploadBytes = Number(c.env.MAX_UPLOAD_BYTES) || 20 * 1024 * 1024;
  if (full.size === 0 || full.size > maxUploadBytes) {
    return c.json({ error: `Ang larawan ay dapat wala pang ${Math.round(maxUploadBytes / (1024 * 1024))}MB.` }, 400);
  }
  if (thumb.size === 0 || thumb.size > MAX_THUMB_BYTES) {
    return c.json({ error: "May problema sa thumbnail ng larawan." }, 400);
  }

  const maxNameLength = Number(c.env.MAX_CONTRIBUTOR_NAME_LENGTH) || 60;
  const width = parsePositiveInt(form.get("width"), 1, 20000);
  const height = parsePositiveInt(form.get("height"), 1, 20000);
  if (width === null || height === null) {
    return c.json({ error: "Invalid na sukat ng larawan." }, 400);
  }
  const contributorName = sanitizeContributorName(form.get("contributorName"), maxNameLength);

  const [fullBytes, thumbBytes] = await Promise.all([full.arrayBuffer(), thumb.arrayBuffer()]);
  const fullBuffer = new Uint8Array(fullBytes);
  const thumbBuffer = new Uint8Array(thumbBytes);

  const fullType = detectImageType(fullBuffer);
  const thumbType = detectImageType(thumbBuffer);
  if (!fullType || !thumbType) {
    return c.json({ error: "Hindi valid na larawan ang na-upload." }, 400);
  }

  const id = crypto.randomUUID();
  const fullKey = `photos/${id}/full.${EXTENSION_BY_TYPE[fullType]}`;
  const thumbKey = `photos/${id}/thumb.${EXTENSION_BY_TYPE[thumbType]}`;
  const cacheControl = "public, max-age=31536000, immutable";

  await Promise.all([
    c.env.PHOTOS_BUCKET.put(fullKey, fullBuffer, { httpMetadata: { contentType: fullType, cacheControl } }),
    c.env.PHOTOS_BUCKET.put(thumbKey, thumbBuffer, { httpMetadata: { contentType: thumbType, cacheControl } }),
  ]);

  const createdAt = Date.now();
  const ipHash = ip === "unknown" ? null : await hashIp(ip, c.env.IP_HASH_SALT || "photo-drop-default-salt");

  await insertPhoto(c.env, {
    id,
    contributorName,
    fullKey,
    thumbKey,
    contentType: fullType,
    fileSize: fullBuffer.byteLength,
    width,
    height,
    createdAt,
    ipHash,
  });

  return c.json(
    toPublicPhoto({
      id,
      contributor_name: contributorName,
      full_key: fullKey,
      thumb_key: thumbKey,
      content_type: fullType,
      file_size: fullBuffer.byteLength,
      width,
      height,
      created_at: createdAt,
      ip_hash: ipHash,
    }),
    201,
  );
}
