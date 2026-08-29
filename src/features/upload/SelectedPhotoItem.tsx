import { formatFileSize } from "../../lib/image";
import { Spinner } from "../../components/ui/Spinner";
import type { SelectedFile } from "./useUpload";

interface SelectedPhotoItemProps {
  item: SelectedFile;
  onRemove: (id: string) => void;
}

export function SelectedPhotoItem({ item, onRemove }: SelectedPhotoItemProps) {
  const { file, previewUrl, status, progress, errorMessage } = item;
  const busy = status === "processing" || status === "uploading";

  return (
    <li className="flex items-center gap-3 rounded-2xl border border-brown-500/10 bg-paper p-3 shadow-card">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-dark">
        <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        {status === "done" && (
          <span className="absolute inset-0 flex items-center justify-center bg-green-950/50 text-lg text-cream">
            ✓
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-green-950">{file.name}</p>
        <p className="text-xs text-green-900/50">{formatFileSize(file.size)}</p>

        {busy && (
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cream-dark">
            <div
              className="h-full rounded-full bg-terracotta-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        {status === "error" && <p className="mt-1 text-xs font-medium text-accent-red">{errorMessage}</p>}
      </div>

      {busy ? (
        <Spinner className="h-5 w-5 shrink-0 text-terracotta-600" />
      ) : (
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Alisin ang ${file.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-green-900/50 transition-colors hover:bg-accent-red/10 hover:text-accent-red"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </li>
  );
}
