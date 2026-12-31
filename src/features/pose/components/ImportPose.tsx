import { useState, type FormEvent } from "react";
import { X, Upload, Scissors } from "lucide-react";
import { categories, type Category, type Pose } from "../data/poses";
import { useBackgroundRemoval } from "../../backgroundRemoval/hooks/useBackgroundRemoval";
import { blobToDataUrl, hasTransparency, normalizeReference, validateImage } from "../../backgroundRemoval/utils/imageUtils";
import CutoutPreview from "../../backgroundRemoval/components/CutoutPreview";

type Mode = "original" | "auto" | "manual";

export default function ImportPose({ onClose, onAdd }: { onClose: () => void; onAdd: (p: Pose) => Promise<void> }) {
  const [mode, setMode] = useState<Mode>("original");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("Mirror selfie");
  const [original, setOriginal] = useState<File | null>(null);
  const [manual, setManual] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const removal = useBackgroundRemoval();
  const busy = saving || removal.busy;
  const cutout = mode === "original" ? original : mode === "auto" ? removal.cutout : manual;

  function changeMode(next: Mode) {
    if (busy || mode === next) return;
    setMode(next);
    setError("");
    setOriginal(null);
    setManual(null);
    removal.reset();
  }

  function choose(file: File | null, kind: "original" | "manual") {
    setError("");
    if (kind === "original") { setOriginal(null); removal.reset(); }
    else setManual(null);
    if (!file) return;
    try {
      validateImage(file);
      if (kind === "original") {
        setOriginal(file);
        if (!name.trim()) setName(file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").slice(0, 80));
      } else {
        if (!["image/png","image/webp"].includes(file.type)) throw new Error("Select a transparent PNG or WebP.");
        setManual(file);
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Could not read image."); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!cutout || !name.trim() || busy) return;
    setSaving(true);
    setError("");
    try {
      const normalized = await normalizeReference(cutout);
      if (mode !== "original" && !(await hasTransparency(normalized))) throw new Error("The cutout needs a real transparent background, not a white or checkerboard image.");
      const overlayUrl = await blobToDataUrl(normalized);
      const originalUrl = original ? await blobToDataUrl(await normalizeReference(original)) : overlayUrl;
      await onAdd({ id: crypto.randomUUID(), name: name.trim(), category, originalUrl, overlayUrl });
      onClose();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save reference."); }
    finally { setSaving(false); }
  }

  return <div className="modal-backdrop"><section className="modal cutout-modal" role="dialog" aria-modal="true" aria-label="Import a reference">
    <div className="section-head"><h2>Import a reference</h2><button className="icon-btn" onClick={onClose} aria-label="Close import" disabled={busy}><X /></button></div>
    <div className="import-modes">
      <button type="button" aria-pressed={mode === "original"} disabled={busy} onClick={() => changeMode("original")}>Full photo</button>
      <button type="button" aria-pressed={mode === "auto"} disabled={busy} onClick={() => changeMode("auto")}>Remove background</button>
      <button type="button" aria-pressed={mode === "manual"} disabled={busy} onClick={() => changeMode("manual")}>I have a cutout</button>
    </div>
    <form onSubmit={submit} className="stack">
      <label>Pose name<input value={name} onChange={e => setName(e.target.value)} disabled={busy} required maxLength={80} placeholder="e.g. Elevator mirror selfie" /></label>
      <label>Category<select value={category} disabled={busy} onChange={e => setCategory(e.target.value as Category)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      {mode === "manual" && <label>Transparent person cutout<input key="manual" type="file" accept="image/png,image/webp" disabled={busy} required onChange={e => choose(e.target.files?.[0] ?? null, "manual")} /></label>}
      <label>{mode !== "manual" ? "Original photograph" : "Original photograph (optional)"}<input key={mode} type="file" accept="image/png,image/webp,image/jpeg" required={mode !== "manual"} disabled={busy} onChange={e => choose(e.target.files?.[0] ?? null, "original")} /></label>
      {mode === "auto" && <>
        <button type="button" onClick={() => original && void removal.remove(original)} disabled={!original || busy} className="primary"><Scissors size={18} />{removal.busy ? "Processing…" : removal.cutout ? "Regenerate cutout" : "Remove background"}</button>
        {removal.busy && removal.progress && <div className="cutout-progress" role="status"><span>{removal.progress.label}</span>{removal.progress.percent === null ? <progress /> : <progress max={100} value={removal.progress.percent} />}<small>First use downloads model assets. Progress may restart for individual files.</small></div>}
      </>}
      <CutoutPreview original={original} cutout={mode === "original" ? null : cutout} />
      <p className="muted">Use a photo you have permission to use. Full photos work immediately as an overlay. Optional automatic background removal runs on your device and needs an Internet connection on first use.</p>
      {(error || removal.error) && <p role="alert" className="error">{error || removal.error}</p>}
      <button type="submit" className="primary" disabled={busy || !cutout || !name.trim()}><Upload size={18} />{saving ? "Saving…" : "Save & open camera"}</button>
    </form>
  </section></div>;
}
