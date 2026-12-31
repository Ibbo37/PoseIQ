import { hasTransparency, normalizeReference } from "./imageUtils";

export type Progress = { label: string; percent: number | null };

// Lazy load the large inference library only when needed; no photo is sent to a server.
export async function createCutout(input: Blob, onProgress: (progress: Progress) => void): Promise<Blob> {
  onProgress({ label: "Preparing image…", percent: null });
  const source = await normalizeReference(input);
  if (await hasTransparency(source)) {
    onProgress({ label: "Transparent reference ready", percent: 100 });
    return source;
  }
  onProgress({ label: "Loading background-removal engine…", percent: null });
  const { removeBackground } = await import("@imgly/background-removal");
  const result = await removeBackground(source, {
    device: "cpu",
    model: "isnet_quint8",
    output: { format: "image/png", quality: 1 },
    progress: (key, current, total) => {
      const percent = total > 0 ? Math.max(0, Math.min(100, Math.round(current / total * 100))) : null;
      onProgress({ label: key.startsWith("fetch:") ? "Downloading model assets…" : "Removing background…", percent });
    },
  });
  onProgress({ label: "Checking transparent cutout…", percent: null });
  if (!(await hasTransparency(result))) {
    throw new Error("The model could not isolate a clear subject. Try another photo or import your own transparent PNG.");
  }
  onProgress({ label: "Cutout ready", percent: 100 });
  return result;
}
