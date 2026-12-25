import { parseQuantity, valueOf } from '@/lib/format/quantity';
import type { PosItem } from '../types';

const GRAMS = 1000;
const MOST_GRAMS = 100_000;

/** The same sum and wording as the API, so a line taken offline does not change when it syncs. */
export const priceOfWeight = (perKilo: number, grams: number) => valueOf(grams, perKilo);

/** "0.250", as a scale shows it. */
export const toKilos = (grams: number) => (grams / GRAMS).toFixed(3);

/** Grams from typed kilograms; null while it is not a weight that can be sold. */
export function parseKilos(text: string): number | null {
  const grams = parseQuantity(text.trim().replace(/^\./, '0.').replace(/\.$/, ''));
  return grams && grams <= MOST_GRAMS ? grams : null;
}

/** The last digit of an EAN-13 barcode, worked out from the twelve before it. */
function checkDigit(code: string): number {
  const sum = [...code.slice(0, 12)].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10;
}

/** A label printed by a scale: 2x, five digits of item code, five of grams, a check digit. */
const LABEL = /^2\d(\d{5})(\d{5})(\d)$/;

export interface Weighed {
  item: PosItem;
  grams: number;
}

export function findByScaleLabel(items: PosItem[], text: string): Weighed | undefined {
  const code = text.trim();
  const [, plu, weight, last] = LABEL.exec(code) ?? [];
  const grams = Number(weight);
  if (!plu || !grams || checkDigit(code) !== Number(last)) return undefined;
  const item = items.find(
    (entry) =>
      entry.isByWeight && /^\d+$/.test(entry.code ?? '') && Number(entry.code) === Number(plu),
  );
  return item && { item, grams };
}
