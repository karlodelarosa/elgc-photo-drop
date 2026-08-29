import { useState } from "react";
import { LinkButton, Button } from "../components/ui/Button";
import { WovenBorder } from "../components/decorative/WovenBorder";
import { SampaguitaMotif } from "../components/decorative/SampaguitaMotif";
import { PhotoDropzone } from "../features/upload/PhotoDropzone";
import { SelectedPhotoItem } from "../features/upload/SelectedPhotoItem";
import { NameField } from "../features/upload/NameField";
import { useUpload } from "../features/upload/useUpload";

export function UploadPage() {
  const [contributorName, setContributorName] = useState("");
  const { files, addFiles, removeFile, reset, uploadAll, isUploading, uploadComplete, globalError } = useUpload();

  if (uploadComplete) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <SampaguitaMotif className="mb-4 h-16 w-16 animate-fade-up" />
        <h1 className="font-display text-3xl font-semibold text-green-950 animate-fade-up" style={{ animationDelay: "60ms" }}>
          Salamat! Naidagdag na ang iyong mga larawan. ❤️
        </h1>
        <p className="mt-3 max-w-sm text-green-900/60 animate-fade-up" style={{ animationDelay: "100ms" }}>
          {files.length} {files.length === 1 ? "larawan" : "na larawan"} ang matagumpay na naibahagi sa komunidad.
        </p>
        <div
          className="mt-8 flex w-full max-w-xs flex-col gap-3 animate-fade-up sm:w-auto sm:flex-row"
          style={{ animationDelay: "160ms" }}
        >
          <LinkButton to="/gallery" size="lg" className="w-full sm:w-auto">
            🖼️ Tingnan ang Gallery
          </LinkButton>
          <Button variant="ghost" size="lg" className="w-full sm:w-auto" onClick={reset}>
            Mag-upload pa
          </Button>
        </div>
      </section>
    );
  }

  const pendingCount = files.filter((f) => f.status === "pending" || f.status === "error").length;
  const hasFiles = files.length > 0;

  return (
    <section className="px-5 py-10 md:px-6 md:py-14">
      <div className="mx-auto max-w-xl">
        <div className="text-center">
          <span className="text-4xl">📸</span>
          <h1 className="mt-3 font-display text-3xl font-semibold text-green-950 md:text-4xl">
            Ibahagi ang iyong mga kuha
          </h1>
          <p className="mt-2 text-green-900/60">Walang account na kailangan — ilang tap lang.</p>
        </div>

        <WovenBorder className="my-7 opacity-70" />

        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            void uploadAll(contributorName.trim());
          }}
        >
          <NameField value={contributorName} onChange={setContributorName} disabled={isUploading} />

          <PhotoDropzone onFilesSelected={addFiles} disabled={isUploading} />

          {globalError && (
            <p role="alert" className="rounded-xl bg-accent-red/10 px-4 py-3 text-sm font-medium text-accent-red">
              {globalError}
            </p>
          )}

          {hasFiles && (
            <ul className="space-y-2.5">
              {files.map((item) => (
                <SelectedPhotoItem key={item.id} item={item} onRemove={removeFile} />
              ))}
            </ul>
          )}

          {hasFiles && (
            <Button type="submit" size="lg" className="w-full" disabled={isUploading || pendingCount === 0}>
              {isUploading
                ? "Ina-upload..."
                : `I-upload ang ${pendingCount} ${pendingCount === 1 ? "Larawan" : "na Larawan"}`}
            </Button>
          )}
        </form>
      </div>
    </section>
  );
}
