export interface Photo {
  id: string;
  contributorName: string | null;
  width: number | null;
  height: number | null;
  createdAt: string; // ISO 8601
  thumbUrl: string;
  fullUrl: string;
}

export interface PhotoPage {
  photos: Photo[];
  nextCursor: string | null;
  total: number;
}

export interface AdminPhoto extends Photo {
  fileSize: number;
  contentType: string;
}

export interface AdminPhotoPage {
  photos: AdminPhoto[];
  nextCursor: string | null;
  total: number;
}
