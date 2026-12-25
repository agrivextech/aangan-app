import { describe, expect, it } from 'vitest';
import type { AddonGroup, PosItem, PosMenu } from '../types';
import {
  filterItems,
  findByCode,
  groupsFor,
  itemsInSubMenu,
  needsChoice,
  sellingCategories,
  sellingSubMenus,
} from './menu-filter';

const item = (over: Partial<PosItem>): PosItem => ({
  id: 'i',
  categoryId: 'c1',
  name: 'Item',
  price: 100,
  taxClass: 'STANDARD',
  isServiceChargeable: true,
  isCombo: false,
  isByWeight: false,
  isSoldOut: false,
  isOutOfStock: false,
  left: null,
  variants: [],
  parts: [],
  addonGroupIds: [],
  ...over,
});
const group = (id: string, isActive = true): AddonGroup => ({
  itemCount: 0,
  id,
  name: id,
  minSelect: 0,
  maxSelect: 1,
  isActive,
  addons: [],
});

const momo = item({ id: 'm', name: 'Veg Momo', nameNe: 'भेज मःम', code: 'M1', categoryId: 'c2' });
const tea = item({ id: 't', name: 'Lemon Tea' });

describe('findByCode', () => {
  it('goes by the barcode first, then the short code, and never by part of either', () => {
    const cola = { ...momo, id: 'cola', code: 'C1', barcode: '8901234567890' };
    const other = { ...tea, code: '8901234567890' };
    expect(findByCode([other, cola], '8901234567890')).toBe(cola);
    expect(findByCode([other, cola], ' c1 ')).toBe(cola);
    expect(findByCode([other, cola], '89012')).toBeUndefined();
    expect(findByCode([tea], '')).toBeUndefined();
  });
});

describe('filterItems', () => {
  it('filters by category until a search is typed', () => {
    expect(filterItems([momo, tea], 'c1', '')).toEqual([tea]);
    expect(filterItems([momo, tea], null, '')).toEqual([momo, tea]);
    expect(filterItems([momo, tea], 'c1', 'momo')).toEqual([momo]);
  });

  it('matches the Nepali name and the code', () => {
    expect(filterItems([momo, tea], null, 'मःम')).toEqual([momo]);
    expect(filterItems([momo, tea], null, ' m1 ')).toEqual([momo]);
  });
});

describe('menu helpers', () => {
  it('lists only categories with items', () => {
    const menu = {
      categories: [
        { id: 'c1', name: 'Tea' },
        { id: 'c3', name: 'Empty' },
      ],
      items: [tea],
    } as PosMenu;
    expect(sellingCategories(menu).map((c) => c.id)).toEqual(['c1']);
    expect(sellingCategories(menu, [])).toEqual([]);
  });

  it('narrows to a sub menu and hides sub menus with nothing to sell', () => {
    const subMenu = (id: string, itemIds: string[]) => ({ id, name: id, itemIds });
    const menu = {
      items: [momo, tea],
      subMenus: [subMenu('bar', ['t']), subMenu('gone', ['x'])],
    } as PosMenu;
    expect(itemsInSubMenu(menu, 'bar')).toEqual([tea]);
    expect(itemsInSubMenu(menu, null)).toEqual([momo, tea]);
    expect(sellingSubMenus(menu).map((s) => s.id)).toEqual(['bar']);
  });

  it('opens a picker only for variants or active add-on groups', () => {
    const groups = [group('g1'), group('g2', false)];
    expect(groupsFor(item({ addonGroupIds: ['g2', 'g1'] }), groups).map((g) => g.id)).toEqual([
      'g1',
    ]);
    expect(needsChoice(item({ addonGroupIds: ['g2'] }), groups)).toBe(false);
    expect(needsChoice(item({ addonGroupIds: ['g1'] }), groups)).toBe(true);
    expect(
      needsChoice(item({ variants: [{ id: 'v', name: 'L', price: 1, isSoldOut: false }] }), groups),
    ).toBe(true);
  });
});
