/** Enough to read small print on a bill. */
const MAX_SIDE = 2000;

/** The size a photo is sent at: no side over the limit, same shape, never enlarged. */
export function fitWithin(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
