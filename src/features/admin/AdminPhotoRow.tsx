import { formatDateTime } from "../../lib/format";
import { formatFileSize } from "../../lib/image";
import type { AdminPhoto } from "../../types";

interface AdminPhotoRowProps {
  photo: AdminPhoto;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

export function AdminPhotoRow({ photo, onDelete, isDeleting }: AdminPhotoRowProps) {
  return (
    <li className="flex items-center gap-4 rounded-2xl border border-brown-500/10 bg-paper p-3 shadow-card">
      <img src={photo.thumbUrl} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-green-950">{photo.contributorName || "Anonymous"}</p>
        <p className="text-xs text-green-900/50">
          {formatDateTime(photo.createdAt)} · {formatFileSize(photo.fileSize)}
        </p>
      </div>

      <button
        type="button"
        disabled={isDeleting}
        onClick={() => {
          if (window.confirm("Tanggalin ang larawang ito? Hindi na ito mababawi.")) onDelete(photo.id);
        }}
        className="shrink-0 rounded-full bg-accent-red/10 px-4 py-2 text-sm font-semibold text-accent-red transition-colors hover:bg-accent-red/20 disabled:opacity-50"
      >
        {isDeleting ? "..." : "Tanggalin"}
      </button>
    </li>
  );
}
