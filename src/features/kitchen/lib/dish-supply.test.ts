import { describe, expect, it } from 'vitest';
import type { PosItem } from '@/features/menu';
import { parseLeft, supplyList } from './dish-supply';

const item = (name: string, over: Partial<PosItem> = {}) =>
  ({ id: name, name, left: null, isSoldOut: false, isCombo: false, ...over }) as PosItem;

describe('parseLeft', () => {
  it('reads whole plates, and empty as no limit', () => {
    expect([' 10 ', '0', '', '1.5', '-2', 'ten'].map(parseLeft)).toEqual([
      10,
      0,
      null,
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe('supplyList', () => {
  const items = [
    item('Tea', { stationId: 'bar' }),
    item('Momo', { stationId: 'hot', left: 4 }),
    item('Thali', { stationId: 'hot', isSoldOut: true }),
    item('Lunch set', { isCombo: true }),
  ];
  const names = (...args: [string | null, string]) => supplyList(items, ...args).map((i) => i.name);

  it('puts what is running out first and leaves combos out', () => {
    expect(names(null, '')).toEqual(['Thali', 'Momo', 'Tea']);
  });

  it('keeps to the station and the search', () => {
    expect(names('hot', '')).toEqual(['Thali', 'Momo']);
    expect(names(null, 'te')).toEqual(['Tea']);
  });
});
