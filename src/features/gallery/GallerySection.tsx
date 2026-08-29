import { PhotoMasonry } from "./PhotoMasonry";
import type { Photo } from "../../types";

interface GallerySectionProps {
  name: string;
  photos: Photo[];
  onOpen: (photo: Photo) => void;
  priorityIds?: Set<string>;
}

export function GallerySection({ name, photos, onOpen, priorityIds }: GallerySectionProps) {
  return (
    <section className="mb-10 last:mb-0">
      <div className="mb-3 flex items-baseline gap-2">
        <h2 className="font-display text-lg font-semibold text-green-950 md:text-xl">{name}</h2>
        <span className="text-xs font-medium text-green-900/40">
          {photos.length} {photos.length === 1 ? "larawan" : "na larawan"}
        </span>
      </div>
      <PhotoMasonry photos={photos} onOpen={onOpen} priorityIds={priorityIds} />
    </section>
  );
}
