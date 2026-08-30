import { useCallback, useEffect, useRef, useState } from "react";
import { ACCEPTED_MIME_TYPES, MAX_FILES_PER_UPLOAD, MAX_PHOTO_BYTES, MAX_PHOTO_MB } from "../../config";
import { processPhoto } from "../../lib/image";
import { uploadPhoto } from "../../lib/api";

export type SelectedStatus = "pending" | "processing" | "uploading" | "done" | "error";

export interface SelectedFile {
  id: string;
  file: File;
  previewUrl: string;
  status: SelectedStatus;
  progress: number;
  errorMessage?: string;
}

const CONCURRENCY = 3;

function makeId() {
  return crypto.randomUUID();
}

export function useUpload() {
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  // Mirrors `files` for reading the latest list inside event-handler
  // callbacks (addFiles, uploadAll) without re-creating those callbacks on
  // every change. Written in an effect, never during render.
  const filesRef = useRef<SelectedFile[]>([]);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const patchFile = useCallback((id: string, patch: Partial<SelectedFile>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }, []);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    setGlobalError(null);
    const incomingArray = Array.from(incoming);
    const room = MAX_FILES_PER_UPLOAD - filesRef.current.length;

    if (room <= 0) {
      setGlobalError(`Pinakamarami ay ${MAX_FILES_PER_UPLOAD} na larawan sa bawat pag-upload.`);
      return;
    }

    const accepted: SelectedFile[] = [];
    let rejectedType = 0;
    let rejectedSize = 0;

    for (const file of incomingArray.slice(0, room)) {
      if (!ACCEPTED_MIME_TYPES.includes(file.type as (typeof ACCEPTED_MIME_TYPES)[number])) {
        rejectedType++;
        continue;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        rejectedSize++;
        continue;
      }
      accepted.push({
        id: makeId(),
        file,
        previewUrl: URL.createObjectURL(file),
        status: "pending",
        progress: 0,
      });
    }

    if (accepted.length) setFiles((prev) => [...prev, ...accepted]);

    if (rejectedType || rejectedSize) {
      const parts: string[] = [];
      if (rejectedType) parts.push(`${rejectedType} file(s) na hindi JPG/PNG/WEBP`);
      if (rejectedSize) parts.push(`${rejectedSize} file(s) na lampas sa ${MAX_PHOTO_MB}MB`);
      setGlobalError(`Hindi na-add: ${parts.join(", ")}.`);
    } else if (incomingArray.length > room) {
      setGlobalError(`Pinakamarami ay ${MAX_FILES_PER_UPLOAD} na larawan sa bawat pag-upload.`);
    }
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const reset = useCallback(() => {
    filesRef.current.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
    setUploadComplete(false);
    setGlobalError(null);
  }, []);

  const uploadAll = useCallback(
    async (contributorName: string) => {
      const pending = filesRef.current.filter((f) => f.status === "pending" || f.status === "error");
      if (pending.length === 0) return;

      setIsUploading(true);
      setGlobalError(null);

      // Tracked locally (not via filesRef) because React may not have
      // re-rendered — and thus refreshed filesRef — by the time the last
      // await here resolves, which would make a ref-based check race.
      let succeeded = 0;
      let cursor = 0;
      const worker = async () => {
        while (cursor < pending.length) {
          const item = pending[cursor];
          cursor += 1;
          try {
            patchFile(item.id, { status: "processing", progress: 0, errorMessage: undefined });
            const processed = await processPhoto(item.file);
            patchFile(item.id, { status: "uploading", progress: 5 });
            await uploadPhoto(
              {
                full: processed.full,
                thumb: processed.thumb,
                width: processed.width,
                height: processed.height,
                contributorName,
              },
              (pct) => patchFile(item.id, { progress: Math.max(5, pct) }),
            );
            patchFile(item.id, { status: "done", progress: 100 });
            succeeded += 1;
          } catch (err) {
            patchFile(item.id, {
              status: "error",
              errorMessage: err instanceof Error ? err.message : "Hindi na-upload.",
            });
          }
        }
      };

      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, () => worker()));

      setIsUploading(false);
      if (succeeded === pending.length) {
        setUploadComplete(true);
      } else {
        setGlobalError("May ilang larawan na hindi na-upload. Subukan ulit.");
      }
    },
    [patchFile],
  );

  return {
    files,
    addFiles,
    removeFile,
    reset,
    uploadAll,
    isUploading,
    uploadComplete,
    globalError,
  };
}
