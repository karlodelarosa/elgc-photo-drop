import type { Context, Next } from "hono";
import type { Env } from "../types";
import { createAdminToken, timingSafeEqual, verifyAdminToken } from "../lib/auth";
import { countPhotos, decodeCursor, deletePhotoRow, encodeCursor, getPhoto, listPhotos } from "../lib/db";
import { toAdminPhoto } from "../lib/serialize";

const DEFAULT_LIMIT = 40;
const MAX_LIMIT = 100;

export async function adminLogin(c: Context<{ Bindings: Env }>) {
  let body: { password?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid request." }, 400);
  }

  if (typeof body.password !== "string" || !timingSafeEqual(body.password, c.env.ADMIN_PASSWORD)) {
    return c.json({ error: "Maling password." }, 401);
  }

  const token = await createAdminToken(c.env.ADMIN_SESSION_SECRET);
  return c.json({ token });
}

export async function requireAdmin(c: Context<{ Bindings: Env }>, next: Next) {
  const header = c.req.header("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token || !(await verifyAdminToken(c.env.ADMIN_SESSION_SECRET, token))) {
    return c.json({ error: "Unauthorized." }, 401);
  }
  await next();
}

export async function listAdminPhotos(c: Context<{ Bindings: Env }>) {
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(c.req.query("limit")) || DEFAULT_LIMIT));
  const cursor = decodeCursor(c.req.query("cursor"));

  const [rows, total] = await Promise.all([listPhotos(c.env, cursor, limit), countPhotos(c.env)]);
  const nextCursor = rows.length === limit ? encodeCursor(rows[rows.length - 1]) : null;

  return c.json({
    photos: rows.map(toAdminPhoto),
    nextCursor,
    total,
  });
}

export async function deletePhoto(c: Context<{ Bindings: Env }>) {
  const id = c.req.param("id");
  if (!id) return c.json({ error: "Not found." }, 404);

  const photo = await getPhoto(c.env, id);
  if (!photo) return c.json({ error: "Not found." }, 404);

  await Promise.all([
    c.env.PHOTOS_BUCKET.delete(photo.full_key),
    c.env.PHOTOS_BUCKET.delete(photo.thumb_key),
    deletePhotoRow(c.env, id),
  ]);

  return c.json({ ok: true });
}
