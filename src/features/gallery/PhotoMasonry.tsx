import { PhotoCard } from "./PhotoCard";
import type { Photo } from "../../types";

interface PhotoMasonryProps {
  photos: Photo[];
  onOpen: (photo: Photo) => void;
  priorityIds?: Set<string>;
}

export function PhotoMasonry({ photos, onOpen, priorityIds }: PhotoMasonryProps) {
  return (
    <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
      {photos.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} onOpen={() => onOpen(photo)} priority={priorityIds?.has(photo.id)} />
      ))}
    </div>
  );
}
