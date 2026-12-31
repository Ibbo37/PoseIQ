import { useBlobUrl } from "../../../components/useBlobUrl";
import { download } from "../../gallery/storage";

export default function CutoutPreview({ original, cutout }: { original: Blob | null; cutout: Blob | null }) {
  const originalUrl = useBlobUrl(original);
  const cutoutUrl = useBlobUrl(cutout);
  if (!original && !cutout) return null;
  return <div className="cutout-preview">
    {original && <figure><div className="cutout-image">{originalUrl && <img src={originalUrl} alt="Original pose reference" />}</div><figcaption>Original</figcaption></figure>}
    {cutout && <figure><div className="cutout-image checkerboard">{cutoutUrl && <img src={cutoutUrl} alt="Transparent pose cutout" />}</div><figcaption>Transparent cutout</figcaption></figure>}
    {cutout && <button className="cutout-download" type="button" onClick={() => download(cutout, "pose-reference." + (cutout.type === "image/webp" ? "webp" : "png"))}>Download cutout</button>}
  </div>;
}
