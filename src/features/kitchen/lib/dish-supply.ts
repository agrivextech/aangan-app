import { filterItems, type PosItem } from '@/features/menu';

const LEFT_PATTERN = /^\d{1,4}$/;

/** What was typed as a number of plates: null when empty, undefined when it is not a number. */
export function parseLeft(text: string): number | null | undefined {
  const typed = text.trim();
  if (!typed) return null;
  return LEFT_PATTERN.test(typed) ? Number(typed) : undefined;
}

/** The kitchen's dishes, those running out first. Combos follow the dishes inside them. */
export function supplyList(items: PosItem[], stationId: string | null, query: string): PosItem[] {
  const dishes = items.filter(
    (item) => !item.isCombo && (!stationId || item.stationId === stationId),
  );
  return filterItems(dishes, null, query).toSorted((a, b) => rank(a) - rank(b));
}

const rank = (item: PosItem) => (item.isSoldOut ? 0 : item.left === null ? 2 : 1);
