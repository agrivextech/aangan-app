import type { PosItem, PosMenu } from '../types';

/** The menu once the picks not yet on the order are taken off what is left. */
export function menuAfterPicks(menu: PosMenu, counts: ReadonlyMap<string, number>): PosMenu {
  return { ...menu, items: menu.items.map((item) => afterPicks(item, counts.get(item.id) ?? 0)) };
}

function afterPicks(item: PosItem, picked: number): PosItem {
  if (item.left === null || picked === 0) return item;
  const left = Math.max(0, item.left - picked);
  return { ...item, left, isSoldOut: item.isSoldOut || left === 0 };
}
