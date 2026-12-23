import { describe, expect, it } from 'vitest';
import type { AddonGroup } from '@/features/menu';
import { pickedIn, togglePick, unmetGroups } from './addon-rules';

const group = (id: string, minSelect: number, maxSelect: number): AddonGroup => ({
  itemCount: 0,
  id,
  name: id,
  minSelect,
  maxSelect,
  isActive: true,
  addons: ['a', 'b', 'c'].map((a) => ({ id: `${id}${a}`, name: a, price: 100, isActive: true })),
});

describe('add-on rules', () => {
  it('swaps the choice in a one-choice group', () => {
    const milk = group('m', 1, 1);
    expect(togglePick(['ma', 'xa'], milk, 'mb')).toEqual(['xa', 'mb']);
    expect(togglePick(['ma'], milk, 'ma')).toEqual([]);
  });

  it('stops at the group limit', () => {
    const extras = group('e', 0, 2);
    expect(togglePick(['ea', 'eb'], extras, 'ec')).toEqual(['ea', 'eb']);
    expect(togglePick(['ea'], extras, 'ec')).toEqual(['ea', 'ec']);
  });

  it('lists groups short of their minimum', () => {
    const milk = group('m', 1, 1);
    const extras = group('e', 0, 2);
    expect(unmetGroups([], [milk, extras])).toEqual([milk]);
    expect(unmetGroups(['mb'], [milk, extras])).toEqual([]);
    expect(pickedIn(['ea', 'mb', 'ec'], extras)).toBe(2);
  });
});
