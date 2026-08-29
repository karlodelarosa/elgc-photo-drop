import type { AdminPhotoPage, Photo, PhotoPage } from "../types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body?.error) return body.error;
  } catch {
    // fall through to status text
  }
  return res.statusText || "Something went wrong.";
}

export interface UploadPhotoInput {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
  contributorName: string;
}

/** Uploads a single processed photo, reporting 0–100 progress via XHR (fetch has no upload progress event). */
export function uploadPhoto(input: UploadPhotoInput, onProgress?: (pct: number) => void): Promise<Photo> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("full", input.full, "full.jpg");
    form.append("thumb", input.thumb, "thumb.jpg");
    form.append("width", String(input.width));
    form.append("height", String(input.height));
    form.append("contributorName", input.contributorName);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText) as Photo);
        } catch {
          reject(new ApiError("Malformed response from server.", xhr.status));
        }
      } else {
        let message = xhr.statusText || "Upload failed.";
        try {
          const body = JSON.parse(xhr.responseText) as { error?: string };
          if (body?.error) message = body.error;
        } catch {
          // ignore
        }
        reject(new ApiError(message, xhr.status));
      }
    };

    xhr.onerror = () => reject(new ApiError("Network error during upload.", 0));
    xhr.send(form);
  });
}

export async function fetchPhotos(cursor?: string | null, limit = 24): Promise<PhotoPage> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  const res = await fetch(`/api/photos?${params.toString()}`);
  if (!res.ok) throw new ApiError(await parseErrorMessage(res), res.status);
  return res.json();
}

export async function adminLogin(password: string): Promise<{ token: string }> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new ApiError(await parseErrorMessage(res), res.status);
  return res.json();
}

export async function adminFetchPhotos(token: string, cursor?: string | null, limit = 40): Promise<AdminPhotoPage> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  const res = await fetch(`/api/admin/photos?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new ApiError(await parseErrorMessage(res), res.status);
  return res.json();
}

export async function adminDeletePhoto(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/photos/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new ApiError(await parseErrorMessage(res), res.status);
}
