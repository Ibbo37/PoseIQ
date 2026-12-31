import { hasUsefulAlpha } from "./alphaCheck";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function validateImage(file: File) {
  if (!formats.includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image.");
  if (file.size > 12 * 1024 * 1024) throw new Error("Choose an image under 12 MB.");
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read image."));
    reader.readAsDataURL(blob);
  });
}

async function withImage<T>(blob: Blob, action: (image: HTMLImageElement) => T | Promise<T>): Promise<T> {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Image is empty.");
    return await action(image);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasFor(image: HTMLImageElement, maxEdge: number) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas is unavailable.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

// Resize reference images (not captured photos) to keep browser memory manageable.
export function normalizeReference(blob: Blob, maxEdge = 1600): Promise<Blob> {
  return withImage(blob, image => {
    const { canvas } = canvasFor(image, maxEdge);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(result => result ? resolve(result) : reject(new Error("Could not prepare image.")),
        "image/png");
    });
  });
}

export function hasTransparency(blob: Blob): Promise<boolean> {
  return withImage(blob, image => {
    const { canvas, context } = canvasFor(image, 512);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return hasUsefulAlpha(data);
  });
}
