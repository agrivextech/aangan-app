import type { AddonGroup, PosItem, PosMenu } from '../types';

/** A search covers every category; otherwise the chosen category, or everything. */
export function filterItems(items: PosItem[], categoryId: string | null, query: string): PosItem[] {
  const needle = query.trim().toLowerCase();
  if (needle) return items.filter((item) => matches(item, needle));
  return categoryId ? items.filter((item) => item.categoryId === categoryId) : items;
}

function matches(item: PosItem, needle: string): boolean {
  return [item.name, item.nameNe, item.code].some((text) => text?.toLowerCase().includes(needle));
}

/** The one item a scanned barcode, or a typed barcode or short code, stands for. */
export function findByCode(items: PosItem[], text: string): PosItem | undefined {
  const code = text.trim().toLowerCase();
  if (!code) return undefined;
  return (
    items.find((item) => item.barcode?.toLowerCase() === code) ??
    items.find((item) => item.code?.toLowerCase() === code)
  );
}

/** Categories that have something to sell among the given items, in menu order. */
export function sellingCategories(
  menu: PosMenu,
  items: PosItem[] = menu.items,
): PosMenu['categories'] {
  const used = new Set(items.map((item) => item.categoryId));
  return menu.categories.filter((category) => used.has(category.id));
}

/** Sub menus that have something to sell, in the order the owner arranged them. */
export function sellingSubMenus(menu: PosMenu): PosMenu['subMenus'] {
  const sold = new Set(menu.items.map((item) => item.id));
  return menu.subMenus.filter((subMenu) => subMenu.itemIds.some((id) => sold.has(id)));
}

/** The items of one sub menu, or the whole menu when none is chosen. */
export function itemsInSubMenu(menu: PosMenu, subMenuId: string | null): PosItem[] {
  const subMenu = menu.subMenus.find((entry) => entry.id === subMenuId);
  if (!subMenu) return menu.items;
  const ids = new Set(subMenu.itemIds);
  return menu.items.filter((item) => ids.has(item.id));
}

/** The item's active add-on groups, in the order the item lists them. */
export function groupsFor(item: PosItem, groups: AddonGroup[]): AddonGroup[] {
  return item.addonGroupIds
    .map((id) => groups.find((group) => group.id === id))
    .filter((group): group is AddonGroup => !!group?.isActive);
}

/** Items with a variant, add-ons or a weight open a picker; the rest go straight on the order. */
export function needsChoice(item: PosItem, groups: AddonGroup[]): boolean {
  return item.isByWeight || item.variants.length > 0 || groupsFor(item, groups).length > 0;
}
