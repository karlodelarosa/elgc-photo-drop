import type { PhotoRow } from "../types";

export function toPublicPhoto(row: PhotoRow) {
  return {
    id: row.id,
    contributorName: row.contributor_name,
    width: row.width,
    height: row.height,
    createdAt: new Date(row.created_at).toISOString(),
    thumbUrl: `/api/image/${row.id}/thumb`,
    fullUrl: `/api/image/${row.id}/full`,
  };
}

export function toAdminPhoto(row: PhotoRow) {
  return {
    ...toPublicPhoto(row),
    fileSize: row.file_size,
    contentType: row.content_type,
  };
}
