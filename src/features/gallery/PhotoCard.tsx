import { formatDate } from "../../lib/format";
import type { Photo } from "../../types";

interface PhotoCardProps {
  photo: Photo;
  onOpen: () => void;
  priority?: boolean;
}

export function PhotoCard({ photo, onOpen, priority }: PhotoCardProps) {
  const ratio = photo.width && photo.height ? photo.width / photo.height : 4 / 3;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative mb-3 block w-full overflow-hidden rounded-2xl bg-cream-dark shadow-card transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
      style={{ breakInside: "avoid" }}
    >
      <img
        src={photo.thumbUrl}
        alt={photo.contributorName ? `Larawan mula kay ${photo.contributorName}` : "Larawan mula sa komunidad"}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={{ aspectRatio: ratio }}
        className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-green-950/75 via-green-950/0 to-transparent px-3 pb-2.5 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <p className="truncate text-xs font-semibold text-cream">{photo.contributorName || "Anonymous"}</p>
        <p className="text-[11px] text-cream/70">{formatDate(photo.createdAt)}</p>
      </div>
    </button>
  );
}
