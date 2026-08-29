import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPhotos, ApiError } from "../../lib/api";
import type { Photo } from "../../types";

export function useGallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasMore = cursor !== null;
  const loadedOnce = useRef(false);

  const loadFirstPage = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const page = await fetchPhotos(null);
      setPhotos(page.photos);
      setTotal(page.total);
      setCursor(page.nextCursor);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Hindi ma-load ang gallery.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!cursor || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const page = await fetchPhotos(cursor);
      setPhotos((prev) => [...prev, ...page.photos]);
      setTotal(page.total);
      setCursor(page.nextCursor);
    } catch {
      // A failed "load more" isn't fatal — the user can retry by scrolling again.
    } finally {
      setIsLoadingMore(false);
    }
  }, [cursor, isLoadingMore]);

  useEffect(() => {
    if (loadedOnce.current) return;
    loadedOnce.current = true;
    void loadFirstPage();
  }, [loadFirstPage]);

  return { photos, total, isLoading, isLoadingMore, hasMore, error, loadMore, reload: loadFirstPage };
}
