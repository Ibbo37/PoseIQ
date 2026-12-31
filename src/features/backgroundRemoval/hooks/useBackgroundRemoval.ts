import { useEffect, useRef, useState } from "react";
import { createCutout, type Progress } from "../utils/removeBackground";

export function useBackgroundRemoval() {
  const [cutout, setCutout] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState("");
  const active = useRef(false);
  const running = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function reset() {
    if (running.current) return;
    setCutout(null);
    setProgress(null);
    setError("");
  }

  async function remove(input: Blob) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    setCutout(null);
    try {
      const result = await createCutout(input, value => {
        if (active.current) setProgress(value);
      });
      if (active.current) setCutout(result);
    } catch (err) {
      console.error("Background removal failed:", err);
      if (active.current) {
        setProgress(null);
        setError("Background removal failed. Check your Internet connection or try a smaller photo. You can also import a transparent PNG/WebP. " +
          (err instanceof Error ? err.message : ""));
      }
    } finally {
      running.current = false;
      if (active.current) setBusy(false);
    }
  }

  return { cutout, busy, error, progress, remove, reset };
}
