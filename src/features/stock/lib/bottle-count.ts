import { parseQuantity } from '@/lib/format/quantity';
import type { CountInput, ShelfItem } from '../types';

/** Full bottles as typed, and how many tenths each open one still holds. */
export interface BottleCount {
  full: string;
  open: number[];
}

/** What was put in for one item: an amount in its unit, or bottles. */
export type CountEntry = string | BottleCount;

export const TENTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const NO_BOTTLES: BottleCount = { full: '', open: [0] };

const FULL = /^\d{1,4}$/;

export const isFilled = (entry: CountEntry | undefined) =>
  typeof entry === 'string'
    ? !!entry.trim()
    : !!entry && (!!entry.full.trim() || entry.open.some(Boolean));

/** The amount in thousandths of the item's unit; null when it cannot be read. */
export function countedQuantity(entry: CountEntry, bottleSize: number | null): number | null {
  if (typeof entry === 'string') return parseQuantity(entry);
  const typed = entry.full.trim() || '0';
  if (!bottleSize || !FULL.test(typed)) return null;
  const tenths = Number(typed) * 10 + entry.open.reduce((sum, level) => sum + level, 0);
  return Math.round((tenths * bottleSize) / 10);
}

/** The lines to send, or null for one that cannot be read. Empty boxes are left out. */
export function countLines(
  items: ShelfItem[],
  entries: Record<string, CountEntry>,
): (CountInput['lines'][number] | null)[] {
  return items.flatMap(({ id, bottleSize }) => {
    const entry = entries[id];
    if (!entry || !isFilled(entry)) return [];
    const quantity = countedQuantity(entry, bottleSize);
    return [quantity === null ? null : { stockItemId: id, countedQuantity: quantity }];
  });
}
