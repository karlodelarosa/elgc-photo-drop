import { useRef, useState } from "react";
import type { DragEvent } from "react";
import { MAX_PHOTO_MB } from "../../config";

interface PhotoDropzoneProps {
  onFilesSelected: (files: FileList) => void;
  disabled?: boolean;
}

export function PhotoDropzone({ onFilesSelected, disabled }: PhotoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;
    if (e.dataTransfer.files?.length) onFilesSelected(e.dataTransfer.files);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) inputRef.current?.click();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`bg-banig relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-[3px] border-dashed px-6 py-12 text-center transition-colors ${
        isDragOver ? "border-terracotta-600 bg-terracotta-100/40" : "border-brown-500/30 bg-cream-dark/50"
      } ${disabled ? "cursor-not-allowed opacity-60" : "hover:border-terracotta-500 hover:bg-terracotta-100/30"}`}
    >
      <span className="text-5xl">📷</span>
      <p className="font-display text-xl font-semibold text-green-950">I-drag o i-tap para mag-upload</p>
      <p className="max-w-xs text-sm text-green-900/60">
        Piliin ang mga larawan mula sa gallery ng iyong phone, o kumuha agad ng bago.
      </p>
      <span className="mt-1 rounded-full bg-green-900/8 px-3 py-1 text-xs font-medium text-green-900/50">
        JPG · PNG · WEBP · hanggang {MAX_PHOTO_MB}MB bawat larawan
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
