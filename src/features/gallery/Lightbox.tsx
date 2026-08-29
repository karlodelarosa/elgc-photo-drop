import { useEffect, useRef, useState } from "react";
import { formatDateTime } from "../../lib/format";
import type { Photo } from "../../types";

interface LightboxProps {
  photos: Photo[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const SWIPE_THRESHOLD = 50;

export function Lightbox({ photos, index, onClose, onNavigate }: LightboxProps) {
  const photo = photos[index];
  const touchStart = useRef<number | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const hasPrev = index > 0;
  const hasNext = index < photos.length - 1;

  useEffect(() => {
    setImageLoaded(false);
  }, [index]);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onNavigate(index - 1);
      if (e.key === "ArrowRight" && hasNext) onNavigate(index + 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [hasPrev, hasNext, index, onClose, onNavigate]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-green-950/97 backdrop-blur-sm animate-fade-up"
      role="dialog"
      aria-modal="true"
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStart.current;
        if (delta > SWIPE_THRESHOLD && hasPrev) onNavigate(index - 1);
        else if (delta < -SWIPE_THRESHOLD && hasNext) onNavigate(index + 1);
        touchStart.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 safe-top md:px-6">
        <span className="text-sm font-medium text-cream/70">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Isara"
          className="flex h-10 w-10 items-center justify-center rounded-full text-cream/80 transition-colors hover:bg-cream/10 hover:text-cream"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2">
        {hasPrev && (
          <button
            type="button"
            onClick={() => onNavigate(index - 1)}
            aria-label="Nakaraan"
            className="absolute left-2 z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-cream/10 text-cream transition-colors hover:bg-cream/20 sm:flex md:left-6"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}

        <img
          key={photo.id}
          src={photo.fullUrl}
          alt={photo.contributorName ? `Larawan mula kay ${photo.contributorName}` : "Larawan mula sa komunidad"}
          onLoad={() => setImageLoaded(true)}
          className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {hasNext && (
          <button
            type="button"
            onClick={() => onNavigate(index + 1)}
            aria-label="Susunod"
            className="absolute right-2 z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-cream/10 text-cream transition-colors hover:bg-cream/20 sm:flex md:right-6"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>

      <div className="px-5 pb-6 pt-3 text-center safe-bottom md:pb-8">
        <p className="font-display text-base font-semibold text-cream">{photo.contributorName || "Anonymous"}</p>
        <p className="mt-0.5 text-xs text-cream/50">{formatDateTime(photo.createdAt)}</p>
      </div>
    </div>
  );
}
