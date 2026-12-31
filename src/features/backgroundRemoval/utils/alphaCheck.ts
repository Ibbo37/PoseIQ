// A useful overlay must contain both visible subject pixels and transparent space.
export function hasUsefulAlpha(data: Uint8ClampedArray): boolean {
  let transparent = 0, opaque = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 20) transparent++;
    if (data[i] > 200) opaque++;
  }
  const pixels = data.length / 4;
  return transparent > pixels * 0.005 && opaque > pixels * 0.005;
}
