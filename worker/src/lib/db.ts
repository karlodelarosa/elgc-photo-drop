import type { Env, PhotoRow } from "../types";

export interface NewPhoto {
  id: string;
  contributorName: string | null;
  fullKey: string;
  thumbKey: string;
  contentType: string;
  fileSize: number;
  width: number;
  height: number;
  createdAt: number;
  ipHash: string | null;
}

export async function insertPhoto(env: Env, photo: NewPhoto): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO photos (id, contributor_name, full_key, thumb_key, content_type, file_size, width, height, created_at, ip_hash)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`,
  )
    .bind(
      photo.id,
      photo.contributorName,
      photo.fullKey,
      photo.thumbKey,
      photo.contentType,
      photo.fileSize,
      photo.width,
      photo.height,
      photo.createdAt,
      photo.ipHash,
    )
    .run();
}

export interface Cursor {
  createdAt: number;
  id: string;
}

export function encodeCursor(row: Pick<PhotoRow, "created_at" | "id">): string {
  return `${row.created_at}_${row.id}`;
}

export function decodeCursor(raw: string | undefined | null): Cursor | null {
  if (!raw) return null;
  const separatorIndex = raw.lastIndexOf("_");
  if (separatorIndex === -1) return null;
  const createdAt = Number(raw.slice(0, separatorIndex));
  const id = raw.slice(separatorIndex + 1);
  if (!Number.isFinite(createdAt) || !id) return null;
  return { createdAt, id };
}

export async function countPhotos(env: Env): Promise<number> {
  const row = await env.DB.prepare("SELECT COUNT(*) as count FROM photos").first<{ count: number }>();
  return row?.count ?? 0;
}

export async function listPhotos(env: Env, cursor: Cursor | null, limit: number): Promise<PhotoRow[]> {
  const query = cursor
    ? env.DB.prepare(
        `SELECT * FROM photos
         WHERE created_at < ?1 OR (created_at = ?1 AND id < ?2)
         ORDER BY created_at DESC, id DESC
         LIMIT ?3`,
      ).bind(cursor.createdAt, cursor.id, limit)
    : env.DB.prepare(`SELECT * FROM photos ORDER BY created_at DESC, id DESC LIMIT ?1`).bind(limit);

  const { results } = await query.all<PhotoRow>();
  return results;
}

export async function getPhoto(env: Env, id: string): Promise<PhotoRow | null> {
  const row = await env.DB.prepare("SELECT * FROM photos WHERE id = ?1").bind(id).first<PhotoRow>();
  return row ?? null;
}

export async function deletePhotoRow(env: Env, id: string): Promise<void> {
  await env.DB.prepare("DELETE FROM photos WHERE id = ?1").bind(id).run();
}
