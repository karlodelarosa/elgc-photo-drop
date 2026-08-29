import type { Context } from "hono";
import type { Env } from "../types";
import { countPhotos, decodeCursor, encodeCursor, getPhoto, listPhotos } from "../lib/db";
import { toPublicPhoto } from "../lib/serialize";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 60;

export async function listPublicPhotos(c: Context<{ Bindings: Env }>) {
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(c.req.query("limit")) || DEFAULT_LIMIT));
  const cursor = decodeCursor(c.req.query("cursor"));

  const [rows, total] = await Promise.all([listPhotos(c.env, cursor, limit), countPhotos(c.env)]);

  const nextCursor = rows.length === limit ? encodeCursor(rows[rows.length - 1]) : null;

  return c.json({
    photos: rows.map(toPublicPhoto),
    nextCursor,
    total,
  });
}

export async function serveImage(c: Context<{ Bindings: Env }>) {
  const id = c.req.param("id");
  const variant = c.req.param("variant");
  if (!id || (variant !== "full" && variant !== "thumb")) {
    return c.json({ error: "Not found." }, 404);
  }

  const photo = await getPhoto(c.env, id);
  if (!photo) return c.json({ error: "Not found." }, 404);

  const key = variant === "full" ? photo.full_key : photo.thumb_key;
  const object = await c.env.PHOTOS_BUCKET.get(key);
  if (!object) return c.json({ error: "Not found." }, 404);

  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
      "Cache-Control": object.httpMetadata?.cacheControl || "public, max-age=31536000, immutable",
      ETag: object.httpEtag,
    },
  });
}
