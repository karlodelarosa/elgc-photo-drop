import { useEffect, useMemo, useRef, useState } from "react";
import { LinkButton } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";
import { WovenBorder } from "../components/decorative/WovenBorder";
import { GallerySection } from "../features/gallery/GallerySection";
import { Lightbox } from "../features/gallery/Lightbox";
import { useGallery } from "../features/gallery/useGallery";
import { groupByContributor } from "../features/gallery/groupByContributor";
import type { Photo } from "../types";

const PRIORITY_COUNT = 4;

export function GalleryPage() {
  const { photos, total, isLoading, isLoadingMore, hasMore, error, loadMore, reload } = useGallery();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => groupByContributor(photos), [photos]);
  // The order photos appear on screen (grouped by contributor) — also what
  // the lightbox's prev/next navigation walks through.
  const flatOrder = useMemo(() => groups.flatMap((g) => g.photos), [groups]);
  const priorityIds = useMemo(() => new Set(flatOrder.slice(0, PRIORITY_COUNT).map((p) => p.id)), [flatOrder]);

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const openPhoto = (photo: Photo) => {
    const index = flatOrder.findIndex((p) => p.id === photo.id);
    if (index !== -1) setOpenIndex(index);
  };

  return (
    <section className="px-5 py-10 md:px-6 md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h1 className="font-display text-3xl font-semibold text-green-950 md:text-4xl">Mga Alaala Natin</h1>
          {total !== null && total > 0 && (
            <p className="mt-2 text-sm font-medium text-green-900/50">
              {total} {total === 1 ? "larawan" : "na larawan"} na naibahagi
            </p>
          )}
        </div>

        <WovenBorder className="my-7 opacity-70" />

        {isLoading && (
          <div className="flex flex-col items-center gap-3 py-20 text-green-900/50">
            <Spinner className="h-7 w-7 text-terracotta-600" />
            <p className="text-sm">Kinukuha ang mga larawan...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="max-w-sm text-green-900/60">{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="rounded-full bg-green-900 px-5 py-2.5 text-sm font-semibold text-cream"
            >
              Subukan ulit
            </button>
          </div>
        )}

        {!isLoading && !error && photos.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <span className="text-4xl">🖼️</span>
            <p className="max-w-sm text-green-900/60">
              Wala pang larawan. Ikaw ang unang mag-ambag ng alaala sa pagdiriwang na ito!
            </p>
            <LinkButton to="/">📸 Mag-upload ng Larawan</LinkButton>
          </div>
        )}

        {!isLoading &&
          !error &&
          groups.map((group) => (
            <GallerySection
              key={group.key}
              name={group.name}
              photos={group.photos}
              onOpen={openPhoto}
              priorityIds={priorityIds}
            />
          ))}

        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-8">
            {isLoadingMore && <Spinner className="h-6 w-6 text-terracotta-600" />}
          </div>
        )}
      </div>

      {openIndex !== null && (
        <Lightbox photos={flatOrder} index={openIndex} onClose={() => setOpenIndex(null)} onNavigate={setOpenIndex} />
      )}
    </section>
  );
}
