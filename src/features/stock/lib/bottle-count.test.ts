import { describe, expect, it } from 'vitest';
import { countLines } from './bottle-count';

const items = [
  { id: 'rum', name: 'Rum', unit: 'ml', bottleSize: 750_000 },
  { id: 'milk', name: 'Milk', unit: 'l', bottleSize: null },
];

describe('counting the shelf', () => {
  it('adds full bottles and what is left in the open ones', () => {
    const entries = { rum: { full: '3', open: [4, 5] }, milk: '2.5' };
    expect(countLines(items, entries)).toEqual([
      { stockItemId: 'rum', countedQuantity: 2_925_000 },
      { stockItemId: 'milk', countedQuantity: 2_500 },
    ]);
  });

  it('takes zero bottles as a count, and an untouched row as none', () => {
    expect(countLines(items, { rum: { full: '0', open: [0] } })).toEqual([
      { stockItemId: 'rum', countedQuantity: 0 },
    ]);
    expect(countLines(items, { rum: { full: ' ', open: [0] }, milk: '' })).toEqual([]);
  });

  it('counts an open bottle with no full ones, and flags what it cannot read', () => {
    expect(countLines(items, { rum: { full: '', open: [2] } })).toEqual([
      { stockItemId: 'rum', countedQuantity: 150_000 },
    ]);
    expect(countLines(items, { rum: { full: '2.5', open: [0] } })).toEqual([null]);
  });
});
