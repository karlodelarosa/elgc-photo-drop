import { useCallback, useEffect, useState } from "react";
import { adminDeletePhoto, adminFetchPhotos, ApiError } from "../../lib/api";
import { Spinner } from "../../components/ui/Spinner";
import { AdminPhotoRow } from "./AdminPhotoRow";
import type { AdminPhoto } from "../../types";

interface AdminDashboardProps {
  token: string;
  onUnauthorized: () => void;
  onLogout: () => void;
}

export function AdminDashboard({ token, onUnauthorized, onLogout }: AdminDashboardProps) {
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (nextCursor: string | null, append: boolean) => {
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      setError(null);
      try {
        const page = await adminFetchPhotos(token, nextCursor);
        setPhotos((prev) => (append ? [...prev, ...page.photos] : page.photos));
        setTotal(page.total);
        setCursor(page.nextCursor);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setError("Hindi ma-load ang mga larawan.");
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [token, onUnauthorized],
  );

  useEffect(() => {
    void load(null, false);
  }, [load]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await adminDeletePhoto(token, id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      setTotal((prev) => (prev !== null ? prev - 1 : prev));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      window.alert("Hindi natanggal ang larawan. Subukan ulit.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-green-950">Admin Dashboard</h1>
          <p className="text-sm text-green-900/55">
            {total !== null ? `${total} na larawan sa gallery` : "Kinukuha ang bilang..."}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-full border border-green-900/20 px-4 py-2 text-sm font-semibold text-green-900/70 hover:bg-green-900/5"
        >
          Mag-logout
        </button>
      </div>

      <div className="mt-6">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6 text-terracotta-600" />
          </div>
        )}

        {!isLoading && error && <p className="py-8 text-center text-accent-red">{error}</p>}

        {!isLoading && !error && photos.length === 0 && (
          <p className="py-16 text-center text-green-900/50">Wala pang larawang na-upload.</p>
        )}

        {!isLoading && photos.length > 0 && (
          <ul className="space-y-2.5">
            {photos.map((photo) => (
              <AdminPhotoRow
                key={photo.id}
                photo={photo}
                onDelete={handleDelete}
                isDeleting={deletingId === photo.id}
              />
            ))}
          </ul>
        )}

        {cursor && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => void load(cursor, true)}
              disabled={isLoadingMore}
              className="rounded-full bg-green-900 px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
            >
              {isLoadingMore ? "Kinukuha..." : "Higit pang larawan"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
