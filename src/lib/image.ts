// Client-side image processing: every photo is downscaled into a small
// thumbnail (for fast gallery loads) and a capped "full" version (so a
// 40MP phone photo doesn't get stored and re-downloaded at full size)
// before it ever leaves the browser.

const THUMB_MAX_EDGE = 480;
const FULL_MAX_EDGE = 2200;
const THUMB_QUALITY = 0.72;
const FULL_QUALITY = 0.85;

export interface ProcessedPhoto {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
}

async function loadBitmap(file: File): Promise<ImageBitmap> {
  return await createImageBitmap(file, { imageOrientation: "from-image" });
}

function drawScaled(bitmap: ImageBitmap, maxEdge: number): HTMLCanvasElement {
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image encoding failed"))),
      "image/jpeg",
      quality,
    );
  });
}

/** Resize a source photo into thumb + capped-full JPEG blobs, in the browser. */
export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  const bitmap = await loadBitmap(file);
  try {
    const fullCanvas = drawScaled(bitmap, FULL_MAX_EDGE);
    const thumbCanvas = drawScaled(bitmap, THUMB_MAX_EDGE);

    const [full, thumb] = await Promise.all([
      canvasToBlob(fullCanvas, FULL_QUALITY),
      canvasToBlob(thumbCanvas, THUMB_QUALITY),
    ]);

    return { full, thumb, width: fullCanvas.width, height: fullCanvas.height };
  } finally {
    bitmap.close();
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
